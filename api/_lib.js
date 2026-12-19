// Shared server helpers for Above Average Club (Vercel Node functions).
// Files in /api that start with "_" are not exposed as endpoints.
'use strict';

const env = (k, d) => (process.env[k] && process.env[k].trim()) || d;
const SITE = 'https://aboveaverageclub.com';
const FROM = () => env('FROM_EMAIL', 'Above Average Club <info@aboveaverageclub.com>');
const REPLY_TO = () => env('REPLY_TO_EMAIL', 'info@aboveaverageclub.com');
const NOTIFY = () => env('NOTIFY_EMAIL', 'info@aboveaverageclub.com');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, max);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

// ---- Supabase (PostgREST) ----
async function dbInsert(table, row, opts) {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Supabase is not configured');
  const headers = { 'Content-Type': 'application/json', apikey: key, Prefer: 'return=minimal' };
  if (!key.startsWith('sb_')) headers.Authorization = 'Bearer ' + key; // legacy JWT service_role key
  let q = '';
  if (opts && opts.upsertOn) {
    q = '?on_conflict=' + opts.upsertOn;
    headers.Prefer += opts.merge ? ',resolution=merge-duplicates' : ',resolution=ignore-duplicates';
  }
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/' + table + q, { method: 'POST', headers, body: JSON.stringify(row) });
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 300));
}

function dbHeaders() {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const h = { 'Content-Type': 'application/json', apikey: key };
  if (!key.startsWith('sb_')) h.Authorization = 'Bearer ' + key;
  return h;
}
function dbUrl(table, query) {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Supabase is not configured');
  return url.replace(/\/$/, '') + '/rest/v1/' + table + (query ? '?' + query : '');
}
// Read rows: query is a PostgREST query string, e.g. "select=email&unsubscribed_at=is.null"
async function dbSelect(table, query) {
  const r = await fetch(dbUrl(table, query), { method: 'GET', headers: dbHeaders() });
  const text = await r.text();
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + text.slice(0, 300));
  try { return JSON.parse(text); } catch (e) { return []; }
}
// Update rows matching the query (e.g. "email=eq.someone@example.com")
async function dbPatch(table, query, row) {
  const h = dbHeaders(); h.Prefer = 'return=minimal';
  const r = await fetch(dbUrl(table, query), { method: 'PATCH', headers: h, body: JSON.stringify(row) });
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 300));
}

// ---- Resend ----
async function resend(path, payload) {
  const key = env('RESEND_API_KEY');
  if (!key) throw new Error('Resend is not configured');
  const r = await fetch('https://api.resend.com' + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await r.text();
  if (!r.ok) throw new Error('Resend ' + r.status + ': ' + text.slice(0, 300));
  try { return JSON.parse(text); } catch (e) { return {}; }
}

function sendEmail({ to, subject, html, text, headers }) {
  const p = { from: FROM(), to: [to], reply_to: REPLY_TO(), subject, html, text };
  if (headers) p.headers = headers;
  return resend('/emails', p);
}
// Up to 100 emails in one call. Each item: { to, subject, html, text, headers }
function sendBatch(items) {
  return resend('/emails/batch', items.map(m => {
    const p = { from: FROM(), to: [m.to], reply_to: REPLY_TO(), subject: m.subject, html: m.html, text: m.text };
    if (m.headers) p.headers = m.headers;
    return p;
  }));
}

// Signed unsubscribe links (UNSUBSCRIBE_SECRET lives only in Vercel's settings).
function unsubToken(email) {
  const secret = env('UNSUBSCRIBE_SECRET');
  if (!secret) throw new Error('UNSUBSCRIBE_SECRET is not set');
  return require('crypto').createHmac('sha256', secret).update(String(email).toLowerCase()).digest('hex').slice(0, 32);
}
function unsubUrl(email) {
  return SITE + '/api/unsubscribe?e=' + encodeURIComponent(email) + '&t=' + unsubToken(email);
}

// Add to the Weekly Witness list in Resend Contacts (used for Broadcasts, which handle unsubscribes).
async function addContact({ email, first_name, last_name }) {
  const payload = { email, unsubscribed: false };
  if (first_name) payload.first_name = first_name;
  if (last_name) payload.last_name = last_name;
  const seg = env('RESEND_SEGMENT_ID');
  if (seg) payload.segments = [seg];
  return resend('/contacts', payload);
}

// ---- Email layout ----
function layout(inner, preheader, footerNote) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF8F5;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader || '')}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E4DED3;border-radius:14px;overflow:hidden;">
<tr><td style="background:#0F1D32;padding:22px 28px;">
  <div style="font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:bold;color:#FFFFFF;">Above Average Club</div>
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E7CC8F;margin-top:4px;">Average Is the New Mediocre</div>
</td></tr>
<tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#142033;">${inner}</td></tr>
<tr><td style="padding:18px 28px;background:#F1ECE3;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#5B6576;">
  Above Average Club · A Skye Pointe, LLC Company · <a href="${SITE}" style="color:#9A7631;">aboveaverageclub.com</a><br>
  AAC is a formation community, not medical or psychological care. ${footerNote || 'You received this because you requested it at aboveaverageclub.com.'}
</td></tr></table></td></tr></table></body></html>`;
}

// Keep branded labels in presentation only. Database values remain unchanged.
function mark(name, dark=false) {
  const tint=dark ? '#3A3B3C' : '#F7EBCF';
  return `<span style="background-color:${tint};border-radius:3px;padding:0 2px;">${esc(name)}™</span>`;
}
module.exports = { mark, env, SITE, NOTIFY, EMAIL_RE, send, clean, esc, body, dbInsert, dbSelect, dbPatch, sendEmail, sendBatch, unsubToken, unsubUrl, addContact, layout };
