/* tools/tests/speed_core.test.mjs ─ 「答える はやさ」の数えかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/speed_core.test.mjs
 * 見るもの：assets/speedcore.js（単語・2000語到達度・語順テストで共用）
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const S = require('../../assets/speedcore.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

ok('はやさ＝1分あたりの数。1秒より短い回と0問は 0', () => {
  assert.equal(S.rate(10, 60000), 10);
  assert.equal(S.rate(10, 30000), 20);
  assert.equal(S.rate(7, 45000), 9.3);
  assert.equal(S.rate(1, 999), 0);
  assert.equal(S.rate(0, 60000), 0);
});

ok('はやさの点は MAX で止まる。下は 0 で止まる（マイナスにならない）', () => {
  assert.equal(S.speedPts(15, 30), 50);
  assert.equal(S.speedPts(30, 30), 100);
  assert.equal(S.speedPts(90, 30), 100);
  assert.equal(S.speedPts(0, 30), 0);
});

ok('まとめ：正解した問題の時間だけを数える。まちがいは はやさ を下げない', () => {
  const allOk = S.tally([{ ok: true, ms: 3000, n: 1 }, { ok: true, ms: 3000, n: 1 }], 60000);
  const withMiss = S.tally([{ ok: true, ms: 3000, n: 1 }, { ok: false, ms: 50000, n: 1 }, { ok: true, ms: 3000, n: 1 }], 60000);
  assert.deepEqual(allOk, { n: 2, ms: 6000, ok: 2, q: 2, long: 0 });
  assert.equal(withMiss.n, 2); assert.equal(withMiss.ms, 6000);       // はやさの材料は同じ
  assert.equal(withMiss.q, 3); assert.equal(withMiss.ok, 2);          // まちがいは正確さにだけ出る
  assert.equal(S.makeRun('k', allOk, 1).rate, S.makeRun('k', withMiss, 1).rate);
  assert.equal(S.makeRun('k', withMiss, 1).acc, 67);
});

ok('長くあいた問題（CAP より長い）は、はやさに数えない。正解の数には入る', () => {
  const t = S.tally([{ ok: true, ms: 2000, n: 1 }, { ok: true, ms: 600000, n: 1 }], 60000);
  assert.deepEqual(t, { n: 1, ms: 2000, ok: 2, q: 2, long: 1 });
});

ok('語順：1文の語数ぶん数える（完答した文だけ）', () => {
  const t = S.tally([{ ok: true, ms: 12000, n: 6 }, { ok: false, ms: 9000, n: 5 }, { ok: true, ms: 8000, n: 4 }], 180000);
  assert.equal(t.n, 10); assert.equal(t.ms, 20000);
  assert.equal(S.makeRun('be|easy', t, 1).rate, 30);
});

ok('最速は上がるだけ。おそい回を足しても下がらない。積む回は新しい順に5回まで', () => {
  const st = {};
  const run = (r, ts) => S.makeRun('w|名詞', { n: 10, ms: Math.round(10 / r * 60000), ok: 10, q: 10 }, ts);
  let a = S.apply(st, 'words', run(12, 1));
  assert.equal(a.isBest, true); assert.equal(a.prev, null); assert.equal(a.best.rate, 12);
  a = S.apply(st, 'words', run(8, 2));
  assert.equal(a.isBest, false); assert.equal(a.best.rate, 12);       // おそい回：最速はそのまま
  a = S.apply(st, 'words', run(20, 3));
  assert.equal(a.isBest, true); assert.equal(a.prev.rate, 12); assert.equal(a.best.rate, 20);
  for (let i = 4; i <= 9; i++) a = S.apply(st, 'words', run(5, i));
  assert.equal(a.best.rate, 20);
  assert.equal(a.rows.length, S.RULES.STACK);
  assert.deepEqual(a.rows.map(r => r.ts), [9, 8, 7, 6, 5]);
  assert.equal(S.bestOf(st, 'words', 'w|名詞').rate, 20);
});

ok('ちがう範囲・ちがうアプリの記録はまざらない', () => {
  const st = {};
  S.apply(st, 'words', S.makeRun('w|名詞', { n: 10, ms: 30000, ok: 10, q: 10 }, 1));
  S.apply(st, 'gojun', S.makeRun('be|easy', { n: 10, ms: 60000, ok: 2, q: 5 }, 2));
  const a = S.apply(st, 'words', S.makeRun('w|動詞', { n: 10, ms: 60000, ok: 10, q: 10 }, 3));
  assert.equal(a.rows.length, 1); assert.equal(a.prev, null);
  assert.equal(S.bestOf(st, 'words', 'w|名詞').rate, 20);
  assert.equal(S.bestOf(st, 'gojun', 'be|easy').rate, 10);
  assert.equal(S.bestOf(st, 'gojun', 'be|hard'), null);
});

ok('正解が少ない回（MIN_N 未満）は、最速の記録にしない', () => {
  const st = {};
  const a = S.apply(st, 'words', S.makeRun('w|名詞', { n: 2, ms: 2000, ok: 2, q: 2 }, 1));
  assert.equal(a.run.rate, 60); assert.equal(a.isBest, false); assert.equal(a.best, null);
  const b = S.apply(st, 'm2000', S.makeRun('1-8|3', { n: 80, ms: 400000, ok: 80, q: 100 }, 2));
  assert.equal(b.run.rate, 12); assert.equal(b.run.acc, 80); assert.equal(b.isBest, true);
});

ok('残す回数は KEEP まで（古い回から落ちる）。最速は残る', () => {
  const st = {};
  S.apply(st, 'words', S.makeRun('a', { n: 10, ms: 20000, ok: 10, q: 10 }, 0));
  for (let i = 1; i <= S.RULES.KEEP + 20; i++) S.apply(st, 'words', S.makeRun('b', { n: 10, ms: 60000, ok: 10, q: 10 }, i));
  assert.equal(st.apps.words.runs.length, S.RULES.KEEP);
  assert.equal(S.bestOf(st, 'words', 'a').rate, 30);
});

ok('バーの幅：MAX までが こい色、MAX より先は うすい色。右はしで止まる', () => {
  const w = S.widths(15, 30);
  assert.equal(w.solid, 40); assert.equal(w.ghost, 40); assert.equal(w.mark, 80);
  const o = S.widths(33, 30);
  assert.equal(o.solid, 80); assert.equal(o.ghost, 88);
  const x = S.widths(300, 30);
  assert.equal(x.solid, 80); assert.equal(x.ghost, 100);
});

ok('見せる文：引く言葉・くらべて下げる言葉を出さない。数は記録どおり', () => {
  const st = {};
  S.apply(st, 'words', S.makeRun('w|名詞', { n: 10, ms: 30000, ok: 10, q: 10 }, 1));
  const slow = S.apply(st, 'words', S.makeRun('w|名詞', { n: 6, ms: 60000, ok: 6, q: 10 }, 2));
  const h = S.html('words', slow, { unit: '語/分', per: '1語', long: 1 });
  assert.ok(h.includes('今回 6.0 語/分'), h);
  assert.ok(h.includes('じぶんの最速 20.0 語/分'), h);
  assert.ok(h.includes('1回前'), h);
  assert.ok(h.includes('平均 10.0秒'), h);
  assert.ok(!/減点|マイナス|おそい|下がり|ダウン|－|-\d/.test(h), h);
  const up = S.apply(st, 'words', S.makeRun('w|名詞', { n: 10, ms: 24000, ok: 10, q: 10 }, 3));
  const h2 = S.html('words', up, { unit: '語/分', per: '1語' });
  assert.ok(h2.includes('じぶんの最速を更新') && h2.includes('25.0') && h2.includes('これまで 20.0'), h2);
  const none = S.apply(st, 'words', S.makeRun('w|名詞', { n: 0, ms: 0, ok: 0, q: 4 }, 4));
  assert.ok(S.html('words', none, {}).includes('はやさは、正解があると出ます'));
  assert.equal(S.bestOf(st, 'words', 'w|名詞').rate, 25);
});

console.log(`speed_core: ${n} 件 OK`);
