// POST /api/subscribe — join the free Weekly Witness.
'use strict';
const L = require('./_lib.js');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  const b = L.body(req);
  if (b.company) return L.send(res, 200, { ok: true }); // honeypot
  const email = L.clean(b.email, 120).toLowerCase();
  const first = L.clean(b.first_name, 60);
  if (!L.EMAIL_RE.test(email)) return L.send(res, 400, { error: 'A valid email is required.' });

  try {
    await L.dbInsert('subscribers', { email, first_name: first || null, source: L.clean(b.source, 30) || 'site' }, { upsertOn: 'email' });
  } catch (err) {
    console.error('subscriber insert failed', err.message);
    return L.send(res, 502, { error: 'Could not save your sign-up.' });
  }
  try { await L.addContact({ email, first_name: first }); } catch (err) { console.error('resend contact failed', err.message); }

  const hi = first ? L.esc(first) + ', welcome' : 'Welcome';
  try {
    await L.sendEmail({
      to: email,
      subject: 'Welcome to the Weekly Witness',
      text: `${first ? first + ', welcome' : 'Welcome'} to the Weekly Witness.\n\nOnce a week you'll receive a Scripture, a call to action, a quote, and a chant — one higher standard for the week ahead.\n\nIf you haven't yet, take the free Five-Dimension Assessment: ${L.SITE}/assessment\n\nKeep the standard.\nLarry Carter Jr.\nAbove Average Club`,
      html: L.layout(`<p style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;margin:0 0 12px;">${hi} to the Weekly Witness.</p>
        <p>Once a week you’ll receive a Scripture, a call to action, a quote, and a chant — one higher standard for the week ahead.</p>
        <p>If you haven’t yet, take the free <a href="${L.SITE}/assessment" style="color:#9A7631;">Five-Dimension Assessment</a> and see your Harmony Score.</p>
        <p>Keep the standard.</p><p>Larry Carter Jr.<br><span style="color:#5B6576;">Founder &amp; Steward, Above Average Club</span></p>`, 'One email a week. One higher standard.')
    });
  } catch (err) { console.error('welcome email failed', err.message); }

  return L.send(res, 200, { ok: true });
};
