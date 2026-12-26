/* tools/tests/bunki_core.test.mjs ─ 分岐1訓練の材料と進めかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/bunki_core.test.mjs
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../../bunki/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const seq = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

ok('材料：11本（＝ 5本・V 6本）。どれにも ジャンル・文法構造・例文 がある', () => {
  assert.equal(C.ROUTES.length, 11);
  assert.equal(C.ROUTES.filter(r => r.frame === 'eq').length, 5);
  assert.equal(C.ROUTES.filter(r => r.frame === 'v').length, 6);
  assert.equal(new Set(C.ROUTES.map(r => r.id)).size, 11);
  C.ROUTES.forEach(r => {
    assert.ok(/とき$/.test(r.genre), r.id + ' のジャンルは「〜とき」で終わる');
    assert.ok(r.shape && r.ex.length >= 1 && r.ex.every(x => /^[A-Z].*[.!?]$/.test(x)), r.id);
    assert.equal(r.frame === 'eq', r.shape.includes('＝'), r.id + '：＝ の本だけ、文法構造に ＝ が入る');
  });
});
ok('先生が例に使った1本目は、そのまま', () => {
  const r = C.ROUTES[0];
  assert.deepEqual([r.genre, r.shape, r.ex[0], r.frame], ['感想・ようすをいいたいとき', '主語 ＝ 形容詞', 'It is fun.', 'eq']);
});
ok('出す順：11本を1回ずつ。前の周の最後と同じものからは始めない', () => {
  for (let s = 1; s <= 300; s++) {
    const last = C.ROUTES[s % 11].id, o = C.order(last, seq(s));
    assert.deepEqual(o.slice().sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.notEqual(C.ROUTES[o[0]].id, last);
  }
});
ok('合っているほうをえらぶと答えを見せる番になり、「次へ」で進む', () => {
  const r = C.createRound([0, 5]);
  assert.equal(C.next(r), 'skip', 'えらぶ前は進めない');
  assert.equal(C.pick(r, 'eq'), 'ok');
  assert.equal(C.pick(r, 'v'), 'skip', '答えが出ているあいだは、えらべない');
  assert.equal(C.next(r), 'next');
  assert.equal(C.current(r).id, 'v1');
  assert.equal(C.pick(r, 'v'), 'ok');
  assert.equal(C.next(r), 'end');
  assert.equal(C.current(r), null);
  assert.deepEqual(C.summary(r), { total: 2, first: 2, again: [] });
});
ok('ちがうほうをえらんでも進まない。もう一方で進み、まとめに「もう一度」として出る（点は引かない）', () => {
  const r = C.createRound([3, 8, 0]);
  assert.equal(C.pick(r, 'v'), 'miss');
  assert.equal(C.pick(r, 'v'), 'miss');
  assert.equal(C.next(r), 'skip');
  assert.equal(C.pick(r, 'eq'), 'ok'); C.next(r);
  assert.equal(C.pick(r, 'v'), 'ok'); C.next(r);
  assert.equal(C.pick(r, 'x'), 'skip');
  assert.equal(C.pick(r, 'eq'), 'ok');
  assert.equal(C.next(r), 'end');
  const s = C.summary(r);
  assert.equal(s.first, 2);
  assert.deepEqual(s.again.map(x => x.id), ['e4']);
  assert.ok(s.first >= 0 && s.first <= s.total);
});
console.log(`bunki_core: ${n} 件 OK`);
