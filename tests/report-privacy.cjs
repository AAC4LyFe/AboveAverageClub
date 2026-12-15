const assert = require('node:assert/strict');
const fs = require('node:fs');
const AAC = require('../harmony.js');
const L = require('../api/_lib.js');
const W = require('../api/_witness.js');
const report = require('../api/assessment.js');
const legacy = require('../api/assessment-submit.js');

const mails = [], inserts = [], newsletters = [], logs = [];
let failColumn = false, failDelivery = false;
L.sendEmail = async msg => {
  mails.push(msg);
  if (failDelivery) throw new Error('private-synthetic-data');
};
L.dbInsert = async (table, row) => {
  inserts.push({ table, row });
  if (failColumn && table === 'assessments' && Object.hasOwn(row, 'research_consent')) {
    throw new Error('research_consent missing');
  }
};
L.addContact = async contact => { newsletters.push(contact); };
W.sendToOne = async contact => { newsletters.push(contact); };
L.NOTIFY = () => { throw new Error('No routine staff notifications'); };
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
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, participant);
  for (const term of ['Harmony Score', 'Your five dimensions', 'seven-day rhythm', '988']) {
    assert.ok(mails[0].html.includes(term));
  }
  assert.doesNotMatch(mails[0].html, /quickchart\.io/i);
  assert.equal(inserts[0].row.research_consent, false);
  assert.equal(inserts[0].row.wants_witness, false);
  assert.equal(newsletters.length, 0);

  failColumn = true;
  assert.equal((await invoke(report, { ...body, witness: true })).statusCode, 200);
  assert.equal(mails.length, 2);
  assert.ok(inserts.some(e => e.table === 'assessments' && !Object.hasOwn(e.row, 'research_consent')));
  assert.equal(newsletters.length, 2);

  const insertCount = inserts.length;
  failDelivery = true;
  assert.equal((await invoke(report, body)).statusCode, 502);
  assert.equal(inserts.length, insertCount);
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
