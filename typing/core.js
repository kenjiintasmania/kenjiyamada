/* typing/core.js ─ 高速例文タイピングの「数えかた」と「形の決めかた」（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは計算だけ。画面（typing/index.html）とテスト（tools/tests/typing_core.test.mjs）の両方から使う。
 *
 * ■ 先生が決めたこと（2026-12-22）
 *   ・はやさと正確さの2つを、別々のバーで出す。かけ算の点や減点はしない。
 *   ・はやさは 60WPM で点が止まる（5文字＝1語）。それより速いぶんはバーがうすく伸びるだけ（名誉のみ）。
 *   ・1フェイズ2分で切り、どこまで打てたかで測る。
 *
 * ■ 仮の値（先生の返事で変える所。すべて RULES にまとめてある）
 *   ・正確さ＝「一発で打てた文字」÷「打ち進めた文字」。ただし打ち進めた文字が MIN_CHARS より少ないときは、
 *     MIN_CHARS で割る（1文字だけ打って100にならないようにするため。打つほど伸びる＝減点ではなく積み上げ）。
 *   ・まちがえたキーでは進まない（正しいキーを打つまで同じ場所）。同じ場所で ASSIST_AFTER 回ちがうと、その文字がうすく出る。
 *     うすく出た文字と、ヒントで見せた語は、進んだ文字には数えるが「一発」には数えない。
 *   ・1つのフェイズの記録は、いちばん面積（はやさの点＋正確さの点）が大きかった1回を残す。あとの回で下がっても形は減らない。
 *   ・形の名前とゴッドモードの解放の条件は shapeOf() のとおり。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TypingCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var RULES = {
    LIMIT_MS: 120000,     // 1フェイズの時間（2分）＝先生が決めた
    WPM_MAX: 60,          // はやさの点が止まる速さ＝先生が決めた
    CHARS_PER_WORD: 5,    // 5文字＝1語＝先生が決めた
    MIN_CHARS: 60,        // 仮：正確さを割る文字数の下限（60文字＝12語＝2分で6WPM）
    ASSIST_AFTER: 3,      // 仮：同じ場所で何回ちがうと、その文字をうすく出すか
    ZIG_BAR_MIN: 50,      // 仮：ジッグラト＝10本のバーがどれもこの点以上
    ZIG_AREA_MIN: 700,    // 仮：ジッグラト＝面積がこの点以上（満点1000）
    PYR_LAYER_MIN: 60,    // 仮：ピラミッド＝5つの層がどれもこの点以上（1層の満点200）
    PHASES: 5
  };

  /* 打った1文字をそろえる：全角の英数は半角に、いろいろな形の ' は1つに、“ ” は " に。 */
  function norm(ch) {
    if (ch == null) return "";
    var s = String(ch);
    try { s = s.normalize("NFKC"); } catch (e) {}
    return s.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u3000/g, " ");
  }

  /* 文の区切りから、打つ文字列を組み立てる（データの en と同じになるはず。テストで確かめる）。 */
  function buildEn(s) {
    return s.chunks.map(function (c) { return c[0] + (c[3] || ""); }).join(" ") + (s.end || "");
  }

  /* 文の中の位置 → どの区切りにいるか（画面で「いまここ」を出すため）。 */
  function chunkAt(s, pos) {
    var at = 0;
    for (var i = 0; i < s.chunks.length; i++) {
      var len = (s.chunks[i][0] + (s.chunks[i][3] || "")).length;
      if (pos < at + len + 1) return i;       // +1 は区切りのあとの空白
      at += len + 1;
    }
    return s.chunks.length - 1;
  }

  /* 1回ぶんの打ちこみを始める。texts は打つ文の配列。 */
  function createRun(texts, limitMs) {
    return { texts: texts.map(norm), limit: limitMs || RULES.LIMIT_MS, si: 0, ci: 0,
      typed: 0, first: 0, keys: 0, missHere: 0, assistTo: -1, start: null, end: null, done: false, complete: false,
      sent: [], sentStart: null, sentFirst: 0 };
  }

  /* いまの場所の文字が「うすく見せてよい」か。 */
  function assisted(run) { return run.ci <= run.assistTo || run.missHere >= RULES.ASSIST_AFTER; }

  /* キーを1つ受け取る。返り値："ok" 進んだ／"miss" ちがった／"skip" 数えない／"end" もう終わっている。 */
  function key(run, ch, now) {
    if (run.done) return "end";
    ch = norm(ch);
    if (ch.length !== 1) return "skip";
    if (run.start !== null && now - run.start >= run.limit) { finish(run, now); return "end"; }
    var text = run.texts[run.si], want = text.charAt(run.ci);
    if (ch === "\n" || ch === "\r" || ch === "\t") return "skip";
    if (run.ci === 0 && ch === " ") return "skip";      // 文の頭の空白は数えない（前の文のあとに空白を打つくせを、まちがいにしない）
    if (run.start === null) { run.start = now; run.sentStart = now; }
    run.keys++;
    if (ch !== want) { run.missHere++; return "miss"; }
    var clean = run.missHere === 0 && run.ci > run.assistTo;
    run.typed++; if (clean) { run.first++; run.sentFirst++; }
    run.ci++; run.missHere = 0;
    if (run.ci >= text.length) {
      run.sent.push({ ms: now - run.sentStart, chars: text.length, first: run.sentFirst });
      run.si++; run.ci = 0; run.assistTo = -1; run.sentStart = now; run.sentFirst = 0;
      if (run.si >= run.texts.length) { run.complete = true; finish(run, now); }
    }
    return "ok";
  }

  /* ヒント：いまの語の残りをうすく見せる（その語は「一発」に数えない）。 */
  function hint(run) {
    if (run.done) return;
    var text = run.texts[run.si], e = text.indexOf(" ", run.ci);
    run.assistTo = Math.max(run.assistTo, (e < 0 ? text.length : e) - 1);
  }

  function finish(run, now) {
    if (run.done) return;
    run.done = true;
    run.end = run.start === null ? null : Math.min(now, run.start + run.limit);
  }

  /* 終わった1回を、数にする。 */
  function result(run) {
    var ms = (run.start === null || run.end === null) ? 0 : Math.max(0, run.end - run.start);
    var words = run.typed / RULES.CHARS_PER_WORD;
    var wpm = ms >= 1000 ? words / (ms / 60000) : 0;
    var acc = run.typed ? run.first / Math.max(run.typed, RULES.MIN_CHARS) : 0;
    return { wpm: Math.round(wpm * 10) / 10, acc: Math.round(acc * 1000) / 10,
      sp: speedPts(wpm), ap: Math.round(acc * 100),
      chars: run.typed, first: run.first, keys: run.keys, ms: ms,
      sents: run.sent.length, total: run.texts.length, complete: run.complete,
      sent: run.sent.map(function (x) { return x.ms; }) };
  }

  function speedPts(wpm) { return Math.max(0, Math.min(100, Math.round(wpm / RULES.WPM_MAX * 100))); }
  function layer(r) { return r ? r.sp + r.ap : 0; }

  /* これまでの記録（prev）と今回（r）で、残すほうを決める。面積が大きいほう。同じなら速いほう。 */
  function better(prev, r) {
    if (!prev) return true;
    var a = layer(r), b = layer(prev);
    return a > b || (a === b && r.wpm > prev.wpm);
  }

  /* 5つのフェイズの記録（best[1..5]。無い所は null）から、面積と形を出す。 */
  function shapeOf(best) {
    var area = 0, played = 0, top = 0, minBar = 100, minLayer = 200;
    for (var p = 1; p <= RULES.PHASES; p++) {
      var r = best[p];
      if (!r) { minBar = 0; minLayer = 0; continue; }
      played++; top = p; area += layer(r);
      minBar = Math.min(minBar, r.sp, r.ap); minLayer = Math.min(minLayer, layer(r));
    }
    var id = "none";
    if (played) id = "daichi";
    if (played >= 3) id = "tou";
    if (played === RULES.PHASES && minLayer >= RULES.PYR_LAYER_MIN) id = "pyramid";
    if (played === RULES.PHASES && minBar >= RULES.ZIG_BAR_MIN && area >= RULES.ZIG_AREA_MIN) id = "ziggurat";
    return { id: id, area: area, max: RULES.PHASES * 200, played: played, top: top, god: id === "ziggurat" };
  }

  var SHAPE_NAMES = { none: "まだ土地だけ", daichi: "台地", tou: "台地に立つ塔", pyramid: "ピラミッド", ziggurat: "ジッグラト" };

  return { RULES: RULES, norm: norm, buildEn: buildEn, chunkAt: chunkAt, createRun: createRun, assisted: assisted,
    key: key, hint: hint, finish: finish, result: result, speedPts: speedPts, layer: layer, better: better,
    shapeOf: shapeOf, SHAPE_NAMES: SHAPE_NAMES };
});
