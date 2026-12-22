// tools/check_kaiwa_scenes.mjs ─ AI会話「場面で会話」の場面カード（kaiwa/bamen_data.js）の検査
// 使い方: node tools/check_kaiwa_scenes.mjs      … npm run check に入っている
// なぜ: カードは手で足していくデータなので、id の重複・ミッションのぬけ・レベルごとの枚数のかたよりが出やすい。
//       また、プロンプト（kaiwa.js の pBamen）と記録の読み取り（parseResult）が、どのカードでもかみ合うことを確かめる。
// 見るもの:
//   ① id が重ならない・「レベル-場面」の形・lv と kind が定義ずみ
//   ② ミッションは2〜3個で、日本語と英語の両方がある。使える表現は3つ以上で、英語と日本語の両方がある
//   ③ L3〜L6 には「とちゅうで起きること」（twist）がある
//   ④ レベルごとの枚数が、決めた枚数（WANT）と合う。どの場面の種類にも1枚以上。言語の働き5つが、どのレベルにも出てくる
//   ⑤ 日本語の欄に英語だけ・英語の欄に日本語、の入れちがいが無い。名前をたずねる最初の一言が無い（名前を記録に残さないため）
//   ⑥ どのカードでもプロンプトが作れて、AIが返す形のまとまりを読み取ると、題・レベル・ミッションの数が合う
//   ⑦ 勝ち負け・点の言葉がプロンプトに入っていない（WIN / LOSE / score を出させない）
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

let fails = 0; const fail = (id, m) => { fails++; console.log(`  ✗ [${id}] ${m}`); };
const S = require(resolve(ROOT, 'kaiwa/bamen_data.js'));
const JA = /[\u3040-\u30ff\u4e00-\u9fff]/, EN = /[A-Za-z]{2,}/;

// ①〜⑤ データ
const seen = new Set(), perLv = {}, perKind = {}, funcLv = {};
for (const c of S.CARDS) {
  const id = c.id || '(idなし)';
  if (seen.has(id)) fail(id, 'id が重なっている'); seen.add(id);
  if (!/^(L[1-6]|K[67])-[a-z]+[0-9]*$/.test(id)) fail(id, 'id は「L1-shokuji」の形にする');
  if (!S.LEVELS[c.lv]) fail(id, `lv「${c.lv}」が LEVELS に無い`);
  if (!S.KINDS[c.kind]) fail(id, `kind「${c.kind}」が KINDS に無い`);
  if (id.split('-')[0] !== c.lv) fail(id, 'id のレベルと lv が合わない');
  if (!id.startsWith(`${c.lv}-${c.kind}`)) fail(id, 'id の場面と kind が合わない');
  if (!c.ja || !JA.test(c.ja)) fail(id, '題（ja）が日本語で入っていない');
  for (const k of ['ai', 'me', 'scene', 'first']) { if (!c[k] || !EN.test(c[k])) fail(id, `${k} が無い`); else if (JA.test(c[k])) fail(id, `${k} に日本語が入っている`); }
  if (!Array.isArray(c.ms) || c.ms.length < 2 || c.ms.length > 3) fail(id, 'ミッションは2〜3個');
  (c.ms || []).forEach((m, i) => { if (!m[0] || !JA.test(m[0])) fail(id, `ミッション${i + 1} の日本語が無い`); if (!m[1] || !EN.test(m[1]) || JA.test(m[1])) fail(id, `ミッション${i + 1} の英語が無い（または日本語が入っている）`); });
  if (!Array.isArray(c.ph) || c.ph.length < 3) fail(id, '使える表現は3つ以上');
  (c.ph || []).forEach((x, i) => { if (!x[0] || !EN.test(x[0])) fail(id, `表現${i + 1} の英語が無い`); if (!x[1] || !JA.test(x[1])) fail(id, `表現${i + 1} の日本語が無い`); });
  if (/^L[3-6]$/.test(c.lv) && !c.twist) fail(id, 'L3〜L6 には twist（とちゅうで起きること）を入れる');
  if (/^K/.test(c.lv) && c.twist) fail(id, 'K7・K6 には twist を入れない');
  if (c.twist && JA.test(c.twist)) fail(id, 'twist に日本語が入っている');
  if (/your name|who are you/i.test(c.first || '') && c.kind !== 'jiko') fail(id, '最初の一言で名前をたずねない（名前を記録に残さないため）');
  if (!Array.isArray(c.f) || !c.f.length) fail(id, '言語の働き（f）が無い');
  (c.f || []).forEach(f => { if (!S.FUNCS[f]) fail(id, `言語の働き「${f}」が FUNCS に無い`); (funcLv[c.lv] ||= new Set()).add(f); });
  perLv[c.lv] = (perLv[c.lv] || 0) + 1; perKind[c.kind] = (perKind[c.kind] || 0) + 1;
}
const counts = S.LEVEL_ORDER.map(l => perLv[l] || 0);
const WANT = { K7: 4, K6: 4, L1: 12, L2: 12, L3: 12, L4: 8, L5: 4, L6: 4 };   // 枚数を変えるときは、ここと bamen_data.js の頭の説明を直す
S.LEVEL_ORDER.forEach((l, i) => { if (counts[i] !== WANT[l]) fail('全体', `${l} の枚数が ${counts[i]} 枚（決めた枚数は ${WANT[l]} 枚）`); });
for (const k of S.KIND_ORDER) if (!perKind[k]) fail('全体', `場面「${S.KINDS[k]}」のカードが1枚も無い`);
for (const l of S.LEVEL_ORDER) for (const f of Object.keys(S.FUNCS)) if (!(funcLv[l] && funcLv[l].has(f))) fail('全体', `${l} に、言語の働き「${S.FUNCS[f]}」のカードが無い`);

