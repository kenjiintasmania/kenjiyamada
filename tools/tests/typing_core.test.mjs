/* tools/tests/typing_core.test.mjs ─ 高速例文タイピングの数えかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/typing_core.test.mjs
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../../typing/core.js');
const course = require('../../typing/data/course1.js');
const S = course.sentences;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

ok('17文ある。区切りをつなぐと英文と同じになる', () => {
  assert.equal(S.length, 17);
  for (const s of S) {
    assert.equal(C.buildEn(s), s.en, s.en);
    assert.ok(s.vEnd >= 0 && s.vEnd < s.chunks.length && s.chunks[s.vEnd][2] === 'v', 'vEnd は動詞: ' + s.en);
    for (const c of s.chunks) { assert.ok(c[0] && c[1] && /^[savo]$/.test(c[2]), s.en); }
    assert.ok(/^[\x20-\x7e]+$/.test(s.en), '半角だけ: ' + s.en);
  }
});
const texts = S.map(s => s.en);
const total = texts.join('').length;

function typeAll(run, t0, msPerKey, mistakesEvery) {
  let t = t0, k = 0;
  for (const text of texts) for (const ch of text) {
    if (run.done) return t;
    if (mistakesEvery && (++k % mistakesEvery === 0)) { C.key(run, '#', t); t += msPerKey; }
    C.key(run, ch, t); t += msPerKey;
  }
  return t;
}

ok('ノーミスで打ちきる → 完走・正確さ100・60WPMで点が止まる', () => {
  const run = C.createRun(texts);
  typeAll(run, 1000, 100);                       // 1文字0.1秒 = 120WPM
  const r = C.result(run);
  assert.equal(r.complete, true); assert.equal(r.sents, 17); assert.equal(r.chars, total);
  assert.equal(r.ap, 100); assert.equal(r.sp, 100);
  assert.ok(r.wpm > 110 && r.wpm < 125, 'wpm ' + r.wpm);
});

ok('おそいが丁寧 → はやさは低くても正確さは満点のまま（かけ算にしない）', () => {
  const run = C.createRun(texts);
  typeAll(run, 0, 1200);                         // 1文字1.2秒 = 10WPM。2分で100文字
  C.finish(run, 10 * 60000);
  const r = C.result(run);
  assert.equal(r.complete, false); assert.equal(r.ms, 120000);
  assert.ok(r.wpm >= 9 && r.wpm <= 11, 'wpm ' + r.wpm);
  assert.equal(r.ap, 100); assert.ok(r.sp >= 15 && r.sp <= 18);
});

ok('まちがえたキーでは進まない。まちがえた所は「一発」に入らない', () => {
  const run = C.createRun(['abc']);
  assert.equal(C.key(run, 'x', 0), 'miss'); assert.equal(run.ci, 0);
  assert.equal(C.key(run, 'a', 10), 'ok'); assert.equal(C.key(run, 'b', 20), 'ok'); assert.equal(C.key(run, 'c', 30), 'ok');
  assert.equal(run.complete, true); assert.equal(run.typed, 3); assert.equal(run.first, 2);
});

ok('文の頭の空白・改行は数えない。全角と曲がった ’ は同じ文字として受ける', () => {
  const run = C.createRun(["I'm", 'ok']);
  for (const ch of ['Ｉ', '’', 'm', ' ', '\n', 'o', 'k']) C.key(run, ch, 5);
  assert.equal(run.complete, true); assert.equal(run.first, 5); assert.equal(run.keys, 5);
});

ok('3回ちがうと文字がうすく出る。ヒントの語は進むが「一発」に入らない', () => {
  const run = C.createRun(['go to it']);
  C.key(run, 'x', 0); C.key(run, 'x', 1); assert.equal(C.assisted(run), false);
  C.key(run, 'x', 2); assert.equal(C.assisted(run), true);
  C.key(run, 'g', 3); assert.equal(C.assisted(run), false);
  for (const ch of 'o ') C.key(run, ch, 4);
  C.hint(run); assert.equal(C.assisted(run), true);
  for (const ch of 'to it') C.key(run, ch, 5);
  assert.equal(run.typed, 8); assert.equal(run.first, 5);      // o, 空白, 空白, i, t
});

ok('少ししか打っていないとき、正確さは60文字で割る', () => {
  const run = C.createRun(texts);
  for (const ch of texts[0].slice(0, 6)) C.key(run, ch, 0);
  C.finish(run, 130000);
  assert.equal(C.result(run).ap, 10);
});

ok('2分をすぎたキーは入らない', () => {
  const run = C.createRun(['abc']);
  C.key(run, 'a', 0); assert.equal(C.key(run, 'b', 120000), 'end'); assert.equal(run.typed, 1);
});

ok('形：台地 → 塔 → ピラミッド → ジッグラト（ゴッドモード解放）', () => {
  const R = (sp, ap) => ({ sp, ap, wpm: sp * 0.6 });
  const b = [null, null, null, null, null, null];
  assert.equal(C.shapeOf(b).id, 'none');
  b[1] = R(80, 100); assert.equal(C.shapeOf(b).id, 'daichi');
  b[2] = R(40, 90); b[3] = R(10, 30); assert.equal(C.shapeOf(b).id, 'tou');
  b[4] = R(20, 60); b[5] = R(20, 50); assert.equal(C.shapeOf(b).id, 'tou');
  b[3] = R(40, 80); assert.equal(C.shapeOf(b).id, 'pyramid'); assert.equal(C.shapeOf(b).god, false);
  b[1] = R(100, 100); b[2] = R(90, 95); b[3] = R(70, 90); b[4] = R(55, 80); b[5] = R(50, 70);
  const s = C.shapeOf(b); assert.equal(s.id, 'ziggurat'); assert.equal(s.god, true); assert.equal(s.area, 800); assert.equal(s.max, 1000);
});

ok('残す記録は面積の大きいほう（下がった回では形は減らない）', () => {
  const a = { sp: 50, ap: 90, wpm: 30 }, b = { sp: 60, ap: 70, wpm: 36 };
  assert.equal(C.better(null, a), true); assert.equal(C.better(a, b), false); assert.equal(C.better(b, a), true);
});

ok('コース2・3も、区切りをつなぐと英文と同じ。“ ” は " として受ける。コースの id は重ならない', () => {
  const c2 = require('../../typing/data/course2.js'), c3 = require('../../typing/data/course3.js');
  assert.equal(new Set([course.id, c2.id, c3.id]).size, 3);
  assert.equal(c2.sentences.length, 26); assert.equal(c3.sentences.length, 17);
  for (const c of [c2, c3]) for (const s of c.sentences) {
    assert.equal(C.buildEn(s), s.en); assert.ok(s.vEnd < s.chunks.length); assert.ok(/^[\x20-\x7e]+$/.test(s.en));
  }
  const run = C.createRun(['"Hi"']);
  for (const ch of ['\u201C', 'H', 'i', '\u201D']) C.key(run, C.norm(ch), 1000);
  assert.equal(run.done, true); assert.equal(run.first, 4);
});

ok('3コースとも、どの文にも文法名（unit）がある。コース3はコース1と同じ番号の文法名', () => {
  const c2 = require('../../typing/data/course2.js'), c3 = require('../../typing/data/course3.js');
  for (const c of [course, c2, c3]) for (const s of c.sentences) assert.ok(typeof s.unit === 'string' && s.unit.length > 0, s.en);
  c3.sentences.forEach((s, i) => assert.equal(s.unit, course.sentences[i].unit));
});

console.log(`typing_core: ${n} 件 OK（17文の合計 ${total} 文字 = ${(total / 5).toFixed(1)} 語）`);
