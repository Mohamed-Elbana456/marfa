// MARFA deploy engine.
// Downloads a public GitHub repo as a tarball, builds it, runs it on a private
// port behind this server, and streams the whole build log live.
// No npm dependencies, no Docker, no git binary required.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const dns = require('node:dns').promises;

const MAX_TARBALL = 80 * 1024 * 1024;
// Unpacked size cap: the instance has 512MB of RAM and a small disk, and a
// build must never be able to eat the whole thing.
const MAX_UNPACKED = 400 * 1024 * 1024;
const MAX_LOG_LINES = 4000;
const BUILD_TIMEOUT_MS = Number(process.env.MARFA_BUILD_TIMEOUT_MS || 6 * 60 * 1000);
const MAX_APPS = Number(process.env.MARFA_MAX_APPS || 2);
const PORT_BASE = Number(process.env.MARFA_PORT_BASE || 4100);
// A project that gets no request for this long gives its slot back, so many
// projects can be registered even though only a couple run at once.
const IDLE_MS = Number(process.env.MARFA_IDLE_MS || 10 * 60 * 1000);
const PORT_SPAN = 40;

// ---------- small data products: per-project tables and scheduled jobs ----------
const DB_LIMITS = { tables: 8, rows: 500, columns: 12, nameChars: 40, valueChars: 500 };
const CRON_LIMITS = { perProject: 5, outputChars: 4000, timeoutMs: 60 * 1000, runsKept: 10, nameChars: 40 };

// Static uploads are 10 MB per project: only the owner can upload, and a
// project that needs more than a small site is an app, which has its own cap.
const UPLOAD_LIMITS = { files: 60, bytes: 10 * 1024 * 1024, zipBytes: 12 * 1024 * 1024, appBytes: 8 * 1024 * 1024 };
// A static site is a few small files. An uploaded app brings a whole tree: a
// server script, its assets and whatever data it ships with. Static uploads
// keep the small cap so the store cannot grow quietly; apps get the archive
// cap, and only the owner can upload an app at all.
function uploadLimitFor(project) {
  const runsCode = Boolean(project && (project.startCmd || project.runFile));
  return runsCode ? UPLOAD_LIMITS.appBytes : UPLOAD_LIMITS.bytes;
}
function mbOf(bytes) { return Math.round(bytes / (1024 * 1024)); }
// Key-value store: small on purpose, it lives inside the same stored document.
const KV_LIMITS = { keys: 100, valueChars: 4096 };
// Preview projects: one per pull request, capped so the store cannot grow forever.
const MAX_PREVIEWS = Number(process.env.MARFA_MAX_PREVIEWS || 5);

// A project runs as a child process of MARFA, so it must never inherit MARFA's
// own environment: Supabase keys, OAuth secrets and tokens live there.
const CHILD_ENV_KEYS = ['PATH', 'HOME', 'LANG', 'LC_ALL', 'TZ', 'TMPDIR', 'SHELL', 'USER', 'LOGNAME'];
// A project that runs a process or a build shares this machine with MARFA and
// every other project. Until there is real isolation, only the owner and the
// accounts the owner names may do that. Everyone else gets static sites.
function execAllowedFor(store, email) {
  const who = String(email || '').toLowerCase();
  if (!who) return false;
  if (who === OWNER_EMAIL) return true;
  const list = (store && store.data && store.data.allowExec) || [];
  return list.map((e) => String(e).toLowerCase()).includes(who);
}

function childBaseEnv() {
  const out = {};
  for (const k of CHILD_ENV_KEYS) if (process.env[k] !== undefined) out[k] = process.env[k];
  return out;
}

// Minimal zip reader: central directory, stored and deflated entries. Enough
// for a site archive, no dependency and no disk write until it validates.
function unzipEntries(buf) {
  let eocd = -1;
  const floor = Math.max(0, buf.length - 66000);
  for (let i = buf.length - 22; i >= floor; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('that file is not a zip archive');
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let n = 0; n < count && off + 46 <= buf.length; n++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const method = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const localOff = buf.readUInt32LE(off + 42);
    const name = buf.toString('utf8', off + 46, off + 46 + nameLen);
    off += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue;
    if (localOff + 30 > buf.length) continue;
    const lNameLen = buf.readUInt16LE(localOff + 26);
    const lExtraLen = buf.readUInt16LE(localOff + 28);
    const start = localOff + 30 + lNameLen + lExtraLen;
    const raw = buf.subarray(start, start + compSize);
    let content = null;
    try {
      if (method === 0) content = Buffer.from(raw);
      else if (method === 8) content = zlib.inflateRawSync(raw);
    } catch (e) { content = null; }
    if (content) out.push({ path: name, content });
  }
  return out;
}

function safeRelative(input) {
  const raw = String(input || '').replace(/\\/g, '/').trim();
  if (!raw || raw.length > 200) return null;
  if (raw.startsWith('/') || /^[a-zA-Z]:/.test(raw)) return null;
  const parts = raw.split('/').filter((piece) => piece && piece !== '.');
  if (!parts.length || parts.some((piece) => piece === '..')) return null;
  if (parts[0] === '__MACOSX') return null;
  return parts.join('/');
}

const EVENT_LIMIT = 200;
const PUBLIC_DIR = path.join(__dirname, 'public');

// Every project belongs to the account that created it. This one account keeps
// the platform view: it sees every project and can act on all of them.
const OWNER_EMAIL = String(process.env.MARFA_OWNER_EMAIL || 'mohamedelbana100500@gmail.com').toLowerCase();

function dayKey(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
}
function browserOf(ua) {
  const s2 = String(ua || '');
  if (/Edg\//.test(s2)) return 'Edge';
  if (/OPR\//.test(s2)) return 'Opera';
  if (/Chrome\//.test(s2)) return 'Chrome';
  if (/Safari\//.test(s2)) return 'Safari';
  if (/Firefox\//.test(s2)) return 'Firefox';
  if (/curl|wget|node|python|bot|crawler/i.test(s2)) return 'Other';
  return 'Unknown';
}
function deviceOf(ua) {
  const s2 = String(ua || '');
  if (/iPad|Tablet/i.test(s2)) return 'Tablet';
  if (/Mobile|Android|iPhone/i.test(s2)) return 'Mobile';
  return 'Desktop';
}
function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function fieldSet(field, min, max) {
  if (!field || field === '*') return null;
  const out = new Set();
  for (const part of String(field).split(',')) {
    const step = part.match(/^\*\/(\d+)$/);
    if (step) { const n = Number(step[1]); if (!n) return null; for (let v = min; v <= max; v += n) out.add(v); continue; }
    const range = part.match(/^(\d+)-(\d+)$/);
    if (range) { for (let v = Number(range[1]); v <= Number(range[2]); v++) out.add(v); continue; }
    if (/^\d+$/.test(part)) { out.add(Number(part)); continue; }
    return null;
  }
  return out;
}
function cronMatches(expr, d) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) return false;
  const m = fieldSet(parts[0], 0, 59), h = fieldSet(parts[1], 0, 23);
  const dom = fieldSet(parts[2], 1, 31), mon = fieldSet(parts[3], 1, 12), dow = fieldSet(parts[4], 0, 6);
  if (m && !m.has(d.getMinutes())) return false;
  if (h && !h.has(d.getHours())) return false;
  if (dom && !dom.has(d.getDate())) return false;
  if (mon && !mon.has(d.getMonth() + 1)) return false;
  if (dow && !dow.has(d.getDay())) return false;
  return true;
}
function validSchedule(expr) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) return false;
  const bounds = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 6]];
  for (let i = 0; i < 5; i++) {
    const set = fieldSet(parts[i], bounds[i][0], bounds[i][1]);
    if (!set && parts[i] !== '*') return false;
  }
  return true;
}
function cleanName(value, max) {
  const name = String(value || '').trim();
  if (!/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(name)) return null;
  if (name.length > max) return null;
  return name;
}

function nowIso() { return new Date().toISOString(); }
function rid(prefix) { return `${prefix}_${crypto.randomBytes(8).toString('hex')}`; }

function slugify(input) {
  const s = String(input || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return s || `app-${crypto.randomBytes(3).toString('hex')}`;
}

// ---------- store ----------
// One JSON document. Written to disk next to the app and, when Supabase is
// configured, mirrored into a private storage bucket so it survives redeploys.

class Store {
  constructor(opts) {
    this.file = opts.file;
    this.sbUrl = (opts.supabaseUrl || '').replace(/\/+$/, '');
    this.sbKey = opts.supabaseKey || '';
    this.bucket = 'marfa-platform';
    this.object = 'platform.json';
    this.data = { version: 1, projects: [], seq: 0 };
    this.pending = null;
    this.lastSync = { at: null, ok: null, error: null, where: this.sbUrl ? 'supabase' : 'disk' };
  }

  get remote() { return Boolean(this.sbUrl && this.sbKey); }

  loadSync() {
    try {
      const raw = fs.readFileSync(this.file, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.projects)) this.data = parsed;
    } catch (err) {
      if (err.code !== 'ENOENT') console.error(`platform: cannot read ${this.file}: ${err.message}`);
    }
    return this.data;
  }

  async loadRemote() {
    if (!this.remote) { this.hydrated = true; return; }
    try {
      const res = await fetch(`${this.sbUrl}/storage/v1/object/${this.bucket}/${this.object}`, {
        headers: { apikey: this.sbKey, Authorization: `Bearer ${this.sbKey}` },
      });
      if (res.status === 404 || res.status === 400) return; // nothing stored yet
      if (!res.ok) throw new Error(`read ${res.status}`);
      const parsed = await res.json();
      if (parsed && Array.isArray(parsed.projects)) {
        // Merge: keep local deploys that are newer than the stored copy.
        this.data = parsed;
        this.lastSync = { at: nowIso(), ok: true, error: null, where: 'supabase' };
        console.log(`platform: restored ${parsed.projects.length} project(s) from supabase storage`);
      }
    } catch (err) {
      this.lastSync = { at: nowIso(), ok: false, error: String(err.message).slice(0, 200), where: 'supabase' };
      console.error(`platform: storage read failed: ${err.message}`);
    } finally {
      this.hydrated = true;
      if (this.unsaved) this.save();
    }
  }

  save() {
    const body = JSON.stringify(this.data, null, 2);
    this.unsaved = body;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, body);
      fs.renameSync(tmp, this.file);
    } catch (err) {
      console.error(`platform: cannot write ${this.file}: ${err.message}`);
    }
    if (!this.remote) return;
    // Until the stored copy has been read, a push would overwrite it with the
    // empty document this process started with.
    if (!this.hydrated) return;
    clearTimeout(this.pending);
    this.pending = setTimeout(() => { this.pushRemote(body).catch(() => {}); }, 400);
    if (this.pending.unref) this.pending.unref();
  }

  async pushRemote(body) {
    try {
      await this.ensureBucket();
      const res = await fetch(`${this.sbUrl}/storage/v1/object/${this.bucket}/${this.object}`, {
        method: 'POST',
        headers: {
          apikey: this.sbKey,
          Authorization: `Bearer ${this.sbKey}`,
          'Content-Type': 'application/json',
          'x-upsert': 'true',
        },
        body,
      });
      if (!res.ok) throw new Error(`write ${res.status} ${(await res.text().catch(() => '')).slice(0, 120)}`);
      this.lastSync = { at: nowIso(), ok: true, error: null, where: 'supabase' };
    } catch (err) {
      this.lastSync = { at: nowIso(), ok: false, error: String(err.message).slice(0, 200), where: 'supabase' };
      console.error(`platform: storage write failed: ${err.message}`);
    }
  }

  async ensureBucket() {
    if (this.bucketReady) return;
    const res = await fetch(`${this.sbUrl}/storage/v1/bucket`, {
      method: 'POST',
      headers: { apikey: this.sbKey, Authorization: `Bearer ${this.sbKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: this.bucket, name: this.bucket, public: false }),
    });
    this.bucketReady = true;
    if (!res.ok && res.status !== 400 && res.status !== 409) {
      const text = await res.text().catch(() => '');
      if (!/already exists|Duplicate/i.test(text)) throw new Error(`bucket ${res.status}`);
    }
  }
}

// ---------- github ----------

function parseRepo(input) {
  const raw = String(input || '').trim();
  const cleaned = raw.replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/+$/, '');
  let m = cleaned.match(/github\.com[/:]([\w.-]+)\/([\w.-]+)/i);
  if (!m) m = cleaned.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2] };
}

function ghHeaders(token) {
  const h = { 'User-Agent': 'marfa-deploy', Accept: 'application/vnd.github+json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

// The git smart-protocol advertisement lists every branch head with its SHA.
// It has no rate limit, unlike the REST API, and needs no git binary.
async function refsFromGitProtocol(owner, repo, token) {
  const url = `https://github.com/${owner}/${repo}/info/refs?service=git-upload-pack`;
  const res = await fetch(url, { headers: ghHeaders(token) });
  if (!res.ok) return null;
  const text = await res.text();
  const map = {};
  const re = /([0-9a-f]{40}) refs\/(heads|tags)\/([^\s\0]+)/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[2] === 'heads') map[m[3]] = m[1];
  }
  return Object.keys(map).length ? map : null;
}

// Branch or tag name -> commit SHA. Tries the git protocol first, then the API.
async function resolveCommit(owner, repo, ref, token) {
  if (/^[0-9a-f]{40}$/i.test(ref)) return { sha: ref, message: '', source: 'given' };
  try {
    const heads = await refsFromGitProtocol(owner, repo, token);
    if (heads && heads[ref]) {
      let message = '';
      try {
        const info = await ghCommit(owner, repo, heads[ref], token);
        if (info && info.message) message = info.message;
      } catch { /* the SHA is what matters */ }
      return { sha: heads[ref], message, source: 'git-protocol' };
    }
  } catch { /* fall through to the API */ }
  const info = await ghCommit(owner, repo, ref, token);
  if (info && info.sha) return { sha: info.sha, message: info.message || '', source: 'api' };
  return null;
}

async function ghCommit(owner, repo, ref, token) {
  const url = `https://api.github.com/repos/${owner}/${repo}/commits/${encodeURIComponent(ref)}`;
  const res = await fetch(url, { headers: ghHeaders(token) });
  if (res.status === 404) throw new Error(`repo or branch not found: ${owner}/${repo}@${ref}`);
  if (res.status === 403 || res.status === 429) return null; // rate limited: fall back to branch tarball
  if (!res.ok) throw new Error(`github ${res.status}`);
  const body = await res.json();
  return {
    sha: body.sha,
    message: (body.commit && body.commit.message ? body.commit.message : '').split('\n')[0].slice(0, 160),
    author: body.commit && body.commit.author ? body.commit.author.name : '',
    date: body.commit && body.commit.author ? body.commit.author.date : '',
  };
}

// Which package manager a repo asks for. A lockfile is the strongest signal; the
// packageManager field counts too, because build tools read it and call that
// manager themselves (turbo runs `pnpm run ...` even under npm).
function detectPackageManager(dir, pkg) {
  const declared = pkg && typeof pkg.packageManager === 'string'
    ? String(pkg.packageManager).split('@')[0].trim().toLowerCase() : '';
  const has = (file) => fs.existsSync(path.join(dir, file));
  if (declared === 'pnpm' || has('pnpm-lock.yaml')) return 'pnpm';
  if (declared === 'yarn' || has('yarn.lock')) return 'yarn';
  return 'npm';
}

// A Procfile is the one place a repo states how it wants to be run, so it wins
// over anything guessed from file names. Heroku-style "web: python3 server.py".
function procfileStartCmd(dir) {
  const p = path.join(dir, 'Procfile');
  if (!fs.existsSync(p)) return '';
  let text = '';
  try { text = fs.readFileSync(p, 'utf8'); } catch { return ''; }
  const line = text.split('\n').map((l) => l.trim()).find((l) => /^web\s*:/i.test(l));
  if (!line) return '';
  const cmd = line.replace(/^web\s*:/i, '').trim();
  if (!cmd) return '';
  // The sandbox has no procfile runner; the command itself is what we need.
  return cmd;
}

function pythonEntryFile(dir) {
  for (const name of ['server.py', 'main.py', 'app.py', 'wsgi.py']) {
    if (fs.existsSync(path.join(dir, name))) return name;
  }
  return '';
}

function pythonStartCmd(dir) {
  const reqPath = path.join(dir, 'requirements.txt');
  const hasReq = fs.existsSync(reqPath);
  let req = '';
  if (hasReq) { try { req = fs.readFileSync(reqPath, 'utf8'); } catch { req = ''; } }
  const entry = pythonEntryFile(dir);
  // No requirements file but a plain python entry point: stdlib-only apps like
  // that still need to run, so start the file directly.
  if (!hasReq) return entry ? `python3 -u ${entry}` : '';
  // When pip refuses a system install the packages land in .venv, so the start
  // command has to run with that interpreter or it exits on a missing module.
  const venvPy = path.join(dir, '.venv', 'bin', 'python');
  const py = fs.existsSync(venvPy) ? '.venv/bin/python' : 'python3';
  // pip --target is the last resort when neither a user install nor a venv works.
  const prefix = fs.existsSync(path.join(dir, '.deps')) && !fs.existsSync(venvPy) ? 'PYTHONPATH=.deps ' : '';
  if (fs.existsSync(path.join(dir, 'manage.py'))) return `${prefix}${py} manage.py runserver 0.0.0.0:$PORT --noreload`;
  const mod = fs.existsSync(path.join(dir, 'app.py')) ? 'app'
    : fs.existsSync(path.join(dir, 'main.py')) ? 'main'
    : fs.existsSync(path.join(dir, 'server.py')) ? 'server' : '';
  if (!mod) return '';
  if (/gunicorn/i.test(req)) return `${prefix}${py} -m gunicorn ${mod}:app -b 0.0.0.0:$PORT --workers 1 --timeout 60`;
  if (/uvicorn|fastapi/i.test(req)) return `${prefix}${py} -m uvicorn ${mod}:app --host 0.0.0.0 --port $PORT`;
  if (/flask/i.test(req)) return `${prefix}${py} -m flask --app ${mod} run --host 0.0.0.0 --port $PORT`;
  return '';
}

// Streams the archive to disk. Buffering it in memory was what took the
// instance down: one 40MB tarball plus its unpacked copy is most of 512MB.
function downloadTarballToFile(owner, repo, ref, token, destFile) {
  const headers = { 'User-Agent': 'marfa-deploy' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return new Promise((resolve, reject) => {
    let hops = 0;
    const go = (url) => {
      https.get(url, { headers }, (res) => {
        if ((res.statusCode === 301 || res.statusCode === 302) && res.headers.location) {
          res.resume();
          if (hops++ > 3) { reject(new Error('too many redirects')); return; }
          go(res.headers.location);
          return;
        }
        if (res.statusCode === 404 && ref === 'main') {
          res.resume();
          downloadTarballToFile(owner, repo, 'master', token, destFile).then(resolve, reject);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`download failed (${res.statusCode})`));
          return;
        }
        let size = 0;
        let settled = false;
        const out = fs.createWriteStream(destFile);
        res.on('data', (chunk) => {
          size += chunk.length;
          if (size > MAX_TARBALL && !settled) {
            settled = true;
            res.destroy();
            out.destroy();
            reject(new Error('repo archive is larger than 80MB'));
          }
        });
        res.on('error', (err) => { if (!settled) { settled = true; reject(err); } });
        out.on('error', (err) => { if (!settled) { settled = true; reject(err); } });
        out.on('finish', () => { if (!settled) { settled = true; resolve(size); } });
        res.pipe(out);
      }).on('error', reject);
    };
    go(`https://codeload.github.com/${owner}/${repo}/tar.gz/${ref}`);
  });
}