// ⑥⑦ プロンプトと読み取り（kaiwa.js を、画面なしで読みこむ）
globalThis.window = { KAIWA_SCENES: S };
globalThis.document = { readyState: 'complete', getElementById: () => null, querySelectorAll: () => [], addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };
require(resolve(ROOT, 'kaiwa/kaiwa.js'));
const K = globalThis.window.Kaiwa;
if (!K || !K.bamen) fail('kaiwa.js', 'Kaiwa.bamen（pBamen）が無い');
else {
  for (const c of S.CARDS) {
    const p = K.bamen(c.id, c.lv, '');
    if (!p.includes(`Scene: [${c.id}] ${c.ja}`) || !p.includes(`Level: ${c.lv}`)) fail(c.id, 'プロンプトに場面とレベルの行が無い');
    if (!p.includes(c.first)) fail(c.id, 'プロンプトに最初の一言が無い');
    if (c.twist && !p.includes(c.twist)) fail(c.id, 'プロンプトに twist が無い');
    if (!/NEVER search the web/.test(p) || !/Katakana English is English/.test(p)) fail(c.id, '声の決まり・カタカナの決まりが入っていない');
    if (/\b(WIN|LOSE|EVEN)\b/.test(p) || /\bscore\b/i.test(p.replace(/no score/gi, ''))) fail(c.id, '勝ち負け・点の言葉がプロンプトに入っている');
    // AI が返す形のまとまりを作って、読み取る
    const marks = c.ms.map((m, i) => `${i + 1}=${i === 0 ? '○' : '–'}`).join(' ');
    const back = `===== SCENE RESULT =====\nScene: [${c.id}] ${c.ja}\nLevel: ${c.lv}\nMissions: ${marks}\n===== MY LINES =====\n1. I like サッカー [カ: soccer]\n2. How much is it?\n3. finish\n===== END =====`;
    const e = K.parse('bamen', back);
    if (!e) { fail(c.id, '読み取れない'); continue; }
    if (e.card !== c.id || e.theme !== c.ja || e.level !== c.lv) fail(c.id, '読み取った題・レベルが合わない');
    if (!e.ms || e.ms.length !== c.ms.length || e.ms[0] !== 1 || e.ms.slice(1).some(v => v !== 0)) fail(c.id, 'ミッションの ○／– の読み取りが合わない');
    if (e.res !== `ミッション1/${c.ms.length}`) fail(c.id, `結果の形が合わない（${e.res}）`);
    if (e.n !== 2 || e.w !== 7 || e.qs !== 1) fail(c.id, `発言数・語数・質問の数が合わない（n=${e.n} w=${e.w} qs=${e.qs}）`);   // I like(2)+[カ: soccer](0.5)+How much is it(4)=6.5→7
  }
  // 自分で決める
  const pf = K.bamen('free', 'L2', '図書館で本をさがす');
  if (!pf.includes('Scene: [free] 図書館で本をさがす') || !pf.includes('Level: L2')) fail('free', '「自分で決める」のプロンプトが作れない');
  const ef = K.parse('bamen', 'Scene: [free] 図書館で本をさがす\nLevel: L2\nMissions: 1=◯ 2=○ 3=×\n===== MY LINES =====\n1. Hello. This is Taro.\n===== END =====');
  if (!ef || ef.res !== 'ミッション2/3' || ef.level !== 'L2') fail('free', '「自分で決める」の読み取りが合わない');
  if (ef && !/\(name\)/.test(ef.lines[0])) fail('free', '電話の名のり（This is ◯◯.）の名前が伏せられていない');
  // ミッションの行が無いまとまりも、発言があれば記録できる（結果は空）
  // ふつうの文を名前とまちがえて伏せない（2026-12-22：It's delicious. が (name) になっていた）
  const ek = K.parse('bamen', 'Scene: [free] x\nLevel: K7\nMissions: 1=○ 2=○ 3=–\n===== MY LINES =====\n1. It\'s delicious.\n2. This is yakisoba.\n3. It\'s Sunday.\n4. This is Ken.\n5. hello this is ken speaking\n===== END =====');
  if (!ek || ek.level !== 'K7') fail('K7', 'レベル K7 が読み取れない');
  else if (ek.lines[0] !== "It's delicious." || ek.lines[1] !== 'This is yakisoba.' || ek.lines[2] !== "It's Sunday." || ek.lines[3] !== 'This is (name).' || !/\(name\) speaking/.test(ek.lines[4])) fail('名前', '名前を伏せる処理が合わない：' + JSON.stringify(ek.lines));
  const en = K.parse('bamen', 'Scene: [L1-shokuji] x\n===== MY LINES =====\n1. Small, please.\n===== END =====');
  if (!en || en.res !== '' || en.theme !== 'ハンバーガー店で注文する') fail('L1-shokuji', 'ミッションの行が無いときの読み取りが合わない');
  // ほかのモードの読み取りを変えていない（ディベート実践の見本）
  const ed = K.parse('debate', 'Theme: homework\nDifficulty: NORMAL\nResult: WIN\n【ジャッジの講評】\nよい\n===== MY LINES =====\n1. This is Taro. I think so.\n===== END =====');
  if (!ed || ed.res !== 'WIN' || ed.lines[0] !== 'This is Taro. I think so.') fail('debate', 'ディベート実践の読み取りが変わっている');
  // 2026-12-22 の点検で見つけた読み落とし（先生の指示「1〜5を直す」）
  const L3 = '===== MY LINES =====\n1. Hello.\n2. Two apples, please.\n===== END =====', H = 'Scene: [K7-kaimono] x\nLevel: K7\n';
  const r1 = K.parse('bamen', H + 'Missions:\n1=○\n2=○\n3=–\n' + L3);
  if (!r1 || r1.res !== 'ミッション2/3') fail('読み取り', '○ を1行ずつ書いた形が読めない');
  const r2 = K.parse('bamen', H + 'Missions: 1=✅ 2=(○) 3=not done\n' + L3), r2b = K.parse('bamen', H + 'Missions: 1=yes 2=❌ 3=done\n' + L3);
  if (!r2 || r2.res !== 'ミッション2/3' || !r2b || r2b.res !== 'ミッション2/3') fail('読み取り', '✅・(○)・yes / done が ○ にならない');
  const r3 = K.parse('bamen', H + 'Missions: 1=? 2=? 3=?\n' + L3);
  if (!r3 || r3.res !== '') fail('読み取り', 'ひな形のまま（1=?）が 0/3 と数えられている');
  const c4 = S.CARDS.find(c => c.id === 'K7-kaimono'), r4 = K.parse('bamen', K.bamen('K7-kaimono', 'K7', '') + '\n\nHello!\n\n===== SCENE RESULT =====\n' + H + 'Missions: 1=○ 2=○ 3=○\n' + L3);
  if (!r4 || r4.res !== `ミッション${c4.ms.length}/${c4.ms.length}` || r4.n !== 2 || r4.lines[0] !== 'Hello.') fail('読み取り', '送った文ごと貼ったとき、ひな形のほうを読んでいる');
  const dq = K.debate('uniform', '', 'NORMAL') + '\n\n===== DEBATE RESULT =====\nTheme: School uniforms\nDifficulty: NORMAL\nResult: WIN\n【ジャッジの講評】\nよい\n===== MY LINES =====\n1. I think so.\n===== END =====', r4d = K.parse('debate', dq);
  if (!r4d || r4d.res !== 'WIN' || r4d.n !== 1) fail('読み取り', 'ディベート実践で、送った文ごと貼ったときの読み取りが合わない');
}

if (fails) { console.log(`✗ 場面カード：${fails} 件の問題`); process.exit(1); }
console.log(`✓ 場面カード：${S.CARDS.length} 枚（${S.LEVEL_ORDER.map((l, i) => l + '=' + counts[i]).join(' ')}）・場面 ${Object.keys(perKind).length} 種類・プロンプトと読み取りが全カードで一致`);
