// MARFA sign-in server: static files + GitHub OAuth + Google OAuth + signed session cookie.
// No database. No npm dependencies. Node 18+.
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

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const SECURE_COOKIE = BASE_URL.startsWith('https://');
const PUBLIC_DIR = path.join(__dirname, 'public');
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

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

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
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

function startAuth(req, res, providerName) {
  const p = providers[providerName];
  if (!p.clientId() || !p.clientSecret()) {
    return html(res, 500, `<h1>${providerName} sign-in is not configured</h1><p>Missing ${providerName.toUpperCase()}_CLIENT_ID / _CLIENT_SECRET environment variables.</p>`);
  }
  const state = randomState();
  const redirectUri = `${BASE_URL}/auth/${providerName}/callback`;
  const params = new URLSearchParams({
    client_id: p.clientId(),
    redirect_uri: redirectUri,
    scope: p.scope,
    state,
  });
  if (providerName === 'google') {
    params.set('response_type', 'code');
    params.set('prompt', 'select_account');
  }
  redirect(res, `${p.authorizeUrl}?${params}`, [cookie('marfa_state', state, 600)]);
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
    // Both cookies must go out in one Set-Cookie header list: a second setHeader would replace the first.
    redirect(res, '/app.html', [sessionCookie({ provider: providerName, ...profile }), cookie('marfa_state', '', 0)]);
  } catch (err) {
    return html(res, 502, `<h1>Sign-in failed</h1><pre>${String(err.message).replace(/[<>&]/g, '')}</pre>`);
  }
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

function serveStatic(res, urlPath) {
  const rel = urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath).replace(/^\/+/, '');
  const full = path.join(PUBLIC_DIR, rel);
  // block path traversal
  if (!full.startsWith(PUBLIC_DIR + path.sep) && full !== path.join(PUBLIC_DIR, 'index.html')) {
    return html(res, 403, '<h1>Forbidden</h1>');
  }
  fs.readFile(full, (err, data) => {
    if (err) return html(res, 404, '<h1>Not found</h1><p><a href="/">Home</a></p>');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE_URL);
  const p = url.pathname;

  if (p === '/health') return json(res, 200, { ok: true });
  if (p === '/api/me') {
    const session = getSession(req);
    if (!session) return json(res, 401, { error: 'not signed in' });
    return json(res, 200, { provider: session.provider, name: session.name, email: session.email });
  }
  if (p === '/logout') {
    return redirect(res, '/', [cookie('marfa_session', '', 0)]);
  }
  if (p === '/auth/github') return startAuth(req, res, 'github');
  if (p === '/auth/google') return startAuth(req, res, 'google');
  if (p === '/auth/github/callback') return finishAuth(req, res, 'github', url.searchParams);
  if (p === '/auth/google/callback') return finishAuth(req, res, 'google', url.searchParams);

  // Anything else is a static file. /app.html is protected.
  if (p === '/app.html' && !getSession(req)) return redirect(res, '/');

  return serveStatic(res, p);
});

server.listen(PORT, () => {
  console.log(`MARFA server listening on ${PORT} (base ${BASE_URL})`);
});