// gunzip to a file on disk, never into a single Buffer.
function gunzipToFile(gzFile, tarFile) {
  return new Promise((resolve, reject) => {
    const input = fs.createReadStream(gzFile);
    const gunzip = zlib.createGunzip();
    const out = fs.createWriteStream(tarFile);
    let size = 0;
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      input.destroy();
      gunzip.destroy();
      out.destroy();
      reject(err);
    };
    gunzip.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_UNPACKED) fail(new Error('the repo unpacks to more than 400MB'));
    });
    input.on('error', fail);
    gunzip.on('error', fail);
    out.on('error', fail);
    out.on('finish', () => { if (!settled) { settled = true; resolve(size); } });
    input.pipe(gunzip).pipe(out);
  });
}

// Minimal tar reader over a file on disk: regular files and directories only.
// Reads 512-byte headers and copies each file in chunks, so peak memory is one
// chunk instead of the whole archive.
function untarFile(tarFile, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const root = path.resolve(destDir);
  const total = fs.statSync(tarFile).size;
  const fd = fs.openSync(tarFile, 'r');
  const header = Buffer.alloc(512);
  const chunk = Buffer.alloc(256 * 1024);
  let pos = 0;
  let files = 0;
  let longName = null;
  try {
    while (pos + 512 <= total) {
      if (fs.readSync(fd, header, 0, 512, pos) < 512) break;
      let empty = true;
      for (let i = 0; i < 512; i += 1) if (header[i] !== 0) { empty = false; break; }
      if (empty) break;
      const name = cstr(header, 0, 100);
      const size = parseInt(cstr(header, 124, 12).trim() || '0', 8) || 0;
      const type = String.fromCharCode(header[156] || 48);
      const prefix = cstr(header, 345, 155);
      const dataStart = pos + 512;
      pos = dataStart + Math.ceil(size / 512) * 512;

      if (type === 'L') {
        const buf = Buffer.alloc(Math.min(size, 4096));
        fs.readSync(fd, buf, 0, buf.length, dataStart);
        longName = buf.toString('utf8').replace(/\0+$/, '');
        continue;
      }
      let rel = longName || (prefix ? `${prefix}/${name}` : name);
      longName = null;
      const slash = rel.indexOf('/');
      if (slash === -1) continue;
      rel = rel.slice(slash + 1);
      if (!rel) continue;
      const target = path.resolve(root, rel);
      if (!target.startsWith(root + path.sep)) continue; // traversal guard
      if (type === '5') { fs.mkdirSync(target, { recursive: true }); continue; }
      if (type !== '0' && type !== '7') continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const out = fs.openSync(target, 'w');
      let left = size;
      let at = dataStart;
      while (left > 0) {
        const want = Math.min(left, chunk.length);
        const read = fs.readSync(fd, chunk, 0, want, at);
        if (read <= 0) break;
        fs.writeSync(out, chunk, 0, read);
        left -= read;
        at += read;
      }
      fs.closeSync(out);
      files += 1;
      if (files > 8000) throw new Error('repo has more than 8000 files');
    }
  } finally {
    fs.closeSync(fd);
  }
  return files;
}

function cstr(buf, start, len) {
  let end = start;
  const limit = Math.min(start + len, buf.length);
  while (end < limit && buf[end] !== 0) end += 1;
  return buf.subarray(start, end).toString('utf8');
}

// ---------- build log bus ----------

class LogBus {
  constructor(dir) {
    this.dir = dir;
    this.buffers = new Map(); // deployId -> { lines: [], bytes: 0 }
    this.subs = new Map(); // deployId -> Set<res>
  }

  path(deployId) { return path.join(this.dir, `${deployId}.log`); }

  append(deployId, line, kind) {
    const entry = { i: 0, t: nowIso(), line, kind: kind || 'out' };
    let buf = this.buffers.get(deployId);
    if (!buf) { buf = { lines: [], bytes: 0 }; this.buffers.set(deployId, buf); }
    entry.i = buf.lines.length;
    buf.lines.push(entry);
    buf.bytes += line.length;
    while (buf.lines.length > MAX_LOG_LINES) {
      const dropped = buf.lines.shift();
      buf.bytes -= dropped.line.length;
    }
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      fs.appendFileSync(this.path(deployId), `${entry.t} ${line}\n`);
    } catch { /* log file is best effort */ }
    const subs = this.subs.get(deployId);
    if (subs) for (const res of subs) this.write(res, entry);
  }

  write(res, entry) {
    try { res.write(`data: ${JSON.stringify(entry)}\n\n`); } catch { /* client gone */ }
  }

  history(deployId) {
    const buf = this.buffers.get(deployId);
    if (buf) return buf.lines;
    try {
      const raw = fs.readFileSync(this.path(deployId), 'utf8');
      return raw.split('\n').filter(Boolean).map((line, i) => {
        const sp = line.indexOf(' ');
        return { i, t: line.slice(0, sp), line: line.slice(sp + 1), kind: 'out' };
      });
    } catch { return []; }
  }

  attach(deployId, req, res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write(': connected\n\n');
    for (const entry of this.history(deployId)) this.write(res, entry);
    let subs = this.subs.get(deployId);
    if (!subs) { subs = new Set(); this.subs.set(deployId, subs); }
    subs.add(res);
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch { /* gone */ } }, 15000);
    if (ping.unref) ping.unref();
    const done = () => {
      clearInterval(ping);
      const set = this.subs.get(deployId);
      if (set) set.delete(res);
    };
    req.on('close', done);
    res.on('close', done);
    res.on('error', done);
  }
}

// ---------- process supervision ----------

// A deploy runs as `/bin/sh -lc <cmd>`, so the app itself is a grandchild of the
// platform: killing the shell leaves the app alive and reparented to init, still
// holding its memory. Children are therefore started in their own process group
// and killed as a group.
function killGroup(child, signal) {
  if (!child || !child.pid) return;
  const sig = signal || 'SIGTERM';
  try { process.kill(-child.pid, sig); } catch { try { child.kill(sig); } catch { /* already gone */ } }
}

// Anything still running with a working directory inside builds/ belongs to a
// deploy this process does not supervise: it outlived its build directory and is
// only holding memory. Reap it. `keep` is the set of deploy ids that really are
// running right now.
function sweepOrphans(dataDir, keep) {
  const buildsDir = path.join(dataDir, 'builds') + path.sep;
  const alive = new Set(keep || []);
  let killed = 0;
  let entries = [];
  try { entries = fs.readdirSync('/proc'); } catch { return 0; }
  for (const name of entries) {
    if (!/^[0-9]+$/.test(name)) continue;
    const pid = Number(name);
    if (pid === process.pid) continue;
    let cwd = null;
    try { cwd = fs.readlinkSync('/proc/' + name + '/cwd'); } catch { continue; }
    if (!cwd || cwd.indexOf(buildsDir) !== 0) continue;
    const deployId = path.basename(cwd);
    if (alive.has(deployId)) continue;
    try { process.kill(pid, 'SIGKILL'); killed += 1; } catch { /* gone already */ }
  }
  return killed;
}

class Runner {
  constructor(store, bus, rootDir) {
    this.store = store;
    this.bus = bus;
    this.rootDir = rootDir;
    this.running = new Map(); // deployId -> { child, port, projectId, restarts, startedAt }
    this.ports = new Set();
  }

  async freePort() {
    for (let i = 0; i < PORT_SPAN; i += 1) {
      const port = PORT_BASE + i;
      if (this.ports.has(port)) continue;
      if (await portFree(port)) { this.ports.add(port); return port; }
    }
    throw new Error('no free port left on this instance');
  }

  runningCount() { return this.running.size; }

  // A background worker next to the web process: same build, no port, its own
  // log lines, stopped with the deploy.
  startWorker(project, deploy, env) {
    const key = deploy.id + '#worker';
    if (this.running.has(key)) return this.running.get(key);
    if (!deploy.workerCmd) return null;
    if (this.running.size >= MAX_APPS + 1) {
      throw new Error(`instance limit: a worker needs one more slot than the ${MAX_APPS} running apps. Stop one first.`);
    }
    const child = spawn('/bin/sh', ['-lc', deploy.workerCmd], {
      cwd: deploy.appDir,
      env: { ...childBaseEnv(), ...env, NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    });
    const rec = { child, port: null, projectId: project.id, restarts: 0, startedAt: Date.now(), stopping: false, worker: true };
    this.running.set(key, rec);
    const pipe = (stream, kind) => {
      let rest = '';
      stream.setEncoding('utf8');
      stream.on('data', (chunk) => {
        rest += chunk;
        const lines = rest.split('\n');
        rest = lines.pop();
        for (const line of lines) this.bus.append(deploy.id, `[worker] ${line.slice(0, 1800)}`, kind);
      });
      stream.on('end', () => { if (rest) this.bus.append(deploy.id, `[worker] ${rest.slice(0, 1800)}`, kind); });
    };
    pipe(child.stdout, 'out');
    pipe(child.stderr, 'err');
    child.on('exit', (code, signal) => {
      this.running.delete(key);
      this.bus.append(deploy.id, `[worker] exited (code ${code}, signal ${signal || 'none'})`, 'sys');
      try { this.onExit && this.onExit(deploy.id); } catch { /* best effort */ }
    });
    this.bus.append(deploy.id, `[worker] started: ${deploy.workerCmd}`, 'sys');
    return rec;
  }

  async stop(deployId, reason) {
    const worker = this.running.get(deployId + '#worker');
    if (worker) {
      this.running.delete(deployId + '#worker');
      worker.stopping = true;
      killGroup(worker.child, 'SIGTERM');
      setTimeout(() => killGroup(worker.child, 'SIGKILL'), 4000).unref?.();
    }
    const rec = this.running.get(deployId);
    if (!rec) return;
    this.running.delete(deployId);
    this.ports.delete(rec.port);
    rec.stopping = true;
    killGroup(rec.child, 'SIGTERM');
    setTimeout(() => killGroup(rec.child, 'SIGKILL'), 4000).unref?.();
    this.bus.append(deployId, `stopped${reason ? ` (${reason})` : ''}`, 'sys');
  }

  async start(project, deploy, env) {
    if (this.running.has(deploy.id)) return this.running.get(deploy.id);
    if (this.running.size >= MAX_APPS) {
      throw new Error(`instance limit: ${MAX_APPS} apps can run at once on this 512MB instance. Stop one first.`);
    }
    const port = await this.freePort();
    const appDir = deploy.appDir;
    // A project may bring its own compiled binary: Go, Rust, anything static for
    // linux/amd64. Uploaded files land as plain data, so the run file is made
    // executable here before the shell is asked to start it.
    if (deploy.runFile) {
      const bin = path.join(appDir, deploy.runFile);
      try { fs.chmodSync(bin, 0o755); } catch (e) { throw new Error('the run file "' + deploy.runFile + '" is not in the build'); }
    }
    const cmd = deploy.startCmd || (deploy.runFile ? './' + deploy.runFile : 'npm start');
    const childEnv = { ...childBaseEnv(), ...env, PORT: String(port), HOST: '127.0.0.1', NODE_ENV: 'production' };
    delete childEnv.MARFA_ADMIN;
    const child = spawn('/bin/sh', ['-lc', cmd], {
      cwd: appDir,
      env: childEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
      // Its own process group, so stopping the deploy can kill the app itself and
      // not just the shell that launched it.
      detached: true,
    });
    const rec = { child, port, projectId: project.id, restarts: 0, startedAt: Date.now(), stopping: false };
    this.running.set(deploy.id, rec);

    const pipe = (stream, kind) => {
      let rest = '';
      stream.setEncoding('utf8');
      stream.on('data', (chunk) => {
        rest += chunk;
        const lines = rest.split('\n');
        rest = lines.pop();
        for (const line of lines) this.bus.append(deploy.id, line.slice(0, 2000), kind);
      });
      stream.on('end', () => { if (rest) this.bus.append(deploy.id, rest.slice(0, 2000), kind); });
    };
    pipe(child.stdout, 'out');
    pipe(child.stderr, 'err');

    child.on('exit', (code, signal) => {
      const live = this.running.get(deploy.id);
      if (!live || live.child !== child) return;
      this.running.delete(deploy.id);
      this.ports.delete(port);
      const crashed = !live.stopping;
      this.bus.append(deploy.id, `process exited (code ${code}, signal ${signal || 'none'})`, crashed ? 'err' : 'sys');
      try { this.onExit && this.onExit(deploy.id); } catch { /* best effort */ }
      const proj = this.store.data.projects.find((p) => p.id === project.id);
      const dep = proj && proj.deploys.find((d) => d.id === deploy.id);
      if (crashed && dep && proj.activeDeployId === deploy.id) {
        if (proj.autoRestart !== false && live.restarts < 3) {
          dep.status = 'restarting';
          this.store.save();
          const delay = 1500 * (live.restarts + 1);
          this.bus.append(deploy.id, `auto-restart in ${Math.round(delay / 1000)}s (attempt ${live.restarts + 1}/3)`, 'sys');
          setTimeout(async () => {
            try {
              const again = await this.start(project, dep, env);
              if (again) { again.restarts = live.restarts + 1; dep.status = 'live'; this.store.save(); }
            } catch (err) {
              this.bus.append(deploy.id, `auto-restart failed: ${err.message}`, 'err');
              dep.status = 'crashed';
              this.store.save();
            }
          }, delay).unref?.();
        } else {
          dep.status = 'crashed';
          this.store.save();
        }
      }
    });

    const adopted = await waitForPort(port, child, 30000, this.ports);
    if (adopted && adopted !== port) {
      this.bus.append(deploy.id, `the app ignored PORT and opened ${adopted} itself; using that port`, 'sys');
      this.ports.delete(port);
      rec.port = adopted;
      this.ports.add(adopted);
    }
    this.bus.append(deploy.id, `app listening on 127.0.0.1:${rec.port}`, 'sys');
    return rec;
  }
}

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => s.close(() => resolve(true)));
    s.listen(port, '127.0.0.1');
  });
}

