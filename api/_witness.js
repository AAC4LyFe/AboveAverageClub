// The Weekly Witness: one-page issue design + who gets which issue.
// Issues live in the Supabase table "witness_issues" (one row per week).
// Every send is recorded in "witness_sends", so nobody ever gets the same issue twice.
'use strict';
const L = require('./_lib.js');

const TZ = 'America/New_York';
const STALE_DAYS = 6; // the weekly run only sends an issue dated within the last 6 days

// PAUSED (Dec 18, 2026): Larry paused the Weekly Witness while the site is in open development.
// While true, nothing is sent: not the Monday run, not the issue new subscribers used to get.
// To restart later, change true to false and upload this file.
const PAUSED = true;

function todayET(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date());
}
function daysBetween(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
function longDate(iso) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// Legal + safety requirements before any Weekly Witness goes out.
function missingSetup() {
  const miss = [];
  if (!L.env('MAILING_ADDRESS')) miss.push('MAILING_ADDRESS');
  if (!L.env('UNSUBSCRIBE_SECRET')) miss.push('UNSUBSCRIBE_SECRET');
  return miss;
}

async function latestIssue(today) {
  const rows = await L.dbSelect('witness_issues',
    'select=*&send_on=lte.' + (today || todayET()) + '&order=send_on.desc,issue_no.desc&limit=1');
  return rows[0] || null;
}

// ---------- the one-page design ----------
const GOLD = '#9A7631', NAVY = '#0F1D32', INK = '#142033', MUTED = '#5B6576';
const label = t => `<div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${GOLD};font-weight:bold;margin:0 0 8px;">${t}</div>`;
const para = t => String(t || '').split(/\n\s*\n/).map(p => `<p style="margin:0 0 12px;">${L.esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
const block = (lbl, inner) => `<tr><td style="padding:0 0 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  <td width="4" style="background:#C89F4F;border-radius:2px;font-size:0;">&nbsp;</td>
  <td style="padding:2px 0 2px 16px;">${label(lbl)}${inner}</td></tr></table></td></tr>`;

function render(issue, opts) {
  const o = opts || {};
  const first = o.first ? L.esc(o.first) : '';
  const date = longDate(issue.send_on);
  const unsub = L.unsubUrl(o.email);
  const address = L.esc(L.env('MAILING_ADDRESS'));
  const welcome = o.welcome ? `
    <div style="margin:0 0 22px;padding:14px 16px;border:1px solid #E7CC8F;border-radius:10px;background:#FBF6EC;font-size:14px;">
      <strong>${first ? 'Welcome, ' + first + '!' : 'Welcome!'}</strong> Here is this week's issue of the Weekly Witness. A new one arrives every Monday morning.
    </div>` : '';

  const html = `
    ${welcome}
    <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${MUTED};">The Weekly Witness &middot; Issue ${issue.issue_no} &middot; ${date}</div>
    <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;font-weight:bold;color:${NAVY};margin:6px 0 22px;">${L.esc(issue.title)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${block('Ground &middot; ' + L.esc(issue.scripture_ref) + ' (' + L.esc(issue.translation) + ')',
        `<div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.55;font-style:italic;color:${NAVY};margin:0 0 12px;">&ldquo;${L.esc(issue.scripture_text)}&rdquo;</div>${para(issue.ground_note)}`)}
      ${block('Do &middot; This week\'s move', para(issue.do_text))}
      ${block('See', `<div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1.45;color:${NAVY};margin:0 0 6px;">&ldquo;${L.esc(issue.see_quote)}&rdquo;</div>
        <div style="font-size:13px;color:${MUTED};">&mdash; ${L.esc(issue.see_source)}</div>`)}
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:${NAVY};border-radius:12px;"><tr><td style="padding:22px 24px;text-align:center;">
      <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#E7CC8F;font-weight:bold;margin:0 0 10px;">Become &middot; Say it out loud</div>
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:20px;line-height:1.5;color:#FFFFFF;">${L.esc(issue.become_text).replace(/\n/g, '<br>')}</div>
    </td></tr></table>
    ${issue.tip_title ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#F1ECE3;border-radius:12px;"><tr><td style="padding:18px 20px;">
      ${label(L.mark('Harmony Tip'))}
      <div style="font-weight:bold;font-size:16px;color:${NAVY};margin:0 0 6px;">${L.esc(issue.tip_title)}</div>
      <div style="font-size:14px;">${para(issue.tip_text)}</div>
    </td></tr></table>` : ''}
    ${issue.steward_note ? `${label('From the Steward')}${para(issue.steward_note)}
      <p style="margin:0 0 24px;">Larry Carter Jr.<br><span style="color:${MUTED};font-size:13px;">Founder &amp; Steward, Above Average Club</span></p>` : ''}
    ${issue.update_text ? `<div style="border-top:1px solid #E4DED3;padding-top:18px;">${label('Our Founding Season')}${para(issue.update_text)}</div>` : ''}
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;"><tr><td style="background:#C89F4F;border-radius:8px;">
      <a href="${L.SITE}/assessment" style="display:inline-block;padding:12px 20px;font-weight:bold;color:${NAVY};text-decoration:none;">Share the assessment with a friend &rarr;</a>
    </td></tr></table>
    <p style="font-size:13px;color:${MUTED};margin:8px 0 0;">Know someone running on autopilot? Forward this email or send them to aboveaverageclub.com/assessment.</p>`;

  const footer = `You're receiving the Weekly Witness because you signed up at aboveaverageclub.com.<br>
    Skye Pointe, LLC &middot; ${address}<br>
    <a href="${unsub}" style="color:${GOLD};">Unsubscribe</a> &middot; one click, no questions asked.`;

  const text = [
    o.welcome ? `${o.first ? 'Welcome, ' + o.first + '!' : 'Welcome!'} Here is this week's issue. A new one arrives every Monday morning.\n` : '',
    `THE WEEKLY WITNESS · Issue ${issue.issue_no} · ${date}`,
    issue.title.toUpperCase(), '',
    `GROUND · ${issue.scripture_ref} (${issue.translation})`, `"${issue.scripture_text}"`, issue.ground_note, '',
    `DO · This week's move`, issue.do_text, '',
    `SEE`, `"${issue.see_quote}" — ${issue.see_source}`, '',
    `BECOME · Say it out loud`, issue.become_text, '',
    issue.tip_title ? `HARMONY TIP™ · ${issue.tip_title}\n${issue.tip_text}\n` : '',
    issue.steward_note ? `FROM THE STEWARD\n${issue.steward_note}\nLarry Carter Jr., Founder & Steward\n` : '',
    issue.update_text ? `OUR FOUNDING SEASON\n${issue.update_text}\n` : '',
    `Share the assessment: ${L.SITE}/assessment`, '',
    `Skye Pointe, LLC · ${L.env('MAILING_ADDRESS')}`, `Unsubscribe: ${unsub}`
  ].join('\n');

  return {
    to: o.email,
    subject: `${o.welcome ? 'Your first Weekly Witness: ' : 'Weekly Witness: '}${issue.title}`,
    html: L.layout(html, issue.preheader || 'One Scripture, one move, one quote and one line for the week ahead.', footer),
    text,
    headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
  };
}

