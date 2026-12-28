/* tools/tests/shindan_core.test.mjs ─ 診断モードの決まりのテスト（ブラウザ不要）
 * 使い方：node tools/tests/shindan_core.test.mjs
 *
 * 守りたいこと：
 *   ・診断の材料は、いまあるページのもの（英検の問題・タイピングのコース1・読み物の「耳から読む」）で、ぜんぶの段にそろっている。
 *   ・結果は「できた数」だけ。できなかった数・点・推定級の言葉を出さない。
 *   ・診断のページは、どこにも送らない。書くのは shindan_v1 だけ。
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const S = require('../../shindan/core.js');
const Y = require('../../yomimono/core.js');
const BOOKS = require('../../yomimono/books.js');
const COURSE = require('../../typing/data/course1.js');
const T = require('../../typing/core.js');
const sandbox = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'eiken/data/bank2.js'), 'utf8'), sandbox);
const BANK = sandbox.window.EIKEN_BANK2.BANK;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const seq = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const NOW = new Date(2026, 11, 28, 10).getTime();   // 月曜日

ok('段は 7級から2級までの8つ。読み物の本だなと同じならび', () => {
  assert.deepEqual(S.LEVELS.map(l => l.id), ['7', '6', '5', '4', '3', 'p2', 'p2p', '2']);
  assert.deepEqual(S.LEVELS.map(l => l.id), Y.SHELVES.map(s => s.id));
  S.START.forEach(s => assert.ok(S.lvIndex(s.id) >= 0, s.t));
});
ok('読む・ことば の材料：どの段にも、単語と文法の4択が8問より多くある（同じ段に8問いても足りる）', () => {
  S.LEVELS.forEach(l => {
    const g = BANK[l.bank]; assert.ok(g, l.name + ' の問題が無い');
    const mc = [...(g.vocab || []), ...(g.grammar || [])].filter(q => q.t === 'mc' && !q.p);
    assert.ok(mc.length >= 8, l.name + ' は ' + mc.length + '問');
  });
});
ok('読む・ことば：8問で終わる。同じ問題は出ない。選択肢に正しい答えが入っている', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const rnd = seq(seed), st = S.ladder('5'), ids = new Set();
    let q, count = 0;
    while ((q = S.ladderNext(st, BANK, rnd))) {
      assert.ok(!ids.has(q.id)); ids.add(q.id);
      assert.ok(q.ch.includes(q.right) && q.ch.length >= 2 && (q.en || q.q));
      S.ladderAnswer(st, rnd() < 0.5); count++;
    }
    assert.equal(count, 8); assert.ok(st.done);
    const r = S.ladderResult(st); assert.equal(r.n, 8); assert.ok(S.lvIndex(r.lv) >= 0);
  }
});
ok('読む・ことば：2問とも合えば1つ上、2問ともちがえば1つ下、1問なら同じ段。上と下ははみ出さない', () => {
  const run = (start, answers) => { const st = S.ladder(start); answers.forEach(a => S.ladderAnswer(st, a)); return S.ladderResult(st); };
  assert.equal(run('5', [1, 1, 1, 1, 1, 1, 1, 1].map(Boolean)).lv, 'p2p');
  assert.equal(run('5', [0, 0, 0, 0, 0, 0, 0, 0].map(Boolean)).lv, '7');
  assert.equal(run('5', [1, 0, 0, 1, 1, 0, 0, 1].map(Boolean)).lv, '5');
  assert.equal(run('2', [1, 1, 1, 1, 1, 1, 1, 1].map(Boolean)).lv, '2');
  assert.equal(run('4', [1, 1, 0, 0, 1, 0, 1, 1].map(Boolean)).lv, '3');
  assert.equal(run('ない段', [1, 0]).lv, '5');
});
ok('＝ か V か：コース1のお題から10問（＝ 5問・V 5問）。同じ文は出ない', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const a = S.frameItems(COURSE.sentences, seq(seed));
    assert.equal(a.length, 10);
    assert.equal(a.filter(x => x.frame === 'eq').length, 5);
    assert.equal(a.filter(x => x.frame === 'v').length, 5);
    assert.equal(new Set(a.map(x => x.en)).size, 10);
    a.forEach(x => assert.ok(x.odai && x.en));
  }
});
ok('打つはやさ：タイピングと同じ数えかたで、1分で切れる', () => {
  const run = T.createRun(COURSE.sentences.map(s => s.en), S.RULES.TYPE_MS);
  let t = 1000; const text = COURSE.sentences[0].en;
  for (const ch of text) { T.key(run, ch, t); t += 200; }
  T.finish(run, run.start + S.RULES.TYPE_MS);
  const r = T.result(run);
  assert.equal(r.chars, text.length); assert.ok(r.wpm > 0);
});
ok('耳でつかむ：どの段の1冊目にも「耳から読む」が8問より多くある', () => {
  S.LEVELS.forEach(l => {
    const b = Y.find(BOOKS, Y.bookId(l.id, 1)); assert.ok(b, l.name + ' の1冊目');
    const list = Y.mimiList(b); assert.ok(list.length >= S.RULES.EAR_N, l.name);
    list.slice(0, S.RULES.EAR_N).forEach(x => assert.ok(x.say && x.ok && x.ng && x.ok !== x.ng));
  });
});
const FULL = { start: '5', read: { lv: '4', ok: 6, n: 8 }, type: { wpm: 22, acc: 96, chars: 110 }, frame: { ok: 9, n: 10 }, ear: { lv: '4', ok: 5, n: 8 } };
ok('結果：端末に置く形は、数だけ。名前も番号も入らない。読みもどせる', () => {
  const r = S.make(FULL, NOW), text = JSON.stringify(r);
  assert.deepEqual(Object.keys(r).sort(), ['at', 'ear', 'frame', 'read', 'start', 'type', 'v', 'week']);
  assert.deepEqual(S.read(text), r);
  assert.equal(S.read('こわれた文字'), null);
  assert.equal(S.read(null), null);
  assert.equal(S.read(JSON.stringify(S.make({ start: '5' }, NOW))), null, '4つともとばした結果は、診断していないあつかい');
  assert.equal(S.make({ start: '5', read: { lv: 'x', ok: 1, n: 2 } }, NOW).read, null);
});
ok('4本の棒：できた数だけを言う。とばした所は「まだ」。棒は 0〜100 におさまる', () => {
  const b = S.bars(S.make(FULL, NOW));
  assert.deepEqual(b.map(x => x.id), ['read', 'type', 'frame', 'ear']);
  b.forEach(x => { assert.ok(x.pct >= 0 && x.pct <= 100); assert.ok(x.label); });
  assert.equal(b[2].pct, 90);
  assert.equal(S.bars(S.make({ ...FULL, type: { wpm: 300, acc: 100, chars: 1500 } }, NOW))[1].pct, 100);
  const half = S.bars(S.make({ start: '5', frame: { ok: 3, n: 10 } }, NOW));
  assert.ok(half[0].label.includes('まだ') && !half[0].done && half[2].done);
  const BAD = /減点|まちがい|ミス|不正解|間違|できなかった|苦手|弱点|推定|合格|点|％|%|\/|のうち|中\s*\d/;
  [FULL, { start: '7', read: { lv: '7', ok: 0, n: 8 }, type: { wpm: 0, acc: 0, chars: 0 }, frame: { ok: 0, n: 10 }, ear: { lv: '7', ok: 0, n: 8 } }].forEach(p =>
    S.bars(S.make(p, NOW)).forEach(x => { const m = x.label.replace(/出発点/g, '').match(BAD); assert.ok(!m, x.label); }));
});
ok('今週の3つ：のびしろの大きい2つが「次にのびる所」、いちばん進んでいる1つが「得意を1段上で」', () => {
  const p = S.plan(S.make(FULL, NOW), []);
  assert.equal(p.length, 3);
  assert.deepEqual(p.map(x => x.kind), ['grow', 'grow', 'strong']);
  assert.deepEqual(p.map(x => x.k), ['grow-type', 'grow-ear', 'strong-frame']);
  assert.equal(p[0].href, 'typing/index.html?course=c1');
  assert.equal(p[1].href, 'yomimono/index.html#lv=4');
  assert.equal(p[2].href, 'gojun/index.html');
  p.forEach(x => { assert.ok(x.t && x.d && x.id); assert.ok(fs.existsSync(path.join(ROOT, x.href.split('#')[0].split('?')[0])), x.href); });
});
ok('今週の3つ：同じなら ＝かV・打つ・耳・読む の順。得意が読む・耳のときは1つ上の段（2級より上には行かない）', () => {
  const same = S.plan(S.make({ start: '5', read: { lv: '2', ok: 8, n: 8 }, type: { wpm: 80, acc: 100, chars: 400 }, frame: { ok: 10, n: 10 }, ear: { lv: '2', ok: 8, n: 8 } }, NOW), []);
  assert.deepEqual(same.map(x => x.k), ['grow-frame', 'grow-type', 'strong-read']);
  assert.equal(same[2].href, 'yomimono/index.html#lv=2');
  const up = S.plan(S.make({ start: '5', read: { lv: '4', ok: 8, n: 8 }, type: { wpm: 10, acc: 90, chars: 50 }, frame: { ok: 2, n: 10 } }, NOW), []);
  assert.deepEqual(up.map(x => x.k), ['grow-frame', 'grow-type', 'strong-read']);
  assert.equal(up[2].href, 'yomimono/index.html#lv=3');
});
ok('今週の3つ：とばした所が多いときは、診断していない「話す」を足す。導入先が出さない入口は出さない', () => {
  const one = S.plan(S.make({ start: '4', frame: { ok: 6, n: 10 } }, NOW), []);
  assert.deepEqual(one.map(x => x.k), ['grow-frame', 'grow-speak']);
  assert.equal(one[1].href, 'kaiwa/bamen.html?lv=L2');
  const two = S.plan(S.make({ start: '5', read: { lv: '3', ok: 5, n: 8 }, frame: { ok: 6, n: 10 } }, NOW), []);
  assert.equal(two.length, 3); assert.equal(two[2].href, 'kaiwa/bamen.html?lv=L3');
  assert.ok(!S.plan(S.make(FULL, NOW), ['typing']).some(x => x.id === 'typing'));
  assert.deepEqual(S.plan(null, []), []);
});
ok('週と灯：月曜はじまり。ひらいた所に灯。週がかわると、新しい週のぶんになる。ほかの数は変わらない', () => {
  assert.equal(S.weekKey(new Date(2026, 11, 28, 0, 1)), '2026-12-28');
  assert.equal(S.weekKey(new Date(2027, 0, 3, 23, 59)), '2026-12-28');
  assert.equal(S.weekKey(new Date(2027, 0, 4, 0, 0)), '2027-01-04');
  const text = JSON.stringify(S.make(FULL, NOW));
  const t1 = S.markSeen(text, 'grow-type', NOW), r1 = S.read(t1);
  assert.deepEqual(S.seen(r1, NOW), { 'grow-type': 1 });
  const t2 = S.markSeen(t1, 'strong-frame', NOW + 86400000);
  assert.deepEqual(S.seen(S.read(t2), NOW), { 'grow-type': 1, 'strong-frame': 1 });
  const next = new Date(2027, 0, 5).getTime();
  assert.deepEqual(S.seen(S.read(t2), next), {});
  const t3 = S.markSeen(t2, 'grow-ear', next);
  assert.deepEqual(S.seen(S.read(t3), next), { 'grow-ear': 1 });
  const a = S.read(text), b = S.read(t3); delete a.week; delete b.week;
  assert.deepEqual(a, b);
  assert.equal(S.markSeen('こわれた文字', 'x', NOW), null);
});
ok('診断のページ：どこにも送らない。書くのは shindan_v1 だけ。マイクも使わない', () => {
  const html = fs.readFileSync(path.join(ROOT, 'shindan/index.html'), 'utf8');
  const js = html.slice(html.lastIndexOf('<script>'));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|script\.google|GAS_URL|SITE\.|site\.js|send\.js|getUserMedia|SpeechRecognition/.test(html));
  const sets = [...js.matchAll(/localStorage\.(setItem|removeItem|clear)\(([^,)]*)/g)];
  assert.equal(sets.length, 1);
  assert.equal(sets[0][1], 'setItem'); assert.equal(sets[0][2].trim(), 'SC.KEY');
  assert.ok(!/localStorage\.getItem/.test(js), 'ほかのページの記録は読まない');
  assert.equal(S.KEY, 'shindan_v1');
  ['../typing/core.js', '../typing/data/course1.js', '../yomimono/core.js', '../yomimono/books.js', '../eiken/data/bank2.js', '../assets/theme.js', '../assets/school.js', '../assets/entries.js', 'core.js']
    .forEach(f => { assert.ok(html.includes('src="' + f), f); assert.ok(fs.existsSync(path.join(ROOT, 'shindan', f)), f); });
});
ok('診断のページの言葉：点・できなかった数・推定級 を言わない', () => {
  const html = fs.readFileSync(path.join(ROOT, 'shindan/index.html'), 'utf8');
  const body = html.slice(html.indexOf('<body>')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '');
  const text = body.replace(/点はつきません/g, '');
  const m = text.match(/減点|まちがい|ミス|不正解|間違|できなかった|苦手|弱点|推定級|合格|\d+\s*点|得点|スコア/);
  assert.ok(!m, m && m[0]);
});
console.log('shindan_core: ' + n + ' 件 OK');