// An app that ignores $PORT and binds its own port still runs; MARFA just has
// to find out which port that was. Reads the child's process tree, then the
// listening sockets in /proc/net/tcp that belong to it.
function childListenPorts(child, reserved) {
  if (!child || !child.pid) return [];
  const pids = new Set([child.pid]);
  try {
    for (const entry of fs.readdirSync('/proc')) {
      if (!/^\d+$/.test(entry)) continue;
      let stat = '';
      try { stat = fs.readFileSync(`/proc/${entry}/stat`, 'utf8'); } catch { continue; }
      const close = stat.lastIndexOf(')');
      if (close < 0) continue;
      const fields = stat.slice(close + 2).split(' ');
      const ppid = Number(fields[1]);
      if (pids.has(ppid)) pids.add(Number(entry));
    }
  } catch { /* no procfs: fall through with the direct pid */ }
  const inodes = new Set();
  for (const pid of pids) {
    let fds = [];
    try { fds = fs.readdirSync(`/proc/${pid}/fd`); } catch { continue; }
    for (const fd of fds) {
      let link = '';
      try { link = fs.readlinkSync(`/proc/${pid}/fd/${fd}`); } catch { continue; }
      const m = link.match(/^socket:\[(\d+)\]$/);
      if (m) inodes.add(m[1]);
    }
  }
  if (!inodes.size) return [];
  const ports = new Set();
  for (const file of ['/proc/net/tcp', '/proc/net/tcp6']) {
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    for (const line of text.split('\n').slice(1)) {
      const cols = line.trim().split(/\s+/);
      if (cols.length < 10) continue;
      if (cols[3] !== '0A') continue; // LISTEN
      const inode = cols[9];
      if (!inodes.has(inode)) continue;
      const portHex = cols[1].split(':')[1];
      const port = parseInt(portHex, 16);
      if (port && !reserved.has(port)) ports.add(port);
    }
  }
  return [...ports];
}

function waitForPort(port, child, timeoutMs, reserved) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    let settled = false;
    let found = null;
    const finish = (err, adopted) => {
      if (settled) return;
      settled = true;
      if (err) reject(err); else { found = adopted || null; resolve(adopted || null); }
    };
    const tryOnce = () => {
      if (settled) return;
      const sock = net.connect(port, '127.0.0.1');
      sock.once('connect', () => { sock.destroy(); finish(); });
      sock.once('error', () => {
        sock.destroy();
        if (child.exitCode !== null) return finish(new Error(`app exited before it started listening (code ${child.exitCode})`));
        const elsewhere = childListenPorts(child, reserved || new Set());
        if (elsewhere.length) return finish(null, elsewhere[0]);
        if (Date.now() - started > timeoutMs) return finish(new Error('app did not start listening within 30s'));
        setTimeout(tryOnce, 300);
      });
    };
    child.once('exit', (code) => finish(new Error(`app exited before it started listening (code ${code})`)));
    tryOnce();
  });
}

// ---------- deploy pipeline ----------

const STATIC_OUT_DIRS = ['dist', 'build', 'out', 'public', '_site', 'site'];

class Engine {
  constructor({ store, bus, runner, dataDir, token }) {
    this.store = store;
    this.bus = bus;
    this.runner = runner;
    this.dataDir = dataDir;
    this.token = token || '';
    this.queue = Promise.resolve();
    this.busy = 0;
    // A runtime process that exits takes its in-memory log with it; keep the
    // tail in the store so the log survives the restart too.
    this.runner.onExit = (deployId) => {
      const found = this.deployOf(deployId);
      if (found) this.keepLogTail(found.deploy);
    };
  }

  log(deployId, line, kind) { this.bus.append(deployId, line, kind); }

  project(id) { return this.store.data.projects.find((p) => p.id === id) || null; }

  deployOf(id) {
    for (const p of this.store.data.projects) {
      const d = p.deploys.find((x) => x.id === id);
      if (d) return { project: p, deploy: d };
    }
    return null;
  }

  // Builds are serialized: one build at a time keeps the 512MB instance alive.
  enqueue(fn) {
    const run = this.queue.then(fn, fn);
    this.queue = run.catch(() => {});
    return run;
  }

  async run(project, opts = {}) {
    const deploy = this.createDeploy(project, opts);
    await this.enqueue(() => this.runInner(project, deploy, opts));
    return deploy;
  }

  // Returns at once with a queued deploy so the UI can open the live log
  // before the first line is written.
  startAsync(project, opts = {}) {
    const deploy = this.createDeploy(project, opts);
    this.enqueue(() => this.runInner(project, deploy, opts));
    return deploy;
  }

  createDeploy(project, opts) {
    const deploy = {
      id: rid('d'),
      projectId: project.id,
      commit: opts.commit || null,
      message: opts.message || '',
      reason: opts.reason || 'deploy',
      status: 'queued',
      startedAt: nowIso(),
      finishedAt: null,
      kind: null,
      outDir: null,
      startCmd: null,
      buildCmd: null,
      port: null,
      error: null,
      url: null,
    };
    project.deploys.unshift(deploy);
    if (project.deploys.length > 20) project.deploys.length = 20;
    this.store.save();
    return deploy;
  }

  async runInner(project, deploy, opts) {
    const dir = path.join(this.dataDir, 'builds', deploy.id);
    const log = (line, kind) => this.log(deploy.id, line, kind);
    try {
      // One build at a time (the queue sees to that), and never start one the
      // instance cannot hold: npm and a bundler want a few hundred MB.
      const mem = memoryView();
      if (mem.available && mem.available < 120 * 1024 * 1024) {
        throw new Error(`not enough memory to build right now: ${Math.round(mem.available / 1048576)}MB free on this instance. Wait for the other app to go to sleep, then deploy again.`);
      }
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });

      const parsed = parseRepo(project.repo);
      if (!parsed) throw new Error(`not a GitHub repo url: ${project.repo}`);
      const ref = opts.commit || project.branch || 'main';

      deploy.status = 'cloning';
      this.store.save();
      log(`$ fetch ${parsed.owner}/${parsed.repo}@${ref}`, 'cmd');

      let commitInfo = null;
      try {
        commitInfo = await resolveCommit(parsed.owner, parsed.repo, ref, this.token);
      } catch (err) {
        throw new Error(err.message);
      }
      if (commitInfo) {
        deploy.commit = commitInfo.sha;
        deploy.message = commitInfo.message;
        log(`commit ${commitInfo.sha.slice(0, 7)} ${commitInfo.message}`, 'sys');
      } else {
        log('could not read the commit sha; using the branch archive', 'sys');
        deploy.commit = ref;
      }

      const tarFile = path.join(dir, '.marfa-repo.tar.gz');
      const plainTar = path.join(dir, '.marfa-repo.tar');
      const tarBytes = await downloadTarballToFile(parsed.owner, parsed.repo, deploy.commit, this.token, tarFile);
      log(`downloaded ${(tarBytes / 1024).toFixed(0)}KB archive`, 'out');
      const unpacked = await gunzipToFile(tarFile, plainTar);
      log(`unpacked ${(unpacked / (1024 * 1024)).toFixed(1)}MB in memory-safe chunks`, 'out');
      const files = untarFile(plainTar, dir);
      fs.rmSync(tarFile, { force: true });
      fs.rmSync(plainTar, { force: true });
      log(`unpacked ${files} files`, 'out');

      // Say what this server actually has instead of failing on a missing binary.
      if (fs.existsSync(path.join(dir, 'go.mod'))) {
        throw new Error('this is a Go project and Go is not installed on this server. It runs Node and Python only, so nothing was deployed. Use a Node or Python project, or run Go somewhere that has the toolchain.');
      }
      let phpEntry = fs.existsSync(path.join(dir, 'composer.json'));
      if (!phpEntry) {
        try {
          phpEntry = fs.readdirSync(dir).some((f) => /\.php$/i.test(f));
        } catch { /* unreadable directory is handled later */ }
      }
      if (phpEntry) {
        throw new Error('this is a PHP project and PHP is not installed on this server. It runs Node and Python only, so nothing was deployed.');
      }
      this.store.save();

      // ----- detect what kind of app this is -----
      const pkgPath = path.join(dir, 'package.json');
      let pkg = null;
      if (fs.existsSync(pkgPath)) {
        try { pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')); } catch (err) {
          throw new Error(`package.json is not valid JSON: ${err.message}`);
        }
      }
      const scripts = (pkg && pkg.scripts) || {};
      const packageManager = pkg ? detectPackageManager(dir, pkg) : 'npm';
      const hasBuild = Boolean(project.buildCmd || scripts.build);
      const buildCmd = project.buildCmd || (scripts.build ? `${packageManager} run build` : '');
      let startCmd = project.startCmd
        || procfileStartCmd(dir)
        || (scripts.start ? 'npm start' : '')
        || (pkg && pkg.main ? `node ${pkg.main}` : '')
        || (fs.existsSync(path.join(dir, 'server.js')) ? 'node server.js' : '')
        || (fs.existsSync(path.join(dir, 'index.js')) ? 'node index.js' : '')
        || pythonStartCmd(dir)
        || (fs.existsSync(path.join(dir, 'app.py')) ? 'python3 app.py' : '');

      deploy.buildCmd = buildCmd;
      deploy.startCmd = startCmd;
      deploy.runFile = project.runFile || '';
      deploy.workerCmd = project.workerCmd || '';

      const env = { ...project.env };
      if (pkg) {
        deploy.status = 'building';
        this.store.save();
        if (packageManager !== 'npm') {
          // The image ships node and npm only. A repo that declares pnpm or yarn
          // (and any build tool that shells out to it) dies with exit 127, so put
          // the manager in the build directory and first on PATH for every child.
          log(`this repo builds with ${packageManager}; installing it into the build so the build script can find it`, 'sys');
          await this.exec(deploy, dir, `npm install --no-audit --no-fund --no-save --prefix .marfa-pm ${packageManager}@latest`, env, BUILD_TIMEOUT_MS);
          env.PATH = `${path.join(dir, '.marfa-pm', 'node_modules', '.bin')}:${process.env.PATH || '/usr/local/bin:/usr/bin:/bin'}`;
        }
        const lock = fs.existsSync(path.join(dir, 'package-lock.json'));
        const install = packageManager === 'pnpm'
          ? 'pnpm install --no-frozen-lockfile --reporter=append-only --dangerously-allow-all-builds --store-dir .pnpm-store'
          : packageManager === 'yarn'
            ? 'yarn install --production=false --non-interactive'
            : (lock ? 'npm ci --no-audit --no-fund --include=dev' : 'npm install --no-audit --no-fund --include=dev');
        try {
          await this.exec(deploy, dir, install, env, BUILD_TIMEOUT_MS);
        } catch (installErr) {
          if (installErr) {
            if (!/exited with code 127/.test(String(installErr && installErr.message))) throw installErr;
            this.log(deploy.id, 'install failed on a lifecycle script (exit 127); reinstalling clean without scripts', 'sys');
            fs.rmSync(path.join(dir, 'node_modules'), { recursive: true, force: true });
            await this.exec(deploy, dir, install + ' --ignore-scripts', env, BUILD_TIMEOUT_MS);
          }
        }
        if (hasBuild) {
          // A custom build command that starts with an install is already covered
          // by the install above, which has the lifecycle-script retry.
          const parts = String(buildCmd).split('&&').map((s) => s.trim()).filter(Boolean);
          if (parts.length && /^npm\s+(install|ci)\b/.test(parts[0])) parts.shift();
          if (parts.length) {
            const runBuild = parts.join(' && ');
            try {
              await this.exec(deploy, dir, runBuild, env, BUILD_TIMEOUT_MS);
            } catch (buildErr) {
              if (!/exited with code 127/.test(String(buildErr && buildErr.message))) throw buildErr;
              this.log(deploy.id, 'build could not find a binary (exit 127); clean install without scripts, then one retry', 'sys');
              fs.rmSync(path.join(dir, 'node_modules'), { recursive: true, force: true });
              await this.exec(deploy, dir, install + ' --ignore-scripts', env, BUILD_TIMEOUT_MS);
              await this.exec(deploy, dir, runBuild, env, BUILD_TIMEOUT_MS);
            }
          }
        }
      } else if (fs.existsSync(path.join(dir, 'requirements.txt'))) {
        deploy.status = 'building';
        this.store.save();
        const installs = [
          'python3 -m pip install --user --break-system-packages -q -r requirements.txt',
          'python3 -m venv .venv && .venv/bin/pip install -q -r requirements.txt',
          'python3 -m pip install -q --target .deps -r requirements.txt',
        ];
        let installed = false;
        let lastError = null;
        for (const [index, cmd] of installs.entries()) {
          try {
            await this.exec(deploy, dir, cmd, env, BUILD_TIMEOUT_MS);
            installed = true;
            if (index > 0) log('the packages landed somewhere the system python did not own; the start command below uses that copy', 'sys');
            break;
          } catch (err) {
            lastError = err;
            log(`pip attempt ${index + 1} failed (${String(err.message).slice(0, 120)}); trying the next way`, 'sys');
          }
        }
        if (!installed) throw lastError;
      }

      // The venv or .deps directory only exists after the install, so choose the
      // Python start command again now that we know where the packages landed.
      if (!project.startCmd && (!startCmd || /^python3\b/.test(startCmd))) {
        const pyStart = pythonStartCmd(dir);
        if (pyStart) startCmd = pyStart;
      }
      deploy.startCmd = startCmd;

      // ----- pick the output directory -----
      let outDir = project.outDir || null;
      if (!outDir) {
        outDir = '';
        if (!pkg || hasBuild) {
          for (const candidate of STATIC_OUT_DIRS) {
            if (fs.existsSync(path.join(dir, candidate, 'index.html'))) { outDir = candidate; break; }
          }
        }
        if (!outDir && fs.existsSync(path.join(dir, 'index.html'))) outDir = '.';
      } else if (!fs.existsSync(path.join(dir, outDir))) {
        throw new Error(`output directory "${outDir}" does not exist after the build`);
      }

      const needsRuntime = Boolean(startCmd) || Boolean(pkg) || Boolean(project.runFile) || Boolean(project.preDeployCmd) || Boolean(project.workerCmd) || fs.existsSync(path.join(dir, 'Procfile'));
      const actor = String((opts && opts.actor) || '').toLowerCase();
      if (needsRuntime && !execAllowedFor(this.store, project.owner) && !execAllowedFor(this.store, actor)) {
        throw new Error('الحساب ده مسموح له ينشر مواقع ثابتة بس. المشاريع اللي بتشغّل كود — سيرفر أو أمر بناء — للمالك بس دلوقتي، لأنها بتشتغل على نفس السيرفر ومفيش عزل حقيقي. لو محتاجها، اطلب من صاحب المنصة يضيف حسابك في قايمة المسموح لهم.');
      }

      const isNode = (Boolean(startCmd) || Boolean(project.runFile)) && (project.kind !== 'static');
      const staticReady = outDir !== null && fs.existsSync(path.join(dir, outDir, 'index.html'));

      if (!isNode && !staticReady) {
        throw new Error(pkg
          ? 'nothing to serve: the build produced no index.html and package.json has no start script'
          : 'nothing to serve: no index.html and no start script found');
      }

      deploy.kind = isNode ? 'node' : 'static';
      deploy.outDir = isNode ? null : outDir;
      deploy.appDir = dir;

      if (project.preDeployCmd) {
        log('pre-deploy command', 'sys');
        await this.exec(deploy, dir, project.preDeployCmd, env, BUILD_TIMEOUT_MS);
      }

      if (isNode) {
        deploy.status = 'starting';
        this.store.save();
        log(`$ ${startCmd}`, 'cmd');
        const rec = await this.runner.start(project, deploy, env);
        deploy.port = rec.port;
        if (deploy.workerCmd) this.runner.startWorker(project, deploy, env);
      }

      // success
      for (const other of project.deploys) {
        if (other.id !== deploy.id && other.status === 'live') {
          other.status = 'superseded';
          if (other.kind === 'node') await this.runner.stop(other.id, 'superseded by a newer deploy');
        }
      }
      project.activeDeployId = deploy.id;
      deploy.status = 'live';
      deploy.finishedAt = nowIso();
      deploy.url = `/p/${project.slug}/`;
      this.store.save();
      try { addEvent('deploy_ok', project, 'deployed ' + String(deploy.commit || '').slice(0, 7) + ' and went live'); } catch (e) { /* best effort */ }
      log(`live at ${deploy.url}`, 'sys');
      log(`build finished in ${Math.round((Date.now() - Date.parse(deploy.startedAt)) / 1000)}s`, 'sys');
      this.keepLogTail(deploy);
      this.cleanup(project, deploy);
      return deploy;
    } catch (err) {
      deploy.status = 'failed';
      try { addEvent('deploy_failed', project, String(deploy.error || 'the build failed').slice(0, 160)); } catch (e) { /* best effort */ }
      deploy.error = String(err.message || err).slice(0, 400);
      deploy.finishedAt = nowIso();
      this.store.save();
      log(`build failed: ${deploy.error}`, 'err');
      this.keepLogTail(deploy);
      return deploy;
    }
  }

  // The container disk is not persistent, so the last lines of every deploy go
  // into the store as well. A restart of MARFA itself then still shows the log.
  keepLogTail(deploy) {
    try {
      const tail = this.bus.history(deploy.id).slice(-150).map((l) => `${l.t} ${l.line}`);
      if (!tail.length) return;
      deploy.logTail = tail;
      deploy.logTailAt = nowIso();
      this.store.save();
    } catch { /* best effort */ }
  }

  exec(deploy, cwd, cmd, env, timeoutMs) {
    return new Promise((resolve, reject) => {
      this.log(deploy.id, `$ ${cmd}`, 'cmd');
      const child = spawn('/bin/sh', ['-lc', cmd], {
        cwd,
        env: { ...childBaseEnv(), ...env, CI: '1', NODE_ENV: 'development', npm_config_fund: 'false', npm_config_audit: 'false' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      const timer = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch { /* gone */ }
        reject(new Error(`${cmd} timed out after ${Math.round(timeoutMs / 1000)}s`));
      }, timeoutMs);
      if (timer.unref) timer.unref();
      const pipe = (stream, kind) => {
        let rest = '';
        stream.setEncoding('utf8');
        stream.on('data', (chunk) => {
          rest += chunk;
          const lines = rest.split('\n');
          rest = lines.pop();
          for (const line of lines) this.log(deploy.id, line.slice(0, 2000), kind);
        });
        stream.on('end', () => { if (rest) this.log(deploy.id, rest.slice(0, 2000), kind); });
      };
      pipe(child.stdout, 'out');
      pipe(child.stderr, 'err');
      child.on('error', (err) => { clearTimeout(timer); reject(err); });
      child.on('exit', (code, signal) => {
        clearTimeout(timer);
        if (code === 0) return resolve();
        reject(new Error(`${cmd} exited with code ${code}${signal ? ` (${signal})` : ''}`));
      });
    });
  }

  // Keep the last three builds, drop the rest so the small disk does not fill.
  cleanup(project, deploy) {
    const keep = new Set(project.deploys.slice(0, 3).map((d) => d.id));
    const buildsDir = path.join(this.dataDir, 'builds');
    fs.readdir(buildsDir, { withFileTypes: true }, (err, entries) => {
      if (err) return;
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        if (keep.has(entry.name)) continue;
        if (entry.name === deploy.id) continue;
        const running = this.runner.running.has(entry.name);
        if (running) continue;
        this.bus.buffers.delete(entry.name);
        fs.rm(path.join(buildsDir, entry.name), { recursive: true, force: true }, () => {});
      }
      // A build directory that is gone cannot have a live app: kill anything still
      // running inside it before the next build starts.
      try { sweepOrphans(this.dataDir, [...this.runner.running.keys()].map((k) => String(k).split('#')[0])); } catch { /* best effort */ }
    });
  }
}

