/* typing/eqv_core.js ─ 「＝ か V か」（えらんでから打つ練習）の数えかた（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは計算だけ。画面（typing/typing.js）とテスト（tools/tests/typing_eqv.test.mjs）の両方から使う。
 * 打つところの数えかたは typing/core.js（TypingCore）をそのまま使う。
 *
 * ■ 先生が決めたこと（2026-12-26）
 *   ・お題は、主語を落とした自然な日本語で出す。「私は」から入れないので、先に枠を決めることになる。
 *   ・枠は2つ。「＝」＝左右でつりあう情報をならべる、と決めて話す ／「V」＝動作を言う。主語より先に、これを決める。
 *   ・＝ か V かを1キーでえらび、すぐ文を打つ。
 *   ・えらぶ「はやさ」と「正確さ」を、タイピングと同じ2本のバーで出す。減点はしない。
 *   ・材料は、まず指がおぼえた17文だけ（単語入れかえの文・自分の言いたいことへ広げるのは、あとの段）。
 *
 * ■ 仮の値（先生の返事で変える所。すべて RULES にまとめてある）
 *   ・えらぶはやさ＝「えらべた数」÷「えらぶのにかかった時間」。1問 1.5秒（1分に40問）で満点。それより速いぶんは、バーがうすく伸びるだけ。
 *     かかった時間は「お題が出てから、正しい枠をえらぶまで」。打っている時間は入れない。
 *   ・正確さ＝「1回目でえらべた数」÷「えらべた数」。えらべた数が MIN_PICKS より少ないときは MIN_PICKS で割る
 *     （1問だけで100にならないようにするため。えらぶほど伸びる＝減点ではなく積み上げ）。
 *   ・ちがう枠をえらんでも進まない（正しい枠をえらぶまで同じお題）。その文は「1回目で」には数えない。点は引かない。
 *   ・frame が "both" の文（先生がまだ決めていない文）は、どちらをえらんでも1回目でえらべたあつかい。
 *   ・時間は2分。お題が出た時から動く（「はじめる」で動かす）。2分たつか、ぜんぶの文を打ちきると終わり。
 *   ・記録は、いちばん面積（はやさの点＋正確さの点）が大きかった1回を残す（TypingCore.better と同じ）。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./core.js"));
  else root.TypingEqv = factory(root.TypingCore);
})(typeof window !== "undefined" ? window : this, function (TC) {
  "use strict";

  var RULES = {
    LIMIT_MS: 120000,   // 1回の時間（2分）＝タイピングと同じ
    RATE_MAX: 40,       // 仮：えらぶはやさの点が止まる速さ（1分に40問＝1問1.5秒）
    MIN_PICKS: 5        // 仮：正確さを割る数の下限
  };
  var FRAMES = { eq: "＝", v: "V" };

  /* その文で、えらんだ枠が合っているか。 */
  function fits(frame, choice) { return (choice === "eq" || choice === "v") && (frame === "both" || frame === choice); }

  /* この文のならびで練習できるか（どの文にも お題 と 枠 があるか）。 */
  function usable(sentences) {
    return !!(sentences && sentences.length) && sentences.every(function (s) {
      return s && s.odai && (s.frame === "eq" || s.frame === "v" || s.frame === "both");
    });
  }

  /* 1回ぶんを始める。items は [{en, frame}]（出す順にならべたもの。ならべかえは呼ぶ側がする）。 */
  function createRun(items, limitMs) {
    var t = TC.createRun(items.map(function (x) { return x.en; }), limitMs || RULES.LIMIT_MS);
    return { items: items, t: t, limit: t.limit, i: 0, stage: "pick",
      picks: 0, first: 0, pickMs: 0, typeMs: 0, missed: false, tried: "", shownAt: null, typeAt: null,
      start: null, end: null, done: false, complete: false, log: [] };
  }

  /* 「はじめる」：時計を動かし、最初のお題を出す。 */
  function begin(run, now) {
    if (run.start !== null || run.done) return;
    run.start = now; run.shownAt = now; run.t.start = now; run.t.sentStart = now;
  }

  function over(run, now) { return run.start !== null && now - run.start >= run.limit; }

  /* 枠をえらぶ。返り値："ok" 合っていて、打つ番になった／"miss" ちがう枠／"skip" いまは受けない／"end" もう終わっている。 */
  function pick(run, choice, now) {
    if (run.done) return "end";
    if (run.start === null || run.stage !== "pick") return "skip";
    if (choice !== "eq" && choice !== "v") return "skip";
    if (over(run, now)) { finish(run, now); return "end"; }
    var it = run.items[run.i];
    if (!fits(it.frame, choice)) { if (!run.missed) { run.missed = true; run.tried = choice; } return "miss"; }
    run.picks++; if (!run.missed) run.first++;
    run.pickMs += Math.max(0, now - run.shownAt);
    run.log.push({ i: run.i, frame: it.frame, choice: choice, clean: !run.missed, tried: run.tried, ms: Math.max(0, now - run.shownAt) });
    run.stage = "type"; run.typeAt = now; run.t.sentStart = now;
    return "ok";
  }

  /* 打つ（えらんだあとだけ受ける）。返り値は TypingCore.key と同じ。 */
  function key(run, ch, now) {
    if (run.done) return "end";
    if (run.stage !== "type") return "skip";
    var before = run.t.si, res = TC.key(run.t, ch, now);
    if (run.t.done) { finish(run, now); return res; }
    if (run.t.si !== before) {                      // 1文打ちきった → 次のお題
      run.typeMs += Math.max(0, now - run.typeAt);
      run.i = run.t.si; run.stage = "pick"; run.missed = false; run.tried = ""; run.shownAt = now; run.typeAt = null;
    }
    return res;
  }

  function hint(run) { if (!run.done && run.stage === "type") TC.hint(run.t); }

  function finish(run, now) {
    if (run.done) return;
    run.done = true;
    run.end = run.start === null ? null : Math.min(now, run.start + run.limit);
    if (run.stage === "type" && run.typeAt !== null && run.end !== null) run.typeMs += Math.max(0, run.end - run.typeAt);
    TC.finish(run.t, now);
    run.complete = run.t.complete;
  }

  function speedPts(rate) { return Math.max(0, Math.min(100, Math.round(rate / RULES.RATE_MAX * 100))); }

  /* 終わった1回を、数にする。sp・ap はタイピングのバーと同じ 0〜100。 */
  function result(run) {
    var rate = run.picks && run.pickMs > 0 ? run.picks / (run.pickMs / 60000) : 0;      // 1分あたり、何問えらべる速さか
    var acc = run.picks ? run.first / Math.max(run.picks, RULES.MIN_PICKS) : 0;
    var wpm = run.typeMs >= 1000 ? (run.t.typed / TC.RULES.CHARS_PER_WORD) / (run.typeMs / 60000) : 0;
    return { rate: Math.round(rate * 10) / 10, avg: run.picks ? Math.round(run.pickMs / run.picks / 100) / 10 : 0,
      acc: Math.round(acc * 1000) / 10, sp: speedPts(rate), ap: Math.round(acc * 100),
      picks: run.picks, first: run.first, sents: run.t.sent.length, total: run.items.length,
      chars: run.t.typed, wpm: Math.round(wpm * 10) / 10,
      ms: (run.start === null || run.end === null) ? 0 : Math.max(0, run.end - run.start), complete: run.complete,
      again: run.log.filter(function (x) { return !x.clean; }).map(function (x) { return x.i; }) };
  }

  function layer(r) { return r ? r.sp + r.ap : 0; }
  /* 残すほう：面積が大きいほう。同じなら、えらぶのが速いほう。 */
  function better(prev, r) {
    if (!prev) return true;
    var a = layer(r), b = layer(prev);
    return a > b || (a === b && r.rate > prev.rate);
  }

  /* ならべかえ（rnd は 0〜1 を返す関数。テストでは決まった数を入れる）。 */
  function shuffle(n, rnd) {
    var a = [], i, j, x;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor((rnd || Math.random)() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  return { RULES: RULES, FRAMES: FRAMES, fits: fits, usable: usable, createRun: createRun, begin: begin, pick: pick, key: key,
    hint: hint, finish: finish, result: result, speedPts: speedPts, layer: layer, better: better, shuffle: shuffle };
});
