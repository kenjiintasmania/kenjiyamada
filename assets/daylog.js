/* assets/daylog.js ─ 日ごとの控え（何をどれだけやって、何ができるようになったか）
 *
 * なぜ要るか：
 *   マイページと「成績まとめ」は合計と最高点しか持っていない。それでは「この1週間に何をどれだけやって、
 *   何が伸びたか」が出せない。各アプリが答えのたびにここへ数を足し、1日・1アプリごとにためる。
 *   ためた数は、あとで「今週のまとめ」（やった量と伸びを並べて、次の方針を決める材料）に使う。
 *
 * ためる数（1日 × 1アプリ）：
 *   q   答えた問題数          ok  そのうち正解
 *   nw  新しくできた数（初めて正解できた語・これまでの最高からの伸び）
 *   rv  7日以上前にできたものをもう一度答えた数      rk  そのうち正解（＝残っていた数）
 *   ★時間はためない（先生の判断 2026-12-08：時間よりも、やった量と伸びた量を見る。
 *     短い時間でも達成度が高ければそれでよい）。
 *
 * 置き場所：
 *   端末   localStorage "daylog_v1"（120日ぶん。古い日は消す）
 *   先生   成績ブックのタブ「日々の記録」に、1人・1日・1アプリで1行（score_gas の kind:"daylog"・jigaku-28〜）
 *
 * 送りかた：
 *   送るのは**終わった日の分だけ**（きのうまで）。ページを開いたときに、未送信の日をまとめて1回送る。
 *   ・書き足すだけで済む（同じ行を探して直さない）＝授業中に全員が使っても、1人1日1回の送信で終わる。
 *   ・きょうの分は端末にあるので、画面にはその場で出せる。
 *   ・送るのは数だけ。名前も、答えた中身も送らない。学年と番号が入っていない端末からは送らない。
 *   ・対応していない版のサーバーは「未知の kind」で断るだけ（どこにも書かない）。そのときは送信ずみにしない。
 */
(function () {
  "use strict";
  var KEY = "daylog_v1", KEEP_DAYS = 120, RETRY_MIN = 30;
  var GAS_URL = "https://script.google.com/macros/s/AKfycbzJ2HThmRaf6Okkj682KOlxULwv_uQEtrdwbxCFyqOB5w8yKHa5bRpB9VTCEU3R2bCt/exec";
  var FIELDS = ["q", "ok", "nw", "rv", "rk"];

  function load() {
    var o; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { o = {}; }
    o.days = o.days || {}; o.sent = o.sent || {};
    return o;
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayOf(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function num(v) { v = Number(v); return (isFinite(v) && v > 0) ? Math.round(v) : 0; }

  /* 足す。app はアプリの名前（words・katsuyo・mogi・unit・eiken・m2000 など）。v は {q, ok, nw, rv, rk} のうち要るものだけ。 */
  function add(app, v) {
    if (!app || !v) return;
    try {
      var add = {}, any = false;
      FIELDS.forEach(function (k) { var n = num(v[k]); if (n) { add[k] = n; any = true; } });
      if (!any) return;                       // 足すものが無いときは、空の入れ物も作らない
      var o = load(), d = dayOf(), day = o.days[d] = o.days[d] || {}, a = day[app] = day[app] || {};
      Object.keys(add).forEach(function (k) { a[k] = (a[k] || 0) + add[k]; });
      save(o);
    } catch (e) {}
  }

  function prune(o) {
    var keys = Object.keys(o.days).sort();
    while (keys.length > KEEP_DAYS) { var k = keys.shift(); delete o.days[k]; delete o.sent[k]; }
    Object.keys(o.sent).forEach(function (k) { if (!o.days[k]) delete o.sent[k]; });
  }
  function ident(k) { try { return String(localStorage.getItem("mado_" + k) || "").trim(); } catch (e) { return ""; } }
  function han(s) { return String(s || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }

  /* きのうまでの未送信ぶんを送る。戻り値は Promise（送るものが無い・送れないときは null）。 */
  function flush(force) {
    try {
      var o = load(), today = dayOf(), cls = ident("year"), n = han(ident("num"));
      if (!cls || !n) return null;
      var days = Object.keys(o.days).filter(function (d) { return d < today && !o.sent[d]; }).sort();
      if (!days.length) return null;
      if (!force && o.lastTry && Date.now() - o.lastTry < RETRY_MIN * 60000) return null;
      var url = GAS_URL;
      if (window.SITE) url = SITE.gasFor("summary", url);
      if (!url) return null;
      days = days.slice(0, 31);
      var rows = [];
      days.forEach(function (d) {
        Object.keys(o.days[d]).forEach(function (app) {
          var a = o.days[d][app];
          rows.push({ d: d, app: app, q: a.q || 0, ok: a.ok || 0, nw: a.nw || 0, rv: a.rv || 0, rk: a.rk || 0 });
        });
      });
      o.lastTry = Date.now(); save(o);
      if (!rows.length) { days.forEach(function (d) { o.sent[d] = 1; }); save(o); return null; }
      var payload = { kind: "daylog", cls: cls, num: n, rows: rows };
      if (window.SITE) SITE.tag(payload);
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (j && j.result === "ok") {
            var o2 = load(); days.forEach(function (d) { o2.sent[d] = 1; }); prune(o2); save(o2);
            return true;
          }
          return false;
        })
        .catch(function () { return false; });
    } catch (e) { return null; }
  }

  /* 画面用：きょうをふくむ直近 n 日ぶんを、日付の新しい順に返す（[{d, apps:{app:{q,ok,…}}}]）。 */
  function recent(n) {
    var o = load();
    return Object.keys(o.days).sort().reverse().slice(0, n || 7).map(function (d) { return { d: d, apps: o.days[d], sent: !!o.sent[d] }; });
  }

  /* 画面に出すときのアプリの名前と、「新しくできた」の単位（模試は最高点からのびた点数）。トップページとマイページが使う。 */
  var LABELS = { words: "単語", katsuyo: "活用編", mogi: "模試", unit: "単元テスト", eiken: "英検",
    m2000: "到達度 2000語", mgram: "到達度 全文法", mgram2: "到達度 全文法（上級）", midiom: "到達度 熟語", mkatsu: "到達度 活用",
    jigaku_tango: "自学 単語", jigaku_honbun: "自学 本文", jigaku_bunpo: "自学 文法" };
  var UNIT = { mogi: "点" };

  window.DayLog = { add: add, flush: flush, recent: recent, today: function () { return dayOf(); }, LABELS: LABELS, UNIT: UNIT };

  // ページを開いて少ししてから、きのうまでの分を送る（画面の表示や、ほかの送信のじゃまをしない）
  try { setTimeout(function () { flush(false); }, 4000); } catch (e) {}
})();