// ---------- reverse proxy ----------

function proxyTo(port, req, res, targetPath) {
  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;
  headers['x-forwarded-host'] = req.headers['x-forwarded-host'] || req.headers.host || '';
  headers['x-forwarded-proto'] = 'https';
  const opts = { host: '127.0.0.1', port, path: targetPath || '/', method: req.method, headers };
  const upstream = http.request(opts, (up) => {
    const out = { ...up.headers };
    delete out.connection;
    delete out['transfer-encoding'];
    res.writeHead(up.statusCode || 502, out);
    up.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>502</h1><p>The app is not answering on its port. Check the deploy log.</p>');
    } else {
      res.end();
    }
  });
  req.pipe(upstream);
}

const SERVE_MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf', '.wasm': 'application/wasm', '.map': 'application/json; charset=utf-8',
};

function notFoundPage() {
  return [
    "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">",
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">",
    "<title>404 - الصفحة مش موجودة / Page not found</title><style>",
    ":root{color-scheme:light dark}",
    "body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFFFFF;color:#111111;",
    "font-family:Inter,system-ui,-apple-system,\"Segoe UI\",sans-serif;padding:24px}",
    ".card{width:min(520px,100%);background:#F4F4F5;border:1px solid #E5E5E5;border-radius:12px;padding:28px}",
    ".code{font-family:\"JetBrains Mono\",ui-monospace,monospace;font-size:13px;color:#52525B;letter-spacing:.08em}",
    "h1{font-size:22px;font-weight:600;margin:10px 0 8px}",
    "p{margin:0 0 6px;color:#52525B;line-height:1.7;font-size:14px}",
    ".en{direction:ltr;text-align:left;margin-top:14px;padding-top:14px;border-top:1px solid #E5E5E5}",
    "a.btn{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 18px;margin-top:18px;",
    "border-radius:8px;background:#111111;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:500}",
    "@media (prefers-color-scheme:dark){body{background:#0A0A0A;color:#FFFFFF}",
    ".card{background:#171717;border-color:#262626}.code,p{color:#A1A1AA}",
    ".en{border-color:#262626}a.btn{background:#FFFFFF;color:#0A0A0A}}",
    "</style></head><body><div class=\"card\">",
    "<div class=\"code\">404</div>",
    "<h1>الصفحة مش موجودة في النشر ده</h1>",
    "<p>الرابط اللي فتحته مش موجود في النسخة اللي شغالة دلوقتي. يمكن الرابط قديم، أو الملف اتشال في نشر أحدث.</p>",
    "<div class=\"en\"><h1>Page not found</h1>",
    "<p>This address is not part of the deploy that is live right now. The link may be old, or the file was removed in a newer deploy.</p></div>",
    "<a class=\"btn\" href=\"/\">ارجع للموقع · Back to marfa</a>",
    "</div></body></html>"
  ].join("");
}

async function putUploadObject(store, deployId, files) {
  if (!store || !store.remote) return false;
  try {
    await store.ensureBucket();
    const body = JSON.stringify({ files: files.map((f) => ({ path: f.path, data: f.content.toString("base64") })) });
    const res = await fetch(store.sbUrl + "/storage/v1/object/" + store.bucket + "/uploads/" + deployId + ".json", {
      method: "POST",
      headers: { apikey: store.sbKey, Authorization: "Bearer " + store.sbKey, "Content-Type": "application/json", "x-upsert": "true" },
      body,
    });
    if (!res.ok) { const t = await res.text().catch(() => ''); globalThis.__uploadStoreError = 'store ' + res.status + ' ' + t.slice(0, 180); return false; }
    return true;
  } catch (err) { globalThis.__uploadStoreError = String(err.message).slice(0, 180); return false; }
}

async function restoreUploadObject(store, dataDir, deploy) {
  if (!store || !store.remote) return false;
  try {
    const res = await fetch(store.sbUrl + "/storage/v1/object/" + store.bucket + "/uploads/" + deploy.id + ".json", {
      headers: { apikey: store.sbKey, Authorization: "Bearer " + store.sbKey },
    });
    if (!res.ok) return false;
    const parsed = await res.json();
    const files = Array.isArray(parsed.files) ? parsed.files : [];
    if (!files.length) return false;
    const dir = path.join(dataDir, "builds", deploy.id);
    fs.mkdirSync(dir, { recursive: true });
    for (const file of files) {
      const rel = safeRelative(file.path);
      if (!rel) continue;
      const target = path.join(dir, rel);
      if (!target.startsWith(dir + path.sep)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, Buffer.from(String(file.data || ""), "base64"));
    }
    return true;
  } catch (err) { return false; }
}

