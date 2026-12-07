const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('app/src/main/assets/spendwise.html', 'utf8');
const match = html.match(/function rangeFor\(preset,from,to,anchor\)\{[\s\S]*?\nfunction rangeLabel/);
assert.ok(match, 'the app date-range helper should exist');
const rangeSource = match[0].replace(/\nfunction rangeLabel$/, '');
const context = {
  DAY: 864e5,
  d0(timestamp) {
    const date = new Date(timestamp);
    date.setHours(0, 0, 0, 0);
    return date;
  }
};
vm.runInNewContext(rangeSource + '\nthis.rangeFor = rangeFor;', context);

const anchor = new Date(2026, 11, 7, 15, 30).getTime();
const today = new Date(anchor);
today.setHours(0, 0, 0, 0);

test('yesterday selects exactly the previous local calendar day', () => {
  const result = context.rangeFor('yesterday', '', '', anchor);
  assert.equal(result[0], +today - 864e5);
  assert.equal(result[1], +today);
});

test('rolling 7-day and 30-day ranges include today', () => {
  const week = context.rangeFor('7d', '', '', anchor);
  assert.equal(week[0], +today - 6 * 864e5);
  assert.equal(week[1], +today + 864e5);
  const month = context.rangeFor('30d', '', '', anchor);
  assert.equal(month[0], +today - 29 * 864e5);
  assert.equal(month[1], +today + 864e5);
});

test('month range uses calendar month boundaries', () => {
  const start = new Date(anchor);
  start.setHours(0, 0, 0, 0);
  start.setDate(1);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  const result = context.rangeFor('month', '', '', anchor);
  assert.equal(result[0], +start);
  assert.equal(result[1], +end);
});

test('custom ranges include both selected dates', () => {
  const result = Array.from(context.rangeFor('custom', '2026-12-01', '2026-12-05', anchor));
  assert.equal(result[1] - result[0], 5 * 864e5);
  assert.equal(new Date(result[0]).getDate(), 1);
  assert.equal(new Date(result[1] - 1).getDate(), 5);
});

test('custom ranges normalise reversed dates', () => {
  const forward = Array.from(context.rangeFor('custom', '2026-12-01', '2026-12-05', anchor));
  const reversed = Array.from(context.rangeFor('custom', '2026-12-05', '2026-12-01', anchor));
  assert.equal(reversed[0], forward[0]);
  assert.equal(reversed[1], forward[1]);
});
