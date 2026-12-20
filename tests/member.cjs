// Member sign-in: codes, links, limits, sessions, saved progress, privacy.
const assert = require('node:assert/strict');
process.env.MEMBER_SECRET = 'test-secret-'.padEnd(64, 'x');
const L = require('../api/_lib.js');
const T = { members: [], member_codes: [], member_progress: [], assessments: [] };
let seq = 1;
const parse = q => { const o = {}; for (const p of String(q || '').split('&')) { if (!p) continue; const i = p.indexOf('='); o[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); } return o; };
const match = (row, f) => Object.entries(f).every(([k, v]) => {
  if (['select', 'order', 'limit'].includes(k)) return true;
  const [op, ...rest] = v.split('.'); const val = rest.join('.'); const x = row[k];
  if (op === 'eq') return String(x) === val;
  if (op === 'is') return x == null;
  if (op === 'gt') return String(x) > val;
  if (op === 'gte') return String(x) >= val;
  throw new Error('unexpected filter ' + op);
});
L.dbSelect = async (t, q) => {
  const f = parse(q); let rows = T[t].filter(r => match(r, f));
  if (f.order) { const [c, d] = f.order.split('.'); rows = rows.slice().sort((a, b) => (a[c] > b[c] ? 1 : -1) * (d === 'desc' ? -1 : 1)); }
  if (f.limit) rows = rows.slice(0, +f.limit);
  const cols = f.select.split(',');
  return JSON.parse(JSON.stringify(rows.map(r => Object.fromEntries(cols.map(c => [c, r[c] ?? null])))));
};
L.dbInsert = async (t, row, opts) => {
  row = JSON.parse(JSON.stringify(row));
  if (opts && opts.upsertOn) { const ex = T[t].find(r => r[opts.upsertOn] === row[opts.upsertOn]); if (ex) { if (opts.merge) Object.assign(ex, row); return; } }
  if (t === 'members') T[t].push({ id: 'm' + (seq++), created_at: new Date().toISOString(), first_name: null, ...row });
  else if (t === 'member_codes') T[t].push({ id: seq++, created_at: new Date(Date.now() + seq).toISOString(), used_at: null, attempts: 0, ...row });
  else T[t].push(row);
};
L.dbPatch = async (t, q, row) => { const f = parse(q); for (const r of T[t]) if (match(r, f)) Object.assign(r, row); };
const mails = [];
L.sendEmail = async m => { mails.push(m); };
const member = require('../api/member.js');

async function call(body, cookie, method = 'POST') {
  const res = { headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, status(c) { this.statusCode = c; return this; }, end(s) { this.result = JSON.parse(s); } };
  await member({ method, body, headers: cookie ? { cookie } : {} }, res);
  return res;
}
const cookieOf = res => res.headers['set-cookie'].split(';')[0];
const lastCode = () => mails.at(-1).subject.slice(0, 6);
const lastToken = () => mails.at(-1).text.match(/&t=([a-f0-9]+)/)[1];

