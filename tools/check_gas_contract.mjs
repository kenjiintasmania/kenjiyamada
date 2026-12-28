// tools/check_gas_contract.mjs ─ アプリと GAS の「約束ごと」が食いちがっていないか見る
// 使い方: node tools/check_gas_contract.mjs      （npm run check から呼ばれる）
//
// なぜ要るか:
//   GAS は手で貼って再デプロイする。アプリ側だけ直して GAS を直し忘れても、
//   送信も採点も成功したように見えて、列が空のまま／単元テストが開かないまま になる。
//   画面にもログにも出ないので、気づくのは何週間もあとの「あれ、点が入ってない」になる。
//   ここで、両者がそろっていないと落とす。
import { readFileSync, readdirSync } from 'node:fs';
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
/* local:true の模試（2026-12-28〜 okayama_toku1）は、点を端末の中だけに残し、マイページの集計と
   GAS の列には入れない。GAS を変えずに足すための印。GAS に列を足すときは local:true を外す */
const mocks = entries.filter(m => !/unit:\s*true|local:\s*true/.test(m[2])).map(m => m[1]);
const MOGI = [...me.matchAll(/\["([a-z0-9_]+)","[^"]*"\]/g)].map(m => m[1]);
const notCounted = mocks.filter(id => !MOGI.includes(id));
if (notCounted.length) fail(`マイページの集計に入っていない模試: ${notCounted.join(', ')}`);
const mCols = cols.filter(c => /^m_/.test(c.key) && !['m_best', 'm_done'].includes(c.key));
if (mCols.length !== mocks.length)
  fail(`模試の列数(${mCols.length})と模試の本数(${mocks.length})が合いません`);
if (!notCounted.length && mCols.length === mocks.length)
  pass(`模試 ${mocks.length}本が 画面・マイページ・GAS の3か所そろっている`);

/* ---------- ⑤ 送信先URL：assets/school.js（導入先ごとの設定）の1か所だけにあるか ----------
   2026-12-10 まで、送信先は15のファイルに直書きだった（同じ1本かどうかをここで見ていた）。
   いまは school.js だけに書き、各画面は SITE.gasFor で受け取る。直書きがもどっていたら落とす
   （直書きがあると、別の導入先に出したとき、その画面だけ元の学校のシートへ送ってしまう）。
   aimode/（探究モード）は別スレッドの持ち物で、まだ直書きのまま＝ここでは見ない。 */
const idOf = (u) => (String(u || '').match(/AKfycb[A-Za-z0-9_-]+/) || [])[0];
const school = (() => { const w = {}; new Function('window', r('assets/school.js'))(w); return w.SCHOOL || {}; })();
const LIVE  = idOf(school.gas && school.gas.summary);
const tg = (school.trial && school.trial.gas) || {};
const TRIAL = [tg.summary, tg.eiken, tg.aimode].map(idOf).filter(Boolean);
/* 事業者へお渡しする一式では、稼働中のURLを伏せてある（make_handoff の scrub）。
   その状態では「URLが無い」で必ず落ちるので、伏せてあるときは中身の照合だけ飛ばす（直書きの検査はする）。 */
const REDACTED = !LIVE && !TRIAL.length;
const before5 = fails;
if (REDACTED) console.log('  ⓘ gas     送信先URLは伏せられているため、URLの照合は飛ばしました');
else {
  if (!LIVE) fail('assets/school.js に生徒用の送信先（gas.summary）がありません');
  if (idOf(school.gas && school.gas.eiken) !== LIVE) fail('assets/school.js の gas.eiken が gas.summary と違います（英検も同じ受け側に送る）');
  if (TRIAL.includes(LIVE)) fail('assets/school.js の実証用（trial.gas）に、生徒用と同じURLが入っています');
}
const walk = (d, out = []) => { for (const e of readdirSync(resolve(ROOT, d), { withFileTypes: true })) {
  if (['node_modules', '.git', 'out', 'aimode', 'tools'].includes(e.name)) continue;
  const p = d ? d + '/' + e.name : e.name;
  if (e.isDirectory()) walk(p, out); else if (/\.(html|js)$/.test(e.name)) out.push(p); }
  return out; };
walk('').forEach(f => {
  const t = r(f);
  if (f !== 'assets/school.js' && /AKfycb[A-Za-z0-9_-]{10}/.test(t)) fail(`${f} に送信先が直書きされています（assets/school.js にまとめる）`);
  if (/\.html$/.test(f) && /assets\/site\.js/.test(t.replace(/<!--[\s\S]*?-->/g, ''))) {
    const a5 = t.search(/<script src="[^"]*assets\/school\.js/), b5 = t.search(/<script src="[^"]*assets\/site\.js/);
    if (b5 >= 0 && !(a5 >= 0 && a5 < b5)) fail(`${f} が assets/school.js を site.js より前に読んでいません（送信先が空になります）`);
  }
});
if (fails === before5) pass('送信先URL：assets/school.js の1か所だけ・生徒用と実証用が分かれている');

console.log(fails ? `\n✗ GASとの食いちがい ${fails} 件` : '\n✓ アプリと GAS の約束ごとは一致しています');
process.exit(fails ? 1 : 0);
