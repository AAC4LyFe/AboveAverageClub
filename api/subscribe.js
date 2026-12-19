// POST /api/subscribe — join the free Weekly Witness.
'use strict';
const L = require('./_lib.js');
const W = require('./_witness.js');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  const b = L.body(req);
  if (b.company) return L.send(res, 200, { ok: true }); // honeypot
  const email = L.clean(b.email, 120).toLowerCase();
  const first = L.clean(b.first_name, 60);
  if (!L.EMAIL_RE.test(email)) return L.send(res, 400, { error: 'A valid email is required.' });

  try {
    const row = { email, source: L.clean(b.source, 30) || 'site', unsubscribed_at: null };
    if (first) row.first_name = first;
    await L.dbInsert('subscribers', row, { upsertOn: 'email', merge: true });
  } catch (err) {
    console.error('subscriber insert failed', err.message);
    return L.send(res, 502, { error: 'Could not save your sign-up.' });
  }
  try { await L.addContact({ email, first_name: first }); } catch (err) { console.error('resend contact failed', err.message); }

  // Send this week's issue right away (it carries its own welcome line).
  let status = '';
  try { status = await W.sendToOne({ email, first, welcome: true }); }
  catch (err) { console.error('witness send failed', err.message); status = 'error'; }
  if (!/Issue \d+ sent/.test(status)) { // no issue went out, so send the simple welcome instead
    const hi = first ? L.esc(first) + ', welcome' : 'Welcome';
    try {
      await L.sendEmail({
        to: email,
        subject: 'You are on the Above Average Club list',
        text: `${first ? first + ', welcome' : 'Welcome'}. You are on the Above Average Club list.\n\nWe are building Above Average Club carefully right now, so the Weekly Witness is paused for the moment. You will hear from us when it returns and when daily membership opens, and not before.\n\nIf you haven't yet, take the free Five-Dimension Assessment: ${L.SITE}/assessment\n\nKeep the standard.\nLarry Carter Jr.\nAbove Average Club`,
        html: L.layout(`<p style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;margin:0 0 12px;">${hi}. You’re on the list.</p>
          <p>We are building Above Average Club carefully right now, so the Weekly Witness is paused for the moment. You will hear from us when it returns and when daily membership opens, and not before.</p>
          <p>If you haven’t yet, take the free <a href="${L.SITE}/assessment" style="color:#9A7631;">Five-Dimension Assessment</a> and see your ${L.mark('Harmony Score')}.</p>
          <p>Keep the standard.</p><p>Larry Carter Jr.<br><span style="color:#5B6576;">Founder &amp; Steward, Above Average Club</span></p>`, 'You are on the Above Average Club list.')
      });
    } catch (err) { console.error('welcome email failed', err.message); }
  }

  return L.send(res, 200, { ok: true });
};