function serveFrom(baseDir, urlPath, res, prefix) {
  let rel;
  try { rel = decodeURIComponent(urlPath.split('?')[0]); } catch { rel = urlPath; }
  rel = rel.replace(/^\/+/, '');
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  const full = path.resolve(baseDir, rel);
  const root = path.resolve(baseDir);
  if (!full.startsWith(root + path.sep) && full !== root) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('forbidden');
    return;
  }
  fs.stat(full, (err, stat) => {
    if (!err && stat.isDirectory()) return serveFrom(baseDir, `${rel.replace(/\/?$/, '')}/index.html`, res, prefix);
    if (err || !stat.isFile()) {
      if (!path.extname(rel)) return serveFrom(baseDir, 'index.html', res, prefix);
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFoundPage());
      return;
    }
    const ext = path.extname(full).toLowerCase();
    if (ext === '.html' && prefix) {
      // A built app usually references /assets/... from the origin root, which
      // would 404 under /p/<slug>/. Point those at the project's own prefix.
      let html = '';
      try { html = fs.readFileSync(full, 'utf8'); } catch { html = ''; }
      const fixed = html.replace(/(\s(?:src|href)=)(["'])\//g, '$1$2' + prefix + '/');
      const buf = Buffer.from(fixed, 'utf8');
      res.writeHead(200, { 'Content-Type': SERVE_MIME['.html'], 'Content-Length': buf.length, 'Cache-Control': 'no-cache' });
      res.end(buf);
      return;
    }
    res.writeHead(200, {
      'Content-Type': SERVE_MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=60',
    });
    fs.createReadStream(full).pipe(res);
  });
}

// ---------- platform ----------

// The container's own memory limit, not the host's: on a 512MB instance
// os.totalmem() reports the machine and would look like a lie.
function memoryView() {
  const os = require('node:os');
  const read = (file) => {
    try { return fs.readFileSync(file, 'utf8').trim(); } catch { return null; }
  };
  let limit = null;
  const v2 = read('/sys/fs/cgroup/memory.max');
  if (v2 && v2 !== 'max') limit = Number(v2);
  if (!limit) {
    const v1 = read('/sys/fs/cgroup/memory/memory.limit_in_bytes');
    const n = v1 ? Number(v1) : 0;
    if (n > 0 && n < 1e15) limit = n;
  }
  let used = null;
  const cur = read('/sys/fs/cgroup/memory.current') || read('/sys/fs/cgroup/memory/memory.usage_in_bytes');
  if (cur) used = Number(cur);
  if (limit && used) {
    return { limit, used, available: Math.max(0, limit - used), total: limit, source: 'cgroup' };
  }
  const available = typeof os.availableMemory === 'function' ? os.availableMemory() : os.freemem();
  return { limit: null, used: null, available, total: os.totalmem(), source: 'host' };
}

module.exports = function createPlatform(opts) {
  const rootDir = opts.rootDir;
  const getSession = opts.getSession;
  const dataDir = path.join(rootDir, 'data');
  const store = new Store({
    file: path.join(dataDir, 'platform.json'),
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
  store.loadSync();
  const bus = new LogBus(path.join(dataDir, 'logs'));
  const runner = new Runner(store, bus, rootDir);
  // A platform restart starts with nothing running, so any process still sitting in
  // a builds directory is a leftover from before the restart.
  try {
    const reaped = sweepOrphans(dataDir, []);
    if (reaped) console.log('[runner] reaped ' + reaped + ' orphaned app process(es) at startup');
  } catch (err) { console.error('[runner] orphan sweep failed: ' + err.message); }
  const engine = new Engine({ store, bus, runner, dataDir, token: process.env.GITHUB_TOKEN || '' });

  // A GitHub token the user granted once through OAuth, kept per account in the
  // same store as the projects so it survives a restart.
  function setGithubToken(email, data) {
    if (!email) throw new Error('no account for this connection');
    store.data.connections = store.data.connections || {};
    store.data.connections[email] = { ...data, at: nowIso() };
    store.save();
    return { login: data.login || '', scope: data.scope || '' };
  }
  function getGithubToken(email) {
    const all = store.data.connections || {};
    return (email && all[email]) || null;
  }
  function githubTokenFor(session) {
    const own = getGithubToken(session && session.email);
    return (own && own.token) || process.env.GITHUB_TOKEN || '';
  }
  const startedAt = Date.now();
  const lastHit = new Map(); // deployId -> ms of the last request it served
  const touch = (deployId) => lastHit.set(deployId, Date.now());

  // Nothing that was running before this process started is running now: the
  // child processes died with the old container. Mark them once the stored
  // copy is in memory, never before, or the restore would overwrite the marks.
  function markStaleDeploys() {
    for (const project of store.data.projects) {
      for (const deploy of project.deploys) {
        if (deploy.status === 'live' || deploy.status === 'restarting' || deploy.status === 'starting') {
          deploy.status = 'stopped';
          deploy.error = 'the instance restarted; press Deploy to bring it back';
        } else if (deploy.status === 'queued' || deploy.status === 'cloning' || deploy.status === 'building') {
          // A build cannot survive the process that was running it: without this
          // it sits at "building" forever and the project looks stuck.
          deploy.status = 'failed';
          deploy.error = 'the instance restarted while this build was running; press Deploy again';
          deploy.finishedAt = nowIso();
        }
      }
    }
  }
  const ready = store.loadRemote().then(() => {
    // Whatever was live when the old container died comes back on its own,
    // before anyone visits. A visitor must never be what triggers a rebuild.
    const wasLive = [];
    for (const project of store.data.projects) {
      for (const deploy of project.deploys) {
        if (project.activeDeployId === deploy.id
          && ['live', 'restarting', 'starting'].includes(deploy.status)
          && deploy.commit && /^[0-9a-f]{7,40}$/i.test(deploy.commit)) {
          wasLive.push({ project, deploy });
        }
      }
    }
    markStaleDeploys();
    store.save();
    if (!wasLive.length) return;
    console.log(`platform: bringing ${wasLive.length} project(s) back after the restart`);
    (async () => {
      for (const item of wasLive) {
        bus.append(item.deploy.id, 'boot: rebuilding this project because the instance restarted', 'sys');
        try {
          const rebuilt = await engine.run(item.project, {
            commit: item.deploy.commit,
            message: item.deploy.message,
            reason: 'boot rebuild',
          });
          bus.append(item.deploy.id, `boot: ${rebuilt.status}`, 'sys');
        } catch (err) {
          bus.append(item.deploy.id, `boot rebuild failed: ${String(err.message).slice(0, 200)}`, 'err');
        }
      }
    })();
  });

  // Put idle apps to sleep. Their build stays on disk, so the next request
  // starts them again instead of rebuilding.
  const sweeper = setInterval(async () => {
    for (const [deployId, rec] of [...runner.running.entries()]) {
      const last = lastHit.get(deployId) || rec.startedAt;
      if (Date.now() - last < IDLE_MS) continue;
      await runner.stop(deployId, 'asleep');
      const found = engine.deployOf(deployId);
      if (found && found.project.activeDeployId === deployId) {
        found.deploy.status = 'asleep';
        store.save();
        bus.append(deployId, `asleep: no request for ${Math.round(IDLE_MS / 60000)} min`, 'sys');
      }
    }
  }, Math.min(30000, Math.max(2000, IDLE_MS / 2)));
  if (sweeper.unref) sweeper.unref();

  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  }

  function readBody(req, limitBytes) {
    const limit = Number(limitBytes) || 200 * 1024;
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      let over = false;
      let rejected = false;
      const fail = (err) => {
        if (rejected) return;
        rejected = true;
        reject(err);
      };
      req.on('data', (c) => {
        size += c.length;
        if (size > limit) {
          // Keep draining so the client can still read the 413 we send, but stop
          // keeping the bytes. A body three times over the cap is cut off.
          over = true;
          chunks.length = 0;
          if (size > limit * 3) { req.destroy(); fail(new Error('body too large')); }
          return;
        }
        chunks.push(c);
      });
      req.on('end', () => {
        if (over) { fail(new Error('body too large')); return; }
        try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { fail(new Error('bad json')); }
      });
      req.on('error', reject);
    });
  }

  function projectView(project) {
    return {
      id: project.id,
      slug: project.slug,
      name: project.name,
      repo: project.repo,
      branch: project.branch,
      kind: project.kind || 'auto',
      buildCmd: project.buildCmd || '',
      startCmd: project.startCmd || '',
      runFile: project.runFile || '',
      preDeployCmd: project.preDeployCmd || '',
      workerCmd: project.workerCmd || '',
      hookUrl: project.hookSecret ? `/api/hooks/deploy/${project.id}/${project.hookSecret}` : '',
      previews: (project.previews || []).map((x) => ({ number: x.number, projectId: x.projectId, branch: x.branch })),
      previewOf: project.previewOf || '',
      outDir: project.outDir || '',
      autoRestart: project.autoRestart !== false,
      env: project.env || {},
      activeDeployId: project.activeDeployId,
      createdAt: project.createdAt,
      deploys: project.deploys.map((d) => ({
        logLines: Array.isArray(d.logTail) ? d.logTail.length : 0,
        id: d.id, commit: d.commit, message: d.message, status: d.status, reason: d.reason,
        kind: d.kind, startedAt: d.startedAt, finishedAt: d.finishedAt, error: d.error,
        url: d.url, port: d.port, running: runner.running.has(d.id),
      })),
      owner: project.owner || '',
      url: project.slug ? `/p/${project.slug}/` : null,
      running: project.deploys.some((d) => runner.running.has(d.id)),
      domains: project.domains || [],
      tables: (project.tables || []).map((t) => ({ id: t.id, name: t.name, columns: t.columns || [], rowCount: (t.rows || []).length })),
      crons: (project.crons || []).map((c) => ({
        id: c.id, name: c.name, schedule: c.schedule, command: c.command,
        enabled: c.enabled !== false, lastRunAt: c.lastRunAt || null, lastStatus: c.lastStatus || null,
        lastOutput: (c.runs && c.runs[0] && c.runs[0].output) || '', runs: (c.runs || []).slice(0, CRON_LIMITS.runsKept),
      })),
    };
  }

  // ---------- scheduled jobs: real child processes, real output ----------
  function runCron(project, cron, trigger) {
    const startedAt = nowIso();
    const runId = rid('r');
    const dir = path.join(dataDir, 'crons', cron.id);
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { /* exists */ }
    return new Promise((resolve) => {
      let out = '';
      const keep = (chunk) => {
        out += chunk.toString();
        if (out.length > CRON_LIMITS.outputChars) out = out.slice(-CRON_LIMITS.outputChars);
      };
      const record = (code, status) => {
        const run = {
          id: runId, at: startedAt, trigger, status,
          code: typeof code === 'number' ? code : null,
          output: out.slice(-CRON_LIMITS.outputChars),
          ms: Date.now() - new Date(startedAt).getTime(),
        };
        cron.runs = [run].concat(cron.runs || []).slice(0, CRON_LIMITS.runsKept);
        cron.lastRunAt = run.at;
        cron.lastStatus = run.status;
        store.save();
        resolve(run);
      };
      let child;
      try {
        child = spawn('/bin/sh', ['-c', cron.command], {
          cwd: dir,
          env: Object.assign(childBaseEnv(), project.env || {}),
        });
      } catch (err) {
        keep('could not start: ' + String(err.message).slice(0, 200));
        record(1, 'failed');
        return;
      }
      child.stdout.on('data', keep);
      child.stderr.on('data', keep);
      const timer = setTimeout(() => {
        keep('\n[stopped after ' + Math.round(CRON_LIMITS.timeoutMs / 1000) + 's]');
        try { child.kill('SIGKILL'); } catch (e) { /* gone */ }
      }, CRON_LIMITS.timeoutMs);
      child.on('close', (code) => {
        clearTimeout(timer);
        record(code, code === 0 ? 'ok' : 'failed');
      });
      child.on('error', (err) => {
        clearTimeout(timer);
        keep('\n' + String(err.message).slice(0, 200));
        record(1, 'failed');
      });
    });
  }

  function cronTick() {
    const now = new Date();
    const key = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate() + 'T' + now.getHours() + ':' + now.getMinutes();
    let changed = false;
    for (const project of store.data.projects) {
      for (const cron of project.crons || []) {
        if (cron.enabled === false) continue;
        if (cron.lastMinuteKey === key) continue;
        if (!cronMatches(cron.schedule, now)) continue;
        cron.lastMinuteKey = key;
        changed = true;
        runCron(project, cron, 'schedule').catch((err) => console.error('cron failed', err.message));
      }
    }
    if (changed) store.save();
  }
  const cronTimer = setInterval(cronTick, 20000);
  if (cronTimer.unref) cronTimer.unref();

  // When an owner deletes an account, its projects move to the owner instead of
  // being stranded under an address that no longer exists.
  function transferProjects(fromEmail, toEmail) {
    ensureShape();
    const from = String(fromEmail || '').toLowerCase();
    const to = String(toEmail || '').toLowerCase();
    if (!from || !to) return 0;
    let moved = 0;
    for (const p of store.data.projects) {
      if (String(p.owner || '').toLowerCase() === from) { p.owner = to; moved += 1; }
    }
    if (moved) store.save();
    return moved;
  }

  // One preview project per pull request, created from the parent project's repo
  // and branch, capped per account so the store cannot grow without bound.
  async function ensurePreview(parent, number, headBranch, meta) {
    parent.previews = parent.previews || [];
    const existing = parent.previews.find((x) => x.number === number);
    if (existing) {
      const project = engine.project(existing.projectId);
      if (project) {
        project.branch = headBranch;
        store.save();
        const deploy = engine.startAsync(project, { reason: `preview update for PR #${number}`, actor: parent.owner || '' });
        return { project, deployId: deploy.id };
      }
    }
    const ownerCount = store.data.projects.filter((x) => String(x.owner || '').toLowerCase() === String(parent.owner || '').toLowerCase() && x.previewOf).length;
    if (ownerCount >= MAX_PREVIEWS) {
      return { error: `عندك ${MAX_PREVIEWS} نسخ معاينة شغالة بالفعل. اقفل واحدة منهم الأول أو احذفها من إعدادات المشروع.`, status: 400 };
    }
    let slug = slugify(`${parent.slug}-pr${number}`);
    if (!slug) slug = `preview-pr${number}`;
    if (store.data.projects.some((x) => x.slug === slug)) slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
    const project = {
      id: rid('p'), slug, name: `${parent.name} PR #${number}`.slice(0, 60),
      repo: parent.repo, branch: headBranch, kind: parent.kind || 'auto',
      buildCmd: parent.buildCmd || '', startCmd: parent.startCmd || '',
      preDeployCmd: parent.preDeployCmd || '', workerCmd: parent.workerCmd || '',
      outDir: parent.outDir || '', autoRestart: true, env: { ...(parent.env || {}) },
      owner: parent.owner || '', createdAt: nowIso(), activeDeployId: null, deploys: [],
      previewOf: parent.id, previewNumber: number, previewTitle: (meta && meta.title) || '',
    };
    store.data.projects.unshift(project);
    parent.previews.push({ number, projectId: project.id, branch: headBranch, createdAt: nowIso() });
    store.save();
    try { addEvent('preview_created', project, `preview for PR #${number}`); } catch (e) { /* best effort */ }
    const deploy = engine.startAsync(project, { reason: `preview for PR #${number}`, actor: parent.owner || '' });
    return { project, deployId: deploy.id };
  }

  async function deletePreview(parent, entry) {
    const project = engine.project(entry.projectId);
    parent.previews = (parent.previews || []).filter((x) => x.number !== entry.number);
    if (project) {
      for (const d of project.deploys || []) { try { await runner.stop(d.id, 'preview closed'); } catch (e) { /* gone */ } }
      store.data.projects = store.data.projects.filter((x) => x.id !== project.id);
      try { addEvent('preview_deleted', project, `preview for PR #${entry.number} removed`); } catch (e) { /* best effort */ }
    }
    store.save();
    return true;
  }

  function ensureShape() {
    store.data.events = store.data.events || [];
    store.data.feedback = store.data.feedback || [];
    store.data.tokens = store.data.tokens || [];
    store.data.metrics = store.data.metrics || {};
    store.data.projects = store.data.projects || [];
    store.data.kv = store.data.kv || {};
    store.data.allowExec = store.data.allowExec || [];
    // Projects made before ownership existed belong to the platform account.
    let claimed = false;
    for (const p of store.data.projects) {
      if (!p.owner) { p.owner = OWNER_EMAIL; claimed = true; }
    }
    if (claimed) store.save();
  }
  ensureShape();

  function addEvent(kind, project, message) {
    ensureShape();
    store.data.events.unshift({
      id: rid('e'), at: nowIso(), kind,
      projectId: project ? project.id : null,
      projectName: project ? project.name : null,
      message: String(message || '').slice(0, 240),
    });
    store.data.events = store.data.events.slice(0, EVENT_LIMIT);
    store.save();
  }

  // Real request accounting for the project traffic we serve ourselves.
  let metricsDirty = false;
  const metricsTimer = setInterval(() => {
    if (!metricsDirty) return;
    metricsDirty = false;
    try { store.save(); } catch (e) { /* keep going */ }
  }, 15000);
  if (metricsTimer.unref) metricsTimer.unref();

  function recordHit(project, req, status, bytes) {
    ensureShape();
    const day = dayKey();
    const bucket = store.data.metrics[day] || (store.data.metrics[day] = {});
    const m = bucket[project.id] || (bucket[project.id] = {
      requests: 0, bytes: 0, ok: 0, errors: 0, paths: {}, browsers: {}, devices: {}, countries: {},
    });
    m.requests += 1;
    m.bytes += bytes || 0;
    if (status >= 400) m.errors += 1; else m.ok += 1;
    const path = String(req.url || '/').split('?')[0].slice(0, 80);
    m.paths[path] = (m.paths[path] || 0) + 1;
    const ua = req.headers['user-agent'];
    const b = browserOf(ua);
    m.browsers[b] = (m.browsers[b] || 0) + 1;
    const dv = deviceOf(ua);
    m.devices[dv] = (m.devices[dv] || 0) + 1;
    const country = req.headers['cf-ipcountry'] || req.headers['x-vercel-ip-country'] || '';
    const key = country ? String(country).toUpperCase().slice(0, 2) : 'Unknown';
    m.countries[key] = (m.countries[key] || 0) + 1;
    // keep the store from growing without bound
    const days = Object.keys(store.data.metrics).sort();
    while (days.length > 30) delete store.data.metrics[days.shift()];
    metricsDirty = true;
  }

  function metricsFor(projectId, fromDay, toDay) {
    ensureShape();
    const out = { requests: 0, bytes: 0, ok: 0, errors: 0, paths: {}, browsers: {}, devices: {}, countries: {}, days: [] };
    const days = Object.keys(store.data.metrics).sort();
    for (const day of days) {
      if (fromDay && day < fromDay) continue;
      if (toDay && day > toDay) continue;
      const m = store.data.metrics[day][projectId];
      if (!m) continue;
      out.days.push({ day, requests: m.requests, errors: m.errors, bytes: m.bytes });
      out.requests += m.requests; out.bytes += m.bytes; out.ok += m.ok; out.errors += m.errors;
      for (const k of ['paths', 'browsers', 'devices', 'countries']) {
        for (const key of Object.keys(m[k] || {})) out[k][key] = (out[k][key] || 0) + m[k][key];
      }
    }
    return out;
  }

  function tokenFromRequest(req) {
    ensureShape();
    const header = String(req.headers.authorization || '');
    const raw = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!raw) return null;
    const hash = hashToken(raw);
    const token = store.data.tokens.find((t) => t.hash === hash);
    if (!token) return null;
    token.lastUsedAt = nowIso();
    store.save();
    return token;
  }

  function appHost() {
    try { return new URL(process.env.BASE_URL || 'https://marfa.onrender.com').host.toLowerCase(); }
    catch { return 'marfa.onrender.com'; }
  }

  // A domain is active when its DNS points at this app: either a CNAME to the
  // app host, or an A record that matches one of the app host's addresses.
  async function checkDomain(host) {
    const target = appHost();
    try {
      const cnames = await dns.resolveCname(host).catch(() => []);
      if (cnames.some((c) => String(c).toLowerCase().replace(/\.$/, '') === target)) {
        return { ok: true, note: 'CNAME points at ' + target };
      }
      const [mine, theirs] = await Promise.all([
        dns.resolve4(target).catch(() => []),
        dns.resolve4(host).catch(() => []),
      ]);
      const shared = theirs.filter((ip) => mine.includes(ip));
      if (shared.length) return { ok: true, note: 'A record matches ' + target };
      if (!theirs.length && !cnames.length) return { ok: false, note: 'no DNS record yet for ' + host };
      return { ok: false, note: 'DNS does not point at ' + target + ' yet' };
    } catch (err) {
      return { ok: false, note: String(err.message).slice(0, 160) };
    }
  }

  function projectForHost(host) {
    const wanted = String(host || '').toLowerCase().split(':')[0];
    if (!wanted || wanted === appHost()) return null;
    for (const project of store.data.projects) {
      if ((project.domains || []).some((d) => d.host === wanted && d.status === 'active')) return project;
    }
    return null;
  }

  function readRawBody(req, limit) {
    return new Promise((resolve) => {
      const chunks = [];
      let size = 0;
      let over = false;
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > limit) { over = true; req.destroy(); resolve(null); return; }
        chunks.push(chunk);
      });
      req.on('end', () => { if (!over) resolve(Buffer.concat(chunks)); });
      req.on('error', () => resolve(null));
    });
  }

  function systemView() {
    let disk = null;
    try {
      const st = fs.statfsSync(dataDir);
      disk = { total: st.blocks * st.bsize, free: st.bavail * st.bsize };
    } catch { disk = null; }
    return {
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      node: process.version,
      memory: memoryView(),
      rss: process.memoryUsage().rss,
      disk,
      runningApps: runner.running.size,
      maxApps: MAX_APPS,
      store: { where: store.lastSync.where, remote: store.remote, lastSync: store.lastSync },
      tokenConfigured: Boolean(process.env.GITHUB_TOKEN),
      projects: store.data.projects.length,
      region: process.env.RENDER_REGION || process.env.MARFA_REGION || 'render-default',
      host: appHost(),
    };
  }

  // The static upload path, shared by the drop zone and the Drive import so
  // both produce exactly the same deploy record.
  async function deployStaticEntries(project, entries, message, actor) {
    let total = 0;
    const clean = [];
    const cap = uploadLimitFor(project);
    for (const entry of entries) {
      const rel = safeRelative(entry.path);
      if (!rel) continue;
      total += entry.content.length;
      if (total > cap) {
        const err = new Error('the upload is larger than ' + mbOf(cap) + ' MB');
        err.status = 413;
        throw err;
      }
      clean.push({ path: rel, content: entry.content });
    }
    if (!clean.length) {
      const err = new Error('no usable files in that upload');
      err.status = 400;
      throw err;
    }
    const heads = new Set(clean.map((f) => f.path.split('/')[0]));
    const nested = clean.every((f) => f.path.indexOf('/') > 0);
    if (nested && heads.size === 1) {
      const head = clean[0].path.split('/')[0];
      for (const file of clean) file.path = file.path.slice(head.length + 1);
    }
    // An upload with a start command is an app, not a static site: it brings its
    // own entry point and serves its own index.html.
    const runs = Boolean(project.startCmd || project.runFile);
    if (!runs && !clean.some((f) => /^index\.html?$/i.test(f.path))) {
      const err = new Error('the site needs an index.html at the top level');
      err.status = 400;
      throw err;
    }
    if (runs && !execAllowedFor(store, project.owner) && !execAllowedFor(store, actor)) {
      const err = new Error('الحساب ده مسموح له ينشر مواقع ثابتة بس. المشاريع اللي بتشغّل كود — سيرفر أو أمر بناء — للمالك بس دلوقتي، لأنها بتشتغل على نفس السيرفر ومفيش عزل حقيقي.');
      err.status = 403;
      throw err;
    }
    const deployId = rid('d');
    const dir = path.join(dataDir, 'builds', deployId);
    fs.mkdirSync(dir, { recursive: true });
    for (const file of clean) {
      const target = path.join(dir, file.path);
      if (!target.startsWith(dir + path.sep)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, file.content);
    }
    const kept = await putUploadObject(store, deployId, clean);
    const deploy = {
      id: deployId, commit: null, message: message || ('uploaded ' + clean.length + ' file' + (clean.length === 1 ? '' : 's')),
      status: 'live', reason: runs ? 'uploaded app' : 'static upload', kind: runs ? 'node' : 'static',
      startedAt: nowIso(), finishedAt: nowIso(), error: null,
      url: '/p/' + project.slug + '/', port: null, outDir: '', remote: kept,
      startCmd: runs ? project.startCmd : '', runFile: runs ? (project.runFile || '') : '', appDir: runs ? dir : '',
    };
    if (runs) {
      deploy.status = 'starting';
      project.deploys.unshift(deploy);
      project.activeDeployId = deploy.id;
      store.save();
      try {
        const rec = await runner.start(project, deploy, { ...(project.env || {}) });
        deploy.port = rec.port;
        deploy.status = 'live';
        deploy.finishedAt = nowIso();
        bus.append(deploy.id, `app listening on 127.0.0.1:${rec.port}`, 'sys');
        bus.append(deploy.id, `live at ${deploy.url}`, 'sys');
        for (const other of project.deploys) {
          if (other.id !== deploy.id && other.status === 'live' && other.kind === 'node') {
            other.status = 'superseded';
            try { await runner.stop(other.id, 'superseded by a newer deploy'); } catch (e) { /* gone */ }
          }
        }
        store.save();
        try { addEvent('deploy_ok', project, 'uploaded app and went live'); } catch (e) { /* best effort */ }
        return { deploy, files: clean.length, bytes: total, kept };
      } catch (err) {
        deploy.status = 'failed';
        deploy.error = String(err.message || err).slice(0, 400);
        deploy.finishedAt = nowIso();
        store.save();
        bus.append(deploy.id, `start failed: ${deploy.error}`, 'err');
        try { deploy.logTail = bus.history(deploy.id).slice(-150).map((l) => `${l.t} ${l.line}`); } catch (e) { /* best effort */ }
        return { deploy, files: clean.length, bytes: total, kept };
      }
    }
    for (const other of project.deploys) {
      if (other.id !== deploy.id && other.status === 'live') other.status = 'superseded';
    }
    project.deploys.unshift(deploy);
    project.deploys = project.deploys.slice(0, 100);
    project.activeDeployId = deploy.id;
    store.save();
    try { addEvent('deploy_ok', project, (message || 'uploaded ' + clean.length + ' files') + ' and went live'); } catch (e) { /* best effort */ }
    return { deploy, files: clean.length, bytes: total, kept };
  }

  // A Drive share link -> the file id, or a clear reason it cannot be used.
  function driveFileId(link) {
    const raw = String(link || '').trim();
    if (!/^https?:\/\/(drive|docs)\.google\.com\//i.test(raw)) return null;
    if (/\/drive\/(u\/\d+\/)?folders\//i.test(raw)) return { folder: true };
    let m = raw.match(/\/file\/d\/([\w-]{10,})/);
    if (m) return { id: m[1] };
    m = raw.match(/[?&]id=([\w-]{10,})/);
    if (m) return { id: m[1] };
    m = raw.match(/\/document\/d\/([\w-]{10,})/);
    if (m) return { id: m[1], doc: true };
    return null;
  }

  // The confirm link inside Google's virus-scan page.
  function virusScanUrl(html) {
    const form = html.match(/<form[^>]+action="([^"]+)"[^>]*>([\s\S]*?)<\/form>/i);
    if (!form) return null;
    const action = form[1].replace(/&amp;/g, '&');
    const inputs = {};
    const re = /<input[^>]+name="([^"]+)"[^>]*value="([^"]*)"/gi;
    let m;
    while ((m = re.exec(form[2]))) inputs[m[1]] = m[2].replace(/&amp;/g, '&');
    if (!Object.keys(inputs).length) return null;
    return action + (action.includes('?') ? '&' : '?') + new URLSearchParams(inputs).toString();
  }

  // Downloads a public Drive file and says plainly what went wrong when it cannot.
  async function fetchDriveFile(id) {
    const url = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
    let res;
    try {
      res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'marfa-import' } });
    } catch (err) {
      return { error: 'Google Drive did not answer; try again' };
    }
    if (!res.ok) return { error: `Google Drive answered ${res.status}` };
    const finalUrl = String(res.url || '');
    const ctype = String(res.headers.get('content-type') || '');
    const declared = Number(res.headers.get('content-length') || 0);
    if (declared > UPLOAD_LIMITS.zipBytes) return { error: `that file is ${Math.round(declared / 1048576)}MB, the limit is 8MB` };
    let buf;
    try {
      buf = Buffer.from(await res.arrayBuffer());
    } catch (err) {
      return { error: 'the download stopped early; try again' };
    }
    if (buf.length > UPLOAD_LIMITS.zipBytes) return { error: `that file is ${Math.round(buf.length / 1048576)}MB, the limit is 8MB` };
    if (buf.length === 0) return { error: 'Google Drive sent an empty file' };
    if (/accounts\.google\.com/.test(finalUrl)) {
      return { error: 'that file is not shared publicly: in Drive, Share -> Anyone with the link -> Viewer, then paste the link again' };
    }
    if (/text\/html/i.test(ctype)) {
      const head = buf.subarray(0, 4000).toString('utf8');
      if (/Sign in - Google Accounts|You need access|Request access/i.test(head)) {
        return { error: 'that file is not shared publicly: in Drive, Share -> Anyone with the link -> Viewer, then paste the link again' };
      }
      if (/Virus scan warning|too large to scan for viruses/i.test(head)) {
        // Google asks for one more confirmation on files it did not scan; the page
        // carries the exact URL that hands the bytes over.
        const follow = virusScanUrl(head);
        if (follow) {
          try {
            const again = await fetch(follow, { headers: { 'User-Agent': 'marfa-import' } });
            if (again.ok) {
              const buf2 = Buffer.from(await again.arrayBuffer());
              if (buf2.length && buf2.length <= UPLOAD_LIMITS.zipBytes) {
                return { buf: buf2, ctype: String(again.headers.get('content-type') || ''), finalUrl: String(again.url || '') };
              }
              if (buf2.length > UPLOAD_LIMITS.zipBytes) return { error: `that file is ${Math.round(buf2.length / 1048576)}MB, the limit is 8MB` };
            }
          } catch { /* fall through to the message below */ }
        }
        return { error: 'Google Drive would not hand the file over (quota or virus scan); download it and upload the zip instead' };
      }
      if (/Google Drive - Quota exceeded/i.test(head)) {
        return { error: 'Google Drive says this file was downloaded too many times today; try again later or upload the zip directly' };
      }
    }
    return { buf, ctype, finalUrl };
  }

  async function handle(req, res, url) {
    const p = url.pathname;

    // A request that arrives on a verified custom domain serves that project.
    const byHost = projectForHost(req.headers.host);
    if (byHost && !p.startsWith('/api/')) {
      const deploy = byHost.deploys.find((d) => d.id === byHost.activeDeployId);
      if (!deploy) { json(res, 503, { error: 'no active deploy', hint: 'press Deploy' }); return true; }
      await serveDeploy(deploy, byHost, req, res, '');
      return true;
    }

    const projMatch = p.match(/^\/p\/([a-z0-9-]+)(\/.*)?$/);
    if (projMatch) {
      const project = store.data.projects.find((x) => x.slug === projMatch[1]);
      if (!project) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(notFoundPage()); return true; }
      if (!projMatch[2]) { res.writeHead(302, { Location: `/p/${project.slug}/` }); res.end(); return true; }
      const deploy = project.deploys.find((d) => d.id === project.activeDeployId);
      if (!deploy) { json(res, 503, { error: 'no active deploy', hint: 'press Deploy' }); return true; }
      await serveDeploy(deploy, project, req, res, `/p/${project.slug}`);
      return true;
    }

    const depMatch = p.match(/^\/d\/(d_[a-f0-9]+)(\/.*)?$/);
    if (depMatch) {
      const found = engine.deployOf(depMatch[1]);
      if (!found) { json(res, 404, { error: 'no such deploy' }); return true; }
      if (!depMatch[2]) { res.writeHead(302, { Location: `/d/${depMatch[1]}/` }); res.end(); return true; }
      await serveDeploy(found.deploy, found.project, req, res, `/d/${depMatch[1]}`);
      return true;
    }

    // Terminal deploys: a project token in the Authorization header starts a build.
    if (p === '/api/hooks/deploy' && (req.method || 'GET') === 'POST') {
      const token = tokenFromRequest(req);
      if (!token) { json(res, 401, { error: 'invalid token' }); return true; }
      let body = {};
      try { body = await readBody(req); } catch (e) { body = {}; }
      const project = token.projectId ? engine.project(token.projectId) : (body.projectId ? engine.project(body.projectId) : null);
      if (!project) { json(res, 404, { error: 'no such project' }); return true; }
      const tokenEmail = String(token.email || '').toLowerCase();
      if (tokenEmail && tokenEmail !== OWNER_EMAIL && String(project.owner || '').toLowerCase() !== tokenEmail) {
        json(res, 404, { error: 'no such project' });
        return true;
      }
      const deploy = engine.startAsync(project, { reason: 'token deploy from ' + token.name, actor: token.email || '' });
      json(res, 202, { deployId: deploy.id, status: deploy.status, project: project.slug });
      return true;
    }

    if (p === '/deploy.html') {
      if (!getSession(req)) { res.writeHead(302, { Location: '/' }); res.end(); return true; }
      return false;
    }

    if (!p.startsWith('/api/')) {
      // A page under /p/<slug>/ that asks for an absolute file (/three.min.js,
      // /icon-192.png) means its own app's file, as long as MARFA does not
      // serve that exact path itself.
      const assetRef = String(req.headers.referer || '');
      const assetSlug = (assetRef.match(/\/p\/([a-z0-9-]+)(?:\/|$)/) || [])[1];
      if (assetSlug && !fs.existsSync(path.join(PUBLIC_DIR, p.replace(/^\/+/, '')))) {
        const assetProject = store.data.projects.find((x) => x.slug === assetSlug);
        const assetDeploy = assetProject && assetProject.deploys.find((d) => d.id === assetProject.activeDeployId);
        if (assetDeploy) {
          req.url = `/p/${assetProject.slug}${req.url}`;
          await serveDeploy(assetDeploy, assetProject, req, res, `/p/${assetProject.slug}`);
          return true;
        }
      }
      return false;
    }

    // Key-value store for running apps: the same bearer token that deploys a
    // project can read and write its keys, so an app has somewhere to keep state
    // without a Redis server.
    // GitHub pull-request webhook: opened and synchronize create or refresh a
    // preview project, closed and merged delete it.
    const ghHook = p.match(/^\/api\/hooks\/github\/(p_[a-f0-9]+)\/([a-f0-9]{16,})$/);
    if (ghHook && (req.method || 'GET') === 'POST') {
      const parent = engine.project(ghHook[1]);
      if (!parent || !parent.hookSecret || parent.hookSecret !== ghHook[2]) {
        json(res, 404, { error: 'no such hook' });
        return true;
      }
      let body = {};
      try { body = await readBody(req); } catch (err) { body = {}; }
      const pr = body.pull_request || {};
      const action = String(body.action || '');
      const number = Number(pr.number || 0);
      if (!number) { json(res, 400, { error: 'no pull request in this event' }); return true; }
      const found = (parent.previews || []).find((x) => x.number === number);
      if (action === 'closed') {
        if (found) { await deletePreview(parent, found); }
        json(res, 200, { removed: Boolean(found), number });
        return true;
      }
      if (action === 'opened' || action === 'reopened' || action === 'synchronize') {
        const head = String((pr.head && pr.head.ref) || '');
        if (!head) { json(res, 400, { error: 'no branch in this event' }); return true; }
        const made = await ensurePreview(parent, number, head, { title: pr.title || '' });
        if (made.error) { json(res, made.status || 400, { error: made.error }); return true; }
        json(res, 202, { preview: projectView(made.project), deployId: made.deployId });
        return true;
      }
      json(res, 200, { ignored: action });
      return true;
    }

    const hookCall = p.match(/^\/api\/hooks\/deploy\/(p_[a-f0-9]+)\/([a-f0-9]{16,})$/);
    if (hookCall && (req.method || 'GET') === 'POST') {
      const hookProject = engine.project(hookCall[1]);
      if (!hookProject || !hookProject.hookSecret || hookProject.hookSecret !== hookCall[2]) {
        json(res, 404, { error: 'no such hook' });
        return true;
      }
      const deploy = engine.startAsync(hookProject, { reason: 'deploy hook', actor: hookProject.owner || '' });
      json(res, 202, { deployId: deploy.id, status: deploy.status, project: hookProject.slug });
      return true;
    }

    const kvMethod = req.method || 'GET';
    const kvApi = p.match(/^\/api\/kv\/(p_[a-f0-9]+)(?:\/([^/]+))?$/);
    if (kvApi) {
      const token = tokenFromRequest(req);
      if (!token) { json(res, 401, { error: 'invalid token' }); return true; }
      const kvProject = engine.project(kvApi[1]);
      const tokenEmail = String(token.email || '').toLowerCase();
      const ownsIt = kvProject && (tokenEmail === OWNER_EMAIL || String(kvProject.owner || '').toLowerCase() === tokenEmail);
      if (!ownsIt) { json(res, 404, { error: 'no such project' }); return true; }
      ensureShape();
      const bucket = store.data.kv[kvProject.id] || (store.data.kv[kvProject.id] = {});
      const key = kvApi[2] ? decodeURIComponent(kvApi[2]) : '';
      if (!key && kvMethod === 'GET') { json(res, 200, { keys: Object.keys(bucket) }); return true; }
      if (!key) { json(res, 400, { error: 'give a key in the path' }); return true; }
      if (kvMethod === 'GET') {
        if (!(key in bucket)) { json(res, 404, { error: 'no such key' }); return true; }
        json(res, 200, { key, value: bucket[key] }); return true;
      }
      if (kvMethod === 'DELETE') {
        delete bucket[key];
        store.save();
        json(res, 200, { deleted: true, key }); return true;
      }
      if (kvMethod === 'POST' || kvMethod === 'PUT') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const value = typeof body.value === 'string' ? body.value : JSON.stringify(body.value);
        if (!value || value.length > KV_LIMITS.valueChars) { json(res, 400, { error: `a value is up to ${KV_LIMITS.valueChars} characters` }); return true; }
        if (Object.keys(bucket).length >= KV_LIMITS.keys && !(key in bucket)) { json(res, 400, { error: `up to ${KV_LIMITS.keys} keys per project` }); return true; }
        bucket[key] = value;
        store.save();
        json(res, 200, { ok: true, key }); return true;
      }
      json(res, 405, { error: 'method_not_allowed' }); return true;
    }

    // A page served from /p/<slug>/ that calls absolute /api/... paths is
    // talking to its own app, not to MARFA. The page it came from decides, so
    // this holds whether or not the visitor happens to be signed in to MARFA.
    {
      const ref = String(req.headers.referer || '');
      const refSlug = (ref.match(/\/p\/([a-z0-9-]+)(?:\/|$)/) || [])[1];
      if (refSlug) {
        const refProject = store.data.projects.find((x) => x.slug === refSlug);
        const refDeploy = refProject && refProject.deploys.find((d) => d.id === refProject.activeDeployId);
        if (refDeploy) {
          req.url = `/p/${refProject.slug}${req.url}`;
          await serveDeploy(refDeploy, refProject, req, res, `/p/${refProject.slug}`);
          return true;
        }
      }
    }

    const session = getSession(req);
    if (!session) { json(res, 401, { error: 'not signed in' }); return true; }
    const method = req.method || 'GET';
    ensureShape();

    // Everything below is scoped to the signed-in account.
    const meEmail = String(session.email || '').toLowerCase();
    const isOwnerAccount = meEmail === OWNER_EMAIL;
    const canSeeProject = (project) => Boolean(project)
      && (isOwnerAccount || String(project.owner || '').toLowerCase() === meEmail);
    const denyProject = () => json(res, 404, { error: 'no such project' });

    if (p === '/api/platform' && method === 'GET') {
      json(res, 200, {
        projects: store.data.projects.filter(canSeeProject).map(projectView),
        system: systemView(),
        user: { email: session.email, name: session.name },
      });
      return true;
    }

    if (p === '/api/platform/system' && method === 'GET') { json(res, 200, systemView()); return true; }

    // Preview projects for one parent project: list, create, delete.
    const previewRoute = p.match(/^\/api\/projects\/(p_[a-f0-9]+)\/previews(?:\/(\d+))?$/);
    if (previewRoute) {
      const parent = engine.project(previewRoute[1]);
      if (!canSeeProject(parent)) { denyProject(); return true; }
      parent.previews = parent.previews || [];
      const number = previewRoute[2] ? Number(previewRoute[2]) : 0;
      if (!number && method === 'GET') {
        json(res, 200, {
          limit: MAX_PREVIEWS,
          previews: parent.previews.map((x) => {
            const pj = engine.project(x.projectId);
            return { number: x.number, branch: x.branch, projectId: x.projectId, url: pj ? `/p/${pj.slug}/` : null, createdAt: x.createdAt };
          }),
        });
        return true;
      }
      if (!number && method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const prNumber = Number(body.number || 0);
        const branch = String(body.branch || '').trim();
        if (!prNumber) { json(res, 400, { error: 'give the pull request number' }); return true; }
        if (!branch) { json(res, 400, { error: 'give the branch to deploy' }); return true; }
        if (!parent.repo) { json(res, 400, { error: 'a preview needs a project connected to a repo' }); return true; }
        const made = await ensurePreview(parent, prNumber, branch, { title: body.title || '' });
        if (made.error) { json(res, made.status || 400, { error: made.error }); return true; }
        json(res, 202, { preview: projectView(made.project), deployId: made.deployId });
        return true;
      }
      if (number && method === 'DELETE') {
        const entry = parent.previews.find((x) => x.number === number);
        if (!entry) { json(res, 404, { error: 'no such preview' }); return true; }
        await deletePreview(parent, entry);
        json(res, 200, { deleted: true, number });
        return true;
      }
      json(res, 405, { error: 'method_not_allowed' });
      return true;
    }

    // A plain URL that triggers a deploy, for a webhook or a cron elsewhere.
    const hookAdmin = p.match(/^\/api\/projects\/(p_[a-f0-9]+)\/hook$/);
    if (hookAdmin) {
      const project = engine.project(hookAdmin[1]);
      if (!canSeeProject(project)) { denyProject(); return true; }
      if (method === 'GET') {
        json(res, 200, { hookUrl: project.hookSecret ? `/api/hooks/deploy/${project.id}/${project.hookSecret}` : '' });
        return true;
      }
      if (method === 'POST') {
        let body = {};
        try { body = await readBody(req); } catch (err) { body = {}; }
        if (!project.hookSecret || body.regenerate) project.hookSecret = crypto.randomBytes(18).toString('hex');
        store.save();
        json(res, 200, { hookUrl: `/api/hooks/deploy/${project.id}/${project.hookSecret}` });
        return true;
      }
      json(res, 405, { error: 'method_not_allowed' });
      return true;
    }

    // Who besides the owner may deploy something that runs code.
    if (p === '/api/allow-exec') {
      if (!isOwnerAccount) { json(res, 403, { error: 'owner only' }); return true; }
      ensureShape();
      if (method === 'GET') { json(res, 200, { owner: OWNER_EMAIL, allowed: store.data.allowExec }); return true; }
      if (method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { json(res, 400, { error: 'that is not an email' }); return true; }
        if (email === OWNER_EMAIL) { json(res, 400, { error: 'the owner is always allowed' }); return true; }
        const list = (store.data.allowExec || []).filter((e) => e !== email);
        if (body.allowed !== false) list.push(email);
        store.data.allowExec = list;
        store.save();
        json(res, 200, { allowed: store.data.allowExec });
        return true;
      }
      json(res, 405, { error: 'method_not_allowed' }); return true;
    }

    if (p === '/api/events' && method === 'GET') {
      ensureShape();
      const byId = new Map(store.data.projects.map((x) => [x.id, x]));
      const visible = store.data.events.filter((e) => {
        if (!e.projectId) return isOwnerAccount;
        const owner = byId.get(e.projectId);
        return owner ? canSeeProject(owner) : isOwnerAccount;
      });
      json(res, 200, { events: visible.slice(0, 200) });
      return true;
    }

    if (p === '/api/feedback' && method === 'POST') {
      let body;
      try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!text) { json(res, 400, { error: 'Write something first' }); return true; }
      ensureShape();
      store.data.feedback.unshift({ id: rid('f'), at: nowIso(), email: session.email || '', text });
      store.data.feedback = store.data.feedback.slice(0, 200);
      store.save();
      json(res, 201, { ok: true });
      return true;
    }

    if (p === '/api/tokens') {
      ensureShape();
      if (method === 'GET') {
        const mine = store.data.tokens.filter((t) => isOwnerAccount || !t.email || String(t.email).toLowerCase() === meEmail);
        json(res, 200, { tokens: mine.map((t) => ({ id: t.id, name: t.name, createdAt: t.createdAt, lastUsedAt: t.lastUsedAt || null })) });
        return true;
      }
      if (method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const name = String(body.name || '').trim().slice(0, 40) || 'token';
        const raw = 'marfa_' + crypto.randomBytes(24).toString('hex');
        const token = { id: rid('k'), name, hash: hashToken(raw), createdAt: nowIso(), lastUsedAt: null, email: session.email || '' };
        store.data.tokens.unshift(token);
        store.save();
        json(res, 201, { token: raw, id: token.id, name });
        return true;
      }
    }
    if (p === '/api/tokens/delete' && method === 'POST') {
      let body;
      try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
      ensureShape();
      const doomed = store.data.tokens.find((t) => t.id === body.id);
      if (!doomed || (!isOwnerAccount && String(doomed.email || '').toLowerCase() !== meEmail)) {
        json(res, 404, { error: 'no such token' });
        return true;
      }
      store.data.tokens = store.data.tokens.filter((t) => t.id !== body.id);
      store.save();
      json(res, 200, { deleted: true });
      return true;
    }

    const kvRoute = p.match(/^\/api\/projects\/(p_[a-f0-9]+)\/kv(?:\/([^/]+))?$/);
    if (kvRoute) {
      const project = engine.project(kvRoute[1]);
      if (!canSeeProject(project)) { denyProject(); return true; }
      ensureShape();
      const bucket = store.data.kv[project.id] || (store.data.kv[project.id] = {});
      const key = kvRoute[2] ? decodeURIComponent(kvRoute[2]) : '';
      if (!key && method === 'GET') {
        json(res, 200, {
          limits: KV_LIMITS,
          entries: Object.keys(bucket).map((k) => ({ key: k, value: bucket[k], chars: String(bucket[k]).length })),
        });
        return true;
      }
      if (!key) { json(res, 400, { error: 'give a key' }); return true; }
      if (method === 'DELETE') { delete bucket[key]; store.save(); json(res, 200, { deleted: true, key }); return true; }
      if (method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const value = typeof body.value === 'string' ? body.value : JSON.stringify(body.value);
        if (!/^[A-Za-z0-9_.:-]{1,64}$/.test(key)) { json(res, 400, { error: 'a key is letters, digits, _ . : - up to 64 characters' }); return true; }
        if (!value || value.length > KV_LIMITS.valueChars) { json(res, 400, { error: `a value is up to ${KV_LIMITS.valueChars} characters` }); return true; }
        if (Object.keys(bucket).length >= KV_LIMITS.keys && !(key in bucket)) { json(res, 400, { error: `up to ${KV_LIMITS.keys} keys per project` }); return true; }
        bucket[key] = value;
        store.save();
        json(res, 200, { ok: true, key });
        return true;
      }
      json(res, 405, { error: 'method_not_allowed' });
      return true;
    }

    const metricsRoute = p.match(/^\/api\/projects\/(p_[a-f0-9]+)\/metrics$/);
    if (metricsRoute && method === 'GET') {
      const project = engine.project(metricsRoute[1]);
      if (!canSeeProject(project)) { denyProject(); return true; }
      const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days') || 7)));
      const from = new Date(Date.now() - (days - 1) * 86400000);
      json(res, 200, metricsFor(project.id, dayKey(from), dayKey(new Date())));
      return true;
    }

    // Traffic across every project the account can see, day by day. The numbers
    // are the same ones the per-project endpoint returns, only summed up front so
    // the analytics panel does not have to fan out one request per project.
    if (p === '/api/metrics' && method === 'GET') {
      const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days') || 7)));
      const today = dayKey();
      const firstDay = dayKey(new Date(Date.now() - (days - 1) * 86400000));
      const byDay = {};
      for (let i = days - 1; i >= 0; i--) byDay[dayKey(new Date(Date.now() - i * 86400000))] = { requests: 0, errors: 0, bytes: 0 };
      const list = [];
      let totalRequests = 0, totalErrors = 0, totalBytes = 0;
      for (const project of store.data.projects.filter(canSeeProject)) {
        const m = metricsFor(project.id, firstDay, today);
        if (!m.requests) continue;
        for (const d of m.days) {
          const bucket = byDay[d.day];
          if (!bucket) continue;
          bucket.requests += d.requests;
          bucket.errors += d.errors || 0;
          bucket.bytes += d.bytes || 0;
        }
        totalRequests += m.requests; totalErrors += m.errors; totalBytes += m.bytes;
        const top = Object.keys(m.paths).sort((x, y) => m.paths[y] - m.paths[x]).slice(0, 5).map((path) => ({ path, hits: m.paths[path] }));
        list.push({ id: project.id, name: project.name, slug: project.slug, requests: m.requests, errors: m.errors, bytes: m.bytes, top });
      }
      list.sort((x, y) => y.requests - x.requests);
      json(res, 200, {
        days: Object.keys(byDay).sort().map((day) => ({ day, requests: byDay[day].requests, errors: byDay[day].errors, bytes: byDay[day].bytes })),
        totals: { requests: totalRequests, errors: totalErrors, bytes: totalBytes, projects: list.length },
        projects: list.slice(0, 12),
      });
      return true;
    }

    // The GitHub card: read a repo and its branches before creating anything.
    // Works with no account for public repos; a server token covers private ones.
    if (p === '/api/github/status' && method === 'GET') {
      const own = getGithubToken(session.email);
      json(res, 200, {
        oauthConfigured: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
        tokenConfigured: Boolean(process.env.GITHUB_TOKEN),
        connected: Boolean(own && own.token),
        login: (own && own.login) || '',
        connectedAt: (own && own.at) || null,
      });
      return true;
    }

    if (p === '/api/github/disconnect' && method === 'POST') {
      const email = session.email;
      if (email && store.data.connections && store.data.connections[email]) {
        delete store.data.connections[email];
        store.save();
      }
      json(res, 200, { connected: false });
      return true;
    }

    // His own repos, private ones included, through the token he granted.
    if (p === '/api/github/repos' && method === 'GET') {
      const token = githubTokenFor(session);
      const own = getGithubToken(session.email);
      if (!own || !own.token) { json(res, 401, { error: 'connect a GitHub account first' }); return true; }
      const q = String(url.searchParams.get('q') || '').trim();
      let list = [];
      try {
        const r = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member', {
          headers: ghHeaders(token),
        });
        if (r.status === 401) { json(res, 401, { error: 'GitHub refused the saved token; connect again' }); return true; }
        if (!r.ok) { json(res, 502, { error: `GitHub answered ${r.status}` }); return true; }
        list = await r.json();
      } catch (err) {
        json(res, 502, { error: 'GitHub did not answer; try again' });
        return true;
      }
      const repos = (Array.isArray(list) ? list : []).map((r) => ({
        fullName: r.full_name,
        name: r.name,
        private: Boolean(r.private),
        defaultBranch: r.default_branch || 'main',
        description: String(r.description || '').slice(0, 160),
        updatedAt: r.pushed_at || r.updated_at || null,
        repoUrl: r.html_url,
      })).filter((r) => !q || r.fullName.toLowerCase().includes(q.toLowerCase()));
      json(res, 200, { login: (own && own.login) || '', repos: repos.slice(0, 100) });
      return true;
    }

    if (p === '/api/github/repo' && method === 'GET') {
      const parsed = parseRepo(url.searchParams.get('input') || '');
      if (!parsed) { json(res, 400, { error: 'Enter a repo link like https://github.com/owner/repo' }); return true; }
      const token = githubTokenFor(session);
      const headers = ghHeaders(token);
      const full = `${parsed.owner}/${parsed.repo}`;
      let infoRes;
      try {
        infoRes = await fetch(`https://api.github.com/repos/${full}`, { headers });
      } catch (err) {
        json(res, 502, { error: 'GitHub did not answer; try again' });
        return true;
      }
      if (infoRes.status === 404) {
        json(res, 404, { error: `${full} is not there, or it is private and no GitHub token is set` });
        return true;
      }
      if (infoRes.status === 403 || infoRes.status === 429) {
        // Anonymous API calls share this server's IP and run out of quota. The git
        // protocol has no such limit, so read the branches from there instead.
        let heads = null;
        try { heads = await refsFromGitProtocol(parsed.owner, parsed.repo, token); } catch { /* report below */ }
        if (heads && Object.keys(heads).length) {
          const names = Object.keys(heads);
          const fallbackDefault = heads.main ? 'main' : heads.master ? 'master' : names[0];
          json(res, 200, {
            owner: parsed.owner,
            repo: parsed.repo,
            fullName: full,
            private: false,
            description: '',
            defaultBranch: fallbackDefault,
            branches: names.slice(0, 100),
            repoUrl: `https://github.com/${full}`,
            note: 'branches read over the git protocol because the GitHub API was rate limited',
          });
          return true;
        }
        json(res, 429, { error: 'GitHub is rate limiting this server right now; wait a minute, or set a GITHUB_TOKEN to raise the limit' });
        return true;
      }
      if (!infoRes.ok) { json(res, 502, { error: `GitHub answered ${infoRes.status}` }); return true; }
      const info = await infoRes.json();
      let branches = [];
      try {
        const brRes = await fetch(`https://api.github.com/repos/${full}/branches?per_page=100`, { headers });
        if (brRes.ok) {
          const list = await brRes.json();
          if (Array.isArray(list)) branches = list.map((b) => b.name).filter(Boolean);
        }
      } catch { /* fall through to the git protocol */ }
      if (!branches.length) {
        try {
          const heads = await refsFromGitProtocol(parsed.owner, parsed.repo, token);
          if (heads) branches = Object.keys(heads);
        } catch { /* no branches to offer */ }
      }
      const defaultBranch = info.default_branch || 'main';
      if (!branches.includes(defaultBranch)) branches.unshift(defaultBranch);
      json(res, 200, {
        owner: parsed.owner,
        repo: parsed.repo,
        fullName: info.full_name || full,
        private: Boolean(info.private),
        description: String(info.description || '').slice(0, 200),
        defaultBranch,
        branches: branches.slice(0, 100),
        repoUrl: `https://github.com/${full}`,
      });
      return true;
    }

    // Import a public Google Drive file or zip into a static upload project.
    if (p === '/api/drive' && method === 'POST') {
      let body;
      try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
      const project = engine.project(body.projectId);
      if (!canSeeProject(project)) { denyProject(); return true; }
      if (project.kind !== 'upload') { json(res, 400, { error: 'this project does not take uploads' }); return true; }
      const parsed = driveFileId(body.link);
      if (!parsed) { json(res, 400, { error: 'Paste a Google Drive share link, like https://drive.google.com/file/d/<id>/view' }); return true; }
      if (parsed.folder) { json(res, 400, { error: 'That is a folder link. In Drive, download the folder as a zip, share that zip, and paste its link' }); return true; }
      if (parsed.doc) { json(res, 400, { error: 'That is a Google Doc, not a website. Share the html or a zip of the site' }); return true; }
      const got = await fetchDriveFile(parsed.id);
      if (got.error) { json(res, 400, { error: got.error }); return true; }
      let entries = [];
      const isZip = /application\/zip|application\/octet-stream|x-zip/i.test(got.ctype)
        || (got.buf.length > 4 && got.buf[0] === 0x50 && got.buf[1] === 0x4b);
      if (isZip) {
        try {
          entries = unzipEntries(got.buf);
        } catch (err) {
          json(res, 400, { error: `that zip could not be read: ${err.message}` });
          return true;
        }
      } else if (/text\/html/i.test(got.ctype) || /^\s*<!doctype html|^\s*<html/i.test(got.buf.subarray(0, 200).toString('utf8'))) {
        entries = [{ path: 'index.html', content: got.buf }];
      } else {
        json(res, 400, { error: 'that file is not a website: share a zip of the site or a single html file' });
        return true;
      }
      try {
        const out = await deployStaticEntries(project, entries, 'imported from Google Drive', session.email || '');
        json(res, 201, { deploy: out.deploy, url: out.deploy.url, files: out.files, bytes: out.bytes, stored: out.kept });
      } catch (err) {
        json(res, err.status || 400, { error: err.message });
      }
      return true;
    }

    if (p === '/api/projects' && method === 'POST') {
      let body;
      try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }

      // A database or a scheduled job is a project with no repo and no deploy.
      if (body.kind === 'cron' && !execAllowedFor(store, session.email)) {
        json(res, 403, { error: 'الحساب ده مسموح له ينشر مواقع ثابتة بس. المهمة المجدولة بتشغّل أوامر على السيرفر، فهي للمالك بس دلوقتي.' });
        return true;
      }
      if (body.kind === 'database' || body.kind === 'cron' || body.kind === 'upload') {
        const wanted = String(body.name || '').trim() || (body.kind === 'database' ? 'database' : body.kind === 'upload' ? 'site' : 'job');
        let slug = slugify(wanted);
        if (!slug) slug = body.kind === 'database' ? 'database' : 'job';
        if (store.data.projects.some((x) => x.slug === slug)) slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
        const project = {
          id: rid('p'), slug, name: wanted.slice(0, 60), repo: '', branch: '',
          kind: body.kind, buildCmd: '', startCmd: '', outDir: '', autoRestart: false,
          env: {}, owner: session.email || '', createdAt: nowIso(), activeDeployId: null, deploys: [],
        };
        if (body.kind === 'database') {
          project.tables = [];
        } else if (body.kind === 'upload') {
          project.autoRestart = false;
        } else {
          const command = String(body.command || '').trim().slice(0, 500);
          const schedule = String(body.schedule || '').trim();
          if (!command) { json(res, 400, { error: 'A job needs a command to run' }); return true; }
          if (!validSchedule(schedule)) { json(res, 400, { error: 'Schedule must be five fields, like */15 * * * *' }); return true; }
        if (!execAllowedFor(store, session.email)) {
          json(res, 403, { error: 'الحساب ده مسموح له ينشر مواقع ثابتة بس. المهام المجدولة بتشغّل أوامر على نفس السيرفر، فهي للمالك بس دلوقتي.' });
          return true;
        }
          project.crons = [{
            id: rid('c'), name: cleanName(body.cronName || wanted, CRON_LIMITS.nameChars) || 'job',
            schedule, command, enabled: true, createdAt: nowIso(), runs: [],
          }];
        }
        store.data.projects.unshift(project);
        store.save();
        try { addEvent('project_created', project, 'created ' + project.name + ' (' + project.kind + ')'); } catch (e) { /* best effort */ }
        json(res, 201, { project: projectView(project) });
        return true;
      }

      const parsed = parseRepo(body.repo);
      if (!parsed) { json(res, 400, { error: 'Enter a GitHub repo, like https://github.com/owner/repo' }); return true; }
      let slug = slugify(body.slug || body.name || parsed.repo);
      if (store.data.projects.some((x) => x.slug === slug)) slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
      const project = {
        id: rid('p'),
        slug,
        name: (body.name || parsed.repo).toString().slice(0, 60),
        repo: `https://github.com/${parsed.owner}/${parsed.repo}`,
        branch: (body.branch || 'main').toString().slice(0, 60),
        kind: body.kind === 'static' || body.kind === 'node' ? body.kind : 'auto',
        buildCmd: (body.buildCmd || '').toString().slice(0, 200),
        startCmd: (body.startCmd || '').toString().slice(0, 200),
        outDir: (body.outDir || '').toString().slice(0, 100),
        autoRestart: true,
        env: {},
        owner: session.email || '',
        createdAt: nowIso(),
        activeDeployId: null,
        deploys: [],
      };
      store.data.projects.unshift(project);
      store.save();
      try { addEvent('project_created', project, 'created ' + project.name + ' from ' + project.repo.replace('https://github.com/', '')); } catch (e) { /* best effort */ }
      const deploy = engine.startAsync(project, { reason: 'first deploy', actor: session.email || '' });
      json(res, 201, { project: projectView(project), deployId: deploy.id, status: deploy.status });
      return true;
    }

    const dataRoute = p.match(/^\/api\/projects\/(p_[a-f0-9]+)\/(db|crons|domains|upload)(?:\/([a-z]+))?$/);
    if (dataRoute) {
      const project = engine.project(dataRoute[1]);
      if (!canSeeProject(project)) { denyProject(); return true; }
      if (!project) { json(res, 404, { error: 'no such project' }); return true; }
      const area = dataRoute[2];
      const action = dataRoute[3] || '';
      let body = {};
      if (method === 'POST' && area !== 'upload') {
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
      }

      if (area === 'upload' && method === 'POST') {
        if (project.kind !== 'upload') { json(res, 400, { error: 'this project does not take uploads' }); return true; }
        // Answer a body that is obviously too big before reading it, so the client
        // gets the message instead of a dropped connection.
        const declared = Number(req.headers['content-length'] || 0);
        const ctypeHint = String(req.headers['content-type'] || '');
        const bodyCap = ctypeHint.indexOf('json') >= 0 ? uploadLimitFor(project) * 2 : UPLOAD_LIMITS.zipBytes;
        if (declared > bodyCap) {
          json(res, 413, { error: ctypeHint.indexOf('json') >= 0 ? 'the upload is larger than ' + mbOf(uploadLimitFor(project)) + ' MB' : 'the archive is larger than 8 MB' });
          return true;
        }
        let entries = [];
        const ctype = String(req.headers['content-type'] || '');
        if (ctype.indexOf('application/zip') >= 0 || ctype.indexOf('application/octet-stream') >= 0) {
          const buf = await readRawBody(req, UPLOAD_LIMITS.zipBytes);
          if (!buf) { json(res, 413, { error: 'the archive is larger than 8 MB' }); return true; }
          try { entries = unzipEntries(buf); } catch (err) { json(res, 400, { error: err.message }); return true; }
        } else {
          let body;
          // Base64 turns 2MB of files into about 2.8MB of JSON, so the body cap
          // has to follow the upload limit instead of the default 200KB.
          try { body = await readBody(req, uploadLimitFor(project) * 2); } catch (err) { json(res, 413, { error: 'that upload is too large' }); return true; }
          const files = Array.isArray(body.files) ? body.files : [];
          entries = files.map((f) => ({ path: f.path, content: Buffer.from(String(f.data || ''), 'base64') }));
        }
        if (!entries.length) { json(res, 400, { error: 'the upload had no files' }); return true; }
        if (entries.length > UPLOAD_LIMITS.files) { json(res, 400, { error: 'too many files, the limit is ' + UPLOAD_LIMITS.files }); return true; }
        try {
          const out = await deployStaticEntries(project, entries, null, session.email || '');
          json(res, 201, { deploy: out.deploy, url: out.deploy.url, files: out.files, bytes: out.bytes, stored: out.kept, storeError: globalThis.__uploadStoreError || null });
        } catch (err) {
          json(res, err.status || 400, { error: err.message });
        }
        return true;
      }

      if (area === 'db') {
        project.tables = project.tables || [];
        if (!action && method === 'GET') {
          json(res, 200, {
            limits: DB_LIMITS,
            tables: project.tables.map((t) => ({ id: t.id, name: t.name, columns: t.columns || [], rows: t.rows || [] })),
          });
          return true;
        }
        if (action === 'tables' && method === 'POST') {
          const name = cleanName(body.name, DB_LIMITS.nameChars);
          if (!name) { json(res, 400, { error: 'Table names are letters, digits and _ (max 40)' }); return true; }
          if (project.tables.length >= DB_LIMITS.tables) { json(res, 400, { error: 'This project already has ' + DB_LIMITS.tables + ' tables' }); return true; }
          if (project.tables.some((t) => t.name.toLowerCase() === name.toLowerCase())) { json(res, 400, { error: 'A table with that name exists' }); return true; }
          const cols = Array.isArray(body.columns) ? body.columns : [];
          const columns = [];
          for (const raw of cols) {
            const col = cleanName(raw && raw.name, DB_LIMITS.nameChars);
            if (!col) { json(res, 400, { error: 'Column names are letters, digits and _' }); return true; }
            if (columns.length >= DB_LIMITS.columns) break;
            columns.push({ name: col, type: raw.type === 'number' ? 'number' : 'text' });
          }
          if (!columns.length) columns.push({ name: 'title', type: 'text' });
          const table = { id: rid('t'), name, columns, rows: [], createdAt: nowIso() };
          project.tables.push(table);
          store.save();
          json(res, 201, { table });
          return true;
        }
        if (action === 'rows' && method === 'POST') {
          const table = project.tables.find((t) => t.id === body.tableId);
          if (!table) { json(res, 404, { error: 'no such table' }); return true; }
          if ((table.rows || []).length >= DB_LIMITS.rows) { json(res, 400, { error: 'This table is at its ' + DB_LIMITS.rows + ' row limit' }); return true; }
          const values = {};
          for (const col of table.columns) {
            const raw = body.values && body.values[col.name];
            values[col.name] = col.type === 'number'
              ? (raw === '' || raw === undefined || raw === null || Number.isNaN(Number(raw)) ? null : Number(raw))
              : String(raw === undefined || raw === null ? '' : raw).slice(0, DB_LIMITS.valueChars);
          }
          table.rows = table.rows || [];
          table.rows.push({ id: rid('row'), values, createdAt: nowIso() });
          store.save();
          json(res, 201, { table });
          return true;
        }
        if (action === 'delete' && method === 'POST') {
          const table = project.tables.find((t) => t.id === body.tableId);
          if (!table) { json(res, 404, { error: 'no such table' }); return true; }
          if (body.rowId) {
            table.rows = (table.rows || []).filter((r) => r.id !== body.rowId);
          } else {
            project.tables = project.tables.filter((t) => t.id !== table.id);
          }
          store.save();
          json(res, 200, { deleted: true });
          return true;
        }
        json(res, 404, { error: 'unknown database route' });
        return true;
      }

      if (area === 'domains') {
        project.domains = project.domains || [];
        if (!action && method === 'GET') {
          json(res, 200, { target: appHost(), domains: project.domains });
          return true;
        }
        if (!action && method === 'POST') {
          const host = String(body.host || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
          if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) || host.length > 200) { json(res, 400, { error: 'That does not look like a domain' }); return true; }
          if (host === appHost()) { json(res, 400, { error: 'That is the app own host' }); return true; }
          for (const other of store.data.projects) {
            if ((other.domains || []).some((d) => d.host === host)) { json(res, 400, { error: 'That domain is already on another project' }); return true; }
          }
          if (project.domains.some((d) => d.host === host)) { json(res, 400, { error: 'That domain is already on this project' }); return true; }
          project.domains.push({ host, addedAt: nowIso(), status: 'pending', checkedAt: null, note: '' });
          store.save();
          try { addEvent('domain', project, 'added domain ' + host); } catch (e) { /* best effort */ }
          json(res, 201, { domains: project.domains, target: appHost() });
          return true;
        }
        if (action === 'check' && method === 'POST') {
          const host = String(body.host || '').trim().toLowerCase();
          const entry = project.domains.find((d) => d.host === host);
          if (!entry) { json(res, 404, { error: 'no such domain' }); return true; }
          const result = await checkDomain(host);
          entry.status = result.ok ? 'active' : 'pending';
          entry.note = result.note;
          entry.checkedAt = nowIso();
          store.save();
          json(res, 200, { domain: entry, domains: project.domains, target: appHost() });
          return true;
        }
        if (action === 'delete' && method === 'POST') {
          const host = String(body.host || '').trim().toLowerCase();
          project.domains = project.domains.filter((d) => d.host !== host);
          store.save();
          try { addEvent('domain', project, 'removed domain ' + host); } catch (e) { /* best effort */ }
          json(res, 200, { domains: project.domains });
          return true;
        }
        json(res, 404, { error: 'unknown domain route' });
        return true;
      }

      project.crons = project.crons || [];
      if (!action && method === 'GET') {
        json(res, 200, {
          limits: CRON_LIMITS,
          crons: project.crons.map((c) => ({
            id: c.id, name: c.name, schedule: c.schedule, command: c.command,
            enabled: c.enabled !== false, lastRunAt: c.lastRunAt || null, lastStatus: c.lastStatus || null,
            runs: (c.runs || []).slice(0, CRON_LIMITS.runsKept),
          })),
        });
        return true;
      }
      if (!action && method === 'POST') {
        const name = cleanName(body.name, CRON_LIMITS.nameChars);
        const command = String(body.command || '').trim().slice(0, 500);
        const schedule = String(body.schedule || '').trim();
        if (!name) { json(res, 400, { error: 'Job names are letters, digits and _' }); return true; }
        if (!command) { json(res, 400, { error: 'A job needs a command to run' }); return true; }
        if (!validSchedule(schedule)) { json(res, 400, { error: 'Schedule must be five fields, like */15 * * * *' }); return true; }
        if (project.crons.length >= CRON_LIMITS.perProject) { json(res, 400, { error: 'This project already has ' + CRON_LIMITS.perProject + ' jobs' }); return true; }
        const cron = { id: rid('c'), name, schedule, command, enabled: true, createdAt: nowIso(), runs: [] };
        project.crons.push(cron);
        store.save();
        json(res, 201, { cron });
        return true;
      }
      if (action === 'run' && method === 'POST') {
        const cron = project.crons.find((c) => c.id === body.cronId);
        if (!cron) { json(res, 404, { error: 'no such job' }); return true; }
        const run = await runCron(project, cron, 'manual');
        json(res, 200, { run });
        return true;
      }
      if (action === 'delete' && method === 'POST') {
        const cron = project.crons.find((c) => c.id === body.cronId);
        if (!cron) { json(res, 404, { error: 'no such job' }); return true; }
        project.crons = project.crons.filter((c) => c.id !== cron.id);
        store.save();
        json(res, 200, { deleted: true });
        return true;
      }
      json(res, 404, { error: 'unknown job route' });
      return true;
    }

    const projRoute = p.match(/^\/api\/projects\/(p_[a-f0-9]+)(\/[a-z]+)?$/);
    if (projRoute) {
      const project = engine.project(projRoute[1]);
      if (!canSeeProject(project)) { denyProject(); return true; }
      const sub = projRoute[2] || '';

      if (!sub && method === 'GET') { json(res, 200, { project: projectView(project) }); return true; }

      if (!sub && method === 'DELETE') {
        try { addEvent('project_deleted', project, 'deleted ' + project.name); } catch (e) { /* best effort */ }
        for (const d of project.deploys) await runner.stop(d.id, 'project deleted');
        store.data.projects = store.data.projects.filter((x) => x.id !== project.id);
        store.save();
        json(res, 200, { deleted: true });
        return true;
      }

      if (sub === '/deploy' && method === 'POST') {
        let body = {};
        try { body = await readBody(req); } catch { /* empty body is fine */ }
        // One build at a time per project: a double click, or the same button in a
        // second tab, gets the build already running instead of queueing another.
        const already = project.deploys.find((d) => ['queued', 'cloning', 'building', 'starting'].includes(d.status));
        if (already) {
          json(res, 200, { deployId: already.id, status: already.status, alreadyRunning: true });
          return true;
        }
        try { addEvent('deploy_start', project, body.reason || 'deploy pressed by hand'); } catch (e) { /* best effort */ }
        const deploy = engine.startAsync(project, { reason: body.reason || 'manual deploy', actor: session.email || '' });
        json(res, 200, { deployId: deploy.id, status: deploy.status });
        return true;
      }

      if (sub === '/rollback' && method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const target = project.deploys.find((d) => d.id === body.deployId);
        if (!target) { json(res, 404, { error: 'no such deploy' }); return true; }
        if (!target.commit) { json(res, 400, { error: 'that deploy has no commit recorded' }); return true; }
        try { addEvent('rollback', project, 'rolled back to ' + String(target.commit).slice(0, 7)); } catch (e) { /* best effort */ }
        const deploy = engine.startAsync(project, { commit: target.commit, message: target.message, reason: `rollback to ${target.commit.slice(0, 7)}`, actor: session.email || '' });
        json(res, 200, { deployId: deploy.id, status: deploy.status });
        return true;
      }

      if (sub === '/env' && (method === 'POST' || method === 'DELETE')) {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        const key = String(body.key || '').trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(key)) { json(res, 400, { error: 'variable names are letters, digits and _' }); return true; }
        project.env = project.env || {};
        if (method === 'DELETE') delete project.env[key];
        else project.env[key] = String(body.value === undefined ? '' : body.value).slice(0, 4000);
        store.save();
        try { addEvent('env', project, (method === 'DELETE' ? 'removed variable ' : 'set variable ') + key); } catch (e) { /* best effort */ }
        json(res, 200, { project: projectView(project) });
        return true;
      }

      if (sub === '/settings' && method === 'POST') {
        let body;
        try { body = await readBody(req); } catch (err) { json(res, 400, { error: err.message }); return true; }
        for (const field of ['branch', 'buildCmd', 'startCmd', 'runFile', 'preDeployCmd', 'workerCmd', 'outDir', 'name']) {
          if (typeof body[field] === 'string') project[field] = body[field].slice(0, 200);
        }
        if (body.kind === 'static' || body.kind === 'node' || body.kind === 'auto') project.kind = body.kind;
        if (typeof body.autoRestart === 'boolean') project.autoRestart = body.autoRestart;
        store.save();
        try { addEvent('settings', project, 'saved project settings'); } catch (e) { /* best effort */ }
        json(res, 200, { project: projectView(project) });
        return true;
      }
      json(res, 404, { error: 'unknown project route' });
      return true;
    }

    const depRoute = p.match(/^\/api\/deploys\/(d_[a-f0-9]+)(\/[a-z]+)?$/);
    if (depRoute) {
      const found = engine.deployOf(depRoute[1]);
      if (!found || !canSeeProject(found.project)) { json(res, 404, { error: 'no such deploy' }); return true; }
      const sub = depRoute[2] || '';
      if (sub === '/logs') { bus.attach(found.deploy.id, req, res); return true; }
      if (sub === '/log') {
        const lines = bus.history(found.deploy.id).map((l) => `${l.t} ${l.line}`);
        const body = lines.length ? lines.join('\n') : (found.deploy.logTail || []).join('\n');
        const name = `${found.project.slug || 'deploy'}-${found.deploy.id}.log`;
        res.writeHead(200, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `attachment; filename="${name}"`,
        });
        res.end(body || 'no log lines for this deploy');
        return true;
      }
      if (sub === '/stop' && method === 'POST') {
        await runner.stop(found.deploy.id, 'stopped by hand');
        found.deploy.status = 'stopped';
        store.save();
        json(res, 200, { stopped: true });
        return true;
      }
      json(res, 200, { deploy: found.deploy });
      return true;
    }

    json(res, 404, { error: 'unknown api route' });
    return true;
  }

  async function serveDeploy(deploy, project, req, res, prefix) {
    const statusRef = { code: 200 };
    let sent = 0;
    const writeHead = res.writeHead.bind(res);
    res.writeHead = (code, ...rest) => { statusRef.code = code; return writeHead(code, ...rest); };
    const end = res.end.bind(res);
    res.end = (chunk, ...rest) => {
      if (chunk) { try { sent += Buffer.byteLength(chunk); } catch (e) { /* ignore */ } }
      try { recordHit(project, req, statusRef.code, sent); } catch (e) { /* ignore */ }
      return end(chunk, ...rest);
    };
    const rest = req.url.slice(prefix.length) || '/';
    const target = rest.startsWith('/') ? rest : `/${rest}`;

    // Every redeploy of MARFA itself wipes the build directory. Rebuilding the
    // same commit here keeps a link that worked working, instead of answering
    // "not running" until somebody presses Deploy.
    const buildDir = path.join(dataDir, 'builds', deploy.id);
    if (!fs.existsSync(buildDir) && deploy.commit && /^[0-9a-f]{7,40}$/i.test(deploy.commit)) {
      bus.append(deploy.id, 'build directory is gone after a restart; rebuilding the same commit', 'sys');
      const rebuilt = await engine.run(project, { commit: deploy.commit, message: deploy.message, reason: 'rebuild after a restart' });
      if (rebuilt && rebuilt.status === 'live') deploy = rebuilt;
    }

    if (deploy.kind === 'node') {
      touch(deploy.id);
      let rec = runner.running.get(deploy.id);
      if (!rec && (deploy.status === 'asleep' || deploy.status === 'stopped' || deploy.status === 'crashed')) {
        const appDir = path.join(dataDir, 'builds', deploy.id);
        if (fs.existsSync(appDir) && (deploy.startCmd || deploy.runFile)) {
          try {
            deploy.status = 'starting';
            store.save();
            bus.append(deploy.id, 'waking up on a request', 'sys');
            deploy.appDir = appDir;
            rec = await runner.start(project, deploy, project.env || {});
            deploy.status = 'live';
            deploy.port = rec.port;
            deploy.error = null;
            store.save();
            touch(deploy.id);
          } catch (err) {
            deploy.status = 'crashed';
            deploy.error = `wake failed: ${String(err.message).slice(0, 200)}`;
            store.save();
          }
        }
      }
      if (!rec) {
        res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>This deploy is not running</h1><p>Its process is not alive. Open the deploy log, or press Deploy again.</p>');
        return;
      }
      proxyTo(rec.port, req, res, target);
      return;
    }
    const base = path.join(dataDir, 'builds', deploy.id, deploy.outDir === '.' ? '' : deploy.outDir || '');
    if (deploy.kind === 'static' && deploy.remote && !fs.existsSync(path.join(base, 'index.html'))) {
      const ok = await restoreUploadObject(store, dataDir, deploy);
      bus.append(deploy.id, ok ? 'restored this upload from storage after a restart' : 'could not restore this upload from storage: ' + String(globalThis.__uploadStoreError || 'no copy found'), ok ? 'sys' : 'err');
    }
    serveFrom(base, target, res, prefix);
  }

  return {
    handle,
    ready,
    store,
    bus,
    runner,
    engine,
    systemView,
    setGithubToken,
    getGithubToken,
    transferProjects,
    stopAll: async () => {
      for (const id of [...runner.running.keys()]) await runner.stop(id, 'shutdown');
    },
  };
};
