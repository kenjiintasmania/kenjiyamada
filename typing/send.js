/* typing/send.js ─ 高速例文タイピングの「いまの形」を、先生のシートへ とどける（まとめだけ）
 * ------------------------------------------------------------------
 * なぜ要るか：タイピングの記録は端末にしか無いので、先生用の一覧（admin/seito.html）に出せなかった（2026-12-23 先生の依頼）。
 * 送るもの ：コースごとに 形・面積・できたフェイズの数・10本のバーの点・挑戦回数・ゴッドモードの最速。
 *            打った中身、名前は送らない。「学年＋番号」でシートとつき合わせる。
 * いつ送る ：トップ・タイピングの画面・マイページを開いたとき、1フェイズ終わったとき、学年や番号を入れたとき。
 *            前に届けた中身と同じなら送らない。届かなかったときは、次のその機会にまた送る（待ち時間は置かない）。
 * 受け側   ：tools/score_gas.gs の kind:"typing"（jigaku-35〜）。タブ「タイピング」に、1人・1コースで1行（上書き）。
 *            それより前の版は「未知の kind」と返すだけで、どこにも書かない。
 * ★2026-12-24 直し：はじめは「古い受け側に断られたら6時間送らない」作りだったが、受け側を貼り直したあとも
 *   その端末から6時間届かない穴になった（先生の指摘）。待ちをやめ、保存キーも typing_sent_v2 に改めて、前の待ちを引きつがない。
 *   学年か番号が無い端末は送れないので、タイピングの画面に入力らんと「届いた／まだ」の表示を足した（status()）。
 * 実証モード（?site=…）では送らない（マイページの自動送信と同じ考え方：開いただけで実証先に記録が飛ばないように）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var KEY = "typing_v1", SENT = "typing_sent_v2", busy = null;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  function sent() { try { return JSON.parse(ls(SENT) || "{}") || {}; } catch (e) { return {}; } }
  function keep(o) { try { localStorage.setItem(SENT, JSON.stringify(o)); } catch (e) {} }

  /* 端末の記録 → コースごとのまとめ。記録の無いコースは入れない。 */
  function rows() {
    var C = window.TypingCore, o, out = [];
    if (!C) return out;
    try { o = JSON.parse(ls(KEY) || "{}") || {}; } catch (e) { o = {}; }
    Object.keys(o.c || {}).sort().forEach(function (id) {
      if (!/^[A-Za-z0-9_-]{1,24}$/.test(id)) return;
      var c = o.c[id] || {}, best = [null], bars = [], runs = 0, p;
      for (p = 1; p <= C.RULES.PHASES; p++) {
        var r = (c.best && c.best[p]) || null; best[p] = r;
        bars.push(r ? Math.round(r.sp) || 0 : 0, r ? Math.round(r.ap) || 0 : 0);
      }
      Object.keys(c.runs || {}).forEach(function (k) { runs += Number(c.runs[k]) || 0; });
      var sh = C.shapeOf(best);
      if (!sh.played && !runs) return;
      out.push({ course: id, shape: sh.id, area: sh.area, played: sh.played, bars: bars, runs: runs,
        god: c.god && c.god.time ? Math.round(c.god.time / 100) / 10 : "" });
    });
    return out;
  }

  function ident() { return { cls: String(ls("mado_year") || "").trim(), num: han(ls("mado_num")) }; }
  function sigOf(id, list) { return id.cls + "/" + id.num + "/" + JSON.stringify(list); }

  /* いまの様子：trial＝実証モード（送らない）／noid＝学年か番号がまだ／none＝記録がまだ／ok＝いまの形が届いている／yet＝これから送る・まだ届いていない */
  function status() {
    try {
      if (window.SITE && SITE.isTrial) return "trial";
      var id = ident(), list = rows();
      if (!id.cls || !id.num) return "noid";
      if (!list.length) return "none";
      return sent().sig === sigOf(id, list) ? "ok" : "yet";
    } catch (e) { return "yet"; }
  }

  function flush() {
    var P = function (v) { return Promise.resolve(v); };
    try {
      if (window.SITE && SITE.isTrial) return P("trial");
      var id = ident();
      if (!id.cls || !id.num) { note(); return P("noid"); }
      var list = rows(); if (!list.length) { note(); return P("none"); }
      var sig = sigOf(id, list);
      if (sent().sig === sig) { note(); return P("same"); }
      if (busy) return busy.then(function () { return flush(); });   // 送っている最中に次が来たら、終わってからもう一度くらべる
      var url = window.SITE ? SITE.gasFor("summary", "") : "";
      if (!url) return P("nourl");
      var payload = { kind: "typing", cls: id.cls, num: id.num, rows: list };
      if (window.SITE) SITE.tag(payload);
      var done = function (v) { busy = null; note(); return v; };
      busy = fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (j && j.result === "ok" && j.typing === 1) { keep({ sig: sig, at: Date.now() }); return done("ok"); }
          return done(j && /未知の kind/.test(String(j.message || "")) ? "old" : "fail");
        })
        .catch(function () { return done("fail"); });
      note();
      return busy;
    } catch (e) { busy = null; return P("fail"); }
  }

  /* タイピングの画面の「先生に届いたか」の表示（#sendState）と、やりかたの説明文（#keepNote）。
   * 届いたことを確かめられた端末でだけ「届いています」と書く（うそを書かない）。どちらの場所も無いページでは何もしない。 */
  var WORDS = {
    ok:   ["ok",  "✓ いまの形が先生に届いています（形と面積だけ。打った中身は届きません）"],
    yet:  ["yet", "先生に送っています… 届くと、ここに ✓ が出ます"],
    noid: ["ask", "学年と番号を入れると、ピラミッドの形が先生に届きます"],
    none: ["",    "1回打つと、ピラミッドの形が先生に届きます"],
    trial:["",    "実証モードでは、記録はこの端末にだけ残ります"]
  };
  function note() {
    try {
      var st = status(), w = WORDS[st] || WORDS.yet, el = document.getElementById("sendState"), kn = document.getElementById("keepNote");
      if (el) { el.textContent = (st === "yet" && !busy) ? "先生にはまだ届いていません。このページを開きなおすと、もう一度送ります" : w[1]; el.setAttribute("data-s", w[0]); }
      if (kn) kn.textContent = st === "ok" ? "記録はこの端末に残ります。形と面積だけ、先生にも届いています（打った中身は届きません）。"
        : st === "trial" ? "記録はこの端末にだけ残ります。"
        : "記録はこの端末に残ります。学年と番号が入っていると、形と面積だけ先生にも届きます（打った中身は届きません）。";
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();

  window.TypingSend = { flush: flush, rows: rows, status: status, note: note };
})();
