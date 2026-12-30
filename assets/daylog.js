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
 *   ★2026-12-30〜（先生の判断）：解く・打つ・出す活動は、ぜんぶここに数を足す。1回答える・1文打つ・1回出す＝1問。
 *     打つ・出すだけの活動（下の NOGRADE）は正解を数えない（ok は 0 のまま。画面の「正解」は「—」）。
 *     診断モードは足さない（先生に送らない約束のまま）。
 *   ★時間はためない（先生の判断 2026-12-08：時間よりも、やった量と伸びた量を見る。
 *     短い時間でも達成度が高ければそれでよい）。
 *
 * 置き場所：
 *   端末   localStorage "daylog_v1"（120日ぶん。古い日は消す）
 *   先生   成績ブックのタブ「日々の記録」に、1人・1日・1アプリで1行（score_gas の kind:"daylog"・jigaku-28〜）
 *
 * 送りかた（2026-12-17 から）：
 *   **きょうの分も**、前に送った数からふえた分（差分）を送る。ページを開いたとき（4秒後）と、ページを閉じる・切りかえるときに送る。
 *   ・前は「終わった日の分だけ」を次の日に送っていたので、その日の分がシートに出るのは次にサイトを開いた日だった
 *     （先生の指摘「生徒の記録にあるのにスプシに来てない」2026-12-17）。
 *   ・1回の送信に「送信ID」を付ける。返事が届かず同じまとまりを送りなおしても、サーバー（jigaku-32〜）が2回目を入れない。
 *     返事が届くまでは、同じまとまりを同じIDのまま送りなおす（新しく足した分は、その次のまとまりにする）。
 *   ・シートには1人・1日・1アプリで何行か入ることがある（差分ごと）。数えるときは足せばよい。
 *   ・閉じるときの送信は返事が読めないので、サーバーが送信IDに対応していると分かった端末だけで使う。
 *   ・送るのは数だけ。名前も、答えた中身も送らない。学年と番号が入っていない端末からは送らない。
 *   ・対応していない版のサーバーは「未知の kind」で断るだけ（どこにも書かない）。そのときは送信ずみにしない。
 */
