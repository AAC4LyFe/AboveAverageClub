// POST /api/assessment — score on the server, store the result, email the report.
'use strict';
const AAC = require('../harmony.js');
const Rhythm=require('../course.js');
const L = require('./_lib.js');
const W = require('./_witness.js');

function bar(v) {
  const pct = Math.round((v / 4) * 100);
  const col = v >= 3 ? '#1F8A5B' : (v <= 1 ? '#C8573D' : '#C89F4F');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1ECE3;border-radius:6px;"><tr>
    <td width="${Math.max(pct, 2)}%" style="background:${col};height:10px;border-radius:6px;font-size:0;line-height:0;">&nbsp;</td><td style="font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
}


// Radar chart image for email (email apps cannot run charts). Drawn by QuickChart,
// which receives only the five dimension scores — never a name or email address.
function radarUrl(r) {
  const cfg = {
    type: 'radar',
    data: {
      labels: AAC.DIMS.map(d => d.label),
      datasets: [
        { label: 'Your line', data: AAC.DIMS.map(d => r.dims[d.key]), backgroundColor: 'rgba(200,159,79,0.30)', borderColor: '#C89F4F', borderWidth: 3, pointBackgroundColor: AAC.DIMS.map(d => r.dims[d.key] >= 3 ? '#1F8A5B' : (r.dims[d.key] <= 1 ? '#C8573D' : '#C89F4F')), pointRadius: 5 },
        { label: 'The Average Line (2.0)', data: [2, 2, 2, 2, 2], fill: false, borderColor: '#8C93A1', borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }
      ]
    },
    options: {
      legend: { position: 'bottom', labels: { fontColor: '#142033', fontSize: 13 } },
      scale: { ticks: { min: 0, max: 4, stepSize: 1, backdropColor: 'rgba(0,0,0,0)', fontColor: '#8C93A1' }, pointLabels: { fontSize: 15, fontStyle: 'bold', fontColor: '#142033' }, gridLines: { color: '#E4DED3' }, angleLines: { color: '#E4DED3' } }
    }
  };
  return 'https://quickchart.io/chart?w=520&h=440&bkg=white&c=' + encodeURIComponent(JSON.stringify(cfg));
}

function tierLadder(r) {
  // One tier per row, highest at the top, so names never wrap on a phone.
  const rows = AAC.TIERS.map(t => {
    const on = t.name === r.tier.name;
    const range = t.min === 85 ? '85–100' : t.min + '–' + (AAC.TIERS[AAC.TIERS.indexOf(t) - 1].min - 1);
    const cell = on ? 'background:#0F1D32;color:#FFFFFF;font-weight:bold;' : 'background:#F1ECE3;color:#5B6576;';
    return `<tr><td style="padding:9px 14px;font-size:14px;border-radius:6px 0 0 6px;${cell}">${L.esc(t.name)}${on ? ' <span style="color:#E7CC8F;">&larr; You are here</span>' : ''}</td>` +
      `<td style="padding:9px 14px;font-size:13px;text-align:right;white-space:nowrap;border-radius:0 6px 6px 0;${cell}">${range}</td></tr>` +
      `<tr><td colspan="2" style="height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>`;
  }).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:10px 0 4px;">${rows}</table>`;
}

