const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('app/src/main/assets/spendwise.html', 'utf8');
const start = html.indexOf("const SND=");
const backupStart = html.indexOf('function validateBackup(p){');
const backupEnd = html.indexOf('function mergeBackup()', backupStart);
assert.notEqual(backupStart, -1, 'Backup validator must exist');
assert.notEqual(backupEnd, -1, 'Backup merge must follow validator');
const backupSandbox = {};
vm.runInNewContext(html.slice(backupStart, backupEnd) + '\nglobalThis.validateSpendwiseBackup = validateBackup;', backupSandbox);
const validateBackup = backupSandbox.validateSpendwiseBackup;
const end = html.indexOf("function sync()", start);
assert.notEqual(start, -1, 'M-Pesa parser block must exist');
assert.notEqual(end, -1, 'M-Pesa sync function must follow parser');
const parserSource = html.slice(start, end) + '\nglobalThis.parseSpendwise = parse;';
const sandbox = { window: {}, Date, String, Number, Math };
vm.runInNewContext(parserSource, sandbox);
const parse = sandbox.parseSpendwise;
const sms = (body, ts = 1765000000000) => ({ body, ts });

test('parses a person-to-person M-Pesa send', () => {
  const x = parse(sms('QAB12CD34E Confirmed. Ksh1,250.00 sent to Jane Doe 0712345678 on 7/12/26.'));
  assert.equal(x.y, 's');
  assert.equal(x.a, 1250);
  assert.equal(x.k, 'p');
  assert.match(x.n, /Jane Doe/);
});

test('parses received money as income', () => {
  const x = parse(sms('QAB12CD34F Confirmed. You have received Ksh2,500.00 from John Doe 0712345678 on 7/12/26.'));
  assert.equal(x.y, 'i');
  assert.equal(x.a, 2500);
  assert.match(x.n, /John Doe/);
});

test('does not count reversals as transactions', () => {
  assert.equal(parse(sms('QAB12CD34G Confirmed. Reversal of Ksh1,000.00 completed.')), undefined);
});

test('classifies Fuliza as a loan, not spending', () => {
  const x = parse(sms('QAB12CD34H Confirmed. Fuliza M-PESA amount is Ksh500.00.'));
  assert.equal(x.y, 'l');
});

test('classifies airtime as spending in airtime category', () => {
  const x = parse(sms('QAB12CD34J Confirmed. Ksh100.00 airtime purchase successful.'));
  assert.equal(x.y, 's');
  assert.equal(x.c, 'Airtime and data');
});

test('classifies withdrawals as spending', () => {
  const x = parse(sms('QAB12CD34K Confirmed. Ksh1,000.00 withdrawn from your M-PESA account.'));
  assert.equal(x.y, 's');
  assert.match(x.n, /withdrawal/i);
});

test('ignores unrelated or unrecognized messages', () => {
  assert.equal(parse(sms('Welcome to M-PESA. Your balance is Ksh5,000.00')), undefined);
});

test('uses a stable confirmation code as the transaction ID', () => {
  const x = parse(sms('QAB12CD34L Confirmed. Ksh200.00 sent to Shop 0712345678.'));
  assert.equal(x.id, 'QAB12CD34L');
});

test('fallback IDs distinguish different same-time messages with the same amount', () => {
  const ts = 1765000000000;
  const a = parse(sms('Ksh300.00 debited for Shop A purchase.', ts));
  const b = parse(sms('Ksh300.00 debited for Shop B purchase.', ts));
  assert.ok(a && b);
  assert.notEqual(a.id, b.id);
  assert.equal(a.id, parse(sms('Ksh300.00 debited for Shop A purchase.', ts)).id);
});

test('rejects invalid timestamps and zero-value messages', () => {
  assert.equal(parse(sms('Ksh100.00 airtime purchase.', 0)), undefined);
  assert.equal(parse(sms('Ksh0.00 airtime purchase.')), undefined);
});

test('Android startup and SMS import never clear the existing transaction array', () => {
  assert.doesNotMatch(html, /if\(window\.Android&&S\.demo\)\{S\.tx=\[\]/);
  assert.doesNotMatch(html, /SpendwiseImport=l=>\{let ch=0;if\(S\.demo\)\{S\.tx=\[\]/);
});

test('classifies M-Shwari movements as own transfers', () => {
  const x = parse(sms('QAB12CD34M Confirmed. Ksh1,000.00 transferred to M-Shwari account.'));
  assert.equal(x.y, 'o');
  assert.match(x.n, /M-Shwari/);
});

test('classifies paybill payments as spending', () => {
  const x = parse(sms('QAB12CD34N Confirmed. Ksh750.00 paid to City Water for account 12345.'));
  assert.equal(x.y, 's');
  assert.equal(x.k, 't');
});

test('accepts a valid Spendwise v1 backup', () => {
  const p = { app:'Spendwise', schemaVersion:1, data:{
    tx:[{id:'A1',t:1765000000000,a:250,n:'Shop',y:'s',c:'Shopping',k:'t'}],
    goals:[{id:'G1',name:'Emergency fund',target:10000,saved:1000}],
    catBudgets:{Shopping:5000}, rules:{Shop:'Shopping'}
  }};
  assert.equal(validateBackup(p), true);
});

test('rejects a backup with one malformed transaction before merging', () => {
  const p = { app:'Spendwise', schemaVersion:1, data:{
    tx:[
      {id:'A1',t:1765000000000,a:250,n:'Shop',y:'s',c:'Shopping',k:'t'},
      {id:'A2',t:'not-a-date',a:0,n:'',y:'bad',c:3,k:null}
    ], goals:[]
  }};
  assert.equal(validateBackup(p), false);
});

test('rejects unsupported schema versions and malformed savings goals', () => {
  assert.equal(validateBackup({app:'Spendwise',schemaVersion:2,data:{tx:[],goals:[]}}), false);
  assert.equal(validateBackup({app:'Spendwise',schemaVersion:1,data:{tx:[],goals:[{id:'G',name:'Trip',target:-1,saved:0}]}}), false);
});

test('rejects malformed category budgets and smart-category rules', () => {
  assert.equal(validateBackup({app:'Spendwise',schemaVersion:1,data:{tx:[],goals:[],catBudgets:{Food:'many'}}}), false);
  assert.equal(validateBackup({app:'Spendwise',schemaVersion:1,data:{tx:[],goals:[],rules:{Shop:42}}}), false);
});