async function alreadySent(issueNo, email) {
  const rows = await L.dbSelect('witness_sends', 'select=email&issue_no=eq.' + issueNo + '&email=eq.' + encodeURIComponent(email) + '&limit=1');
  return rows.length > 0;
}
function record(issueNo, emails) {
  if (!emails.length) return Promise.resolve();
  return L.dbInsert('witness_sends', emails.map(e => ({ issue_no: issueNo, email: e })), { upsertOn: 'issue_no,email' });
}

// A new subscriber gets the current issue right away. Returns a short status for the AAC inbox.
async function sendToOne({ email, first, welcome }) {
  if (PAUSED) return 'paused (Weekly Witness is paused; nothing sent)';
  const miss = missingSetup();
  if (miss.length) return 'not sent (missing ' + miss.join(', ') + ')';
  const issue = await latestIssue();
  if (!issue) return 'not sent (no issue published yet)';
  if (await alreadySent(issue.issue_no, email)) return 'already had Issue ' + issue.issue_no;
  await L.sendEmail(render(issue, { email, first, welcome }));
  await record(issue.issue_no, [email]);
  return 'Issue ' + issue.issue_no + ' sent';
}

// Monday-morning run: send this week's issue to every active subscriber who hasn't had it.
async function sendWeekly() {
  if (PAUSED) { console.log('Weekly Witness is paused; Monday run skipped.'); return { sent: 0, reason: 'paused' }; }
  const notify = (subject, text) => L.sendEmail({ to: L.NOTIFY(), subject, text }).catch(e => console.error('notify failed', e.message));
  const miss = missingSetup();
  if (miss.length) { await notify('Weekly Witness NOT sent: setup missing', 'Add these in Vercel → Settings → Environment Variables, then redeploy: ' + miss.join(', ')); return { sent: 0, reason: 'setup' }; }

  const today = todayET();
  const issue = await latestIssue(today);
  if (!issue || daysBetween(issue.send_on, today) > STALE_DAYS) {
    await notify('No Weekly Witness this week: nothing was sent',
      `There is no issue in witness_issues dated within the last ${STALE_DAYS} days, so nothing went out this morning (${today}).\n\n` +
      `Add next week's issue in Supabase (Table Editor → witness_issues) with send_on set to the Monday it should go out.` +
      (issue ? `\n\nMost recent issue: #${issue.issue_no} "${issue.title}", dated ${issue.send_on}.` : ''));
    return { sent: 0, reason: 'no-issue' };
  }

  const subs = await L.dbSelect('subscribers', 'select=email,first_name&unsubscribed_at=is.null');
  const done = new Set((await L.dbSelect('witness_sends', 'select=email&issue_no=eq.' + issue.issue_no)).map(r => r.email));
  const todo = subs.filter(s => s.email && !done.has(s.email));

  let sent = 0, failed = 0;
  for (let i = 0; i < todo.length; i += 100) {
    const chunk = todo.slice(i, i + 100);
    try {
      await L.sendBatch(chunk.map(s => render(issue, { email: s.email, first: s.first_name })));
      await record(issue.issue_no, chunk.map(s => s.email));
      sent += chunk.length;
    } catch (e) { console.error('witness batch failed', e.message); failed += chunk.length; }
  }
  await notify(`Weekly Witness #${issue.issue_no} sent to ${sent} ${sent === 1 ? 'person' : 'people'}${failed ? ' (' + failed + ' failed)' : ''}`,
    `"${issue.title}" went out on ${today}.\nSent: ${sent}\nAlready had it: ${done.size}\nFailed: ${failed}\nActive subscribers: ${subs.length}`);
  return { sent, failed };
}

module.exports = { render, sendToOne, sendWeekly, latestIssue, todayET, missingSetup, PAUSED };
