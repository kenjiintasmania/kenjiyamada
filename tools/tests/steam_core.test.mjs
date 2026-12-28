/* tools/tests/steam_core.test.mjs ─ STEAM 進捗状況表（先生用。admin/steam.html）の決まりのテスト（ブラウザ不要）
 * 使い方：node tools/tests/steam_core.test.mjs
 *
 * 守りたいこと：
 *   ・先生の骨組みの7段は、先生の言葉のまま、先生のならびで入っている（2026-12-28）。
 *   ・「見せる画面」の行き先は、ほんとうにあるページ。アプリにまだ無い段は「準備中」と分かる。
 *   ・記録はクラス単位の実施日とメモだけ。おして入り、もう一度おして消える（入れるのはクラス別）。
 *   ・学年別は、クリア状況の一覧。見るだけで、マニュアルは開かない（先生の返事 2026-12-28）。
 *   ・読みこみは消さずに足す。こわれたファイルでも、いまの記録はこわれない。
 *   ・ページは どこにも送らない。合言葉は無い。生徒のトップに入口を出さない。
 *   ・画面の文が、クラスが無いとき・あるときの両方で作れる（かんたんな作りものの画面で動かす）。
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = require('../../admin/steam_data.js');
const C = require('../../admin/steam_core.js');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const PAGE = read('admin/steam.html');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const IDS = D.STAGES.map(s => s.id);
const T0 = '2026-12-28';

/* ================= 段の中身（admin/steam_data.js） ================= */
const HONNIN = [
  'AIリテラシー＆AI時代になぜ学ぶのか',
  '英語でプログラムされたパソコンと、英語＆中国語で考えるAIという問題',
  '学びや探求を楽しめる人材が活躍でき、あるいは人生を豊かにする',
  '英語とAI活用能力の鍛え方（AIアプリとAI探求の２モードの紹介）',
  'ゴール設定：英語をプレゼンレベルに持っていく＆STEAMの成果は発表か論文か地域貢献をゴールとすること',
  '英語アプリは診断か、まずはここからから',
  'STEAM探求は、まずは好きなことと好きでもなんでもない無関心なことからワードクラウドをつくるところから'
];
ok('先生の骨組みの7段が、先生の言葉のまま、先生のならびで入っている', () => {
  assert.deepEqual(D.STAGES.filter(s => s.src === 'honnin').map(s => s.t), HONNIN);
});
ok('段は14。しるし（id）は英字で、かさならない。足した段は「仮の段」と分かる', () => {
  assert.equal(D.STAGES.length, 14);
  assert.equal(new Set(IDS).size, 14);
  IDS.forEach(id => assert.match(id, /^[a-z][a-z0-9_]*$/));
  D.STAGES.forEach(s => assert.ok(s.src === 'honnin' || s.src === 'soan', s.id));
  assert.equal(D.STAGES.filter(s => s.src === 'soan').length, 7);
  assert.equal(D.noOf('literacy'), 1); assert.equal(D.noOf('exit'), 14); assert.equal(D.noOf('nai'), 0);
});
ok('どの段にも、ねらい・伝えること・済みの目安がある。まとまりは4つで、空のまとまりは無い', () => {
  D.STAGES.forEach(s => {
    assert.ok(D.groupById(s.g), s.id + ' のまとまり');
    assert.ok(s.t && s.short && s.aim && s.done, s.id);
    assert.ok(Array.isArray(s.say) && s.say.length >= 2, s.id + ' の say');
    assert.ok(Array.isArray(s.show), s.id + ' の show');
    assert.ok(D.APP[s.app], s.id + ' の app');
  });
  assert.deepEqual(D.GROUPS.map(g => g.id), ['why', 'how', 'start', 'loop']);
  D.GROUPS.forEach(g => assert.ok(D.stagesOf(g.id).length > 0, g.id));
  /* まとまりごとに、段がつづいてならんでいる（表とフローチャートで順番がずれない）。 */
  const order = D.STAGES.map(s => s.g).filter((g, i, a) => i === 0 || a[i - 1] !== g);
  assert.deepEqual(order, D.GROUPS.map(g => g.id));
});
ok('スタートは2本ならび（英語アプリとSTEAM探求）。探求を回す は最後から最初にもどる', () => {
  assert.equal(D.groupById('start').fork, true);
  assert.deepEqual(D.stagesOf('start').map(s => s.id), ['eigo_start', 'tane_start']);
  assert.equal(D.groupById('loop').loop, true);
  assert.equal(D.stagesOf('loop')[0].id, 'share');
});
ok('「見せる画面」の行き先は、ほんとうにあるページ（admin/ から見た道）', () => {
  D.STAGES.forEach(s => s.show.forEach(x => {
    assert.ok(x.t && x.href, s.id);
    assert.match(x.href, /^\.\.\/[a-z]+\/[a-z_]+\.html(\?[a-z0-9=]+)?(#[a-z]+)?$|^\.\.\/index\.html(#[a-z]+)?$/, s.id + ' ' + x.href);
    const file = x.href.replace(/[?#].*$/, '').replace(/^\.\.\//, '');
    assert.ok(fs.existsSync(path.join(ROOT, file)), s.id + ' → ' + file + ' が無い');
  }));
  /* トップの #start・#plan は、トップ画面がその名前の表示を持っているときだけ使う。 */
  const top = read('assets/topview.js') + read('index.html');
  ['start', 'plan'].forEach(v => assert.ok(new RegExp('["\']' + v + '["\']').test(top), 'トップに ' + v + ' の表示が無い'));
});
ok('アプリにまだ無い段・一部だけの段には、何が無いかが書いてある。アプリなしの段に「準備中」は付かない', () => {
  D.STAGES.filter(s => s.app === 'soon' || s.app === 'part').forEach(s => assert.ok(s.appNote && s.appNote.length > 10, s.id));
  assert.ok(D.STAGES.some(s => s.app === 'soon'));
  D.STAGES.filter(s => s.g === 'why').forEach(s => assert.equal(s.app, 'none', s.id));
});
ok('統計や出来事を作って書いていない（数字つきの主張が無い）。試していない実演は、そう書いてある', () => {
  D.STAGES.forEach(s => {
    const text = [s.aim, s.blank || '', s.warn || '', s.done].concat(s.say).join('\n');
    assert.ok(!/[0-9０-９]+\s*(％|%|割|倍|万人|億|兆|年に|年には|年の調査)/.test(text), s.id + ' に数字つきの主張がある');
    assert.ok(!/調査によると|研究によると|によれば|と言われてい/.test(text), s.id + ' に出どころの無い言い方がある');
  });
  const e = D.stageById('english_ai');
  assert.match(e.warn, /まだ誰も試していません/);
  assert.match(e.blank, /入れていません/);
  assert.match(D.stageById('tane_start').warn, /まだ確かめていません/);
});
ok('ワードクラウドの見せ合いは、タブレットと一斉表示（Meet とは書かない）', () => {
  const s = D.stageById('share'), text = s.say.join('\n');
  assert.match(text, /自分のタブレット/); assert.match(text, /スカイメニュー/); assert.match(text, /ロイロノート/);
  assert.ok(!/Meet/i.test(JSON.stringify(D.STAGES)));
});

/* ================= 記録の決まり（admin/steam_core.js） ================= */
const two = () => { let s = C.empty(); s = C.addClass(s, '2年1組', T0).state; s = C.addClass(s, '2年2組', T0).state; return s; };
ok('クラスを足す：名前は前後の空白を取り、16文字まで。空・同じ名前は足さない', () => {
  let r = C.addClass(C.empty(), '  2年1組  ', T0);
  assert.equal(r.error, ''); assert.deepEqual(r.state.classes, [{ id: 'c1', name: '2年1組' }]); assert.equal(r.state.at, T0);
  assert.ok(C.addClass(r.state, '2年1組', T0).error);
  assert.equal(C.addClass(r.state, '2年1組', T0).state.classes.length, 1);
  assert.ok(C.addClass(r.state, '   ', T0).error);
  assert.equal(C.addClass(r.state, 'あ'.repeat(40), T0).state.classes[1].name.length, C.NAME_MAX);
});
ok('消したクラスの番号は使い回さない（消したクラスの実施日が、新しいクラスに付かない）', () => {
  let s = two(); s = C.toggle(s, 'c2', 'literacy', T0);
  s = C.removeClass(s, 'c2', T0);
  assert.equal(s.done.c2, undefined);
  const r = C.addClass(s, '3年1組', T0);
  assert.equal(r.id, 'c3'); assert.equal(C.dayAt(r.state, 'c3', 'literacy'), '');
});
ok('マスをおすと きょう の日付が入り、もう一度おすと消える。もとの記録は書きかえない', () => {
  const s0 = two(), s1 = C.toggle(s0, 'c1', 'literacy', T0);
  assert.equal(C.dayAt(s1, 'c1', 'literacy'), T0); assert.equal(C.dayAt(s0, 'c1', 'literacy'), '');
  const s2 = C.toggle(s1, 'c1', 'literacy', '2026-12-29');
  assert.equal(C.dayAt(s2, 'c1', 'literacy'), ''); assert.equal(s2.done.c1, undefined);
  assert.equal(C.dayAt(s1, 'c1', 'literacy'), T0);
});
ok('日付は直せる。ありえない日付・無いクラスは受け取らない', () => {
  let s = C.setDay(two(), 'c1', 'modes', '2026-11-05', T0);
  assert.equal(C.dayAt(s, 'c1', 'modes'), '2026-11-05');
  assert.equal(C.dayAt(C.setDay(s, 'c1', 'modes', '2026-02-30', T0), 'c1', 'modes'), '2026-11-05');
  assert.equal(C.dayAt(C.setDay(s, 'c1', 'modes', '12/28', T0), 'c1', 'modes'), '2026-11-05');
  assert.deepEqual(C.setDay(s, 'c9', 'modes', T0, T0).done, s.done);
  assert.equal(C.dayAt(C.setDay(s, 'c1', 'modes', '', T0), 'c1', 'modes'), '');
  assert.equal(C.isDay('2028-02-29'), true); assert.equal(C.isDay('2027-02-29'), false);
});
ok('数える：クラスごとの済みの段、段ごとの済みのクラス、「次はここ」', () => {
  let s = two();
  assert.equal(C.nextOf(s, 'c1', IDS), 'literacy');
  s = C.toggle(s, 'c1', 'literacy', T0); s = C.toggle(s, 'c1', 'enjoy', T0); s = C.toggle(s, 'c2', 'literacy', T0);
  assert.equal(C.countClass(s, 'c1', IDS), 2); assert.equal(C.countClass(s, 'c2', IDS), 1);
  assert.equal(C.countStage(s, 'literacy'), 2); assert.equal(C.countStage(s, 'enjoy'), 1); assert.equal(C.countStage(s, 'exit'), 0);
  assert.equal(C.nextOf(s, 'c1', IDS), 'english_ai');   // とばした段が「次」になる
  IDS.forEach(id => { if (!C.dayAt(s, 'c2', id)) s = C.toggle(s, 'c2', id, T0); });
  assert.equal(C.nextOf(s, 'c2', IDS), ''); assert.equal(C.totalMarks(s), 2 + 14);
});
ok('名前を直す・ならびを動かす。実施日はクラスに付いたまま', () => {
  let s = C.toggle(two(), 'c1', 'literacy', T0);
  assert.ok(C.renameClass(s, 'c1', '2年2組', T0).error);
  assert.equal(C.renameClass(s, 'c1', '2年1組', T0).error, '');
  s = C.renameClass(s, 'c1', '2年A組', T0).state; s = C.moveClass(s, 'c1', 1, T0);
  assert.deepEqual(s.classes.map(c => c.name), ['2年2組', '2年A組']);
  assert.equal(C.dayAt(s, 'c1', 'literacy'), T0);
  assert.deepEqual(C.moveClass(s, 'c1', 1, T0).classes, s.classes);
});
ok('メモ：段ごとに残る。空にすると消える。長すぎる文は切る', () => {
  let s = C.setMemo(C.empty(), 'literacy', '自分の話をする\n3分', T0);
  assert.equal(s.memo.literacy, '自分の話をする\n3分');
  assert.equal(C.setMemo(s, 'literacy', '   ', T0).memo.literacy, undefined);
  assert.equal(C.setMemo(s, 'enjoy', 'あ'.repeat(5000), T0).memo.enjoy.length, C.MEMO_MAX);
});
ok('こわれた記録が来ても、読める所だけ残す（落ちない）', () => {
  assert.deepEqual(C.clean(null), C.empty()); assert.deepEqual(C.clean('x'), C.empty());
  const s = C.clean({ classes: [{ id: 'c1', name: 'A' }, { id: 'c1', name: 'B' }, { id: 'x', name: 'C' }, { id: 'c2', name: '' }, null, { id: 'c5', name: 'A' }, { id: 'c7', name: 'D' }],
    done: { c1: { literacy: T0, enjoy: 'きのう', '<b>': T0 }, c9: { literacy: T0 } }, memo: { literacy: 5, '__proto__': 'x', enjoy: '' }, at: 'x' });
  assert.deepEqual(s.classes, [{ id: 'c1', name: 'A' }, { id: 'c7', name: 'D' }]);
  assert.deepEqual(s.done, { c1: { literacy: T0 } }); assert.deepEqual(s.memo, { literacy: '5' });
  assert.equal(s.seq, 7); assert.equal(s.at, '');
});
ok('書き出したファイルは、そのまま読みこめる', () => {
  let s = C.toggle(two(), 'c1', 'literacy', T0); s = C.setMemo(s, 'enjoy', 'メモ', T0);
  const p = C.parseImport(C.exportText(s, T0));
  assert.equal(p.ok, true); assert.equal(p.exported, T0); assert.deepEqual(p.state, s);
  assert.match(C.exportName(new Date(2026, 11, 28, 9, 5)), /^steam_roadmap_2026-12-28_0905\.json$/);
});
ok('ちがうファイル・こわれたファイルは読みこまない', () => {
  assert.equal(C.parseImport('こんにちは').ok, false);
  assert.equal(C.parseImport('{"app":"tane","v":1,"data":{}}').ok, false);
  assert.equal(C.parseImport('{"app":"steam_roadmap","v":2,"data":{}}').ok, false);
  assert.equal(C.parseImport('').ok, false);
});
ok('読みこみは消さずに足す：こちらにだけある実施日は残り、来たほうの実施日が入る', () => {
  let mine = C.toggle(two(), 'c1', 'literacy', '2026-12-01'); mine = C.toggle(mine, 'c1', 'enjoy', '2026-12-02');
  let other = C.empty(); other = C.addClass(other, '2年2組', T0).state; other = C.addClass(other, '3年1組', T0).state; other = C.addClass(other, '2年1組', T0).state;
  other = C.toggle(other, 'c1', 'modes', '2026-12-10');       // むこうの c1 は「2年2組」
  other = C.toggle(other, 'c3', 'literacy', '2026-12-05');    // 同じマスに、ちがう日付
  other = C.toggle(other, 'c2', 'tools', '2026-12-11');
  const m = C.merge(mine, other, T0), s = m.state;
  assert.deepEqual(s.classes.map(c => c.name), ['2年1組', '2年2組', '3年1組']);
  assert.equal(C.dayAt(s, 'c1', 'enjoy'), '2026-12-02');      // 残る
  assert.equal(C.dayAt(s, 'c1', 'literacy'), '2026-12-05');   // 来たほうの日付になる
  assert.equal(C.dayAt(s, 'c2', 'modes'), '2026-12-10');      // 名前で合わせる（番号ではない）
  assert.equal(C.dayAt(s, C.classByName(s, '3年1組').id, 'tools'), '2026-12-11');
  assert.deepEqual(m.added, { classes: 1, marks: 2, changed: 1, memos: 0 });
  assert.equal(C.dayAt(mine, 'c1', 'literacy'), '2026-12-01'); // もとは書きかえない
  /* 同じものをもう一度読みこんでも、何も変わらない。 */
  const again = C.merge(s, other, T0);
  assert.deepEqual(again.added, { classes: 0, marks: 0, changed: 0, memos: 0 }); assert.deepEqual(again.state, s);
});
ok('読みこみのメモ：こちらが空なら入る。両方にあれば、こちらのメモの下に足す（消さない）', () => {
  const mine = C.setMemo(C.empty(), 'literacy', 'わたしのメモ', T0);
  let other = C.setMemo(C.empty(), 'literacy', 'むこうのメモ', T0); other = C.setMemo(other, 'enjoy', '実例の話', T0);
  const m = C.merge(mine, other, T0);
  assert.equal(m.state.memo.enjoy, '実例の話');
  assert.ok(m.state.memo.literacy.startsWith('わたしのメモ')); assert.ok(m.state.memo.literacy.includes('むこうのメモ'));
  assert.equal(m.added.memos, 2);
  assert.equal(C.merge(m.state, other, T0).added.memos, 0);
});
ok('学年でまとめる：名前の頭から学年を読む。読めない名前は「そのほか」で最後', () => {
  const g = (x) => C.gradeOf(x);
  assert.deepEqual(['2年1組', '２年A組', '三年2組', '2-1', '2A', '２の３', '1年'].map(g), ['2', '2', '3', '2', '2', '2', '1']);
  assert.deepEqual(['中2', '高1', '中学2年B組'].map(g), ['中2', '高1', '中2']);
  assert.deepEqual(['1組', '英語講座', '3', '', '7年', '<b>'].map(g), ['', '', '', '', '', '']);
  let s = C.empty(); ['3年1組', '1年2組', '探求講座', '1年1組', '2年1組'].forEach(x => { s = C.addClass(s, x, T0).state; });
  const gs = C.groupByGrade(s);
  assert.deepEqual(gs.map(x => x.label), ['1年', '2年', '3年', 'そのほか']);
  assert.deepEqual(gs[0].classes.map(c => c.name), ['1年2組', '1年1組']);      // まとまりの中は、一覧のならびのまま
  assert.equal(gs.reduce((a, x) => a + x.classes.length, 0), 5);              // 1クラスも落とさない
  assert.deepEqual(C.groupByGrade(C.empty()), []);
});
ok('日付の見せ方：ことしは 月/日、ちがう年は年つき', () => {
  assert.equal(C.fmtDay('2026-12-08', 2026), '12/8'); assert.equal(C.fmtDay('2025-04-01', 2026), '2025/4/1'); assert.equal(C.fmtDay('x', 2026), '');
  assert.equal(C.dayOf(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

/* ================= ページ（admin/steam.html） ================= */
const SCRIPT = PAGE.slice(PAGE.lastIndexOf('<script>') + 8, PAGE.lastIndexOf('</script>'));
ok('ページは どこにも送らない。合言葉は無い。検索に出さない', () => {
  [SCRIPT, read('admin/steam_core.js').replace(/\/\*[\s\S]*?\*\//g, ''), read('admin/steam_data.js').replace(/\/\*[\s\S]*?\*\//g, '')].forEach(code => {
    assert.ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|gasFor|script\.google|navigator\.share/.test(code));
    assert.ok(!/PIN|pin\b|合言葉|password|パスワード/i.test(code.replace(/aria-pressed|pri\b/g, '')));
  });
  assert.match(PAGE, /<meta name="robots" content="noindex,nofollow">/);
  assert.ok(PAGE.indexOf('assets/school.js') < PAGE.indexOf('assets/site.js'));
});
ok('書くのは steam_road_v1 と、読みこむ前の控え、表示のおぼえの3つだけ', () => {
  assert.deepEqual([C.KEY, C.BAK, C.UI], ['steam_road_v1', 'steam_road_v1_bak', 'steam_road_ui_v1']);
  const keys = [...SCRIPT.matchAll(/ls(?:Set|Get|Del)\(\s*([^,)]+)/g)].map(m => m[1].trim());
  keys.forEach(k => assert.ok(['C.KEY', 'C.BAK', 'C.UI', 'k'].includes(k), k));
  assert.ok(!/localStorage\.(setItem|removeItem)\(\s*["']/.test(SCRIPT));
});
ok('生徒のトップに入口を出していない。生徒ひとりずつの記録を読まない', () => {
  /* 生徒のページ tane/ の名前が「STEAM探求」になったので（2026-12-28 先生の直し）、名前でなく、先生用ページへのリンクが無いことを見る。 */
  assert.ok(!/admin\/|steam\.html|roadmap\.html/i.test(read('assets/entries.js')), 'assets/entries.js に入口がある');
  assert.ok(!/admin\/steam/.test(read('index.html')));
  assert.ok(!/tane_v1|shindan_v1|overview|race7|number|番号ごと/.test(SCRIPT));
});

/* かんたんな作りものの画面で、ページの中の文を動かす（ブラウザの代わり。見た目は確かめられない）。 */
function boot(saved, hash) {
  const store = new Map(Object.entries(saved || {})), els = {}, handlers = {}, wh = {};
  const el = (id) => els[id] || (els[id] = { id, hidden: false, innerHTML: '', textContent: '', value: '', className: '', files: null, attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    addEventListener(t, f) { (this.h = this.h || {})[t] = f; }, focus() {}, click() {} });
  const document = { getElementById: el, activeElement: null, querySelector: () => null, body: { appendChild() {} },
    addEventListener(t, f) { handlers[t] = f; }, createElement: () => el('_tmp') };
  const window = { SteamData: D, SteamCore: C, confirm: () => true, print() { window.printed = (window.printed || 0) + 1; }, addEventListener(t, f) { wh[t] = f; }, location: { hash: hash || '' } };
  const localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } };
  vm.runInNewContext(SCRIPT, { window, document, localStorage, Date, JSON, String, Number, Math, Object, Array, setTimeout, URL: {}, Blob: function () {}, FileReader: function () {} });
  const press = (attrs) => handlers.click({ target: { closest: () => ({ getAttribute: k => (k in attrs ? attrs[k] : null) }) } });
  const change = (attrs, value) => handlers.change({ target: { value, getAttribute: k => (k in attrs ? attrs[k] : null) } });
  return { els, el, store, press, change, html: () => els.view.innerHTML, state: () => C.clean(JSON.parse(store.get(C.KEY) || 'null')) };
}
ok('クラスが無くても、14段がならぶ。クラス別では、マニュアルとして読める', () => {
  const p = boot();
  D.STAGES.forEach(s => assert.ok(p.html().includes(s.short), s.id));
  assert.ok(!/undefined|NaN|\[object/.test(p.html()));
  assert.ok(p.html().includes('クラスがまだありません'));
  p.els.tabOne.h.click();
  p.els.btnOpen.h.click();
  D.STAGES.forEach(s => { assert.ok(p.html().includes('id="mn_' + s.id + '"'), s.id); assert.ok(p.html().includes(s.aim), s.id); });
  assert.ok(p.html().includes('まだ誰も試していません'));
  assert.ok(p.html().includes('準備中'));
  assert.ok(!/undefined|NaN|\[object/.test(p.html()));
});
ok('学年別：クリア状況の一覧。見るだけで、マニュアルも開かず、日付も入れない。学年ごとにまとまる', () => {
  const p = boot();
  ['2年1組', '3年1組', '2年2組'].forEach(x => { p.el('addName').value = x; p.els.addForm.h.submit({ preventDefault() {} }); });
  assert.deepEqual(p.state().classes.map(c => c.name), ['2年1組', '3年1組', '2年2組']);
  let h = p.html();
  assert.ok(h.includes('クリア状況の一覧') && h.includes('済みのクラス'));
  assert.ok(!h.includes('data-act="open"'), '学年別で、マニュアルを開くボタンが出ている');
  assert.ok(!h.includes('data-act="tg"'), '学年別で、日付を入れるボタンが出ている');
  assert.ok(!h.includes('id="mn_') && !h.includes('type="date"'));
  assert.equal(p.els.btnOpen.hidden, true);
  assert.equal((h.match(/class="gh gb"/g) || []).length, 2);                 // 2年・3年
  assert.ok(h.indexOf('2年2組') < h.indexOf('3年1組'), '学年ごとにまとまっていない');
  /* 「マニュアルをぜんぶ開く」をおしても、学年別には出ない。印刷も一覧のまま。 */
  p.els.btnOpen.h.click(); assert.ok(!p.html().includes('id="mn_')); p.els.btnOpen.h.click();
  p.els.btnPrint.h.click(); assert.ok(!p.html().includes('id="mn_'));
  /* 実施日はクラス別で入れる。入れたものは、学年別の一覧に出る。 */
  p.press({ 'data-act': 'go', 'data-c': 'c1' });
  assert.ok(p.html().includes('<b>2年1組</b> の進み具合') && p.html().includes('data-act="tg"'));
  assert.equal(p.els.btnOpen.hidden, false);
  p.press({ 'data-act': 'tg', 'data-c': 'c1', 'data-s': 'literacy' });
  const day = C.dayOf(new Date());
  assert.equal(C.dayAt(p.state(), 'c1', 'literacy'), day);
  p.els.tabAll.h.click(); h = p.html();
  assert.ok(h.includes('class="cell on"') && h.includes('<b>1</b> / 3'));
  assert.ok(h.includes('class="cell nx"'));
  assert.ok(!/undefined|NaN|\[object/.test(h));
});
ok('学年が読めない名前だけのときは、学年の見出しを出さない（表はそのまま読める）', () => {
  const p = boot();
  ['A組', 'B組'].forEach(x => { p.el('addName').value = x; p.els.addForm.h.submit({ preventDefault() {} }); });
  assert.ok(!p.html().includes('class="gh gb"') && p.html().includes('A組') && p.html().includes('済みのクラス'));
  p.el('addName').value = '1年1組'; p.els.addForm.h.submit({ preventDefault() {} });
  assert.ok(p.html().includes('そのほか') && p.html().indexOf('1年1組') < p.html().indexOf('A組'));
});
ok('クラス別：おすと日付が入って残り、もう一度おすと消える。「もとにもどす」で もどる。日付も直せる', () => {
  const p = boot({ [C.KEY]: JSON.stringify(two()), [C.UI]: JSON.stringify({ view: 'one', cur: 'c1' }) });
  p.press({ 'data-act': 'tg', 'data-c': 'c1', 'data-s': 'literacy' });
  const day = C.dayOf(new Date());
  assert.equal(C.dayAt(p.state(), 'c1', 'literacy'), day);
  p.press({ 'data-act': 'tg', 'data-c': 'c1', 'data-s': 'literacy' });
  assert.equal(C.dayAt(p.state(), 'c1', 'literacy'), '');
  assert.ok(p.els.msg.innerHTML.includes('もとにもどす'));
  p.press({ 'data-act': 'undo' });
  assert.equal(C.dayAt(p.state(), 'c1', 'literacy'), day);
  p.change({ 'data-day': 'c2', 'data-s': 'modes' }, '2026-11-05');
  assert.equal(C.dayAt(p.state(), 'c2', 'modes'), '2026-11-05');
  assert.ok(!/undefined|NaN|\[object/.test(p.html()));
});
ok('ロードマップから「#s=段」で来ると、クラス別でその段のマニュアルが開いている。知らない段は何もしない', () => {
  const p = boot(null, '#s=tane_start');
  assert.ok(p.html().includes('id="mn_tane_start"') && p.html().includes('id="nd_tane_start"'));
  assert.ok(!p.html().includes('id="mn_literacy"'));
  const q = boot(null, '#s=zzz"><b>');
  assert.ok(!q.html().includes('id="mn_') && q.html().includes('クリア状況の一覧'));
});
ok('クラス別：フローチャートに「次はここ」が出る。2本ならびと、もどる矢印がある', () => {
  let s = two(); s = C.toggle(s, 'c1', 'literacy', T0);
  const p = boot({ [C.KEY]: JSON.stringify(s), [C.UI]: JSON.stringify({ view: 'one', cur: 'c1' }) });
  const h = p.html();
  D.STAGES.forEach(x => assert.ok(h.includes(x.t.replace(/&/g, '&amp;')), x.id));   // クラス別は、段の名前を省かない
  assert.equal((h.match(/class="now"/g) || []).length, 1);
  assert.ok(h.indexOf('class="now"') > h.indexOf(D.stageById('english_ai').short.slice(0, 6)));
  assert.ok(h.includes('class="fork"') && h.includes('class="back"') && h.includes('にもどって'));
  assert.ok(h.includes('✓ ') && h.includes('取り消す'));
  p.press({ 'data-act': 'pick', 'data-c': 'c2' });
  assert.ok(p.html().includes('<b>2年2組</b> の進み具合'));
  p.press({ 'data-act': 'rm', 'data-c': 'c2' });
  assert.deepEqual(p.state().classes.map(c => c.name), ['2年1組']);
  assert.ok(!/undefined|NaN|\[object/.test(p.html()));
});
ok('メモは打つと残り、クラスの名前に記号が入っても画面がこわれない', () => {
  const p = boot();
  p.el('addName').value = '<b>"1組"</b>'; p.els.addForm.h.submit({ preventDefault() {} });
  assert.ok(!p.html().includes('<b>"1組"')); assert.ok(p.html().includes('&lt;b&gt;'));
  p.change({ 'data-memo': 'literacy' }, '</textarea><script>x</script>');
  p.els.tabOne.h.click();
  p.press({ 'data-act': 'open', 'data-s': 'literacy' });
  assert.equal(p.state().memo.literacy, '</textarea><script>x</script>');
  assert.ok(!p.html().includes('<script>x'));
});

console.log('\nsteam_core: ' + n + ' 件 OK');
