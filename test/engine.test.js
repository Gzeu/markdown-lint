import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, formatText, formatJson } from '../src/core.js';

const EXAMPLE = "# Title\n\n### Skipped level\n\n[good](https://example.com) [empty]()   \n\n```js\nconsole.log(1);\n```\n";
test('analyzes the bundled example', () => {
  const r = analyze(EXAMPLE);
  assert.ok(r && typeof r.summary === 'string');
  assert.ok(Array.isArray(r.items));
  const check = function(r, assert) {
      assert.ok(r.items.some(x => x.id === "SKIPPED_HEADING"));
      assert.ok(r.items.some(x => x.id === "EMPTY_LINK"));
      assert.ok(r.items.some(x => x.id === "TRAILING_SPACE"));
    };
  check(r, assert);
});
test('formats text and JSON reports', () => {
  const r = analyze(EXAMPLE);
  assert.match(formatText(r), /Markdown Lint/);
  assert.equal(JSON.parse(formatJson(r)).items.length, r.items.length);
});
test('handles empty input without throwing', () => {
  const r = analyze('');
  assert.ok(Array.isArray(r.items));
});
