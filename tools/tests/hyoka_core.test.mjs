/* tools/tests/hyoka_core.test.mjs ─ 英検の評価ページの数えかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/hyoka_core.test.mjs
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../../hyoka/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

ok('ラインの数字：5級419・4級622・3級728・準2級878・2級1014', () => {
  const line = Object.fromEntries(C.GRADES.map(g => [g.id, g.line]));
  assert.deepEqual([line['5'], line['4'], line['3'], line.pre2, line['2']], [419, 622, 728, 878, 1014]);
  for (let i = 1; i < C.GRADES.length; i++) assert.ok(C.GRADES[i].line > C.GRADES[i - 1].line);
});
ok('バーの位置がラインちょうどなら、ラインの数字になる', () => {
  for (const g of C.GRADES) assert.equal(C.cseFromBar(g.bar), g.line);
  assert.equal(C.cseFromBar(0), 0);
  assert.equal(C.cseFromBar(9), 1014);
  assert.equal(C.cseFromBar(null), null);
  assert.equal(C.cseFromBar('x'), null);
});
ok('位置が上がれば、数字は下がらない', () => {
  let prev = -1;
  for (let L = 0; L <= 8; L += 0.25) { const v = C.cseFromBar(L); assert.ok(v >= prev); prev = v; }
  assert.equal(C.cseFromBar(4.5), 675);
});
ok('記録なし：数字は出さず、次のラインは7級', () => {
  const s = C.readStats(null, null);
  assert.equal(s.has, false); assert.equal(s.cse, null);
  assert.ok(s.rows.every(r => !r.over && r.fill === 0));
  assert.equal(s.next.id, '7');
});
ok('3級にフルで合格（位置5.25）：3級まで こえた・次は準2級', () => {
  const s = C.readStats('5.25', { '3': { n: 2, pass: 1 } });
  assert.equal(s.cse, 766);
  assert.deepEqual(s.rows.filter(r => r.over).map(r => r.id), ['7', '6', '5', '4', '3']);
  assert.equal(s.next.id, 'pre2');
  const p2 = s.rows.find(r => r.id === 'pre2'); assert.ok(p2.fill > 0.2 && p2.fill < 0.3);
  const g3 = s.rows.find(r => r.id === '3'); assert.equal(g3.n, 2); assert.equal(g3.pass, 1);
});
ok('2級のラインをこえたら、次は無い', () => {
  const s = C.readStats(8, {}); assert.equal(s.cse, 1014); assert.equal(s.next, null);
});

const rec = (level, card, ms, w, t) => ({ mode: 'bamen', level, card, ms, w, t });
ok('AI会話：場面で会話だけを読む。同じカードのミッションは一度○なら消えない', () => {
  const s = C.speakStats([
    { mode: 'guatemala', w: 500, t: 1 },
    rec('L1', 'L1-jiko', [1, 0, 0], 20, 2),
    rec('L1', 'L1-jiko', [0, 1, 0], 15, 3),
    rec('L1', 'L1-jiko', [0, 0, 1], 10, 4),
  ]);
  const r = s.rows.find(x => x.lv === 'L1');
  assert.equal(r.ms, 3); assert.equal(r.cards, 1); assert.equal(r.clear, 1); assert.equal(r.words, 45); assert.equal(r.times, 3);
  assert.equal(r.msPt, 50); assert.equal(r.wordPt, 75); assert.equal(r.toppa, false);
  assert.equal(s.top, null); assert.equal(s.times, 3);
});
ok('AI会話：全部○のカードが2枚で突破めやす。バーは100で止まる', () => {
  const s = C.speakStats([
    rec('L3', 'L3-jiko', [1, 1, 1], 90, 1), rec('L3', 'L3-gakko', [1, 1, 1], 90, 2), rec('L3', 'L3-ryoko', [1, 1, 0], 90, 3),
    rec('L1', 'L1-jiko', [1, 1], 10, 4), rec('L1', '', [1, 1], 10, 5), rec('L1', '', [1, 0], 10, 6),
  ]);
  const r3 = s.rows.find(x => x.lv === 'L3'), r1 = s.rows.find(x => x.lv === 'L1');
  assert.equal(r3.toppa, true); assert.equal(r3.msPt, 100); assert.equal(r3.wordPt, 100); assert.equal(r3.ms, 8);
  assert.equal(r1.toppa, true); assert.equal(r1.cards, 3); assert.equal(r1.clear, 2);
  assert.equal(s.top.lv, 'L3'); assert.equal(s.lit, 2);
});
ok('AI会話：ミッションが読めなかった回も、語数と回数には入る。こわれた記録でも落ちない', () => {
  const s = C.speakStats([rec('K7', 'K7-a', null, 12, 1), null, { mode: 'bamen' }, rec('ZZ', 'x', [1], 5, 2)]);
  const r = s.rows.find(x => x.lv === 'K7');
  assert.equal(r.words, 12); assert.equal(r.times, 1); assert.equal(r.cards, 0);
  assert.equal(C.speakStats(undefined).times, 0);
});
console.log('hyoka core: ' + n + ' 件 OK');
