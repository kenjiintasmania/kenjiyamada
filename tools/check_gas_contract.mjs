// tools/check_gas_contract.mjs ─ アプリと GAS の「約束ごと」が食いちがっていないか見る
// 使い方: node tools/check_gas_contract.mjs      （npm run check から呼ばれる）
//
// なぜ要るか:
//   GAS は手で貼って再デプロイする。アプリ側だけ直して GAS を直し忘れても、
//   送信も採点も成功したように見えて、列が空のまま／単元テストが開かないまま になる。
//   画面にもログにも出ないので、気づくのは何週間もあとの「あれ、点が入ってない」になる。
//   ここで、両者がそろっていないと落とす。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const r = (p) => readFileSync(resolve(ROOT, p), 'utf8');

let fails = 0;
const fail = (m) => { fails++; console.log('  ✗ [gas] ' + m); };
const pass = (m) => console.log('  ✓ gas     ' + m);

const gas  = r('tools/score_gas.gs');
const me   = r('me/index.html');
const exam = r('mogi/exam.html');

/* ---------- ① 版番号：アプリ側の下限が、いまの GAS を超えていないか ---------- */
const ver = Number((gas.match(/GAS_VERSION\s*=\s*"jigaku-(\d+)"/) || [])[1]);
if (!ver) fail('score_gas.gs の GAS_VERSION を読めません');

// 自学の各レーンは「この版以上でないと送らない」下限を持つ。GAS より先に行くと送信が止まる。
const FLOORS = ['jigaku/index.html', 'jigaku/bunpo.js', 'gojun/gojun.js', 'jigaku/honbun.js', 'jigaku/furikaeri.html'];
FLOORS.forEach(f => {
  const m = r(f).match(/Number\(vn\)\s*<\s*(\d+)/);
  if (!m) return fail(`${f} に版の下限（Number(vn) < N）が見あたりません`);
  if (Number(m[1]) > ver) fail(`${f} の下限 ${m[1]} が GAS_VERSION(${ver}) より先に行っています`);
});
const adminNeed = Number((r('admin/index.html').match(/ADMIN_NEED\s*=\s*(\d+)/) || [])[1]);
if (adminNeed !== ver) fail(`/admin の ADMIN_NEED(${adminNeed}) と GAS_VERSION(${ver}) がちがいます`);
if (!fails) pass(`版 jigaku-${ver}／各レーンの下限と /admin の想定がそろっている`);

