/* tane/send.js ─ STEAM探求の「企画書」を、先生のシートへ とどける（2026-12-28 先生の依頼）
 * ------------------------------------------------------------------
 * 送るもの ：企画書の案（第1案、第2案…）ごとに 案の番号・書いた時刻・キーワード・4つのらん・アプリがつないだ1文。
 *            「GOをもらった」をおしていたら、どの案でもらったかと、その時刻。
 *            名前は送らない。「学年＋番号」でシートとつき合わせる。
 *            ワードクラウドの記録（AIと話した言葉）、問い、行き先のメモは送らない（今までどおり、この端末の中だけ）。
 * いつ送る ：STEAM探求・マイページを開いたとき、案を送ったとき、「GOをもらった」をおしたとき、学年や番号を入れたとき。
 *            まだ届いていない案だけを、まとめて送る。
 * 受け側   ：tools/score_gas.gs の kind:"kikaku"（jigaku-44〜）。タブ「企画書」に、1つの案で1行。
 *            もう入っている案は書きかえない。入っている案を got（案を書いた時刻）で返す。got にあるものだけを送信ずみにする。
 * ★古い受け側には送らない：
 *   先に、受け側の版だけを聞く（action:"policy"。読むだけの問い合わせ）。版が jigaku-44 より前のうちは、1つも送らない。
 *   記録は端末に残り、受け側が新しくなったあと、次にページを開いたとき（開いたままなら10分たってから）に、まとめて届く。
 * 送らないとき：実証モード（?site=…）、見本（?mihon=1）、学年か番号が無い端末、前の人が書いた企画書（下の ★）。
 * 端末に書くもの：tane_kikaku_sent_v1（どの案が届いたかの控え）と、tane_kikaku_owner_v1（この企画書が、どの学年・番号の人のものか）。
 *            tane_v1 は読むだけ。
 * ★1台を何人かで使うとき：
 *   企画書のある端末で、学年・番号が前とちがう人のものになったら、送らずに止める（other）。
 *   STEAM探求のページが「同じ人（番号を直した）」かどうかを聞く。同じ人なら、いまの学年・番号で送る。
 *   ちがう人のときは、この端末の企画書はその人のものではないので、送らない（番号をもどすと、また送れる）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var KEY = "tane_v1", SENT = "tane_kikaku_sent_v1", OWNER = "tane_kikaku_owner_v1", NEED = 44, RETRY_MS = 10 * 60 * 1000;
  var busy = null, oldAt = 0, oldVer = "", failed = false;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  /* 番号の頭の 0 は取る（05 と 5 を同じ人として送る）。 */
  function ident() { return { cls: String(ls("mado_year") || "").trim(), num: han(ls("mado_num")).replace(/^0+(?=[0-9])/, "") }; }
  function mihon() { try { return /[?&]mihon=1(&|$)/.test(location.search); } catch (e) { return false; } }
  function trial() { return !!(window.SITE && SITE.isTrial); }
  function whoOf(id) { return id.cls + "/" + id.num; }

  /* 端末の企画書（そろえた形）。こわれた記録は、空として読む。 */
  function kikaku() {
    var C = window.TaneCore; if (!C || !C.kkOf) return { drafts: [], go: null };
    var s = null; try { s = JSON.parse(ls(KEY) || "null"); } catch (e) { s = null; }
    return C.kkOf(s || {});
  }
  /* 届いた控え。学年か番号が変わっていたら、前の控えは使わない。 */
  function sent(id) {
    var o; try { o = JSON.parse(ls(SENT) || "{}") || {}; } catch (e) { o = {}; }
    if (!o || typeof o !== "object" || o.who !== whoOf(id)) return { who: whoOf(id), got: {}, go: 0, ver: 0 };
    if (!o.got || typeof o.got !== "object") o.got = {};
    o.go = Number(o.go) || 0; o.ver = Number(o.ver) || 0;
    return o;
  }
  function keep(o) { try { localStorage.setItem(SENT, JSON.stringify(o)); } catch (e) {} }
  function pending(k, was) { return k.drafts.filter(function (d) { return d.ts && !was.got[String(d.ts)]; }); }
  function goWaits(k, was) { return !!(k.go && was.go !== k.go.ts); }
  function wire(d) { return { no: d.no, ts: d.ts, keys: d.keys, who: d.who, what: d.what, how: d.how, quality: d.quality, text: d.text }; }

  /* ---------- この企画書は、だれのものか ---------- */
  function owner() {
    var o = ls(OWNER); if (o !== null) return String(o);
    try { var s = JSON.parse(ls(SENT) || "{}"); if (s && s.who && s.got && Object.keys(s.got).length) return String(s.who); } catch (e) {}
    return "";
  }
  function setOwner(w) { try { localStorage.setItem(OWNER, w); } catch (e) {} }
  /* 企画書があって、持ち主と、いま入っている学年・番号がちがうとき {owner, who}。そうでなければ null。 */
  function other() {
    try {
      if (trial() || mihon() || !kikaku().drafts.length) return null;
      var id = ident(); if (!id.cls || !id.num) return null;
      var o = owner(), w = whoOf(id);
      return (!o || o === w) ? null : { owner: o, who: w };
    } catch (e) { return null; }
  }
  /* 同じ人（番号を直しただけ）：いまの学年・番号を持ち主にして、送る。 */
  function same() { var id = ident(); if (id.cls && id.num) setOwner(whoOf(id)); return flush(); }
  /* このページの記録を全部消したとき：控えも消す（次に書く人のものとして、はじめからになる）。 */
  function forget() { try { localStorage.removeItem(SENT); localStorage.removeItem(OWNER); } catch (e) {} oldAt = 0; failed = false; note(); }

  /* いまの様子：trial＝実証モード／mihon＝見本／none＝企画書がまだ／noid＝学年か番号がまだ／other＝前の人の企画書（送らない）／
     ok＝ぜんぶ届いている／old＝受け側がまだ前の版（送っていない）／yet＝これから送る・まだ届いていない */
  function status() {
    try {
      if (trial()) return "trial";
      if (mihon()) return "mihon";
      var k = kikaku();
      if (!k.drafts.length) return "none";
      var id = ident();
      if (!id.cls || !id.num) return "noid";
      if (other()) return "other";
      var was = sent(id);
      if (!pending(k, was).length && !goWaits(k, was)) return "ok";
      return (oldAt && !busy) ? "old" : "yet";
    } catch (e) { return "yet"; }
  }

  function post(url, obj) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj) })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return null; } });
  }
  function verNum(j) { var m = /^jigaku-(\d+)$/.exec(String((j && j.ver) || "")); return m ? Number(m[1]) : 0; }

  function flush() {
    var P = function (v) { return Promise.resolve(v); };
    try {
      if (trial()) return P("trial");
      if (mihon()) return P("mihon");
      var id = ident(), k = kikaku();
      if (!k.drafts.length) { setOwner(id.cls && id.num ? whoOf(id) : ""); note(); return P("none"); }   // まだ企画書の無い端末は、いまの人のもの
      if (!id.cls || !id.num) { note(); return P("noid"); }
      if (other()) { note(); return P("other"); }
      if (owner() !== whoOf(id)) setOwner(whoOf(id));
      var was = sent(id), todo = pending(k, was), goTodo = goWaits(k, was);
      if (!todo.length && !goTodo) { note(); return P("ok"); }
      if (busy) return busy.then(function () { return flush(); });   // 送っている最中に次が来たら、終わってからもう一度くらべる
      if (oldAt && Date.now() - oldAt < RETRY_MS) { note(); return P("old"); }
      var url = window.SITE ? SITE.gasFor("summary", "") : "";
      if (!url) return P("nourl");
      var done = function (v) { busy = null; failed = (v === "fail" || v === "part"); note(); return v; };
      var gate = (was.ver >= NEED) ? P(was.ver) : post(url, { action: "policy" }).then(verNum);
      busy = gate.then(function (v) {
        if (!(v >= NEED)) {                       // 前の版（または版が読めない）→ 送らない
          if (v > 0) { oldAt = Date.now(); oldVer = "jigaku-" + v; return "old"; }
          return "fail";
        }
        oldAt = 0;
        var gd = k.go ? k.drafts[k.go.no - 1] : null;
        var payload = { kind: "kikaku", cls: id.cls, num: id.num, drafts: todo.map(wire),
          go: (k.go && gd) ? { no: k.go.no, ts: k.go.ts, dts: gd.ts } : null };
        if (window.SITE) SITE.tag(payload);
        return post(url, payload).then(function (j) {
          if (!(j && j.result === "ok" && j.kikaku === 1)) {
            if (j && /未知の kind/.test(String(j.message || ""))) {   // 受け側が前の版にもどっていた → 控えの版を消して、次は聞きなおす
              var back = sent(id); back.ver = 0; keep(back); oldAt = Date.now(); oldVer = String(j.ver || ""); return "old";
            }
            return "fail";
          }
          var now = sent(id), has = {};
          todo.forEach(function (d) { has[String(d.ts)] = 1; });
          (j.got || []).forEach(function (g) { g = String(g); if (has[g]) now.got[g] = 1; });   // 送ったもののうち、受け側が「入っている」と返したものだけ
          if (k.go && Number(j.go) === k.go.ts) now.go = k.go.ts;
          now.ver = v; now.at = Date.now(); keep(now);
          var rest = kikaku();
          return (pending(rest, now).length || goWaits(rest, now)) ? "part" : "ok";
        });
      }).then(done, function () { return done("fail"); });
      note();
      return busy;
    } catch (e) { busy = null; return P("fail"); }
  }

  /* 「先生に届いたか」の表示（#kkSend）。届いたことを確かめられた端末でだけ「届いています」と書く。場所の無いページでは何もしない。 */
  function words(st) {
    if (st === "ok") return ["ok", "✓ 企画書は、先生にも届いています"];
    if (st === "noid") return ["ask", "学年と番号を入れると、企画書が先生にも届きます"];
    if (st === "other") return ["ask", "番号が前とちがうので、まだ送っていません"];
    if (st === "old") return ["", "企画書はこの端末に残っています。先生のシートの準備ができたら、まとめて届きます"];
    if (st === "trial") return ["", "実証モードでは、企画書はこの端末にだけ残ります"];
    if (st === "mihon") return ["", "見本なので、送りません"];
    if (st === "none") return ["", "企画書を送ると、マイページと先生に届きます（学年と番号がいります）"];
    return ["", busy ? "先生に送っています… 届くと、ここに ✓ が出ます"
      : failed ? "先生にはまだ届いていません。このページを開きなおすと、もう一度送ります" : "先生に送ります…"];
  }
  function note() {
    try {
      var el = document.getElementById("kkSend"); if (!el) return;
      var st = status(), w = words(st);
      el.textContent = w[1]; el.setAttribute("data-s", w[0]);
    } catch (e) {}
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();
  }

  window.TaneSend = { flush: flush, status: status, note: note, other: other, same: same, forget: forget, words: words,
    info: function () { return { oldVer: oldVer, need: NEED }; } };
})();
