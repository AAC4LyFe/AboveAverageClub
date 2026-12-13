// GET  /api/unsubscribe?e=…&t=…  → confirmation page with one button
// POST /api/unsubscribe?e=…&t=…  → unsubscribes (also handles one-click unsubscribe from mail apps, RFC 8058)
'use strict';
const L = require('./_lib.js');

function page(res, status, title, msg, form) {
  res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Above Average Club</title><meta name="robots" content="noindex"></head>
<body style="margin:0;background:#0F1D32;font-family:Arial,Helvetica,sans-serif;color:#F4F1EA;">
<div style="max-width:520px;margin:12vh auto;padding:32px 28px;background:#182C4B;border:1px solid rgba(200,159,79,.5);border-radius:14px;">
<div style="font-family:Georgia,serif;font-size:22px;font-weight:bold;">Above Average Club</div>
<h1 style="font-family:Georgia,serif;font-size:26px;margin:22px 0 10px;">${title}</h1>
<p style="line-height:1.6;color:#D5DAE3;">${msg}</p>${form || ''}
<p style="margin-top:26px;"><a href="/" style="color:#E7CC8F;">aboveaverageclub.com</a></p></div></body></html>`);
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const email = L.clean(q.e, 120).toLowerCase();
  const token = L.clean(q.t, 64);
  let valid = false;
  try { valid = L.EMAIL_RE.test(email) && token === L.unsubToken(email); } catch (e) { valid = false; }
  if (!valid) return page(res, 400, 'Link not recognized', 'This unsubscribe link is incomplete or has expired. Reply to any Weekly Witness email, or write to info@aboveaverageclub.com, and we will remove you by hand.');

  if (req.method === 'GET') {
    const action = '/api/unsubscribe?e=' + encodeURIComponent(email) + '&t=' + token;
    return page(res, 200, 'Unsubscribe from the Weekly Witness?', `We'll stop sending the Weekly Witness to <strong>${L.esc(email)}</strong>.`,
      `<form method="post" action="${action}"><button type="submit" style="margin-top:8px;background:#C89F4F;color:#0F1D32;border:0;border-radius:8px;padding:12px 20px;font-weight:bold;font-size:15px;cursor:pointer;">Unsubscribe</button></form>`);
  }
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });

  try {
    await L.dbPatch('subscribers', 'email=eq.' + encodeURIComponent(email), { unsubscribed_at: new Date().toISOString() });
  } catch (err) {
    console.error('unsubscribe failed', err.message);
    return page(res, 502, 'Something went wrong', 'We could not process that just now. Please try again, or write to info@aboveaverageclub.com and we will remove you by hand.');
  }
  return page(res, 200, 'You are unsubscribed', 'You will not receive the Weekly Witness anymore. Your assessment results are unaffected. You are always welcome back.');
};