/* ---------- ② 成績まとめ：GAS の列 ↔ マイページが送るキー ---------- */
const cols = [...gas.matchAll(/\{key:"([a-z0-9_]+)",\s*head:"([^"]+)"/g)].map(m => ({ key: m[1], head: m[2] }));
if (cols.length < 40) fail(`SUMMARY_COLS を読めません（${cols.length}列）`);
const bp = me.indexOf('function buildPayload');
const payload = me.slice(bp, me.indexOf('\n  }', bp));
const sent = new Set([...payload.matchAll(/([a-z0-9_]+)\s*:/g)].map(m => m[1]));
const BUILT_BY_GAS = new Set(['_ts', 'mt2000', 'mtgram', 'mtgram2', 'mtidiom', 'mtkatsu']);   // 更新日時と到達度の合計は GAS が入れる（送らない）
const orphan = cols.map(c => c.key).filter(k => !sent.has(k) && !BUILT_BY_GAS.has(k));
if (orphan.length) fail(`GAS に列があるのにマイページが送っていません: ${orphan.join(', ')}`);
else pass(`成績まとめ ${cols.length}列すべてに送信キーがある`);

/* ---------- ③ 単元テスト：画面の unit:true ↔ GAS の UNIT_EXAMS ---------- */
const metaBlk = (exam.match(/const meta=\{([\s\S]*?)\n  \};/) || [])[1] || '';
const entries = [...metaBlk.matchAll(/^\s*([a-z0-9_]+):\s*\{([^\n]*)/gm)];
const units = entries.filter(m => /unit:\s*true/.test(m[2])).map(m => m[1]);
const gasUnits = [...gas.matchAll(/"(c[23]u\d+)":/g)].map(m => m[1]);
const noGate = units.filter(u => !gasUnits.includes(u));
const ghost  = gasUnits.filter(u => !units.includes(u));
if (noGate.length) fail(`GAS の UNIT_EXAMS に無いので受付を開けません: ${noGate.join(', ')}`);
if (ghost.length)  fail(`画面に無いのに GAS にだけある単元テスト: ${ghost.join(', ')}`);
if (!noGate.length && !ghost.length) pass(`単元テスト ${units.length}本が画面と GAS でそろっている`);

/* ---------- ③" /admin のカード ↔ GAS の UNIT_EXAMS ---------- *
   admin の一覧は手書きなので、GAS に足してもここに足し忘れると
   「受付を開けるボタンが出てこない」状態になる（実際に起きた）。 */
{
  const adm = r('admin/index.html');
  const blk = (adm.match(/var EXAMS=\[([\s\S]*?)\n  \];/) || [])[1] || '';
  const admIds = [...blk.matchAll(/id:"([a-z0-9_]+)"/g)].map(m => m[1]);
  const gasIds = [...gas.matchAll(/var UNIT_EXAMS = \{([\s\S]*?)\n\};/g)]
    .flatMap(m => [...m[1].matchAll(/"([a-z0-9_]+)"\s*:/g)].map(x => x[1]));
  if (!admIds.length || !gasIds.length) fail('/admin か GAS の試験一覧を読めません');
  const noCard = gasIds.filter(id => !admIds.includes(id));
  const noGas  = admIds.filter(id => !gasIds.includes(id));
  if (noGas.length) fail(`/admin にあるのに GAS に無い試験: ${noGas.join(', ')}`);
  if (noCard.length) console.log(`  ⓘ gas     GAS にあって /admin にまだ出していない試験: ${noCard.join(', ')}`);
  if (!noGas.length) pass(`/admin のカード ${admIds.length}件が GAS の試験と矛盾しない`);
}

/* ---------- ③' 到達度テスト：画面が使う試験ID ↔ GAS の MASTERY_EXAMS ---------- */
{
  const gasM = [...gas.matchAll(/var MASTERY_EXAMS = \{([^}]*)\}/g)]
    .flatMap(m => [...m[1].matchAll(/"([a-z0-9_]+)"\s*:/g)].map(x => x[1]));
  // 画面側は各アプリが MasteryCore.create に渡す exam を見る（増えたらここに足す）。
  // gram2.html／idiom.html は同じ JS を window.*_CFG で切りかえて読むので、HTML の中の設定を見る。
  const apps = { 'mastery/mastery.js': 'm2000', 'mastery/gram.js': 'mgram',
                 'mastery/gram2.html': 'mgram2', 'mastery/idiom.html': 'midiom', 'mastery/katsuyo.html': 'mkatsu' };
  const used = [];
  for (const [f, want] of Object.entries(apps)) {
    let t = '';
    try { t = r(f); } catch (e) { fail(`${f} がありません（到達度テストの画面）`); continue; }
    const m = t.match(/exam:\s*"([a-z0-9_]+)"/);
    if (!m) { fail(`${f} から試験IDを取得できません`); continue; }
    if (m[1] !== want) fail(`${f} の試験IDが ${m[1]}（想定 ${want}）`);
    used.push(m[1]);
    if (!gasM.includes(m[1])) fail(`${m[1]} が GAS の MASTERY_EXAMS にありません（記録できません）`);
    if (!new RegExp(`"${m[1]}"\\s*:`).test(gas)) fail(`${m[1]} が GAS の UNIT_EXAMS にありません（受付を開けません）`);
  }
  const ghostM = gasM.filter(x => !used.includes(x));
  if (ghostM.length) console.log(`  ⓘ gas     GAS にあって画面がまだ無い到達度テスト: ${ghostM.join(', ')}`);
  if (used.length) pass(`到達度テスト ${used.join('／')} が画面と GAS でそろっている`);
}

/* ---------- ④ 模試：画面 ↔ マイページの集計 ↔ GAS の列 ---------- */
const mocks = entries.filter(m => !/unit:\s*true/.test(m[2])).map(m => m[1]);
const MOGI = [...me.matchAll(/\["([a-z0-9_]+)","[^"]*"\]/g)].map(m => m[1]);
const notCounted = mocks.filter(id => !MOGI.includes(id));
if (notCounted.length) fail(`マイページの集計に入っていない模試: ${notCounted.join(', ')}`);
const mCols = cols.filter(c => /^m_/.test(c.key) && !['m_best', 'm_done'].includes(c.key));
if (mCols.length !== mocks.length)
  fail(`模試の列数(${mCols.length})と模試の本数(${mocks.length})が合いません`);
if (!notCounted.length && mCols.length === mocks.length)
  pass(`模試 ${mocks.length}本が 画面・マイページ・GAS の3か所そろっている`);

/* ---------- ⑤ 送信先URL：生徒用と実証用が取りちがえられていないか ---------- */
const url = (t) => [...String(t).matchAll(/AKfycb[A-Za-z0-9_-]+/g)].map(m => m[0]);
const LIVE  = url(r('me/index.html'))[0] || url(r('assets/school.js'))[0];
/* 送信先は assets/school.js（導入先ごとの設定）にまとめた。実証用は、その中で生徒用とちがうURL。 */
const TRIAL = url(r('assets/school.js')).filter(x => x !== LIVE);
/* 事業者へお渡しする一式では、稼働中のURLを伏せてある（make_handoff の scrub）。
   その状態でこの節を回すと「URLが無い」で必ず落ちるので、伏せてあるときは飛ばす。 */
const REDACTED = !LIVE && !TRIAL.length;
if (REDACTED) console.log('  ⓘ gas     送信先URLは伏せられているため、この節は飛ばしました');
else if (!LIVE) fail('me/index.html に生徒用の送信先がありません');
if (!REDACTED) ['mogi/exam.html', 'jigaku/index.html', 'jigaku/bunpo.js', 'jigaku/honbun.js',
 'gojun/gojun.js', 'mastery/mastery.js', 'mastery/gram.js', 'mastery/gram2.html', 'mastery/idiom.html', 'mastery/katsuyo.html',
 'admin/index.html'].forEach(f => {
  const u = url(r(f));
  if (!u.length) return;
  if (u.some(x => x !== LIVE)) fail(`${f} が マイページと違う送信先を持っています: ${u.join(', ')}`);
  if (u.some(x => TRIAL.includes(x))) fail(`${f} に実証用URLが混ざっています`);
});
// 英検も 2026-10-26 からマイページと同じ送信先（それまで別デプロイで、新バージョンの当て忘れが起きた）。
const eiken = REDACTED ? [] : url(r('eiken/index.html'));
if (!REDACTED && eiken.length !== 1) fail(`eiken/index.html の送信先が1本ではありません（${eiken.length}本）`);
if (!REDACTED && eiken[0] !== LIVE) fail(`eiken/index.html の送信先がマイページと違います（…${String(eiken[0]).slice(-6)}）`);
if (eiken.some(x => TRIAL.includes(x))) fail('eiken/index.html に実証用URLが混ざっています');
if (!fails && !REDACTED) pass('送信先URL：全画面が同じ1本・実証用と分かれている');

console.log(fails ? `\n✗ GASとの食いちがい ${fails} 件` : '\n✓ アプリと GAS の約束ごとは一致しています');
process.exit(fails ? 1 : 0);
