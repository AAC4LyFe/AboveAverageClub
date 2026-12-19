const assert = require('node:assert/strict');
const fs = require('node:fs');
const AAC = require('../harmony.js');
const L = require('../api/_lib.js');
const W = require('../api/_witness.js');
const report = require('../api/assessment.js');
const legacy = require('../api/assessment-submit.js');

const mails = [], inserts = [], newsletters = [], logs = [];
const FOUNDER = 'info@aboveaverageclub.com';
const staffReceipt = { to: 'staff@example.invalid', subject: 'AAC assessment report sent', text: 'A report was sent.' };
let failColumn = false, failDelivery = false, failReceipt = false;
L.sendEmail = async msg => {
  mails.push(msg);
  if (failDelivery || (failReceipt && msg.to === FOUNDER)) throw new Error('private-synthetic-data');
};
L.dbInsert = async (table, row) => {
  inserts.push({ table, row });
  if (failColumn && table === 'assessments' && Object.hasOwn(row, 'research_consent')) {
    throw new Error('research_consent missing');
  }
};
L.addContact = async contact => { newsletters.push(contact); };
W.sendToOne = async contact => { newsletters.push(contact); };
L.NOTIFY = () => { throw new Error('Founder summary must use the approved fixed address'); };
const participant = 'synthetic-reader@example.invalid';
const answers = Array(20).fill(4);
assert.ok(AAC.validAnswers(answers));
assert.ok(AAC.score(answers).careFlag);

async function invoke(handler, body, method = 'POST') {
  const res = { setHeader() {}, status(code) { this.statusCode = code; return this; }, json(value) { this.result = value; }, end(result) { this.result = JSON.parse(result); } };
  await handler({ method, body }, res);
  return res;
}
async function check() {
  const body = { first_name: 'Synthetic', last_name: 'Reader', email: participant, answers };
  const personal = await invoke(report, { ...body, research: true, witness: 'false' });
  assert.equal(personal.statusCode, 200);
  assert.equal(mails.length, 2);
  assert.equal(mails[1].to, FOUNDER);
  assert.match(mails[1].subject, /^CARE FLAG · New assessment: Synthetic Reader — \d+\/100$/);
  assert.match(mails[1].text, /synthetic-reader@example\.invalid/);
  assert.match(mails[1].text, /Care flag: YES/);
  assert.equal(mails[0].to, participant);
  for (const term of ['Harmony Score', 'Your five dimensions', 'seven-day rhythm', '988']) {
    assert.ok(mails[0].html.includes(term));
  }
  assert.match(mails[0].subject,/Harmony Score™/);
  assert.match(mails[0].text,/Harmony Score™/);
  for(const mark of ['Harmony Score','Harmony Index','Harmonized Standard']){
    assert.ok(mails[0].html.includes(mark+'™</span>'));
  }
  assert.doesNotMatch(mails[0].html,/™™/);
  assert.doesNotMatch(mails[0].html, /quickchart\.io/i);
  assert.equal(inserts[0].row.research_consent, false);
  assert.equal(inserts[0].row.wants_witness, false);
  assert.equal(newsletters.length, 0);

  failColumn = failReceipt = true;
  process.env.STAFF_RECEIPT_EMAILS = staffReceipt.to + ', ' + FOUNDER;
  assert.equal((await invoke(report, { ...body, witness: true })).statusCode, 200);
  assert.equal(mails.length, 5);
  assert.equal(mails[3].to, FOUNDER);
  assert.deepEqual(mails[4], staffReceipt);
  assert.ok(logs.includes('Assessment founder summary failed'));
  delete process.env.STAFF_RECEIPT_EMAILS;
  assert.ok(inserts.some(e => e.table === 'assessments' && !Object.hasOwn(e.row, 'research_consent')));
  assert.equal(newsletters.length, 2);

  const insertCount = inserts.length;
  failDelivery = true;
  assert.equal((await invoke(report, body)).statusCode, 502);
  assert.equal(inserts.length, insertCount);
  assert.equal(mails.length, 6);
  assert.equal(mails[5].to, participant);
  assert.equal(logs.some(l => l.includes('private-synthetic-data')), false);

  const oldFetch = global.fetch;
  global.fetch = () => { throw new Error('Retired API must not send or store anything'); };
  try { assert.equal((await invoke(legacy, body)).statusCode, 410); }
  finally { global.fetch = oldFetch; }

  const page = fs.readFileSync('assessment.html', 'utf8');
  assert.doesNotMatch(page, /(?:name="research"|f\.research)/);
  assert.doesNotMatch(page, /name="witness"[^>]*\schecked/);
  assert.match(page, /\/api\/assessment/);
}
const log = console.error;
console.error = (...args) => { logs.push(args.join(' ')); };
check().then(() => {
  console.log('Assessment report, private resource, newsletter opt-in, research pause, and retired API verified with synthetic data.');
}).catch(e => { process.exitCode = 1; log(e); }).finally(() => { console.error = log; });
