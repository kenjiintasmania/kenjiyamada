/* typing/send.js ─ 高速例文タイピングの「いまの形」を、先生のシートへ とどける（まとめだけ）
 * ------------------------------------------------------------------
 * なぜ要るか：タイピングの記録は端末にしか無いので、先生用の一覧（admin/seito.html）に出せなかった（2026-12-23 先生の依頼）。
 * 送るもの ：コースごとに 形・面積・できたフェイズの数・10本のバーの点・挑戦回数・ゴッドモードの最速。
 *            打った中身、名前は送らない。「学年＋番号」でシートとつき合わせる。
 * いつ送る ：タイピングの画面とマイページを開いたとき・1フェイズ終わったとき。前に届けた中身と同じなら送らない。
 * 受け側   ：tools/score_gas.gs の kind:"typing"（jigaku-35〜）。タブ「タイピング」に、1人・1コースで1行（上書き）。
 *            それより前の版は「未知の kind」と返すだけで、どこにも書かない。そのときは6時間あけてから、もう一度だけ試す。
 * 実証モード（?site=…）では送らない（マイページの自動送信と同じ考え方：開いただけで実証先に記録が飛ばないように）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var KEY = "typing_v1", SENT = "typing_sent_v1", OLD_WAIT = 6 * 3600000, ERR_WAIT = 10 * 60000;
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

  function flush() {
    var P = function (v) { return Promise.resolve(v); };
    try {
      if (window.SITE && SITE.isTrial) return P("trial");
      var cls = String(ls("mado_year") || "").trim(), num = han(ls("mado_num"));
      if (!cls || !num) return P("noid");
      var list = rows(); if (!list.length) return P("none");
      var sig = cls + "/" + num + "/" + JSON.stringify(list), s = sent();
      if (s.sig === sig) return P("same");
      if (s.wait && Date.now() < s.wait) return P("wait");
      var url = window.SITE ? SITE.gasFor("summary", "") : "";
      if (!url) return P("nourl");
      var payload = { kind: "typing", cls: cls, num: num, rows: list };
      if (window.SITE) SITE.tag(payload);
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (j && j.result === "ok" && j.typing === 1) { keep({ sig: sig, at: Date.now() }); note(); return "ok"; }
          var old = !!(j && /未知の kind/.test(String(j.message || "")));
          keep({ sig: s.sig || "", wait: Date.now() + (old ? OLD_WAIT : ERR_WAIT) });
          return old ? "old" : "fail";
        })
        .catch(function () { keep({ sig: s.sig || "", wait: Date.now() + ERR_WAIT }); return "fail"; });
    } catch (e) { return P("fail"); }
  }

  /* タイピングのページの説明文。先生に届いたことがある端末でだけ「届いています」と書く
   * （受け側が新しくなる前や、学年・番号を入れていない端末では「この端末にだけ」のまま＝うそを書かない）。 */
  function note() {
    try { var el = document.getElementById("keepNote");
      if (el && sent().sig) el.textContent = "記録はこの端末に残ります。形と面積だけ、先生にも届いています（打った中身は届きません）。";
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();

  window.TypingSend = { flush: flush, rows: rows };
})();
