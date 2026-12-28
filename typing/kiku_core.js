/* typing/kiku_core.js ─ 「聞いて打つ」と「自分の文」の1回ぶんの数えかた（画面も音も持たない部分）
 * ------------------------------------------------------------------
 * 数えるのは typing/core.js（TypingCore）のまま。ここは、その上にかぶせる うすい層。
 * 画面（typing/extra.js）とテスト（tools/tests/typing_kiku.test.mjs）の両方から使う。
 *
 * ■ なぜ別にしたか（2026-12-28 先生「聞いて打つ段：タイピングに、英文を聞いて打つ段を足します。マイクは使いません」）
 *   5つのフェイズ・ピラミッド・ゴッドモード・「＝ か V か」の数えかたと記録は、1文字も変えない。
 *   聞いて打つ回は、別の記録（端末の保存キー typing_kiku_v1）に残す。
 *
 * ■ 聞いて打つときの受けかた（★仮。先生の返事で変える所）
 *   ・耳では分からないものを、まちがいにしない：
 *       記号（. , ' ! ? " など）は、その場所に来たら自動で入る。記号のキーを打っても数えない（進まないし、ちがいにもならない）。
 *       大文字と小文字は、どちらで打っても進む（画面には正しい形で出る）。
 *   ・自動で入った記号は「打てた文字」に入れない。はやさ も 正確さ も、自分で打った文字（英字・数字・空白）だけで出す。
 *   ・時計は「はじめる」をおした時から動く（聞いている時間も はやさ に入る）。
 *   ・聞き直しは何回でもできる。回数は数えるが、はやさ・正確さ・記録の入れかえには使わない（引かない）。
 *   ・正確さを割る文字数の下限は core と同じ 60 文字。材料ぜんぶが 60 文字より少ない時（自分の文が1〜2文）は、材料の文字数を下限にする。
 *   ・「1回聞いただけで打てた文」＝聞き直しもヒントも うすい文字も無しで打ちきった文の数。足し算だけ。
 *   ・ヒントか うすい文字（同じ場所で3回ちがったとき）を見た文は helped に印がつく。その文は「自分の文」の材料になる。
 *
 * opt.exact = true のときは、記号の自動入力と大文字小文字のゆるめを しない（見て写す・1文字目だけ の回で使う）。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./core.js"));
  else root.TypingKiku = factory(root.TypingCore);
})(typeof window !== "undefined" ? window : this, function (C) {
  "use strict";

  var RATES = { slow: 0.75, norm: 1.0 };       // 読み上げの速さ。読み物の「耳から読む」・リスニングと同じ値

  /* 耳では分からない文字か（英字・数字・空白 いがい）。 */
  function isAuto(ch) { return !!ch && !/[A-Za-z0-9 ]/.test(ch); }

  /* 0〜n-1 をならべかえる。rnd は 0以上1未満を返す関数（テストでは決まった値を入れる）。 */
  function shuffle(n, rnd) {
    var a = [], i, j, t; rnd = rnd || Math.random;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* 1回ぶんを始める。texts は打つ文（出す順）。 */
  function createRun(texts, opt) {
    opt = opt || {};
    var t = C.createRun(texts, opt.limit);
    return { t: t, exact: !!opt.exact, auto: 0, autoFirst: 0, replays: 0,
      listens: t.texts.map(function () { return 0; }),     // 文ごとの聞き直しの回数（最初の1回は入れない）
      helped: t.texts.map(function () { return false; }) }; // ヒントか うすい文字を見た文
  }

  /* 「はじめる」：ここから時計が動く。 */
  function begin(run, now) {
    if (run.t.start !== null || run.t.done) return;
    run.t.start = now; run.t.sentStart = now;
  }

  /* いまの場所から、記号がつづくかぎり自動で入れる（文をまたがない）。 */
  function fill(run, now) {
    var t = run.t;
    if (run.exact) return;
    while (!t.done && t.start !== null) {
      var want = t.texts[t.si].charAt(t.ci), si = t.si;
      if (!isAuto(want)) return;
      var clean = t.missHere === 0 && t.ci > t.assistTo;
      if (C.key(t, want, now) !== "ok") return;
      t.keys--;                                   // 自分でおしたキーではない
      run.auto++; if (clean) run.autoFirst++;
      if (t.si !== si) return;                    // 文が終わった。次の文の頭の記号は、次のキーの時に入れる
    }
  }

  /* キーを1つ受け取る。返り値は TypingCore.key と同じ（"ok" "miss" "skip" "end"）。 */
  function key(run, ch, now) {
    var t = run.t;
    if (t.done) return "end";
    ch = C.norm(ch);
    if (ch.length !== 1) return "skip";
    if (run.exact) return mark(run, C.key(t, ch, now));
    if (t.start === null) return "skip";          // 「はじめる」の前は受けない
    if (now - t.start >= t.limit) { C.finish(t, now); return "end"; }
    fill(run, now);
    if (t.done) return "end";
    if (isAuto(ch)) return "skip";                // 記号は打たなくてよい。打っても数えない
    var want = t.texts[t.si].charAt(t.ci);
    if (ch.toLowerCase() === want.toLowerCase()) ch = want;
    var res = mark(run, C.key(t, ch, now));
    if (res === "ok") fill(run, now);
    return res;
  }
  function mark(run, res) {
    var t = run.t;
    if (res === "miss" && !t.done && C.assisted(t)) run.helped[t.si] = true;
    return res;
  }

  /* ヒント：いまの語の残りをうすく見せる。 */
  function hint(run) {
    var t = run.t;
    if (t.done) return;
    C.hint(t); run.helped[t.si] = true;
  }

  /* もう一度聞く。 */
  function replay(run) {
    var t = run.t;
    if (t.done || t.start === null) return;
    run.replays++; run.listens[t.si]++;
  }

  function finish(run, now) { C.finish(run.t, now); }

  /* 終わった1回を、数にする。自動で入った記号は、打てた文字からのぞく。 */
  function result(run) {
    var t = run.t, b = C.result(t), R = C.RULES;
    var typed = Math.max(0, t.typed - run.auto), first = Math.max(0, t.first - run.autoFirst);
    var wpm = b.ms >= 1000 ? (typed / R.CHARS_PER_WORD) / (b.ms / 60000) : 0;
    /* 正確さを割る数の下限は TypingCore と同じ MIN_CHARS。ただし材料ぜんぶでそれより少ない時（自分の文が1〜2文の時）は、
       材料ぜんぶの文字数を下限にする。短い材料を一発で打ちきったら 100 になる。コースの文（300文字以上）では、何も変わらない。 */
    var all = 0;
    for (var k = 0; k < t.texts.length; k++) for (var j = 0; j < t.texts[k].length; j++) if (run.exact || !isAuto(t.texts[k].charAt(j))) all++;
    var acc = typed ? first / Math.max(typed, Math.min(R.MIN_CHARS, all)) : 0;
    var once = 0, help = [];
    for (var i = 0; i < t.texts.length; i++) {
      if (run.helped[i]) help.push(i);
      if (i < b.sents && !run.helped[i] && !run.listens[i]) once++;
    }
    return { wpm: Math.round(wpm * 10) / 10, acc: Math.round(acc * 1000) / 10,
      sp: C.speedPts(wpm), ap: Math.round(acc * 100),
      chars: typed, first: first, keys: t.keys, ms: b.ms,
      sents: b.sents, total: b.total, complete: b.complete,
      replays: run.replays, once: once,
      helped: help,                                                   // ヒントを見た文（出した順の番号）
      clean: listClean(run, b.sents) };                               // ヒント無しで打ちきった文（出した順の番号）
  }
  function listClean(run, sents) {
    var a = [];
    for (var i = 0; i < sents; i++) if (!run.helped[i]) a.push(i);
    return a;
  }

  return { RATES: RATES, isAuto: isAuto, shuffle: shuffle, createRun: createRun, begin: begin, key: key,
    hint: hint, replay: replay, finish: finish, result: result };
});