(async () => {
  const email = 'Synthetic.Member@Example.invalid', norm = email.toLowerCase();
  T.assessments.push({ email: norm, answers: Array(20).fill(2), harmony: 61, tier: 'Building', version: 'v1.3', created_at: '2026-12-19T15:00:00Z' });

  // Signed out: nothing is shown.
  assert.equal((await call(null, null, 'GET')).result.signed_in, false);
  // Bad email is refused; no email sent.
  assert.equal((await call({ action: 'start', email: 'nope' })).statusCode, 400);
  assert.equal(mails.length, 0);

  // Start: one email with a code and a link; only fingerprints stored.
  let r = await call({ action: 'start', email, first_name: 'Syn' });
  assert.equal(r.statusCode, 200); assert.deepEqual(r.result, { ok: true });
  assert.equal(mails.length, 1); assert.equal(mails[0].to, norm);
  assert.match(mails[0].subject, /^\d{6} is your Above Average Club sign-in code$/);
  assert.match(mails[0].html, /aboveaverageclub\.com\/member\?e=/);
  const code = lastCode();
  assert.ok(!JSON.stringify(T.member_codes).includes(code), 'raw code must not be stored');
  assert.ok(!JSON.stringify(T.member_codes).includes(lastToken()), 'raw link must not be stored');

  // Wrong code counts down, then locks.
  const wrong = code === '000000' ? '111111' : '000000';
  r = await call({ action: 'verify', email, code: wrong });
  assert.equal(r.statusCode, 401); assert.match(r.result.error, /4 tries left/);
  for (let i = 0; i < 4; i++) r = await call({ action: 'verify', email, code: wrong });
  assert.match(r.result.error, /Too many tries/);
  r = await call({ action: 'verify', email, code });
  assert.equal(r.statusCode, 401, 'locked code stays locked even with the right digits');

  // New code works; returns member + latest assessment and sets a secure cookie.
  await call({ action: 'start', email });
  r = await call({ action: 'verify', email: norm, code: lastCode(), first_name: 'Syn' });
  assert.equal(r.statusCode, 200);
  assert.equal(r.result.member.email, norm); assert.equal(r.result.member.first_name, 'Syn');
  assert.equal(r.result.assessment.harmony, 61); assert.equal(r.result.state, null);
  const set = r.headers['set-cookie'];
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) assert.ok(set.includes(flag), flag);
  const deviceA = cookieOf(r);
  assert.equal(T.members.length, 1);

  // A used code can't be used twice.
  const used = T.member_codes.find(c => c.used_at);
  assert.ok(used);
  assert.equal((await call({ action: 'verify', email, code: '123456' })).statusCode, 401);

  // Save on device A, sign in by link on device B, progress follows.
  const state = { baseline: { ts: 1, harmony: 61 }, marks: { awareness: true }, ret: { on: true } };
  assert.equal((await call({ action: 'save', state }, deviceA)).statusCode, 200);
  await call({ action: 'start', email });
  r = await call({ action: 'verify', email, token: lastToken() });
  assert.equal(r.statusCode, 200); assert.deepEqual(r.result.state, state);
  const deviceB = cookieOf(r);
  assert.equal(T.members.length, 1, 'same person, one account');
  r = await call(null, deviceB, 'GET'); assert.equal(r.statusCode, 200); assert.deepEqual(r.result.state, state);

  // Name can be set once signed in, and needs a value.
  assert.equal((await call({ action: 'name', first_name: '' }, deviceA)).statusCode, 400);
  r = await call({ action: 'name', first_name: 'Synthia' }, deviceA);
  assert.equal(r.result.member.first_name, 'Synthia'); assert.equal(T.members[0].first_name, 'Synthia');
  assert.equal((await call({ action: 'name', first_name: 'X' })).statusCode, 401);

  // A forged or tampered cookie gets nothing.
  const [name, val] = deviceA.split('=');
  const parts = decodeURIComponent(val).split('.');
  assert.equal((await call(null, name + '=' + encodeURIComponent(['m999', parts[1], parts[2]].join('.')), 'GET')).result.signed_in, false);
  assert.equal((await call(null, name + '=' + encodeURIComponent([parts[0], String(Date.now() + 9e12), parts[2]].join('.')), 'GET')).result.signed_in, false);
  // Expired session gets nothing.
  const { makeSession } = member._internal;
  const realNow = Date.now; Date.now = () => realNow() - 91 * 864e5; const old = makeSession(parts[0]); Date.now = realNow;
  assert.equal((await call(null, 'aac_member=' + encodeURIComponent(old), 'GET')).result.signed_in, false);

  // Saving is capped and needs a session.
  assert.equal((await call({ action: 'save', state })).statusCode, 401);
  assert.equal((await call({ action: 'save', state: { big: 'x'.repeat(70000) } }, deviceA)).statusCode, 413);

  // Another person's sign-in never shows this member's data.
  await call({ action: 'start', email: 'other@example.invalid' });
  r = await call({ action: 'verify', email: 'other@example.invalid', code: lastCode() });
  assert.equal(r.result.state, null); assert.equal(r.result.assessment, null);

  // Rate limit: at most 5 sign-in emails an hour per address.
  const before = mails.length; let last;
  for (let i = 0; i < 6; i++) last = await call({ action: 'start', email: 'limit@example.invalid' });
  assert.equal(last.statusCode, 429); assert.equal(mails.length - before, 5);

  // Sign out clears the cookie.
  r = await call({ action: 'signout' }, deviceA);
  assert.match(r.headers['set-cookie'], /Max-Age=0/);

  // Without MEMBER_SECRET nothing works (fails closed), and errors don't leak details.
  const s = process.env.MEMBER_SECRET; delete process.env.MEMBER_SECRET;
  r = await call({ action: 'start', email: 'x@example.invalid' });
  assert.equal(r.statusCode, 500); assert.ok(!/MEMBER_SECRET/.test(r.result.error));
  process.env.MEMBER_SECRET = s;
  // Self-check reports configuration only, never values.
  const res2 = { headers: {}, setHeader() {}, status(c) { this.statusCode = c; return this; }, end(x) { this.result = JSON.parse(x); } };
  await member({ method: 'GET', url: '/api/member?check=1', headers: {} }, res2);
  assert.deepEqual(res2.result, { secret: true, email: false, project: 'unknown', tables: { assessments: 'ok', members: 'ok', member_codes: 'ok', member_progress: 'ok' } });
  assert.ok(!JSON.stringify(res2.result).includes(process.env.MEMBER_SECRET));
  console.log('member sign-in ok');
})().catch(e => { console.error(e); process.exit(1); });
