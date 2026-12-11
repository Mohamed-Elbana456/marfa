// Sends mail through the owner's Gmail account with the Gmail API.
// Auth: OAuth2 refresh token (GMAIL_REFRESH_TOKEN) -> access token -> messages/send.
// Env: GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_FROM.

const CLIENT_ID = process.env.GMAIL_CLIENT_ID || '';
const CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET || '';
const REFRESH_TOKEN = process.env.GMAIL_REFRESH_TOKEN || '';
const FROM = process.env.GMAIL_FROM || '';

function configured() {
  return Boolean(CLIENT_ID && CLIENT_SECRET && REFRESH_TOKEN && FROM);
}

async function accessToken() {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`gmail token failed (${res.status})`);
  const data = await res.json();
  if (!data.access_token) throw new Error('gmail token missing');
  return data.access_token;
}

function header(value) {
  return `=?UTF-8?B?${Buffer.from(String(value), 'utf8').toString('base64')}?=`;
}

async function send({ to, subject, text }) {
  const token = await accessToken();
  const lines = [
    `From: ${FROM}`,
    `To: ${to}`,
    `Subject: ${header(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(String(text), 'utf8').toString('base64'),
  ];
  const raw = Buffer.from(lines.join('\r\n'), 'utf8').toString('base64url');
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`gmail send failed (${res.status}) ${detail.slice(0, 200)}`);
  }
  return res.json();
}

module.exports = { configured, send };
