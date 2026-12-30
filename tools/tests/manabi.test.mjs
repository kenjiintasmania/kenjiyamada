/* tools/tests/manabi.test.mjs ─ 「学びの教科書」(manabi/) のテスト（ブラウザ不要）
 * 使い方：node tools/tests/manabi.test.mjs
 *
 * 守りたいこと：
 *   ・8章（c1〜c8）。どの章にも 解説・やってみよう・場面の問題（正解1つ、2〜3択、どの答えにも言葉）・先生向けメモ（出どころつき）。
 *   ・生徒が読む所は、ルビの外に小1〜2より上の漢字が残っていない。ルビの よみ は ひらがな。
 *   ・「このアプリで ためす」の行き先が、ほんとうにある。
 *   ・ページ自身は何も送らない（数だけを assets/daylog.js に足す・2026-12-30 先生の了承）。書くのは manabi_v1 だけ。
 *     点を引く言葉や、ほかの人とくらべる言葉を出さない。
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = require('../../manabi/data.js');
const E = require('../../assets/entries.js');
const R = require('../../assets/ruby.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

const RUBY = /｜([^｜《》]+)《([^｜《》]+)》/g;
const outside = (s) => String(s).replace(RUBY, '');
/* 生徒が読む文をぜんぶ集める（先生向けメモ・ページの見出し memoH は大人向けなので外す）。 */
function kidTexts() {
  const t = [['TITLE', D.TITLE], ['SUB', D.SUB]];
  D.INTRO.forEach((s, i) => t.push(['intro' + i, s]));
  Object.keys(D.UI).forEach(k => { if (k !== 'memoH') t.push(['UI.' + k, D.UI[k]]); });
  D.CHAPTERS.forEach(c => {
    ['t', 'word', 'lead', 'try'].forEach(k => t.push([c.id + '.' + k, c[k]]));
    c.body.forEach((s, i) => t.push([c.id + '.body' + i, s]));
    t.push([c.id + '.scene', c.q.scene], [c.id + '.ask', c.q.ask]);
    c.q.opts.forEach((o, i) => t.push([c.id + '.opt' + i, o.t], [c.id + '.fb' + i, o.fb]));
    (c.app || []).forEach((a, i) => t.push([c.id + '.app' + i, a.t]));
  });
  return t;
}
const html = fs.readFileSync(path.join(ROOT, 'manabi/index.html'), 'utf8');

ok('8章、しるしは c1〜c8、番号は 1〜8 の順', () => {
  assert.deepEqual(D.CHAPTERS.map(c => c.id), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']);
  assert.deepEqual(D.CHAPTERS.map(c => c.no), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(D.KEY, 'manabi_v1');
});
ok('どの章にも 解説・やってみよう・場面の問題（正解1つ、2〜3択、どの答えにも言葉）', () => {
  D.CHAPTERS.forEach(c => {
    assert.ok(c.e && c.t && c.lead && c.try, c.id);
    assert.ok(Array.isArray(c.body) && c.body.length >= 1, c.id + ' の解説');
    assert.ok(c.q && c.q.scene && c.q.ask, c.id + ' の場面');
    assert.ok(c.q.opts.length >= 2 && c.q.opts.length <= 3, c.id + ' の選択肢の数');
    assert.equal(c.q.opts.filter(o => o.ok).length, 1, c.id + ' の正解は1つ');
    c.q.opts.forEach((o, i) => assert.ok(o.t && o.fb, c.id + ' の答え' + i));
  });
});
ok('先生向けメモ：理論の名前・説明・出どころ（1つ以上）', () => {
  D.CHAPTERS.forEach(c => {
    assert.ok(c.memo && c.memo.name && c.memo.text, c.id);
    assert.ok(Array.isArray(c.memo.src) && c.memo.src.length >= 1 && c.memo.src.every(s => s.length > 10), c.id + ' の出どころ');
    assert.ok(!R.has(c.memo.text), c.id + ' のメモは大人向け（ルビなし）');
  });
});
ok('生徒が読む所：ルビの外に 小1〜2より上の漢字が残っていない', () => {
  const bad = kidTexts().map(([w, s]) => [w, E.kidBad(outside(s))]).filter(([, b]) => b.length);
  assert.deepEqual(bad, []);
});
ok('ルビの よみ は ひらがな（と のばす音）だけ。ルビの中の語には漢字が入っている', () => {
  kidTexts().forEach(([w, s]) => {
    for (const m of String(s).matchAll(RUBY)) {
      assert.match(m[2], /^[ぁ-んー]+$/, w + ' の よみ「' + m[2] + '」');
      assert.match(m[1], /[一-龥々]/, w + ' のルビの語「' + m[1] + '」');
    }
    assert.ok(!/[｜《》]/.test(outside(s)), w + ' にルビの書きまちがい');
  });
});
ok('「このアプリで ためす」の行き先のファイルがある', () => {
  D.CHAPTERS.forEach(c => (c.app || []).forEach(a => {
    const f = path.resolve(ROOT, 'manabi', a.href.split('#')[0].split('?')[0]);
    assert.ok(fs.existsSync(f), c.id + ' → ' + a.href);
  }));
});
ok('ページ自身は送らない（数は daylog だけ）。書く記録は manabi_v1 だけ', () => {
  ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'gasFor', 'navigator.share'].forEach(w => assert.ok(!html.includes(w), w));
  const at = (w) => html.indexOf('<script src="../assets/' + w);
  assert.ok(at('school.js') > 0 && at('school.js') < at('site.js') && at('site.js') < at('daylog.js'));
  const adds = [...html.matchAll(/DayLog\.\w+\(([^;]*)\);/g)].map(m => m[1]);
  assert.deepEqual(adds, ['"manabi", c.id, { q: 1, ok: o.ok ? 1 : 0 }']);   // 送るのは数だけ
  const sets = [...html.matchAll(/localStorage\.(setItem|removeItem|clear)\(([^,)]*)/g)];
  assert.ok(sets.length >= 1);
  sets.forEach(m => { assert.equal(m[1], 'setItem'); assert.equal(m[2].trim(), 'D.KEY'); });
});
ok('点を引く言葉・ほかの人とくらべる言葉を出さない', () => {
  const all = kidTexts().map(([, s]) => R.plain(s)).join('\n');
  ['減点', 'マイナス', '順位', 'ランキング', '失敗', 'ざんねん', '×'].forEach(w => assert.ok(!all.includes(w), w));
  /* ★は数だけ。「n こ中」のような分母は出さない。 */
  assert.ok(!/中|のこり/.test(R.plain(D.UI.star + D.UI.starUnit)));
});
ok('ページのつくり：ruby.js と data.js を読み、画面に出す所は Ruby.html を通す', () => {
  assert.ok(html.includes('../assets/ruby.js') && html.includes('data.js'));
  assert.ok(html.includes('__THEME_PAGE') && html.includes('../assets/theme.js'));
  const js = html.match(/<script>\n\(function \(\) \{[\s\S]*?\}\)\(\);\n<\/script>/);
  assert.ok(js, 'ページの本体のスクリプト');
  new Function(js[0].replace(/^<script>|<\/script>$/g, ''));   // 書きまちがいで止まらないこと（実行はしない）
});
ok('トップの入口の表に1行ある（土台の段、どの級でも）', () => {
  const e = E.ENTRIES.find(x => x.id === 'manabi');
  assert.ok(e && e.href === 'manabi/index.html' && e.skill === 'base' && e.lv === 'any');
  assert.ok(fs.existsSync(path.join(ROOT, e.href)));
});

console.log('manabi: ' + n + ' 件 OK');
