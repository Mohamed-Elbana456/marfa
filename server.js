// MARFA sign-in server: static files + GitHub OAuth + Google OAuth + email/password + signed session cookie.
// No npm dependencies. Node 18+.
//
// Required environment variables (set these in the Render dashboard, never in the repo):
//   BASE_URL              e.g. https://marfa.onrender.com   (no trailing slash)
//   SESSION_SECRET        any long random string, e.g. output of: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
//   GITHUB_CLIENT_ID      from GitHub -> Settings -> Developer settings -> OAuth apps
//   GITHUB_CLIENT_SECRET  same page ("Generate a new client secret")
//   GOOGLE_CLIENT_ID      from Google Auth Platform -> Clients
//   GOOGLE_CLIENT_SECRET  shown once when the client is created
// Optional:
//   PORT                  Render sets this automatically
//   SUPABASE_URL          e.g. https://abcdefgh.supabase.co - accounts live in Supabase when this and the key are set
//   SUPABASE_SERVICE_ROLE_KEY  service_role key from the Supabase project's API settings (secret, server only)
//   SUPABASE_TABLE        table name (default: accounts)
//   ACCOUNTS_FILE         local fallback file (default: ./data/accounts.json), used when Supabase is not configured
//
// Accounts are rows in Supabase over its REST API, or a JSON file on disk for local development.
// Passwords are scrypt hashes with a per-account salt; the plain password is never written
// anywhere or logged.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const SECURE_COOKIE = BASE_URL.startsWith('https://');
const PUBLIC_DIR = path.join(__dirname, 'public');
const ACCOUNTS_FILE = process.env.ACCOUNTS_FILE || path.join(__dirname, 'data', 'accounts.json');
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;
const NAME_MAX = 60;
const BODY_LIMIT_BYTES = 16 * 1024;

// ---------- small helpers ----------

function randomState() {
  return crypto.randomBytes(24).toString('hex');
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sign(value) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET || 'dev-only-secret').update(value).digest('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sessionCookie(data) {
  const payload = b64url(JSON.stringify({ ...data, exp: Date.now() + SESSION_TTL_SECONDS * 1000 }));
  const token = `${payload}.${sign(payload)}`;
  return cookie('marfa_session', token, SESSION_TTL_SECONDS);
}

// The site owner. Only this address can open /admin.html and reset passwords.
const OWNER_EMAIL = (process.env.MARFA_OWNER_EMAIL || 'mohamedelbana100500@gmail.com').toLowerCase();

function isOwner(session) {
  return Boolean(session && session.email && String(session.email).toLowerCase() === OWNER_EMAIL);
}

// A session carries the password epoch it was issued with. Resetting a password
// bumps the stored epoch, so every older cookie for that account stops working.
function passwordEpoch(user) {
  const cred = user && user.providers && user.providers.password;
  return cred && typeof cred.epoch === 'number' ? cred.epoch : 0;
}

async function sessionStillValid(session) {
  if (!session || !session.email) return false;
  if (typeof session.ep !== 'number') return true; // cookies from before this change
  try {
    const user = await storeGetUser(session.email);
    if (!user) return true;
    return passwordEpoch(user) === session.ep;
  } catch {
    return true; // a storage hiccup must not sign everybody out
  }
}

