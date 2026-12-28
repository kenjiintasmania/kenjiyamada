/* tools/tests/roadmap.test.mjs ─ STEAM ロードマップ（先生用・横長の図。admin/roadmap.html）のテスト（ブラウザ不要）
 * 使い方：node tools/tests/roadmap.test.mjs
 *
 * 守りたいこと：
 *   ・横軸と縦軸、英語の枠の名前、「伴走役」の中の2つは、先生の言葉のまま（2026-12-28）。
 *   ・枠は 2本 × 5つの時期 に1つずつ。線でつながって右に進む。
 *   ・枠の下の段は、ほんとうにある段（admin/steam_data.js）。
 *   ・数字や出来事を作って書いていない。先生の言葉でない所は「仮」と分かる。
 *   ・ページは何も残さない・どこにも送らない。合言葉は無い。生徒のトップに入口を出さない。
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = require('../../admin/roadmap_data.js');
const S = require('../../admin/steam_data.js');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const PAGE = read('admin/roadmap.html');
const SCRIPT = PAGE.slice(PAGE.lastIndexOf('<script>') + 8, PAGE.lastIndexOf('</script>'));
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

ok('横軸は 導入前・導入期・助走期・中間期・達成期、縦軸は 英語・探求（先生の言葉のまま、このならび）', () => {
  assert.deepEqual(R.PHASES.map(p => p.name), ['導入前', '導入期', '助走期', '中間期', '達成期']);
  assert.deepEqual(R.LANES.map(l => l.name), ['英語', '探求']);
});
ok('英語の枠の名前は アプリ理解・操作指導・伴走役・中間発表・最終発表。伴走役の中は 見守り・実況する', () => {
  const eigo = R.PHASES.map(p => R.boxAt('eigo', p.id));
  assert.deepEqual(eigo.map(b => b.t), ['アプリ理解', '操作指導', '伴走役', '中間発表', '最終発表']);
  eigo.forEach(b => assert.equal(b.tSrc, 'honnin'));
  const run = R.boxAt('eigo', 'run');
  assert.deepEqual(run.items, ['見守り', '実況する']); assert.equal(run.itemsSrc, 'honnin');
});
ok('枠は 2本 × 5つの時期 に1つずつ。中の「やること」は1〜4行で、短い', () => {
  assert.equal(R.BOXES.length, 10);
  R.LANES.forEach(l => R.PHASES.forEach(p => assert.equal(R.BOXES.filter(b => b.lane === l.id && b.phase === p.id).length, 1, l.id + '/' + p.id)));
  R.BOXES.forEach(b => {
    assert.ok(b.t && b.t.length <= 8, b.t);
    assert.ok(b.items.length >= 1 && b.items.length <= 4, b.t);
    b.items.forEach(x => assert.ok(x.length >= 2 && x.length <= 20, x));
  });
});
ok('先生の言葉でない所は「仮」と分かる（ぜんぶ先生の言葉なのは、英語の伴走役だけ）', () => {
  R.BOXES.forEach(b => { assert.ok(['honnin', 'kari'].includes(b.tSrc)); assert.ok(['honnin', 'kari'].includes(b.itemsSrc)); });
  assert.deepEqual(R.BOXES.filter(b => R.kariOf(b) === '').map(b => b.lane + '/' + b.phase), ['eigo/run']);
  assert.equal(R.BOXES.filter(b => b.lane === 'eigo' && R.kariOf(b) === '中身は仮').length, 4);
  assert.equal(R.BOXES.filter(b => b.lane === 'tankyu' && R.kariOf(b) === '仮').length, 5);
});
ok('枠の下の段は、ほんとうにある段。14段は、どれかの枠に1回は出る', () => {
  const used = new Set();
  R.BOXES.forEach(b => b.stages.forEach(id => { assert.ok(S.stageById(id), b.t + ' → ' + id); used.add(id); }));
  S.STAGES.forEach(s => assert.ok(used.has(s.id), s.id + ' がどの枠にも無い'));
});
ok('数字や出来事を作って書いていない', () => {
  R.BOXES.forEach(b => [b.t].concat(b.items).forEach(x => assert.ok(!/[0-9０-９]+\s*(%|％|割|倍|万|億|人|位|年)/.test(x), x)));
});
ok('ページは何も残さない・どこにも送らない。合言葉は無い。検索に出さない', () => {
  [SCRIPT, read('admin/roadmap_data.js').replace(/\/\*[\s\S]*?\*\//g, '')].forEach(code => {
    assert.ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|gasFor|script\.google|navigator\.share|localStorage|sessionStorage|document\.cookie/.test(code));
    assert.ok(!/PIN|pin\b|合言葉|password|パスワード/i.test(code));
  });
  assert.match(PAGE, /<meta name="robots" content="noindex,nofollow">/);
  assert.ok(PAGE.indexOf('assets/school.js') < PAGE.indexOf('assets/site.js'));
  assert.ok(PAGE.indexOf('src="steam_data.js') > 0 && PAGE.indexOf('src="steam_data.js') < PAGE.indexOf('src="roadmap_data.js'));
});
ok('生徒のトップに入口を出していない。先生用のページからは行ける', () => {
  assert.ok(!/roadmap/i.test(read('assets/entries.js')), 'assets/entries.js に入口がある');
  assert.ok(!/admin\/roadmap/.test(read('index.html')));
  assert.ok(read('admin/steam.html').includes('href="roadmap.html"'));
  assert.ok(read('admin/seito.html').includes('href="roadmap.html"'));
  assert.ok(PAGE.includes('href="steam.html"'));
});

/* かんたんな作りものの画面で、ページの中の文を動かす（見た目は確かめられない）。 */
function boot() {
  const els = {}; let printed = 0;
  const el = (id) => els[id] || (els[id] = { id, innerHTML: '', addEventListener(t, f) { (this.h = this.h || {})[t] = f; } });
  vm.runInNewContext(SCRIPT, { window: { RoadData: R, SteamData: S, print() { printed++; } }, document: { getElementById: el }, String });
  return { els, html: () => els.rm.innerHTML, printed: () => printed };
}
ok('図が描ける：時期が5つ、2本、枠が10こ。枠は線でつながって右に進む', () => {
  const p = boot(), h = p.html();
  assert.ok(!/undefined|NaN|\[object/.test(h));
  R.PHASES.forEach(x => assert.ok(h.includes('>' + x.name + '</div>'), x.name));
  R.LANES.forEach(x => assert.ok(h.includes('>' + x.name + '</div>'), x.name));
  assert.equal((h.match(/<section class="bx /g) || []).length, 10);
  R.BOXES.forEach(b => { assert.ok(h.includes('<h2 class="bt">' + b.t + '</h2>'), b.t); b.items.forEach(x => assert.ok(h.includes('<li>' + x + '</li>'), x)); });
  /* 1本につき、右へ出る線が4本・左から入る矢じりが4つ（はじめの枠には入らず、さいごの枠からは出ない）。 */
  assert.equal((h.match(/class="bx \w+ in out"|class="bx \w+ out"/g) || []).length, 8);
  assert.equal((h.match(/class="bx \w+ in out"|class="bx \w+ in"/g) || []).length, 8);
  /* 左から右へ：各レーンの中で、時期のならびどおりに出てくる。 */
  R.LANES.forEach(l => { let at = -1; R.PHASES.forEach(ph => { const i = h.indexOf('aria-label="' + l.name + '・' + ph.name + '・'); assert.ok(i > at, l.name + ph.name); at = i; }); });
});
ok('「仮」のしるしは9つ。段の番号は、進捗状況表のその段へのリンク', () => {
  const h = boot().html();
  assert.equal((h.match(/<span class="kr">/g) || []).length, 9);
  assert.ok(h.includes('href="steam.html#s=tane_start"') && h.includes('>' + S.noOf('tane_start') + '</a>'));
  [...h.matchAll(/href="steam\.html#s=([a-z_]+)"/g)].forEach(m => assert.ok(S.stageById(m[1]), m[1]));
  assert.ok(read('admin/steam.html').includes('#s=('));     // 受ける側があること
});
ok('印刷ボタンがある（横向き1枚の指定つき）', () => {
  const p = boot(); p.els.btnPrint.h.click(); assert.equal(p.printed(), 1);
  assert.match(PAGE, /@page\{size:A4 landscape/);
});

console.log('\nroadmap: ' + n + ' 件 OK');
