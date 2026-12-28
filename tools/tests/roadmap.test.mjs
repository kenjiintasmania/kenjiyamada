/* tools/tests/roadmap.test.mjs ─ STEAM ロードマップ（先生用・横長の図。admin/roadmap.html）のテスト（ブラウザ不要）
 * 使い方：node tools/tests/roadmap.test.mjs
 *
 * 守りたいこと：
 *   ・横軸と縦軸、英語の枠の名前は、先生の言葉のまま（2026-12-28）。
 *   ・先生の直し（同日）：枠には教師の立ち位置でなく指導の中身を書く。助走期は 英語「自学加速期」／探求「種まきと水やり」、
 *     探求の中間期は「成果を見せる」、達成期は「収穫」。「ことばの雲」でなく「ワードクラウド」と書く。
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
ok('英語の枠の名前は アプリ理解・操作指導・自学加速期・中間発表・最終発表。自学加速期の中は先生の言葉のまま', () => {
  const eigo = R.PHASES.map(p => R.boxAt('eigo', p.id));
  assert.deepEqual(eigo.map(b => b.t), ['アプリ理解', '操作指導', '自学加速期', '中間発表', '最終発表']);
  eigo.forEach(b => assert.equal(b.tSrc, 'honnin'));
  const run = R.boxAt('eigo', 'run');
  assert.deepEqual(run.items, ['教師は伴走役として見守り、実況する']); assert.equal(run.itemsSrc, 'honnin');
});
ok('探求の助走期は 種まきと水やり、中間期は 成果を見せる、達成期は 収穫（中身も先生の言葉のまま）', () => {
  const t = (ph) => R.boxAt('tankyu', ph);
  assert.equal(t('run').t, '種まきと水やり'); assert.equal(t('mid').t, '成果を見せる'); assert.equal(t('goal').t, '収穫');
  ['run', 'mid', 'goal'].forEach(ph => assert.equal(t(ph).tSrc, 'honnin'));
  assert.deepEqual(t('goal').items, ['スピーチ発表、論文投稿、地域貢献などの具体的な形にする']); assert.equal(t('goal').itemsSrc, 'honnin');
  assert.deepEqual(t('run').items, ['企画書の第1案', 'ブラッシュアップして第2案', 'GOサイン']);   // 2026-12-28 企画書の段
});
ok('枠の名前に「伴走役」を使わない（教師はいつも伴走役。枠は指導の中身）。先生用のページは「ワードクラウド」と書く', () => {
  R.BOXES.forEach(b => assert.notEqual(b.t, '伴走役'));
  R.BOXES.forEach(b => b.items.forEach(x => assert.ok(!/答えは言わない/.test(x), x)));
  const txt = JSON.stringify(R.BOXES) + JSON.stringify(S.STAGES);
  assert.ok(!txt.includes('ことばの雲'));
  assert.ok(txt.includes('ワードクラウド'));
});
ok('「わたしのタネ」「話のタネ」は、ワードクラウドの解説（副題）だけの言葉。先生用のページでは物の名前に使わない（2026-12-28 先生の直し）', () => {
  const txt = JSON.stringify(R.BOXES) + JSON.stringify(S.STAGES);
  assert.ok(!txt.includes('わたしのタネ'));
  assert.ok(!txt.includes('話のタネ'));
});
ok('探求の導入期の枠は「種さがし」（漢字。先生の言葉なので名前に仮のしるしは無い）。生徒のページは「STEAM探求」と呼ぶ（2026-12-28 先生の直し）', () => {
  const b = R.boxAt('tankyu', 'intro');
  assert.equal(b.t, '種さがし'); assert.equal(b.tSrc, 'honnin');
  assert.deepEqual(R.BOXES.filter(x => x.lane === 'tankyu').map(x => x.t), ['探求理解', '種さがし', '種まきと水やり', '成果を見せる', '収穫']);
  const boxes = JSON.stringify(R.BOXES);
  assert.ok(!boxes.includes('タネさがし'));
  assert.ok(!boxes.includes('ネタさがし'));
  S.STAGES.forEach(st => (st.show || []).forEach(x => assert.ok(!/タネさがし/.test(x.t), x.t)));
  assert.ok(S.STAGES.some(st => (st.show || []).some(x => x.t === 'STEAM探求' && /tane\/index\.html/.test(x.href))));
  ['roadmap.html', 'steam.html'].forEach(f => {
    const h = fs.readFileSync(path.join(ROOT, 'admin', f), 'utf8');
    assert.ok(!h.includes('探求のタネさがし'), f);
    assert.ok(h.includes('>STEAM探求</a>'), f);
  });
});
ok('図は1つ。先生用のページは「地図」「マインドマップ」と書かず、線でつないだ図を「ワードクラウド」と呼ぶ（2026-12-28 先生の返事「1つにまとめる」）', () => {
  const txt = JSON.stringify(R.BOXES) + JSON.stringify(S.STAGES) + JSON.stringify(S.GROUPS);
  assert.ok(!txt.includes('地図'));
  assert.ok(!txt.includes('マインドマップ'));
  assert.equal(S.stageById('share').short, 'ワードクラウドを見せ合う');
  ['roadmap.html', 'steam.html'].forEach(f => {
    const h = fs.readFileSync(path.join(ROOT, 'admin', f), 'utf8');
    assert.ok(!h.includes('地図') && !h.includes('マインドマップ'), f);
  });
});
ok('枠は 2本 × 5つの時期 に1つずつ。中の「やること」は1〜4行で、短い', () => {
  assert.equal(R.BOXES.length, 10);
  R.LANES.forEach(l => R.PHASES.forEach(p => assert.equal(R.BOXES.filter(b => b.lane === l.id && b.phase === p.id).length, 1, l.id + '/' + p.id)));
  R.BOXES.forEach(b => {
    assert.ok(b.t && b.t.length <= 8, b.t);
    assert.ok(b.items.length >= 1 && b.items.length <= 4, b.t);
    b.items.forEach(x => assert.ok(x.length >= 2 && x.length <= (b.itemsSrc === 'honnin' ? 30 : 20), x));   // 先生の言葉は切らずにそのまま
  });
});
ok('先生の言葉でない所は「仮」と分かる（ぜんぶ先生の言葉なのは、英語の自学加速期と、探求の収穫）', () => {
  R.BOXES.forEach(b => { assert.ok(['honnin', 'kari'].includes(b.tSrc)); assert.ok(['honnin', 'kari'].includes(b.itemsSrc)); });
  assert.deepEqual(R.BOXES.filter(b => R.kariOf(b) === '').map(b => b.lane + '/' + b.phase), ['eigo/run', 'tankyu/goal']);
  assert.equal(R.BOXES.filter(b => b.lane === 'eigo' && R.kariOf(b) === '中身は仮').length, 4);
  assert.deepEqual(R.BOXES.filter(b => b.lane === 'tankyu' && R.kariOf(b) === '中身は仮').map(b => b.phase), ['intro', 'run', 'mid']);
  assert.deepEqual(R.BOXES.filter(b => b.lane === 'tankyu' && R.kariOf(b) === '仮').map(b => b.phase), ['pre']);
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
ok('「仮」のしるしは8つ。段の番号は、進捗状況表のその段へのリンク', () => {
  const h = boot().html();
  assert.equal((h.match(/<span class="kr">/g) || []).length, 8);
  assert.ok(h.includes('href="steam.html#s=tane_start"') && h.includes('>' + S.noOf('tane_start') + '</a>'));
  [...h.matchAll(/href="steam\.html#s=([a-z_]+)"/g)].forEach(m => assert.ok(S.stageById(m[1]), m[1]));
  assert.ok(read('admin/steam.html').includes('#s=('));     // 受ける側があること
});
ok('印刷ボタンがある（横向き1枚の指定つき）', () => {
  const p = boot(); p.els.btnPrint.h.click(); assert.equal(p.printed(), 1);
  assert.match(PAGE, /@page\{size:A4 landscape/);
});

console.log('\nroadmap: ' + n + ' 件 OK');