function getSession(req) {
  const raw = parseCookies(req)['marfa_session'];
  if (!raw) return null;
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  // constant-time compare, same length required
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function cookie(name, value, maxAgeSeconds) {
  const parts = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSeconds}`];
  if (SECURE_COOKIE) parts.push('Secure');
  return parts.join('; ');
}

function parseCookies(req) {
  const out = {};
  for (const piece of (req.headers.cookie || '').split(';')) {
    const i = piece.indexOf('=');
    if (i < 0) continue;
    out[piece.slice(0, i).trim()] = piece.slice(i + 1).trim();
  }
  return out;
}

function redirect(res, location, extraCookies = []) {
  const cookies = [...extraCookies];
  if (cookies.length) res.setHeader('Set-Cookie', cookies);
  res.writeHead(302, { Location: location });
  res.end();
}

function html(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(body);
}

function json(res, status, body, extraCookies = []) {
  if (extraCookies.length) res.setHeader('Set-Cookie', extraCookies);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

// ---------- account storage ----------
// Supabase over its REST API (no driver, no npm dependency) when SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are set, otherwise a JSON file so local development
// works with nothing running.

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SUPABASE_TABLE = process.env.SUPABASE_TABLE || 'accounts';
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);

let fileStore = { version: 1, users: {} };

function loadFileStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(ACCOUNTS_FILE, 'utf8'));
    if (parsed && parsed.users && typeof parsed.users === 'object') fileStore = parsed;
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`accounts: cannot read ${ACCOUNTS_FILE}: ${err.message}`);
  }
}

function saveFileStore() {
  const dir = path.dirname(ACCOUNTS_FILE);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = `${ACCOUNTS_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(fileStore, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, ACCOUNTS_FILE);
}

function supabaseHeaders(extra = {}) {
  return { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', ...extra };
}

function rowToUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name || '',
    providers: row.providers || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function userToRow(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    providers: user.providers,
    created_at: user.createdAt,
    updated_at: user.updatedAt,
  };
}

async function storeGetUser(email) {
  if (!USE_SUPABASE) return fileStore.users[email] || null;
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?email=eq.${encodeURIComponent(email)}&select=*`;
  const res = await fetch(url, { headers: supabaseHeaders() });
  if (!res.ok) throw new Error(`accounts: read failed (${res.status})`);
  const rows = await res.json();
  return Array.isArray(rows) && rows.length ? rowToUser(rows[0]) : null;
}

// Insert only: a duplicate email collides on the primary key instead of overwriting.
async function storeCreateUser(user) {
  if (!USE_SUPABASE) {
    if (fileStore.users[user.email]) return { ok: false, reason: 'exists' };
    fileStore.users[user.email] = user;
    saveFileStore();
    return { ok: true, user };
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`, {
    method: 'POST',
    headers: supabaseHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(userToRow(user)),
  });
  if (res.status === 409) return { ok: false, reason: 'exists' };
  if (!res.ok) throw new Error(`accounts: insert failed (${res.status}) ${(await res.text().catch(() => '')).slice(0, 200)}`);
  return { ok: true, user };
}

async function storeSaveUser(user) {
  if (!USE_SUPABASE) {
    fileStore.users[user.email] = user;
    saveFileStore();
    return user;
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`, {
    method: 'POST',
    headers: supabaseHeaders({ Prefer: 'resolution=merge-duplicates,return=representation' }),
    body: JSON.stringify(userToRow(user)),
  });
  if (!res.ok) throw new Error(`accounts: save failed (${res.status}) ${(await res.text().catch(() => '')).slice(0, 200)}`);
  return user;
}

async function storeDeleteUser(email) {
  if (!USE_SUPABASE) {
    if (!fileStore.users[email]) return { ok: false, reason: 'missing' };
    delete fileStore.users[email];
    saveFileStore();
    return { ok: true };
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?email=eq.${encodeURIComponent(email)}`, {
    method: 'DELETE',
    headers: supabaseHeaders({ Prefer: 'return=representation' }),
  });
  if (!res.ok) throw new Error(`accounts: delete failed (${res.status})`);
  const rows = await res.json().catch(() => []);
  return { ok: Array.isArray(rows) ? rows.length > 0 : true };
}

async function storeListUsers() {
  if (!USE_SUPABASE) {
    return Object.values(fileStore.users).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }
  const url = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=*&order=created_at.asc`;
  const res = await fetch(url, { headers: supabaseHeaders() });
  if (!res.ok) throw new Error(`accounts: list failed (${res.status})`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows.map(rowToUser) : [];
}

// Touched by /health so a quiet Supabase project does not pause itself.
async function storePing() {
  if (!USE_SUPABASE) return true;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=id&limit=1`, { headers: supabaseHeaders() });
    return res.ok;
  } catch {
    return false;
  }
}

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validEmail(email) {
  // One @, no spaces, at least one dot in the domain. Deliberately simple.
  return email.length > 3 && email.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email);
}

function defaultName(email) {
  return email.split('@')[0].slice(0, NAME_MAX);
}

// Remember OAuth sign-ins so the password form can tell an existing
// Google/GitHub account apart from an unknown email.
async function linkOAuthUser(provider, profile) {
  const email = normalizeEmail(profile.email);
  if (!validEmail(email)) return null;
  const now = new Date().toISOString();
  const existing = await storeGetUser(email);
  const user = existing || {
    id: `u_${crypto.randomBytes(9).toString('hex')}`,
    email,
    name: (profile.name || defaultName(email)).slice(0, NAME_MAX),
    providers: {},
    createdAt: now,
    updatedAt: now,
  };
  user.providers[provider] = { sub: String(profile.sub || ''), linkedAt: now };
  user.updatedAt = now;
  await storeSaveUser(user);
  return user;
}

