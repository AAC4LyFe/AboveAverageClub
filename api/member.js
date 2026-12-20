// Member sign-in for Above Average Club: one endpoint, five actions.
//   POST { action: 'start',  email, first_name? }  → emails a 6-digit code and a one-tap link
//   POST { action: 'verify', email, code | token } → signs in (HttpOnly cookie) and returns the member
//   GET  (or POST { action: 'me' })                 → the signed-in member, saved progress, latest assessment
//   POST { action: 'name',   first_name }          → sets the member's first name
//   POST { action: 'save',   state }               → saves progress on the Harmony Path
//   POST { action: 'signout' }                      → signs out
// No passwords. Codes last 15 minutes, allow 5 tries, and only their fingerprints are stored.
// The answer to 'start' is the same whether or not an account exists.
'use strict';
const crypto = require('crypto');
const L = require('./_lib.js');

const COOKIE = 'aac_member';
const SESSION_DAYS = 90;
const CODE_MINUTES = 15;
const MAX_TRIES = 5;
const MAX_CODES_PER_HOUR = 5;
const MAX_STATE_BYTES = 64 * 1024;

function secret() {
  const s = L.env('MEMBER_SECRET');
  if (!s || s.length < 32) throw new Error('MEMBER_SECRET is not set');
  return s;
}
const hmac = (purpose, value) => crypto.createHmac('sha256', secret()).update(purpose + ':' + value).digest('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length &&
  crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const normEmail = e => L.clean(e, 254).toLowerCase();
const q = v => encodeURIComponent(v);

// ---- Session cookie: memberId.expiresAt.signature ----
function makeSession(id) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  return id + '.' + exp + '.' + hmac('session', id + '.' + exp);
}
function readSession(req) {
  const raw = String((req.headers && req.headers.cookie) || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [id, exp, sig] = decodeURIComponent(raw.slice(COOKIE.length + 1)).split('.');
  if (!id || !exp || !sig || Number(exp) < Date.now()) return null;
  return same(sig, hmac('session', id + '.' + exp)) ? id : null;
}
function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`);
}

// ---- Email ----
function codeEmail(email, first, code, token) {
  const link = L.SITE + '/member?e=' + q(email) + '&t=' + token;
  const hi = first ? L.esc(first) + ', here' : 'Here';
  const html = `<p>${hi} is your sign-in code for Above Average Club:</p>
    <p style="font-family:Georgia,serif;font-size:34px;letter-spacing:8px;font-weight:bold;color:#0F1D32;margin:18px 0;">${code}</p>
    <p>Or tap the button to sign in on this device:</p>
    <p style="margin:18px 0;"><a href="${link}" style="display:inline-block;background:#C89F4F;color:#142033;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:10px;">Sign in to Above Average Club</a></p>
    <p style="font-size:13px;color:#5B6576;">The code and the button work once and expire in ${CODE_MINUTES} minutes. If you didn't ask to sign in, you can ignore this email; nothing changes.</p>`;
  const text = `${hi} is your sign-in code for Above Average Club: ${code}\n\nOr open this link to sign in on this device:\n${link}\n\nThe code and link work once and expire in ${CODE_MINUTES} minutes. If you didn't ask to sign in, ignore this email.`;
  return { to: email, subject: `${code} is your Above Average Club sign-in code`, html: L.layout(html, 'Your sign-in code: ' + code), text };
}

// ---- Data ----
async function memberById(id) {
  const rows = await L.dbSelect('members', 'select=id,email,first_name,created_at&id=eq.' + q(id) + '&limit=1');
  return rows[0] || null;
}
async function payload(member) {
  const [prog, latest] = await Promise.all([
    L.dbSelect('member_progress', 'select=state,updated_at&member_id=eq.' + q(member.id) + '&limit=1'),
    L.dbSelect('assessments', 'select=answers,harmony,tier,version,created_at&email=eq.' + q(member.email) + '&order=created_at.desc&limit=1')
      .catch(() => [])
  ]);
  return {
    ok: true,
    member: { email: member.email, first_name: member.first_name || '' },
    state: prog[0] ? prog[0].state : null,
    saved_at: prog[0] ? prog[0].updated_at : null,
    assessment: latest[0] || null
  };
}