(function () {
  "use strict";
  var KEY = "daylog_v1", KEEP_DAYS = 120, RETRY_MIN = 10;
  var GAS_URL = "";   // 送信先は assets/school.js（導入先ごとの設定）から。SITE.gasFor が返す
  var FIELDS = ["q", "ok", "nw", "rv", "rk"];

  function load() {
    var o; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { o = {}; }
    o.days = o.days || {}; o.sent = o.sent || {}; o.sentv = o.sentv || {};
    // 前の版で「この日はぜんぶ送った」印が付いている日は、その日の数を送信ずみの数にする（2回送らない）
    Object.keys(o.sent).forEach(function (d) { if (!o.sentv[d]) o.sentv[d] = JSON.parse(JSON.stringify(o.days[d] || {})); });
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

  /* 同じもの（同じ試合の投票しなおし・同じ内容の送りなおし）は、1日に1回だけ数える。
     key は「何を」のしるし（長い文はそのまま渡してよい。端末には短い数にして残す）。 */
  var ONCE = "daylog_once_v1";
  function hash(t) { var h = 5381, i; t = String(t); for (i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + "." + t.length; }
  function once(app, key, v) {
    try {
      var d = dayOf(), m; try { m = JSON.parse(localStorage.getItem(ONCE) || "{}") || {}; } catch (e) { m = {}; }
      if (m.d !== d || !m.k) m = { d: d, k: {} };
      var k = app + "|" + hash(key);
      if (m.k[k]) return;
      m.k[k] = 1;
      localStorage.setItem(ONCE, JSON.stringify(m));
      add(app, v || { q: 1 });
    } catch (e) {}
  }

  function prune(o) {
    var keys = Object.keys(o.days).sort();
    while (keys.length > KEEP_DAYS) { var k = keys.shift(); delete o.days[k]; delete o.sent[k]; delete o.sentv[k]; }
    Object.keys(o.sent).forEach(function (k) { if (!o.days[k]) delete o.sent[k]; });
    Object.keys(o.sentv).forEach(function (k) { if (!o.days[k]) delete o.sentv[k]; });
  }
  function ident(k) { try { return String(localStorage.getItem("mado_" + k) || "").trim(); } catch (e) { return ""; } }
  function han(s) { return String(s || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }

  /* まだ送っていない分（日・アプリごとの、送った数からふえた分）。新しい日の分から 300 行まで。 */
  function unsent(o) {
    var rows = [];
    Object.keys(o.days).sort().reverse().forEach(function (d) {
      var sv = o.sentv[d] || {};
      Object.keys(o.days[d]).forEach(function (app) {
        var a = o.days[d][app] || {}, s0 = sv[app] || {}, r = { d: d, app: app }, any = false;
        FIELDS.forEach(function (k) { var x = (a[k] || 0) - (s0[k] || 0); r[k] = x > 0 ? x : 0; if (x > 0) any = true; });
        if (any && rows.length < 300) rows.push(r);
      });
    });
    return rows;
  }
  function markSent(o, rows) {
    rows.forEach(function (r) {
      var sv = o.sentv[r.d] = o.sentv[r.d] || {}, s0 = sv[r.app] = sv[r.app] || {};
      FIELDS.forEach(function (k) { if (r[k]) s0[k] = (s0[k] || 0) + r[k]; });
    });
  }
  function newSid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /* まだ送っていない分を送る。戻り値は Promise（送るものが無い・送れないときは null）。
     bye = ページを閉じるときの送信（keepalive。返事は読まない） */
  function flush(force, bye) {
    try {
      var o = load(), cls = ident("year"), n = han(ident("num"));
      if (!cls || !n) return null;
      if (bye && !o.srv) return null;               // 送信IDに対応したサーバーだと分かるまでは、閉じるときに送らない
      if (!o.pend && !unsent(o).length) return null;
      // 間をあける（10分）。ただし閉じるときに新しい分があれば、すぐ送る（授業で使ってすぐ閉じても、その日のうちに届くように）
      if (!force && !(bye && !o.pend) && o.lastTry && Date.now() - o.lastTry < RETRY_MIN * 60000) return null;
      var url = GAS_URL;
      if (window.SITE) url = SITE.gasFor("summary", url);
      if (!url) return null;
      if (!o.pend) o.pend = { sid: newSid(), rows: unsent(o) };   // 返事が来るまで、このまとまりを同じIDで送りなおす
      var batch = o.pend;
      o.lastTry = Date.now(); save(o);
      var payload = { kind: "daylog", cls: cls, num: n, sid: batch.sid, rows: batch.rows };
      if (window.SITE) SITE.tag(payload);
      var opt = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) };
      if (bye) { opt.keepalive = true; fetch(url, opt).catch(function () {}); return null; }
      return fetch(url, opt)
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (j && j.result === "ok") {
            var o2 = load();
            if (o2.pend && o2.pend.sid === batch.sid) { markSent(o2, batch.rows); delete o2.pend; }
            if (j.sid) o2.srv = 1;
            prune(o2); save(o2);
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
    var left = {}; unsent(o).forEach(function (r) { left[r.d] = 1; });
    return Object.keys(o.days).sort().reverse().slice(0, n || 7).map(function (d) { return { d: d, apps: o.days[d], sent: !left[d] && !(o.pend && o.pend.rows.some(function (r) { return r.d === d; })) }; });
  }

  /* 画面に出すときのアプリの名前と、「新しくできた」の単位（模試は最高点からのびた点数）。トップページとマイページが使う。 */
  var LABELS = { words: "単語", katsuyo: "活用編", mogi: "模試", unit: "単元テスト", eiken: "英検",
    m2000: "到達度 2000語", mgram: "到達度 全文法", mgram2: "到達度 全文法（上級）", midiom: "到達度 熟語", mkatsu: "到達度 活用",
    jigaku_tango: "自学 単語", jigaku_honbun: "自学 本文", jigaku_bunpo: "自学 文法",
    gojun: "語順テスト", bunki: "分岐訓練（えらぶ）", bunki_bun: "分岐訓練（組む・打つ）", typing: "タイピング",
    mimi: "耳から読む", yomimono: "読み物の感想", dojo: "読解道場", challenge: "挑戦モード", listening: "音の道場",
    speaking: "音の道場（話す）", vocab: "答えの単語テスト", vote: "ディベート投票", tane: "STEAM探求",
    aimode: "AI練習メニュー", manabi: "学びの教科書" };
  /* 正解を数えない活動（打った文・出した回数だけ）。 */
  var NOGRADE = { typing: 1, bunki_bun: 1, yomimono: 1, speaking: 1, vote: 1, tane: 1, aimode: 1 };
  /* 「新しくできた」を数えない活動（2026-12-30 に足した分）。量のわりに新しくできた数、を比べるときは、この分の問題数を入れない。 */
  var NONEW = { gojun: 1, bunki: 1, bunki_bun: 1, typing: 1, mimi: 1, yomimono: 1, dojo: 1, challenge: 1, listening: 1,
    speaking: 1, vocab: 1, vote: 1, tane: 1, aimode: 1, manabi: 1 };
  var UNIT = { mogi: "点" };

  window.DayLog = { add: add, once: once, flush: flush, recent: recent, today: function () { return dayOf(); }, LABELS: LABELS, UNIT: UNIT, NOGRADE: NOGRADE, NONEW: NONEW };

  // ページを開いて少ししてから、まだ送っていない分を送る（画面の表示や、ほかの送信のじゃまをしない）
  try { setTimeout(function () { flush(false); }, 4000); } catch (e) {}
  // ページを閉じる・ほかのアプリに切りかえるときにも送る（その日の分が、その日のうちにシートに出るように）
  try {
    var bye = function () { flush(false, true); };
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") bye(); });
    window.addEventListener("pagehide", bye);
  } catch (e) {}
})();
