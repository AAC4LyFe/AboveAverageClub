// "Send my results to Larry": founder-only discussion guide, email optional for testers.
const assert = require('node:assert/strict');
const L = require('../api/_lib.js');
const W = require('../api/_witness.js');
const report = require('../api/assessment.js');
const mails = [], inserts = [];
L.sendEmail = async m => { mails.push(m); };
L.dbInsert = async (table, row) => { inserts.push({ table, row }); };
L.addContact = async () => {}; W.sendToOne = async () => {};
const FOUNDER = 'info@aboveaverageclub.com';
async function invoke(body) {
  const res = { setHeader() {}, status(c) { this.statusCode = c; return this; }, end(x) { this.result = JSON.parse(x); } };
  await report({ method: 'POST', body }, res); return res;
}
const answers = [3,2,3,1,3,2,3,2,3,1,3,2,3,1,3,2,3,2,3,1];
const context = { marks: ['Awareness', 'Intentionality', 'Made up mark'], move: 'Choose a fixed bedtime tonight and keep it.', cue: 'When I brush my teeth',
  witness: 'Told someone', checkin: 'Did part of it', words: 'Harder than I thought', path: 'Core Rhythm', helped: 'The voice notes', confused: 'Nothing', daily: 'Yes', started: 'December 19, 2026',
  secret: 'should never appear' };
(async () => {
  // Share with first name only: one email, to the founder only; nothing stored.
  let r = await invoke({ first_name: 'Synthetic', email: '', answers, share: true, context });
  assert.equal(r.statusCode, 200); assert.equal(r.result.shared, true);
  assert.equal(mails.length, 1); assert.equal(mails[0].to, FOUNDER);
  assert.match(mails[0].subject, /^Ready to discuss: Synthetic — \d+\/100$/);
  const t = mails[0].text;
  for (const s of ['DISCUSSION GUIDE', 'Did the score feel true', 'Their chosen move: "Choose a fixed bedtime', 'Marks earned: 2 of 5 (Awareness, Intentionality)', 'Path chosen: Core Rhythm', 'no email given'])
    assert.ok(t.includes(s), 'missing: ' + s);
  assert.ok(!t.includes('Made up mark') && !t.includes('should never appear'), 'only whitelisted context');
  assert.equal(inserts.length, 0);

  // Share with an email: the usual report + founder summary + stored record.
  mails.length = 0;
  r = await invoke({ first_name: 'Synthetic', email: 'synthetic@example.invalid', answers, share: true, context });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(mails.map(m => m.to), ['synthetic@example.invalid', FOUNDER]);
  assert.ok(!mails[0].text.includes('DISCUSSION GUIDE'), 'the guide never goes to the participant');
  assert.equal(inserts.filter(i => i.table === 'assessments').length, 1);

  // Without share, email is still required; a bad email with share is refused.
  mails.length = 0;
  assert.equal((await invoke({ first_name: 'S', email: '', answers })).statusCode, 400);
  assert.equal((await invoke({ first_name: 'S', email: 'nope', answers, share: true })).statusCode, 400);
  assert.equal(mails.length, 0);

  // Normal assessments also get the guide (no progress section).
  await invoke({ first_name: 'Synthetic', email: 'synthetic@example.invalid', answers });
  const f = mails.find(m => m.to === FOUNDER).text;
  assert.ok(f.includes('DISCUSSION GUIDE') && !f.includes('THEIR PROGRESS'));
  console.log('assessment share ok');
})().catch(e => { console.error(e); process.exit(1); });
