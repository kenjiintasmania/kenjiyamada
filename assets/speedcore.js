/* assets/speedcore.js ─ 「答える はやさ」の数えかたと見せかた（単語・2000語到達度・語順テストで共用）
 * ------------------------------------------------------------------
 * 計算の部分は画面を持たない。画面（words/・mastery/・gojun/）とテスト（tools/tests/speed_core.test.mjs）の両方から使う。
 *
 * ■ 先生が決めたこと
 *   ・はやさと正確さの2つを、別々の横のバーで出す。かけ算の点や減点はしない（2026-12-22）。
 *   ・「減点方式は絶対に行ってはいけない」。おそい回があっても何も引かない。くらべるのは前の自分だけ。
 *   ・時間は日ごとの控え（assets/daylog.js）にはためない（2026-12-08）。だからここは別の鍵に持つ。
 *
 * ■ 仮の値（先生の返事で変える所。すべて RULES にまとめてある）
 *   ・はやさ＝「1分あたりに正しく出せた数」。正解した問題にかかった時間だけで数える
 *     （まちがえた問題の時間は入れない＝まちがいを はやさ でもう一度数えない。まちがいは正確さのバーだけ）。
 *   ・MAX（バーがいっぱいになる速さ）は どれも 1分に30（＝1つ2秒）。それより速い分は うすく伸びるだけ。
 *   ・1問に CAP_MS より長くかかった問題は、はやさに数えない（席を立った・画面を切りかえた、を おそい と見なさない）。
 *   ・じぶんの最速は、正しく出せた数が MIN_N 以上の回だけで残す（1問だけ速かった回を記録にしない）。下がることはない。
 *   ・記録は端末の中だけ（localStorage の speed_v1）。tango_v2・mastery_v1・gojun_v1 には何も書かない。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SpeedCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var KEY = "speed_v1";
  var RULES = {
    MAX: { words: 30, gojun: 30, m2000: 30 },      // 仮：バーがいっぱいになる速さ（1分あたり）
    OVER: 1.25,                                     // 仮：バーの右はし＝MAX の 1.25 倍（MAX より先は うすい色）
    CAP_MS: { words: 60000, gojun: 180000 },        // 仮：1問がこれより長いと、はやさに数えない
    MIN_N: { words: 5, gojun: 5, m2000: 10 },       // 仮：最速の記録に残すのに要る「正しく出せた数」
    KEEP: 100,                                      // アプリごとに残す回数（古い回から落とす）
    STACK: 5                                        // 画面に積む回数
  };

  /* 1分あたりの数（小数1けた）。1秒より短いときは 0（数えない）。 */
  function rate(n, ms) {
    if (!(n > 0) || !(ms >= 1000)) return 0;
    return Math.round(n / (ms / 60000) * 10) / 10;
  }
  /* はやさの点（0〜100）。MAX で止まる。 */
  function speedPts(r, max) { return Math.max(0, Math.min(100, Math.round(r / max * 100))); }

  /* 1回ぶんの問題の列 [{ok, ms, n}] を、数にまとめる。
     ok＝正解か／ms＝出題から答えるまで／n＝その問題で出せた数（単語なら1、語順なら文の語数）。 */
  function tally(items, capMs) {
    var t = { n: 0, ms: 0, ok: 0, q: 0, long: 0 };
    (items || []).forEach(function (x) {
      t.q++;
      if (!x || !x.ok) return;
      t.ok++;
      var ms = Number(x.ms);
      if (!(ms > 0)) return;
      if (capMs && ms > capMs) { t.long++; return; }
      t.n += (x.n > 0 ? x.n : 1); t.ms += ms;
    });
    return t;
  }

  /* 1回ぶんの記録の形。acc＝正確さ（0〜100）。 */
  function makeRun(key, t, ts) {
    return { ts: ts || 0, key: String(key), n: t.n || 0, ms: t.ms || 0, ok: t.ok || 0, q: t.q || 0,
      rate: rate(t.n, t.ms), acc: t.q > 0 ? Math.round(t.ok / t.q * 100) : 0 };
  }

  function slot(state, app) {
    state.v = 1; state.apps = state.apps || {};
    var a = state.apps[app] = state.apps[app] || {};
    a.runs = a.runs || []; a.best = a.best || {};
    return a;
  }

  /* 記録に1回を足す。返り値：{ rows（同じ範囲の最近の回。新しい順）, best（いまの最速）, prev（足す前の最速）, isBest }。
     最速は上がるだけ。おそい回を足しても best は変わらない。 */
  function apply(state, app, run) {
    var a = slot(state, app);
    var prev = a.best[run.key] || null, isBest = false;
    if (run.n >= (RULES.MIN_N[app] || 1) && run.rate > (prev ? prev.rate : 0)) {
      a.best[run.key] = { rate: run.rate, ts: run.ts }; isBest = true;
    }
    a.runs.push(run);
    if (a.runs.length > RULES.KEEP) a.runs = a.runs.slice(a.runs.length - RULES.KEEP);
    return { run: run, rows: rowsOf(state, app, run.key), best: a.best[run.key] || null, prev: prev, isBest: isBest };
  }

  /* 同じ範囲（key）の最近の回。新しい順に STACK 回まで。 */
  function rowsOf(state, app, key) {
    var a = slot(state, app), out = [];
    for (var i = a.runs.length - 1; i >= 0 && out.length < RULES.STACK; i--) {
      if (a.runs[i].key === String(key)) out.push(a.runs[i]);
    }
    return out;
  }
  function bestOf(state, app, key) { return slot(state, app).best[String(key)] || null; }

  /* ---------- 端末の控え（ブラウザだけ） ---------- */
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || "{}"); return (o && typeof o === "object") ? o : {}; }
    catch (e) { return {}; }
  }
  function save(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function record(app, run) { var s = load(), info = apply(s, app, run); save(s); return info; }
  function best(app, key) { return bestOf(load(), app, key); }

  /* ---------- 見せかた ---------- */
  var CSS =
    ".spd{margin:14px auto 4px;max-width:520px;text-align:left;font-size:13px;line-height:1.5;color:inherit}" +
    ".spd-h{font-weight:700;font-size:14px;margin-bottom:2px}" +
    ".spd-leg{font-size:11.5px;opacity:.8;margin-bottom:6px}" +
    ".spd-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 3px 0 0;vertical-align:-1px}" +
    ".spd-leg i.a{background:#6d9eeb}.spd-leg i.s{background:#d5a6bd}.spd-leg i.g{background:#d5a6bd;opacity:.4}" +
    ".spd-r{display:grid;grid-template-columns:3.6em 2.4em 1fr 1fr 3.2em;gap:4px;align-items:center;margin:3px 0;opacity:.72}" +
    ".spd-r.now{opacity:1;font-weight:700}" +
    ".spd-w{font-size:11px;white-space:nowrap}" +
    ".spd-n{font-variant-numeric:tabular-nums}.spd-n{font-weight:700;color:inherit}.spd-n.l{text-align:right}" +
    ".spd-t{position:relative;height:14px;background:rgba(128,128,128,.16);border-radius:3px;overflow:hidden}" +
    ".spd-r.now .spd-t{height:18px}" +
    ".spd-t i{position:absolute;top:0;height:100%}" +
    ".spd-t.l i{right:0;background:#6d9eeb;border-radius:3px 0 0 3px}" +
    ".spd-t.r i{left:0;background:#d5a6bd;border-radius:0 3px 3px 0}" +
    ".spd-t.r i.g{opacity:.4}" +
    ".spd-t.r em{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed currentColor;opacity:.6}" +
    ".spd-m{margin-top:8px;font-weight:700}" +
    ".spd-f{margin-top:4px;font-size:11.5px;opacity:.8}";
  function ensureCss() {
    if (typeof document === "undefined" || document.getElementById("spd-style")) return;
    var st = document.createElement("style"); st.id = "spd-style"; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }

  /* バーの幅（%）。solid＝MAX まで（点になる分）、ghost＝MAX より先も入れた長さ（うすい色）、mark＝MAX の位置。 */
  function widths(r, max) {
    var full = max * RULES.OVER;
    return { solid: Math.round(Math.min(r, max) / full * 1000) / 10,
             ghost: Math.round(Math.min(r, full) / full * 1000) / 10,
             mark: Math.round(1 / RULES.OVER * 1000) / 10 };
  }

  /* 終わりの画面に出す かたまり。info＝apply() の返り値。
     opts：{ unit:"語/分", per:"1語", long:数えなかった問題の数 } */
  function html(app, info, opts) {
    opts = opts || {};
    var max = RULES.MAX[app] || 30, unit = esc(opts.unit || "/分"), per = esc(opts.per || "1つ");
    var rows = info.rows || [], run = info.run;
    var body = rows.map(function (r, i) {
      var w = widths(r.rate, max);
      return '<div class="spd-r' + (i === 0 ? " now" : "") + '">' +
        '<span class="spd-w">' + (i === 0 ? "今回" : i + "回前") + '</span>' +
        '<span class="spd-n l">' + r.acc + '</span>' +
        '<span class="spd-t l"><i style="width:' + Math.max(0, Math.min(100, r.acc)) + '%"></i></span>' +
        '<span class="spd-t r"><i class="g" style="width:' + w.ghost + '%"></i><i style="width:' + w.solid + '%"></i>' +
          '<em style="left:' + w.mark + '%"></em></span>' +
        '<span class="spd-n r">' + (r.rate > 0 ? f1(r.rate) : "–") + '</span></div>';
    }).join("");
    var msg = "";
    if (run.rate > 0) {
      if (info.isBest && info.prev) msg = "⭐ じぶんの最速を更新！　" + f1(run.rate) + " " + unit + "（これまで " + f1(info.prev.rate) + "）";
      else if (info.isBest) msg = "⭐ はやさの記録ができました　" + f1(run.rate) + " " + unit;
      else if (info.best) msg = "今回 " + f1(run.rate) + " " + unit + "　／　じぶんの最速 " + f1(info.best.rate) + " " + unit + "（のこっています）";
      else msg = "今回 " + f1(run.rate) + " " + unit + "　（正解が " + (RULES.MIN_N[app] || 1) + " 以上の回から、最速の記録にのこります）";
    } else {
      msg = "はやさは、正解があると出ます。" +
        (info.best ? "　じぶんの最速 " + f1(info.best.rate) + " " + unit + " は、のこっています。" : "");
    }
    var foot = (run.rate > 0 && run.n > 0 ? per + "あたり 平均 " + f1(run.ms / 1000 / run.n) + "秒。　" : "") +
      "はやさは正解した分だけで数えます。ゆっくりの回があっても、記録はへりません。" +
      (opts.long > 0 ? "　（時間が長くあいた " + opts.long + " 問は、はやさに入れていません）" : "");
    return '<div class="spd">' +
      '<div class="spd-h">正確さ と はやさ</div>' +
      '<div class="spd-leg"><i class="a"></i>正確さ（左）　<i class="s"></i>はやさ（右・点線が ' + max + " " + unit +
        '）　<i class="g"></i>点線より速い分</div>' +
      body +
      '<div class="spd-m">' + msg + '</div>' +
      '<div class="spd-f">' + foot + '</div></div>';
  }
  /* 画面に入れる（el が無ければ何もしない）。 */
  function show(el, app, info, opts) {
    if (!el) return;
    ensureCss();
    el.innerHTML = html(app, info, opts);
  }

  return { KEY: KEY, RULES: RULES, rate: rate, speedPts: speedPts, tally: tally, makeRun: makeRun,
    apply: apply, rowsOf: rowsOf, bestOf: bestOf, widths: widths,
    load: load, save: save, record: record, best: best, html: html, show: show };
});
