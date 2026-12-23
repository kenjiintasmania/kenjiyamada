/* hyoka/core.js ─ 英検の評価ページの「数えかた」（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは計算だけ。画面（hyoka/index.html）とテスト（tools/tests/hyoka_core.test.mjs）の両方から使う。
 * このページは、ほかのページが端末に残した記録を「読むだけ」。新しい記録は作らず、先生にも送らない。
 *
 * ■ 先生が決めたこと（2026-12-22）
 *   ・級別問題は、英検CSEの「読む・聞く」に寄せた数字で出す（3級のライン＝728）。
 *   ・AI会話は、級別問題の数字にまぜず、二次試験突破の指標として別に出す（ピラミッド型）。
 *   ・減点方式は使わない。かけ算の点、順位、ほかの人とのくらべも出さない。
 *   ・クイックモードは長期の記録に入れない（2026-12-17）。ここで読むのはフルモードの最高だけ。
 *
 * ■ ラインの数字の出どころ
 *   ・5級 419／4級 622 … 英検協会「英検CSEスコアとは」の合格基準（読む・聞くの2技能）。
 *   ・3級 728／準2級 878／準2級プラス 933／2級 1014 … 先生の手元の紙（2026-12-23 に写真で確認）。
 *     紙には 419・622・728・878・933・1014・1201 がならび、それぞれの右が「英検5級」〜「英検2級」の「合格レベル」。
 *     5級 419・4級 622 も同じ紙にある。紙の名前は写真から読めなかったので書いていない。1201 はこのページでは使っていない。
 *     728・878・1014 は、英検IBAの「CSEスコアと英検級レベル」の表を引用した大学の報告（朝日大学 2022・2023年度）にも同じ数字がある。
 *
 * ■ 仮の値（先生の返事で変える所。すべて RULES にまとめてある）
 *   ・7級 140／6級 280 … 英検に無い級なので、0 から 5級の 419 までを3等分しただけ。
 *   ・推定値の出し方 … 英検ドリルが残している「フルモードの最高の位置（0〜8）」を、上のラインの間でまっすぐ結んで数字にする。
 *     フルモードで正答率65%ちょうど＝その級のライン。満点でも次の級のラインの手前（4分の3）まで。
 *   ・AI会話の2本のバーと「突破めやす」の条件 … SPEAK のとおり。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.HyokaCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  /* 級のならび（やさしい順）。bar＝英検ドリルのレベルバーの位置。lv＝「場面で会話」のレベル。
     src：kyokai＝協会の合格基準／kami＝先生の手元の紙で確認／kari＝仮の値。 */
  var GRADES = [
    { id: "7",        name: "7級",          bar: 1, line: 140,  src: "kari",   lv: "K7" },
    { id: "6",        name: "6級",          bar: 2, line: 280,  src: "kari",   lv: "K6" },
    { id: "5",        name: "5級",          bar: 3, line: 419,  src: "kyokai", lv: "L1" },
    { id: "4",        name: "4級",          bar: 4, line: 622,  src: "kyokai", lv: "L2" },
    { id: "3",        name: "3級",          bar: 5, line: 728,  src: "kami",   lv: "L3" },
    { id: "pre2",     name: "準2級",        bar: 6, line: 878,  src: "kami",   lv: "L4" },
    { id: "pre2plus", name: "準2級プラス",  bar: 7, line: 933,  src: "kami",   lv: "L5" },
    { id: "2",        name: "2級",          bar: 8, line: 1014, src: "kami",   lv: "L6" }
  ];

  var RULES = {
    TOP: 1014,                 // このページで出る一番上の数字（2級のライン）
    /* AI会話（場面で会話）。どれも仮。 */
    SPEAK: {
      MS_FULL: 6,              // 仮：「できたミッション」のバーがいっぱいになる数（カード2枚ぶん）
      WORDS_FULL: { K7: 30, K6: 40, L1: 60, L2: 80, L3: 100, L4: 120, L5: 140, L6: 160 },   // 仮：「話した語」のバーがいっぱいになる語数（その段での合計）
      CLEAR_CARDS: 2           // 仮：突破めやす＝ミッションを全部 ○ にしたカードが、その段でこの枚数
    }
  };

  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }

  /* レベルバーの位置（0〜8）→ 推定値。ラインの間をまっすぐ結ぶ。 */
  function cseFromBar(L) {
    L = num(L); if (L === null) return null;
    L = Math.min(Math.max(L, 0), 8);
    var pts = [[0, 0]].concat(GRADES.map(function (g) { return [g.bar, g.line]; }));
    for (var i = 1; i < pts.length; i++) {
      if (L <= pts[i][0]) {
        var a = pts[i - 1], b = pts[i];
        return Math.round(a[1] + (b[1] - a[1]) * (L - a[0]) / (b[0] - a[0]));
      }
    }
    return RULES.TOP;
  }

  /* 級別問題のまとめ。
     bestFull＝mado_bestfull_v1（フルモードの最高の位置）、runs＝mado_fullruns_v1（{級:{n,pass}}）。
     返り値：{ cse, has, rows[{id,name,line,src,over,fill,n,pass}], next } 。fill は 0〜1（その級のラインまでの道のり）。
     下がることはない（材料が「最高」だけなので）。 */
  function readStats(bestFull, runs) {
    var cse = cseFromBar(bestFull), has = cse !== null, v = has ? cse : 0, prev = 0, next = null;
    runs = runs && typeof runs === "object" ? runs : {};
    var rows = GRADES.map(function (g) {
      var r = runs[g.id] || {}, over = has && v >= g.line;
      var fill = over ? 1 : Math.max(0, Math.min(1, (v - prev) / (g.line - prev)));
      if (!over && !next) next = { id: g.id, name: g.name, line: g.line };
      prev = g.line;
      return { id: g.id, name: g.name, line: g.line, src: g.src, over: over, fill: has ? fill : 0, n: Math.max(0, r.n | 0), pass: Math.max(0, r.pass | 0) };
    });
    return { cse: cse, has: has, rows: rows, next: next };
  }

  /* AI会話（場面で会話）のまとめ。list＝kaiwa_v1 の list。mode が bamen の回だけを読む。
     ・同じカードの同じミッションは、何回 ○ にしても1つ（一度 ○ になったら消えない）。
     ・「自分で決める」場面（カードのしるしが無い回）は、1回を1枚として数える。
     ・話した語は、その段での合計。
     返り値：{ rows[{lv,id,name,ms,cards,clear,words,msPt,wordPt,toppa,times}], top, lit, times } 。top＝突破めやすが付いた一番上の段。 */
  function speakStats(list) {
    var S = RULES.SPEAK, by = {};
    (Array.isArray(list) ? list : []).forEach(function (e) {
      if (!e || e.mode !== "bamen" || !e.level) return;
      var b = by[e.level] || (by[e.level] = { cards: {}, words: 0, times: 0 });
      b.times++; b.words += Math.max(0, Number(e.w) || 0);
      if (!Array.isArray(e.ms) || !e.ms.length) return;
      var key = e.card ? String(e.card) : "free:" + e.t, c = b.cards[key] || (b.cards[key] = []);
      for (var i = 0; i < e.ms.length; i++) c[i] = (c[i] || e.ms[i]) ? 1 : 0;
    });
    var top = null, lit = 0, times = 0;
    var rows = GRADES.map(function (g) {
      var b = by[g.lv] || { cards: {}, words: 0, times: 0 }, ms = 0, cards = 0, clear = 0;
      Object.keys(b.cards).forEach(function (k) {
        var c = b.cards[k], ok = c.filter(function (x) { return x; }).length;
        cards++; ms += ok; if (ok === c.length) clear++;
      });
      var row = { lv: g.lv, id: g.id, name: g.name, ms: ms, cards: cards, clear: clear, words: Math.round(b.words), times: b.times,
        msPt: Math.min(100, Math.round(ms / S.MS_FULL * 100)), wordPt: Math.min(100, Math.round(b.words / S.WORDS_FULL[g.lv] * 100)),
        toppa: clear >= S.CLEAR_CARDS };
      if (row.toppa) { top = row; lit++; }
      times += b.times;
      return row;
    });
    return { rows: rows, top: top, lit: lit, times: times };
  }

  return { GRADES: GRADES, RULES: RULES, cseFromBar: cseFromBar, readStats: readStats, speakStats: speakStats };
});