// Setup self-check: GET /api/member?check=1 says whether each piece is configured, never any values.
async function check() {
  const s = L.env('MEMBER_SECRET'), out = { secret: !!(s && s.length >= 32), email: !!L.env('RESEND_API_KEY'), tables: {} };
  // The project's public address id (first part of SUPABASE_URL) — not a key, safe to show.
  out.project = (String(L.env('SUPABASE_URL') || '').match(/^https?:\/\/([a-z0-9]+)\./i) || [])[1] || 'unknown';
  for (const t of ['assessments', 'members', 'member_codes', 'member_progress']) {
    try { await L.dbSelect(t, 'select=*&limit=0'); out.tables[t] = 'ok'; }
    catch (e) { const m = String(e.message || ''); out.tables[t] = (m.match(/Supabase (\d+)/) || [])[1] + ' ' + ((m.match(/"code":"(\w+)"/) || [])[1] || ''); }
  }
  return out;
}
const scrub = m => String(m || '').replace(/[^\s"']+@[^\s"']+/g, '[email]').replace(/\b[a-f0-9]{16,}\b/gi, '[hex]').replace(/\b\d{6}\b/g, '[code]').slice(0, 300);

module.exports = async (req, res) => {
  if (req.method === 'GET' && /[?&]check=1\b/.test(req.url || '')) {
    try { return L.send(res, 200, await check()); } catch (e) { return L.send(res, 500, { ok: false }); }
  }
  const b = req.method === 'GET' ? { action: 'me' } : L.body(req);
  const action = L.clean(b.action, 20);
  try {
    if (action === 'start') {
      const email = normEmail(b.email);
      if (!L.EMAIL_RE.test(email)) return L.send(res, 400, { ok: false, error: 'Please enter a valid email address.' });
      const since = new Date(Date.now() - 3600e3).toISOString();
      const recent = await L.dbSelect('member_codes', 'select=id&email=eq.' + q(email) + '&created_at=gte.' + q(since));
      if (recent.length >= MAX_CODES_PER_HOUR) {
        return L.send(res, 429, { ok: false, error: 'Too many sign-in emails for this address. Please wait an hour and try again.' });
      }
      const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
      const token = crypto.randomBytes(24).toString('hex');
      await L.dbInsert('member_codes', {
        email, code_hash: hmac('code', email + ':' + code), token_hash: hmac('token', email + ':' + token),
        expires_at: new Date(Date.now() + CODE_MINUTES * 60e3).toISOString()
      });
      const first = L.clean(b.first_name, 60);
      await L.sendEmail(codeEmail(email, first, code, token));
      return L.send(res, 200, { ok: true });
    }

    if (action === 'verify') {
      const email = normEmail(b.email);
      const code = L.clean(b.code, 6).replace(/\D/g, ''), token = L.clean(b.token, 64).replace(/[^a-f0-9]/g, '');
      if (!L.EMAIL_RE.test(email) || (!code && !token)) return L.send(res, 400, { ok: false, error: 'Enter the 6-digit code from your email.' });
      const now = new Date().toISOString();
      const rows = await L.dbSelect('member_codes', 'select=id,code_hash,token_hash,attempts&email=eq.' + q(email) +
        '&used_at=is.null&expires_at=gt.' + q(now) + '&order=created_at.desc&limit=1');
      const row = rows[0];
      const fail = msg => L.send(res, 401, { ok: false, error: msg });
      if (!row) return fail('That code has expired. Ask for a new one.');
      if (row.attempts >= MAX_TRIES) return fail('Too many tries. Ask for a new code.');
      const good = token ? same(hmac('token', email + ':' + token), row.token_hash) : same(hmac('code', email + ':' + code), row.code_hash);
      if (!good) {
        await L.dbPatch('member_codes', 'id=eq.' + row.id, { attempts: row.attempts + 1 });
        const left = MAX_TRIES - row.attempts - 1;
        return fail(left > 0 ? `That code doesn't match. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Too many tries. Ask for a new code.');
      }
      await L.dbPatch('member_codes', 'id=eq.' + row.id, { used_at: now });
      const first = L.clean(b.first_name, 60);
      await L.dbInsert('members', first ? { email, first_name: first } : { email }, { upsertOn: 'email', merge: !!first });
      const found = await L.dbSelect('members', 'select=id,email,first_name,created_at&email=eq.' + q(email) + '&limit=1');
      const member = found[0];
      if (!member) throw new Error('member not found after sign-in');
      await L.dbPatch('members', 'id=eq.' + member.id, { last_seen_at: now }).catch(() => {});
      setCookie(res, makeSession(member.id), SESSION_DAYS * 86400);
      return L.send(res, 200, await payload(member));
    }

    if (action === 'signout') {
      setCookie(res, '', 0);
      return L.send(res, 200, { ok: true });
    }

    // Everything below needs a signed-in member.
    const id = readSession(req);
    const member = id ? await memberById(id) : null;
    // Being signed out is a normal answer for 'me' (200), and an error for anything that changes data (401).
    if (!member) return L.send(res, action === 'me' ? 200 : 401, { ok: false, signed_in: false });

    if (action === 'me') return L.send(res, 200, await payload(member));

    if (action === 'name') {
      const first = L.clean(b.first_name, 60);
      if (!first) return L.send(res, 400, { ok: false, error: 'Please enter your first name.' });
      await L.dbPatch('members', 'id=eq.' + q(member.id), { first_name: first });
      return L.send(res, 200, { ok: true, member: { email: member.email, first_name: first } });
    }

    if (action === 'save') {
      const json = JSON.stringify(b.state || {});
      if (json.length > MAX_STATE_BYTES) return L.send(res, 413, { ok: false, error: 'Progress is too large to save.' });
      await L.dbInsert('member_progress', { member_id: member.id, state: JSON.parse(json), updated_at: new Date().toISOString() },
        { upsertOn: 'member_id', merge: true });
      return L.send(res, 200, { ok: true });
    }

    return L.send(res, 400, { ok: false, error: 'Unknown action.' });
  } catch (err) {
    console.error('Member ' + (action || 'request') + ' failed: ' + scrub(err && err.message)); // emails, codes and tokens removed
    return L.send(res, 500, { ok: false, error: 'Something went wrong on our side. Please try again.' });
  }
};
// For tests only.
module.exports._internal = { makeSession, readSession, hmac };
