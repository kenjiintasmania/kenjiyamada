/* bunki/core.js ─ 分岐1訓練の材料と進めかた（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは、出す11本と、えらぶ・進むの決まりだけ。画面（bunki/index.html）とテスト（tools/tests/bunki_core.test.mjs）の両方から使う。
 *
 * ■ 先生が決めたこと（2026-12-27）
 *   ・これは、暗記した例文を出させる練習ではない。新しい自分の発想を形にするときの、思考回路の第1分岐の訓練。
 *     「何を言いたいか」から入り、＝（左右でつりあう情報をならべる）か V（動作を言う）かを決める。
 *   ・「感想・ようすをいいたいとき」のようにジャンルを出す → 枠 ＝・V から正しいほうをえらぶ →
 *     合っていたら ジャンル／文法構造／例文 の順に出す → 「次の問題へ進む」ボタンで進む。
 *   ・減点はしない（2026-12-22）。
 *
 * ■ 仮のもの（先生の返事で変える所）
 *   ・11本の分け方・文法構造の書き方・例文は、チャットで出した一覧のまま（先生が1本ずつ確かめたものではない）。
 *     1本目「感想・ようす／主語 ＝ 形容詞／It is fun.」だけは、先生がそのまま例に使った。
 *   ・ジャンルの文は「〜をいいたいとき」にそろえた（11本目だけ「相手に動いてほしいとき」）。
 *   ・ちがう枠をえらんだとき：進まない。もう一方の枠が光り、そちらをえらぶと進む。点は引かない。
 *   ・出す順：11本を1回ずつ、毎回ならべかえる。前の周の最後と同じものからは始めない。
 *   ・記録：どこにも残さない・送らない（端末にも残さない）。
 *   ・上に乗せる切りかえ（いつ／たずねる・打ち消す／できる・すべき）は、問題に入れていない。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BunkiCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var FRAMES = { eq: "＝", v: "V" };

  /* 出す11本。genre＝ジャンル（何を言いたいか）／shape＝文法構造／ex＝例文／frame＝枠（eq か v）。 */
  var ROUTES = [
    { id: "e1", frame: "eq", genre: "感想・ようすをいいたいとき", shape: "主語 ＝ 形容詞", ex: ["It is fun."] },
    { id: "e2", frame: "eq", genre: "正体・現状をいいたいとき", shape: "主語 ＝ 名詞", ex: ["She is my teacher."] },
    { id: "e3", frame: "eq", genre: "いる場所・あるものをいいたいとき", shape: "主語 ＝ 場所 ／ There ＝ もの", ex: ["He is in the gym."] },
    { id: "e4", frame: "eq", genre: "している最中をいいたいとき", shape: "主語 ＝ 〜ing", ex: ["We are walking."] },
    { id: "e5", frame: "eq", genre: "される側をいいたいとき", shape: "主語 ＝ 過去分詞", ex: ["It is loved by everyone."] },
    { id: "v1", frame: "v", genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["I play soccer."] },
    { id: "v2", frame: "v", genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["She plays soccer."] },
    { id: "v3", frame: "v", genre: "過去の出来事をいいたいとき", shape: "主語 ＋ 過去形", ex: ["I played soccer."] },
    { id: "v4", frame: "v", genre: "未来の出来事をいいたいとき", shape: "主語 ＋ will ＋ 原形", ex: ["I will play soccer."] },
    { id: "v5", frame: "v", genre: "経験・続いていることをいいたいとき", shape: "主語 ＋ have ＋ 過去分詞", ex: ["I have played it before."] },
    { id: "v6", frame: "v", genre: "相手に動いてほしいとき", shape: "原形から始める", ex: ["Let's play.", "Please come."] }
  ];

  /* 1周ぶんの出す順（0〜10 をならべかえたもの）。lastId＝前の周の最後に出したもの（同じものからは始めない）。
     rnd は 0〜1 を返す関数（テストでは決まった数を入れる）。 */
  function order(lastId, rnd) {
    var n = ROUTES.length, a = [], i, j, x;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor((rnd || Math.random)() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    if (lastId && n > 1 && ROUTES[a[0]].id === lastId) { x = a[0]; a[0] = a[n - 1]; a[n - 1] = x; }
    return a;
  }

  /* 1周を始める。 */
  function createRound(ord) {
    return { order: ord.slice(), i: 0, stage: "pick", missed: false, first: 0, again: [], done: false };
  }

  function current(round) { return round.done ? null : ROUTES[round.order[round.i]]; }

  /* 枠をえらぶ。返り値："ok" 合っている（答えを見せる番になった）／"miss" もう一方／"skip" いまは受けない。 */
  function pick(round, choice) {
    if (round.done || round.stage !== "pick") return "skip";
    if (choice !== "eq" && choice !== "v") return "skip";
    var it = current(round);
    if (it.frame !== choice) { round.missed = true; return "miss"; }
    if (round.missed) round.again.push(it.id); else round.first++;
    round.stage = "show";
    return "ok";
  }

  /* 「次の問題へ進む」。返り値："next" 次のジャンルが出た／"end" 1周おわった／"skip" いまは受けない。 */
  function next(round) {
    if (round.done || round.stage !== "show") return "skip";
    round.i++; round.missed = false;
    if (round.i >= round.order.length) { round.done = true; round.stage = "end"; return "end"; }
    round.stage = "pick";
    return "next";
  }

  /* 1周のまとめ。first＝1回目でえらべた数／again＝もう一方をえらんでから進んだもの（出した順）。 */
  function summary(round) {
    return { total: round.order.length, first: round.first,
      again: round.again.map(function (id) { return byId(id); }) };
  }

  function byId(id) { for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].id === id) return ROUTES[i]; return null; }

  return { FRAMES: FRAMES, ROUTES: ROUTES, order: order, createRound: createRound, current: current,
    pick: pick, next: next, summary: summary, byId: byId };
});