// ---------- passwords ----------

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return {
    algo: 'scrypt',
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
    salt: salt.toString('base64'),
    hash: hash.toString('base64'),
  };
}

function passwordMatches(password, credential) {
  if (!credential || credential.algo !== 'scrypt') return false;
  try {
    const salt = Buffer.from(credential.salt, 'base64');
    const expected = Buffer.from(credential.hash, 'base64');
    const actual = crypto.scryptSync(password, salt, expected.length, { N: credential.N, r: credential.r, p: credential.p });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// ---------- brute-force brake ----------

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const ATTEMPT_MAX = 20;
const attempts = new Map();

function clientKey(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}

function tooManyAttempts(req) {
  const rec = attempts.get(clientKey(req));
  return Boolean(rec && rec.resetAt > Date.now() && rec.count >= ATTEMPT_MAX);
}

function noteFailedAttempt(req) {
  const key = clientKey(req);
  const now = Date.now();
  let rec = attempts.get(key);
  if (!rec || rec.resetAt <= now) {
    if (attempts.size > 5000) {
      for (const [k, v] of attempts) if (v.resetAt <= now) attempts.delete(k);
    }
    rec = { count: 0, resetAt: now + ATTEMPT_WINDOW_MS };
    attempts.set(key, rec);
  }
  rec.count += 1;
}

function clearAttempts(req) {
  attempts.delete(clientKey(req));
}

// ---------- request body ----------

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > BODY_LIMIT_BYTES) {
        reject(Object.assign(new Error('body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(Object.assign(new Error('bad json'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

// A form posted from another site cannot send application/json, and the
// origin has to be the host the browser is actually on.
function sameOriginPost(req) {
  const type = String(req.headers['content-type'] || '');
  if (!type.toLowerCase().startsWith('application/json')) return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    if (host && originHost === host) return true;
    return originHost === new URL(BASE_URL).host;
  } catch {
    return false;
  }
}

// ---------- providers ----------

const providers = {
  github: {
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    clientId: () => process.env.GITHUB_CLIENT_ID,
    clientSecret: () => process.env.GITHUB_CLIENT_SECRET,
    async profile(accessToken) {
      const headers = {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'marfa-signin',
      };
      const user = await (await fetch('https://api.github.com/user', { headers })).json();
      let email = user.email || null;
      if (!email) {
        const emails = await (await fetch('https://api.github.com/user/emails', { headers })).json();
        if (Array.isArray(emails)) {
          const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);
          email = primary ? primary.email : null;
        }
      }
      return { sub: String(user.id), name: user.name || user.login, email };
    },
  },
  google: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    // openid + email + profile is the "sign in" set: no unverified-app screen, no user cap.
    scope: 'openid email profile',
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    async profile(accessToken, idToken) {
      // The id_token comes straight from Google's token endpoint over TLS.
      if (idToken) {
        const claims = JSON.parse(Buffer.from(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
        return { sub: claims.sub, name: claims.name || claims.email, email: claims.email || null };
      }
      const info = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })).json();
      return { sub: info.sub, name: info.name || info.email, email: info.email || null };
    },
  },
};

// ---------- routes ----------

// opts.connect asks for repo access instead of plain sign-in: same OAuth app,
// one extra scope, so the user approves once and MARFA can read his repos.
function startAuth(req, res, providerName, opts) {
  const p = providers[providerName];
  const connect = Boolean(opts && opts.connect) && providerName === 'github';
  if (!p.clientId() || !p.clientSecret()) {
    return html(res, 500, `<h1>${providerName} sign-in is not configured</h1><p>Missing ${providerName.toUpperCase()}_CLIENT_ID / _CLIENT_SECRET environment variables.</p>`);
  }
  const state = randomState();
  const redirectUri = `${BASE_URL}/auth/${providerName}/callback`;
  const params = new URLSearchParams({
    client_id: p.clientId(),
    redirect_uri: redirectUri,
    scope: connect ? 'read:user repo' : p.scope,
    state,
  });
  if (providerName === 'google') {
    params.set('response_type', 'code');
    params.set('prompt', 'select_account');
  }
  const cookies = [cookie('marfa_state', state, 600), cookie('marfa_connect', connect ? '1' : '', connect ? 600 : 0)];
  redirect(res, `${p.authorizeUrl}?${params}`, cookies);
}

async function finishAuth(req, res, providerName, query) {
  const p = providers[providerName];
  const code = query.get('code');
  const state = query.get('state');
  const expectedState = parseCookies(req)['marfa_state'];

  if (query.get('error')) {
    return html(res, 400, `<h1>Sign-in cancelled</h1><p>${String(query.get('error')).replace(/[<>&]/g, '')}</p><p><a href="/">Back</a></p>`);
  }
  if (!code) return html(res, 400, '<h1>Missing code</h1><p><a href="/">Back</a></p>');
  if (!state || !expectedState || state !== expectedState) {
    return html(res, 400, '<h1>State check failed</h1><p>Start the sign-in again from the site.</p><p><a href="/">Back</a></p>');
  }

  try {
    const body = new URLSearchParams({
      client_id: p.clientId(),
      client_secret: p.clientSecret(),
      code,
      redirect_uri: `${BASE_URL}/auth/${providerName}/callback`,
      grant_type: 'authorization_code',
    });
    const tokenRes = await fetch(p.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    });
    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson.access_token) {
      return html(res, 502, `<h1>Token exchange failed</h1><pre>${JSON.stringify(tokenJson).replace(/[<>&]/g, '')}</pre>`);
    }
    const profile = await p.profile(tokenJson.access_token, tokenJson.id_token);
    const wantsConnect = providerName === 'github' && parseCookies(req)['marfa_connect'] === '1';
    if (wantsConnect) {
      const session = getSession(req);
      if (!session || !session.email) {
        return redirect(res, '/?connect=signin-first', [cookie('marfa_state', '', 0), cookie('marfa_connect', '', 0)]);
      }
      let login = profile.name || '';
      try {
        const me = await (await fetch('https://api.github.com/user', {
          headers: { Authorization: `Bearer ${tokenJson.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'marfa-connect' },
        })).json();
        if (me && me.login) login = me.login;
      } catch { /* the token is what matters */ }
      try {
        await platformRef.setGithubToken(session.email, {
          token: tokenJson.access_token,
          login,
          scope: tokenJson.scope || 'read:user repo',
        });
      } catch (err) {
        return html(res, 502, `<h1>Could not store the GitHub token</h1><pre>${String(err.message).replace(/[<>&]/g, '')}</pre><p><a href="/app.html">Back to the console</a></p>`);
      }
      return redirect(res, '/app.html?github=connected', [cookie('marfa_state', '', 0), cookie('marfa_connect', '', 0)]);
    }
    try {
      linkOAuthUser(providerName, profile);
    } catch (err) {
      // A failed bookkeeping write must not block the sign-in itself.
      console.error(`accounts: could not record ${providerName} sign-in: ${err.message}`);
    }
    // Both cookies must go out in one Set-Cookie header list: a second setHeader would replace the first.
    redirect(res, '/app.html', [sessionCookie({ provider: providerName, ...profile, ep: 0 }), cookie('marfa_state', '', 0)]);
  } catch (err) {
    return html(res, 502, `<h1>Sign-in failed</h1><pre>${String(err.message).replace(/[<>&]/g, '')}</pre>`);
  }
}

async function handleSignup(req, res) {
  if (!sameOriginPost(req)) return json(res, 415, { error: 'unsupported_media_type' });
  if (tooManyAttempts(req)) return json(res, 429, { error: 'too_many_attempts' });
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return json(res, err.status || 400, { error: 'invalid_body' });
  }
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, NAME_MAX) : '';

  if (!validEmail(email)) return json(res, 400, { error: 'invalid_email' });
  if (password.length < PASSWORD_MIN) return json(res, 400, { error: 'weak_password', min: PASSWORD_MIN });
  if (password.length > PASSWORD_MAX) return json(res, 400, { error: 'invalid_password' });

  let existing;
  try {
    existing = await storeGetUser(email);
  } catch (err) {
    console.error(err.message);
    return json(res, 503, { error: 'storage_unavailable' });
  }
  if (existing && existing.providers.password) return json(res, 409, { error: 'email_taken' });
  if (existing && !existing.providers.password) {
    return json(res, 409, { error: 'use_oauth', providers: Object.keys(existing.providers) });
  }

  const now = new Date().toISOString();
  const user = {
    id: `u_${crypto.randomBytes(9).toString('hex')}`,
    email,
    name: name || defaultName(email),
    providers: { password: hashPassword(password) },
    createdAt: now,
    updatedAt: now,
  };
  try {
    const created = await storeCreateUser(user);
    if (!created.ok) return json(res, 409, { error: 'email_taken' });
  } catch (err) {
    console.error(err.message);
    return json(res, 503, { error: 'storage_unavailable' });
  }
  clearAttempts(req);
  console.log(`accounts: created ${user.id} (${email})`);
  return json(res, 201, { provider: 'email', name: user.name, email: user.email },
    [sessionCookie({ provider: 'email', sub: user.id, name: user.name, email: user.email, ep: passwordEpoch(user) })]);
}

async function handleSignin(req, res) {
  if (!sameOriginPost(req)) return json(res, 415, { error: 'unsupported_media_type' });
  if (tooManyAttempts(req)) return json(res, 429, { error: 'too_many_attempts' });
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return json(res, err.status || 400, { error: 'invalid_body' });
  }
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!validEmail(email) || !password) return json(res, 400, { error: 'invalid_input' });
  if (password.length > PASSWORD_MAX) return json(res, 401, { error: 'invalid_credentials' });

  let user;
  try {
    user = await storeGetUser(email);
  } catch (err) {
    console.error(err.message);
    return json(res, 503, { error: 'storage_unavailable' });
  }
  if (!user) {
    noteFailedAttempt(req);
    return json(res, 401, { error: 'invalid_credentials' });
  }
  if (!user.providers.password) {
    return json(res, 409, { error: 'use_oauth', providers: Object.keys(user.providers) });
  }
  if (!passwordMatches(password, user.providers.password)) {
    noteFailedAttempt(req);
    return json(res, 401, { error: 'invalid_credentials' });
  }

  clearAttempts(req);
  return json(res, 200, { provider: 'email', name: user.name, email: user.email },
    [sessionCookie({ provider: 'email', sub: user.id, name: user.name, email: user.email, ep: passwordEpoch(user) })]);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// A missing page gets the site's own shell instead of a bare <h1>.
function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>الصفحة مش موجودة — مرفأ</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600&family=IBM+Plex+Mono:wght@400&display=swap" rel="stylesheet">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0d0d;color:#e3e3e3;
font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;text-align:center;padding:24px}
h1{color:#fff;font-size:1.3rem;margin:0 0 6px}
p{margin:0;color:#8f8f8f;font-size:.9rem}
a{display:inline-block;margin-top:18px;padding:9px 18px;border-radius:8px;background:#7e64fb;color:#fff;text-decoration:none;font-size:.85rem;font-weight:600}
code{font-family:"IBM Plex Mono",monospace;color:#968dfa;direction:ltr;display:inline-block}
</style></head>
<body><main><h1>الصفحة مش موجودة</h1>
<p>الرابط مالوش صفحة هنا.</p>
<a href="/">رجوع للصفحة الرئيسية</a></main></body></html>`);
}

function serveStatic(res, urlPath) {
  const rel = urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath).replace(/^\/+/, '');
  const full = path.join(PUBLIC_DIR, rel);
  // block path traversal
  if (!full.startsWith(PUBLIC_DIR + path.sep) && full !== path.join(PUBLIC_DIR, 'index.html')) {
    return html(res, 403, '<h1>Forbidden</h1>');
  }
  fs.readFile(full, (err, data) => {
    if (err) return notFound(res);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}


// ---------- password reset by email ----------
// A reset link carries the account email plus a random secret. Only the SHA-256 of
// the secret is stored, with a one hour expiry, and it is cleared once used.
const RESET_TTL_MS = 60 * 60 * 1000;

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('base64url');
}

function makeResetToken(email) {
  const secret = crypto.randomBytes(32).toString('base64url');
  return {
    token: `${Buffer.from(email, 'utf8').toString('base64url')}.${secret}`,
    hash: sha256(secret),
  };
}

function parseResetToken(token) {
  if (typeof token !== 'string') return null;
  const dot = token.indexOf('.');
  if (dot < 1) return null;
  try {
    const email = Buffer.from(token.slice(0, dot), 'base64url').toString('utf8');
    return { email: normalizeEmail(email), secret: token.slice(dot + 1) };
  } catch (err) {
    return null;
  }
}

async function handleForgot(req, res) {
  if (!sameOriginPost(req)) return json(res, 415, { error: 'unsupported_media_type' });
  const answer = () => json(res, 200, { ok: true });
  if (tooManyAttempts(req)) return answer();
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return json(res, err.status || 400, { error: 'invalid_body' });
  }
  const email = normalizeEmail(body.email);
  if (!validEmail(email)) return answer();

  let user;
  try {
    user = await storeGetUser(email);
  } catch (err) {
    console.error(err.message);
    return answer();
  }
  const cred = user && user.providers && user.providers.password;
  if (!user || !cred) return answer();

  const { token, hash } = makeResetToken(user.email);
  cred.reset = { hash, expiresAt: Date.now() + RESET_TTL_MS };
  user.providers.password = cred;
  user.updatedAt = new Date().toISOString();
  try {
    await storeSaveUser(user);
  } catch (err) {
    console.error(err.message);
    return answer();
  }

  if (!mailer.configured()) {
    console.error('mail: Gmail env vars are not configured, reset link not sent');
    return answer();
  }
  const link = `${BASE_URL}/reset?token=${encodeURIComponent(token)}`;
  const text = [
    'مرحباً،',
    '',
    'وصلنا طلب لإعادة تعيين كلمة المرور لحسابك في MARFA.',
    'افتح الرابط التالي خلال ساعة واحدة لتعيين كلمة مرور جديدة:',
    '',
    link,
    '',
    'لو ما طلبتش تغيير كلمة المرور، تجاهل الرسالة دي وكلمة المرور هتفضل زي ما هي.',
    '',
    'فريق MARFA',
  ].join('\n');
  const sending = mailer
    .send({ to: user.email, subject: 'إعادة تعيين كلمة المرور — MARFA', text })
    .catch((err) => console.error(`mail: ${err.message}`));
  answer();
  await sending;
  return undefined;
}

function resetPage(token, message) {
  const value = String(token || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>كلمة مرور جديدة — MARFA</title>
<link rel="stylesheet" href="/app.css">
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif; margin: 0; background: #0f1115; color: #e8ecf1; }
  main { max-width: 420px; margin: 8vh auto; padding: 28px; background: #161a21; border-radius: 16px; }
  h1 { font-size: 22px; margin: 0 0 18px; }
  label { display: block; font-size: 14px; margin: 14px 0 6px; }
  input[type=password] { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #2a3140; background: #0f1115; color: #e8ecf1; font-size: 16px; box-sizing: border-box; }
  button { margin-top: 20px; width: 100%; padding: 13px; border: 0; border-radius: 10px; background: #3b82f6; color: #fff; font-size: 16px; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  p.note { font-size: 14px; color: #9aa4b2; line-height: 1.7; }
  p.error { color: #f87171; font-size: 14px; min-height: 20px; }
  a { color: #93c5fd; }
</style>
</head>
<body>
<main>
  <h1>تعيين كلمة مرور جديدة</h1>
  <p class="note">اكتب كلمة المرور الجديدة لحسابك في MARFA. لازم تكون 8 حروف على الأقل.</p>
  <form id="reset-form">
    <input type="hidden" name="token" value="${value}">
    <label for="password">كلمة المرور الجديدة</label>
    <input id="password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required>
    <label for="confirm">تأكيد كلمة المرور</label>
    <input id="confirm" name="confirm" type="password" autocomplete="new-password" minlength="8" maxlength="200" required>
    <button type="submit" id="submit">حفظ كلمة المرور</button>
    <p class="error" id="error">${message || ''}</p>
  </form>
  <p class="note">بعد الحفظ هتتسجل دخول تلقائياً، وأي جلسة قديمة هتتوقف. <a href="/">الصفحة الرئيسية</a></p>
</main>
<script>
  const form = document.getElementById('reset-form');
  const errorBox = document.getElementById('error');
  const button = document.getElementById('submit');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    const password = form.password.value;
    if (password !== form.confirm.value) { errorBox.textContent = 'كلمتا المرور غير متطابقتين.'; return; }
    button.disabled = true;
    try {
      const res = await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: form.token.value, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) { window.location.href = '/app.html'; return; }
      const map = { invalid_token: 'الرابط غير صالح أو مستخدم من قبل.', expired_token: 'الرابط انتهت صلاحيته، اطلب رابط جديد.', weak_password: 'كلمة المرور قصيرة.', invalid_password: 'كلمة المرور غير مقبولة.', too_many_attempts: 'محاولات كثيرة، جرّب بعد شوية.' };
      errorBox.textContent = map[data.error] || 'تعذر حفظ كلمة المرور، جرّب تاني.';
    } catch (err) {
      errorBox.textContent = 'تعذر الاتصال بالسيرفر، جرّب تاني.';
    } finally {
      button.disabled = false;
    }
  });
</script>
</body>
</html>`;
}

async function handleReset(req, res) {
  if (!sameOriginPost(req)) return json(res, 415, { error: 'unsupported_media_type' });
  if (tooManyAttempts(req)) return json(res, 429, { error: 'too_many_attempts' });
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return json(res, err.status || 400, { error: 'invalid_body' });
  }
  const token = typeof body.token === 'string' ? body.token : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < PASSWORD_MIN) return json(res, 400, { error: 'weak_password', min: PASSWORD_MIN });
  if (password.length > PASSWORD_MAX) return json(res, 400, { error: 'invalid_password' });

  const parsed = parseResetToken(token);
  if (!parsed) return json(res, 400, { error: 'invalid_token' });

  let user;
  try {
    user = await storeGetUser(parsed.email);
  } catch (err) {
    console.error(err.message);
    return json(res, 503, { error: 'storage_unavailable' });
  }
  const cred = user && user.providers && user.providers.password;
  if (!user || !cred || !cred.reset) {
    noteFailedAttempt(req);
    return json(res, 400, { error: 'invalid_token' });
  }
  if (!(Number(cred.reset.expiresAt) > Date.now())) {
    return json(res, 400, { error: 'expired_token' });
  }
  if (cred.reset.hash !== sha256(parsed.secret)) {
    noteFailedAttempt(req);
    return json(res, 400, { error: 'invalid_token' });
  }

  const nextEpoch = passwordEpoch(user) + 1;
  user.providers.password = { ...hashPassword(password), epoch: nextEpoch };
  user.updatedAt = new Date().toISOString();
  try {
    await storeSaveUser(user);
  } catch (err) {
    console.error(err.message);
    return json(res, 503, { error: 'storage_unavailable' });
  }
  clearAttempts(req);
  console.log(`accounts: password reset by email for ${parsed.email} (epoch ${nextEpoch})`);
  return json(res, 200, { ok: true, email: user.email },
    [sessionCookie({ provider: 'email', sub: user.id, name: user.name, email: user.email, ep: nextEpoch })]);
}

loadFileStore();

// The deploy platform (projects, builds, live logs, env vars, rollbacks).
const mailer = require('./mailer');

const platform = require('./platform')({ rootDir: __dirname, getSession });
// finishAuth needs the platform store to keep the GitHub token; it is defined
// after the OAuth handlers, so hold the instance here.
const platformRef = platform;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE_URL);
  const p = url.pathname;

  if (p === '/health') {
    const db = await storePing();
    return json(res, 200, { ok: true, store: USE_SUPABASE ? 'supabase' : 'file', db });
  }
  if (p === '/api/me') {
    const session = getSession(req);
    if (!session) return json(res, 401, { error: 'not signed in' });
    if (!(await sessionStillValid(session))) return json(res, 401, { error: 'session_expired' });
    return json(res, 200, { provider: session.provider, name: session.name, email: session.email, owner: isOwner(session) });
  }
  if (p === '/admin.html') {
    const session = getSession(req);
    if (!isOwner(session) || !(await sessionStillValid(session))) return redirect(res, '/app.html');
    return serveStatic(res, p);
  }
  if (p === '/api/admin/accounts') {
    if (req.method !== 'GET') return json(res, 405, { error: 'method_not_allowed' });
    const session = getSession(req);
    if (!isOwner(session) || !(await sessionStillValid(session))) return json(res, 401, { error: 'not_allowed' });
    try {
      const users = await storeListUsers();
      return json(res, 200, {
        owner: OWNER_EMAIL,
        accounts: users.map((u) => {
          let github = null;
          try {
            const own = platformRef.getGithubToken(u.email);
            if (own && own.token) github = { login: own.login || '', connectedAt: own.at || null };
          } catch (err) { /* no connections yet */ }
          return {
            email: u.email,
            name: u.name,
            createdAt: u.createdAt,
            providers: Object.keys(u.providers || {}),
            hasPassword: Boolean(u.providers && u.providers.password),
            github,
          };
        }),
      });
    } catch (err) {
      console.error(err.message);
      return json(res, 503, { error: 'storage_unavailable' });
    }
  }
  if (p === '/api/admin/delete-account') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    const session = getSession(req);
    if (!isOwner(session) || !(await sessionStillValid(session))) return json(res, 401, { error: 'not_allowed' });
    let body;
    try { body = await readJsonBody(req); } catch (err) { return json(res, 400, { error: 'invalid_body' }); }
    const email = normalizeEmail(body.email);
    if (!validEmail(email)) return json(res, 400, { error: 'invalid_email' });
    if (email === OWNER_EMAIL) return json(res, 400, { error: 'cannot_delete_owner' });
    try {
      const existing = await storeGetUser(email);
      if (!existing) return json(res, 404, { error: 'no_such_account' });
      let moved = 0;
      try { moved = platformRef.transferProjects(email, OWNER_EMAIL); } catch (err) { console.error(err.message); }
      const gone = await storeDeleteUser(email);
      if (!gone.ok) return json(res, 404, { error: 'no_such_account' });
      console.log(`accounts: owner deleted ${email} (${moved} project(s) moved to ${OWNER_EMAIL})`);
      return json(res, 200, { deleted: true, email, projectsMoved: moved });
    } catch (err) {
      console.error(err.message);
      return json(res, 503, { error: 'storage_unavailable' });
    }
  }
  if (p === '/api/admin/password') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    const session = getSession(req);
    if (!isOwner(session) || !(await sessionStillValid(session))) return json(res, 401, { error: 'not_allowed' });
    if (!sameOriginPost(req)) return json(res, 415, { error: 'unsupported_media_type' });
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return json(res, err.status || 400, { error: 'invalid_body' });
    }
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!validEmail(email)) return json(res, 400, { error: 'invalid_email' });
    if (password.length < PASSWORD_MIN) return json(res, 400, { error: 'weak_password', min: PASSWORD_MIN });
    if (password.length > PASSWORD_MAX) return json(res, 400, { error: 'invalid_password' });
    try {
      const user = await storeGetUser(email);
      if (!user) return json(res, 404, { error: 'no_such_account' });
      const nextEpoch = passwordEpoch(user) + 1;
      user.providers = user.providers || {};
      user.providers.password = { ...hashPassword(password), epoch: nextEpoch };
      user.updatedAt = new Date().toISOString();
      await storeSaveUser(user);
      console.log(`accounts: owner reset the password for ${email} (epoch ${nextEpoch})`);
      return json(res, 200, { ok: true, email, sessionsInvalidated: nextEpoch });
    } catch (err) {
      console.error(err.message);
      return json(res, 503, { error: 'storage_unavailable' });
    }
  }
  if (p === '/api/signup') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    return handleSignup(req, res);
  }
  if (p === '/api/signin') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    return handleSignin(req, res);
  }
  if (p === '/api/forgot') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    return handleForgot(req, res);
  }
  if (p === '/api/reset') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    return handleReset(req, res);
  }
  if (p === '/reset') {
    if (req.method !== 'GET') return json(res, 405, { error: 'method_not_allowed' });
    const token = url.searchParams.get('token') || '';
    return html(res, 200, resetPage(token));
  }
  if (p === '/logout') {
    return redirect(res, '/', [cookie('marfa_session', '', 0)]);
  }
  if (p === '/auth/github') return startAuth(req, res, 'github');
  if (p === '/auth/github/connect') return startAuth(req, res, 'github', { connect: true });
  if (p === '/auth/google') return startAuth(req, res, 'google');
  if (p === '/auth/github/callback') return finishAuth(req, res, 'github', url.searchParams);
  if (p === '/auth/google/callback') return finishAuth(req, res, 'google', url.searchParams);

  // Deploy platform: /p/<slug> and /d/<deploy> app traffic, /api/platform*, /deploy.html.
  if (await platform.handle(req, res, url)) return;

  // Anything else is a static file. /app.html is protected.
  if (p === '/app.html' && !getSession(req)) return redirect(res, '/');

  return serveStatic(res, p);
});

process.on('SIGTERM', () => {
  platform.stopAll().finally(() => process.exit(0));
});

server.listen(PORT, () => {
  console.log(`MARFA server listening on ${PORT} (base ${BASE_URL})`);
  console.log(USE_SUPABASE
    ? `accounts: supabase ${SUPABASE_URL} table ${SUPABASE_TABLE}`
    : `accounts file: ${ACCOUNTS_FILE} (${Object.keys(fileStore.users).length} known)`);
});