function reportEmail(first, r) {
  const rows = AAC.DIMS.map(d => {
    const v = r.dims[d.key];
    return `<tr><td style="padding:8px 0;width:110px;font-weight:bold;">${d.label}</td>
      <td style="padding:8px 10px;">${bar(v)}</td>
      <td style="padding:8px 0;width:70px;text-align:right;font-weight:bold;">${v.toFixed(2)} / 4</td></tr>`;
  }).join('');
  const care = r.careFlag ? `
    <div style="margin:22px 0;padding:16px 18px;background:#FFF7F2;border:1px solid #EBC3B6;border-radius:10px;">
      <strong>A note from our team.</strong> Some of your answers suggest you may be carrying something heavy right now.
      Please consider reaching out to a doctor, a counselor, a pastor, or someone you trust. AAC is meant to walk alongside real care — never replace it.
      <br><br><strong>If you are in crisis or thinking about harming yourself, call or text 988</strong> (Suicide &amp; Crisis Lifeline, U.S.) or your local emergency number. Reaching out is above average.
    </div>` : '';
  const html = `
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#9A7631;font-weight:bold;">Here is your line</p>
    <p>${L.esc(first)}, most people go years without taking an honest look at where they actually stand. You just did it in a few minutes.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;background:#0F1D32;border-radius:12px;"><tr><td style="padding:22px 24px;color:#FFFFFF;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#E7CC8F;">Harmony Score · ${L.esc(r.version)}</div>
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:44px;font-weight:bold;line-height:1.1;">${r.harmony} <span style="font-size:18px;color:#B9C1CF;">/ 100</span></div>
      <div style="font-size:14px;color:#E7CC8F;font-weight:bold;">${L.esc(r.tier.name)}</div>
      <div style="font-size:13px;color:#B9C1CF;margin-top:6px;">Raw score: ${r.raw.toFixed(2)} / 20</div>
    </td></tr></table>
    <p style="color:#364256;">${L.esc(r.tier.summary)}</p>
    ${tierLadder(r)}
    <p style="margin:2px 0 0;font-size:12px;color:#5B6576;text-align:center;">Where your Harmony Score falls today</p>
    <h3 style="font-family:Georgia,'Times New Roman',serif;font-size:19px;margin:24px 0 6px;">Your shape</h3>
    <p style="margin:0 0 8px;font-size:13px;color:#5B6576;">A balanced life forms an even shape outside the dashed Average Line.</p>
    <div style="text-align:center;"><img src="${radarUrl(r)}" width="520" alt="Your five-dimension chart: ${AAC.DIMS.map(d => d.label + ' ' + r.dims[d.key].toFixed(2)).join(', ')}" style="max-width:100%;height:auto;border:1px solid #E4DED3;border-radius:10px;"></div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 6px;background:#FAF8F5;border:1px solid #E4DED3;border-radius:10px;"><tr><td style="padding:16px 18px;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#9A7631;font-weight:bold;">What your numbers mean</div>
      <p style="margin:8px 0 6px;"><strong>The Harmony Index</strong> is the measuring tool: 20 honest questions across five parts of life — Spiritual, Physical, Intellectual, Social, and Emotional. Each part is scored from 0 to 4. A 2 is the Average Line.</p>
      <p style="margin:0 0 6px;"><strong>Your Harmony Score</strong> is one number from 0 to 100. Half of it comes from your average across all five, and half from your lowest one. That is why balance counts — and why raising your lowest area lifts your score the most.</p>
      <p style="margin:0;color:#5B6576;font-size:13px;">Your raw score (out of 20) simply adds the five together.</p>
    </td></tr></table>
    <h3 style="font-family:Georgia,'Times New Roman',serif;font-size:19px;margin:22px 0 6px;">Your five dimensions</h3>
    <p style="margin:0 0 4px;font-size:13px;color:#5B6576;">Scale 0–4. The Average Line is 2.0.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
    <h3 style="font-family:Georgia,'Times New Roman',serif;font-size:19px;margin:24px 0 6px;">Your starting point: ${L.esc(r.lowest.label)}</h3>
    <p>You don’t need to overhaul your entire life by tomorrow morning. Trying to fix all five dimensions at once is how people burn out by Thursday.
    ${L.esc(r.explanation)}</p>
    <div style="margin:16px 0;padding:16px 18px;border-left:4px solid #C89F4F;background:#FAF8F5;border-radius:0 10px 10px 0;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#9A7631;font-weight:bold;">Your one above-average move today</div>
      <div style="font-weight:bold;margin-top:6px;">${L.esc(r.action)}</div>
    </div>
    <p>${L.esc(r.reason)} <a href="${L.esc(r.weekLink)}">Open my seven-day rhythm</a>. Keep this link private.</p>
    ${care}
    <h3 style="font-family:Georgia,'Times New Roman',serif;font-size:19px;margin:24px 0 6px;">What happens next</h3>
    <p>Above Average Club’s Founding Cohort opens to the public on January 22, 2027. You’ll hear about it before the doors open.
    In the meantime, you can retake the assessment anytime at <a href="${L.SITE}/assessment" style="color:#9A7631;">aboveaverageclub.com/assessment</a> to see your line move.</p>
    <p>Until then, keep the standard.</p>
    <p style="margin-top:22px;">Larry Carter Jr.<br><span style="color:#5B6576;">Founder &amp; Steward, Above Average Club</span></p>
    <p style="font-size:14px;color:#364256;"><strong>P.S.</strong> Hit reply and tell me the one above-average thing you’re doing today.</p>`;
  const text = [
    `Here is your line, ${first}.`, '',
    `Harmony Score: ${r.harmony}/100 (${r.tier.name}) · Raw score: ${r.raw.toFixed(2)}/20`, r.tier.summary, '',
    ...AAC.DIMS.map(d => `${d.label}: ${r.dims[d.key].toFixed(2)} / 4`), '',
    r.explanation, `Your starting point: ${r.lowest.label} (${r.lowestFacet})`,
    `Your one above-average move today: ${r.action}`, r.reason, `Private seven-day rhythm: ${r.weekLink}`, '',
    r.careFlag ? 'A note from our team: some of your answers suggest you may be carrying something heavy. Please reach out to someone you trust or a professional. If you are in crisis, call or text 988 (U.S.).\n' : '',
    'The Founding Cohort opens to the public on January 22, 2027. Retake the assessment anytime: ' + L.SITE + '/assessment', '',
    'Keep the standard.', 'Larry Carter Jr.', 'Founder & Steward, Above Average Club', '',
    'P.S. Hit reply and tell me the one above-average thing you’re doing today.'
  ].join('\n');
  return { subject: `Your Harmony Score: ${r.harmony}/100 — here is your line`, html: L.layout(html, 'Here is your line across all five dimensions, and your first move today.'), text };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  const b = L.body(req);
  if (b.company) return L.send(res, 200, { ok: true }); // honeypot: quietly ignore bots

  const first = L.clean(b.first_name, 60), last = L.clean(b.last_name, 60);
  const email = L.clean(b.email, 120).toLowerCase();
  if (!first) return L.send(res, 400, { error: 'First name is required.' });
  if (!L.EMAIL_RE.test(email)) return L.send(res, 400, { error: 'A valid email is required.' });
  if (!AAC.validAnswers(b.answers)) return L.send(res, 400, { error: 'Answers are incomplete.' });

  const r = AAC.score(b.answers); // never trust a score computed in the browser
  const schedule=Rhythm.plan(AAC,b.answers);
  r.reason=schedule.reason;
  r.weekLink=L.SITE+'/week#r'+schedule.ids.join('-');
  const warnings = [];

  // 1) Email the report. This is the promise the page makes, so it decides success.
  try {
    const e = reportEmail(first, r);
    await L.sendEmail({ to: email, subject: e.subject, html: e.html, text: e.text });
  } catch (err) {
    console.error('report email failed', err.message);
    return L.send(res, 502, { error: 'Email could not be sent.' });
  }

  // 2) Store the result (after a successful send). Failures are logged, not hidden.
  const row = {
    first_name: first, last_name: last || null, email,
    answers: b.answers, dims: r.dims, raw_score: r.raw, harmony: r.harmony, tier: r.tier.name,
    lowest_dim: r.lowest.key, lowest_facet: r.lowestFacet, care_flag: r.careFlag,
    care_reasons: r.careReasons, version: r.version, wants_witness: !!b.witness,
    research_consent: b.research === true
  };
  try {
    await L.dbInsert('assessments', row);
  } catch (err) {
    // If the research_consent column hasn't been added yet, still save the result without it.
    if (/research_consent/.test(err.message || '')) {
      const { research_consent, ...rest } = row;
      try { await L.dbInsert('assessments', rest); warnings.push('research_consent column missing'); }
      catch (err2) { console.error('db insert failed', err2.message); warnings.push('db'); }
    } else { console.error('db insert failed', err.message); warnings.push('db'); }
  }

  // 3) Weekly Witness opt-in: save, then send this week's issue right away.
  let witnessStatus = 'not requested';
  if (b.witness) {
    try { await L.dbInsert('subscribers', { email, first_name: first, source: 'assessment', unsubscribed_at: null }, { upsertOn: 'email', merge: true }); }
    catch (err) { console.error('subscriber insert failed', err.message); warnings.push('subscriber'); }
    try { await L.addContact({ email, first_name: first, last_name: last }); }
    catch (err) { console.error('resend contact failed', err.message); }
    try { witnessStatus = await W.sendToOne({ email, first, welcome: true }); }
    catch (err) { console.error('witness send failed', err.message); witnessStatus = 'error: ' + err.message.slice(0, 80); }
  }

  // 4) Notify the AAC inbox.
  try {
    await L.sendEmail({
      to: L.NOTIFY(),
      subject: `New assessment: ${(first + " " + last).trim()} — ${r.harmony}/100${r.careFlag ? ' — CARE FLAG' : ''}`,
      text: [`${first} ${last} <${email}>`, `Harmony ${r.harmony}/100 (${r.tier.name}), raw ${r.raw}/20`,
        ...AAC.DIMS.map(d => `${d.label}: ${r.dims[d.key]}`), `Lowest: ${r.lowest.label} (${r.lowestFacet})`,
        `Care flag: ${r.careFlag ? 'YES — ' + r.careReasons.join('; ') : 'no'}`, `Weekly Witness: ${b.witness ? 'yes (' + witnessStatus + ')' : 'no'}`, `Research consent: ${b.research === true ? 'yes' : 'no'}`,
        warnings.length ? 'Storage warnings: ' + warnings.join(', ') : ''].join('\n'),
      html: undefined
    });
  } catch (err) { console.error('notify failed', err.message); }

  return L.send(res, 200, { ok: true, harmony: r.harmony });
};
