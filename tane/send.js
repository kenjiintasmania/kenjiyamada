/* tane/send.js ─ STEAM探求の「企画書」「発表案」と「段階の日付」を、先生のシートへ とどける（2026-12-28 先生の依頼）
 * ------------------------------------------------------------------
 * 送るもの ：①企画書の案（第1案、第2案…）ごとに 案の番号・書いた時刻・キーワード・4つのらん・アプリがつないだ1文。
 *            ②段階の日付：種さがしをした日（ワードクラウドに、はじめて記録を入れた時刻）、
 *              生徒が自分でおした「活動開始」（どの案のときか）、「中間発表案完成」・「最終発表案完成」（発表案をはじめて送った時刻。
 *              前の版の「できた」ボタンでおしてあった時刻があれば、その時刻）。
 *            ③発表案（中間発表案・最終発表案。1回目、2回目…）ごとに 種類・回・送った時刻・行き先・もとにした企画書の案の番号と1文・書いたらん。
 *            名前は送らない。「学年＋番号」でシートとつき合わせる。
 *            ワードクラウドの中身（AIと話した言葉・話題）、問い、行き先のメモは送らない（今までどおり、この端末の中だけ）。
 *            ★先生のGOサインは、言葉や紙などで出すもの。アプリは記録しないので、送らない
 *              （先生の直し 2026-12-28：記録として言えるのは、生徒が実際にやったこと・記録にあることだけ）。
 * いつ送る ：STEAM探求・マイページを開いたとき、ワードクラウドに記録を入れたとき、案を送ったとき、
 *            「活動を始める」をおしたとき、発表案を送ったとき、学年や番号を入れたとき。
 *            まだ届いていないものだけを、まとめて送る。
 * 受け側   ：tools/score_gas.gs の kind:"kikaku"（jigaku-45〜）。タブ「企画書」に、1つの案で1行。
 *            段階の日付は、タブ「STEAM探求の記録」に、1人1行（空いているらんに、日付を入れるだけ）。
 *            もう入っているものは書きかえない。入っている案を got（案を書いた時刻）で、入っている日付を marks で返す。
 *            返ってきたものだけを送信ずみにする。
 *            発表案の中身は jigaku-46〜。タブ「発表案」に、1回で1行。入っているものを gotPlans（送った時刻）で返す。
 * ★古い受け側には送らない：
 *   先に、受け側の版だけを聞く（action:"policy"。読むだけの問い合わせ）。版が jigaku-45 より前のうちは、1つも送らない。
 *   記録は端末に残り、受け側が新しくなったあと、次にページを開いたとき（開いたままなら10分たってから）に、まとめて届く。
 *   発表案の中身は、もう一段（読み物の「耳の数」と同じ形）：版が jigaku-45 のうちは、企画書と日付だけを送り、発表案の中身は送らない
 *   （＝「中間発表案完成」の日付は届く。中身は端末に残り、受け側が jigaku-46 になったあとに届く）。
 * 送らないとき：実証モード（?site=…）、見本（?mihon=1）、学年か番号が無い端末、前の人が書いた企画書（下の ★）。
 * 端末に書くもの：tane_kikaku_sent_v1（何が届いたかの控え）と、tane_kikaku_owner_v1（この企画書が、どの学年・番号の人のものか）。
 *            tane_v1 は読むだけ。
 * ★1台を何人かで使うとき：
 *   企画書か段階の日付のある端末で、学年・番号が前とちがう人のものになったら、送らずに止める（other）。
 *   STEAM探求のページが「同じ人（番号を直した）」かどうかを聞く。同じ人なら、いまの学年・番号で送る。
 *   ちがう人のときは、この端末の記録はその人のものではないので、送らない（番号をもどすと、また送れる）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var KEY = "tane_v1", SENT = "tane_kikaku_sent_v1", OWNER = "tane_kikaku_owner_v1", NEED = 45, NEED_PLAN = 46, RETRY_MS = 10 * 60 * 1000;
  var busy = null, oldAt = 0, oldVer = "", failed = false, planOldAt = 0;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  /* 番号の頭の 0 は取る（05 と 5 を同じ人として送る）。 */
  function ident() { return { cls: String(ls("mado_year") || "").trim(), num: han(ls("mado_num")).replace(/^0+(?=[0-9])/, "") }; }
  function mihon() { try { return /[?&]mihon=1(&|$)/.test(location.search); } catch (e) { return false; } }
  function trial() { return !!(window.SITE && SITE.isTrial); }
  function whoOf(id) { return id.cls + "/" + id.num; }

  /* 端末の企画書（そろえた形）。こわれた記録は、空として読む。 */
  function kikaku() {
    var C = window.TaneCore; if (!C || !C.kkOf) return { drafts: [], marks: {} };
    var s = null; try { s = JSON.parse(ls(KEY) || "null"); } catch (e) { s = null; }
    var k = C.kkOf(s || {});
    /* 段階の日付（この端末の記録にあるものだけ）。tane＝種さがしをした日 */
    k.marks = { tane: C.kkTaneTs ? C.kkTaneTs(s || {}) : 0, start: k.start ? k.start.ts : 0, mid: k.mid ? k.mid.ts : 0, fin: k.fin ? k.fin.ts : 0 };
    return k;
  }
  var MARKS = ["tane", "start", "mid", "fin"];
  function hasAny(k) { return !!(k.drafts.length || MARKS.some(function (m) { return k.marks[m]; })); }
  /* 届いた控え。学年か番号が変わっていたら、前の控えは使わない。 */
  function sent(id) {
    var o; try { o = JSON.parse(ls(SENT) || "{}") || {}; } catch (e) { o = {}; }
    if (!o || typeof o !== "object" || o.who !== whoOf(id)) return { who: whoOf(id), got: {}, marks: {}, plans: {}, ver: 0 };
    if (!o.got || typeof o.got !== "object") o.got = {};
    if (!o.marks || typeof o.marks !== "object") o.marks = {};
    if (!o.plans || typeof o.plans !== "object") o.plans = {};
    o.ver = Number(o.ver) || 0;
    return o;
  }
  function keep(o) { try { localStorage.setItem(SENT, JSON.stringify(o)); } catch (e) {} }
  function pending(k, was) { return k.drafts.filter(function (d) { return d.ts && !was.got[String(d.ts)]; }); }
  /* まだ届いていない段階の日付（この端末にあって、控えの時刻とちがうもの） */
  function markWaits(k, was) { return MARKS.filter(function (m) { return k.marks[m] && Number(was.marks[m]) !== k.marks[m]; }); }
  function wire(d) { return { no: d.no, ts: d.ts, keys: d.keys, who: d.who, what: d.what, how: d.how, quality: d.quality, text: d.text }; }
  /* 発表案（中間・最終）を、送った順に1本にならべる。 */
  function plansOf(k) { var p = k.plans || {}; return (p.mid || []).concat(p.fin || []); }
  /* まだ届いていない発表案 */
  function planWaits(k, was) { return plansOf(k).filter(function (p) { return p.ts && !was.plans[String(p.ts)]; }); }
  /* 発表案1つ → 送る形（種類・回・送った時刻・行き先・もとにした企画書・書いたらん。名前は無い） */
  function wirePlan(p) {
    var C = window.TaneCore, o = { kind: p.kind, ver: p.ver, ts: p.ts, goal: p.goal, no: p.no, one: p.one };
    C.hpFields(p.kind, p.goal).forEach(function (x) { o[x.id] = p[x.id]; });
    if (p.kind === "mid") o.lang = p.lang;
    return o;
  }

  /* ---------- この企画書は、だれのものか ---------- */
  function owner() {
    var o = ls(OWNER); if (o !== null) return String(o);
    try { var s = JSON.parse(ls(SENT) || "{}"); if (s && s.who && s.got && Object.keys(s.got).length) return String(s.who); } catch (e) {}
    return "";
  }
  function setOwner(w) { try { localStorage.setItem(OWNER, w); } catch (e) {} }
  /* 企画書か段階の日付があって、持ち主と、いま入っている学年・番号がちがうとき {owner, who}。そうでなければ null。 */
  function other() {
    try {
      if (trial() || mihon() || !hasAny(kikaku())) return null;
      var id = ident(); if (!id.cls || !id.num) return null;
      var o = owner(), w = whoOf(id);
      return (!o || o === w) ? null : { owner: o, who: w };
    } catch (e) { return null; }
  }
  /* 同じ人（番号を直しただけ）：いまの学年・番号を持ち主にして、送る。 */
  function same() { var id = ident(); if (id.cls && id.num) setOwner(whoOf(id)); return flush(); }
  /* このページの記録を全部消したとき：控えも消す（次に書く人のものとして、はじめからになる）。 */
  function forget() { try { localStorage.removeItem(SENT); localStorage.removeItem(OWNER); } catch (e) {} oldAt = 0; planOldAt = 0; failed = false; note(); }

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
      if (!pending(k, was).length && !markWaits(k, was).length) {
        if (!planWaits(k, was).length) return "ok";
        return (planOldAt && !busy) ? "old" : "yet";
      }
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
      if (!hasAny(k)) { setOwner(id.cls && id.num ? whoOf(id) : ""); note(); return P("none"); }   // まだ何の記録も無い端末は、いまの人のもの
      if (!id.cls || !id.num) { note(); return P("noid"); }
      if (other()) { note(); return P("other"); }
      if (owner() !== whoOf(id)) setOwner(whoOf(id));
      var was = sent(id), todo = pending(k, was), mTodo = markWaits(k, was), pAll = planWaits(k, was);
      if (!todo.length && !mTodo.length && !pAll.length) { note(); return P("ok"); }
      if (busy) return busy.then(function () { return flush(); });   // 送っている最中に次が来たら、終わってからもう一度くらべる
      if (oldAt && Date.now() - oldAt < RETRY_MS) { note(); return P("old"); }
      /* のこりが発表案の中身だけで、受け側がまだ jigaku-45 と分かったばかりなら、聞きなおさない（10分おく） */
      if (!todo.length && !mTodo.length && planOldAt && Date.now() - planOldAt < RETRY_MS) { note(); return P("old"); }
      var url = window.SITE ? SITE.gasFor("summary", "") : "";
      if (!url) return P("nourl");
      var done = function (v) { busy = null; failed = (v === "fail" || v === "part"); note(); return v; };
      /* 版を聞くのは、①まだ版を知らないとき ②発表案の中身が待っていて、控えの版が 45 のとき（受け側が新しくなったかを見る） */
      var gate = (was.ver >= NEED && !(pAll.length && was.ver < NEED_PLAN)) ? P(was.ver) : post(url, { action: "policy" }).then(verNum);
      busy = gate.then(function (v) {
        if (!(v >= NEED)) {                       // 前の版（または版が読めない）→ 送らない
          if (v > 0) { oldAt = Date.now(); oldVer = "jigaku-" + v; return "old"; }
          return "fail";
        }
        oldAt = 0;
        var pTodo = (v >= NEED_PLAN) ? pAll : [];        // 発表案の中身は、jigaku-46 からの受け側にだけ送る
        if (pAll.length && !pTodo.length) { planOldAt = Date.now(); oldVer = "jigaku-" + v; } else planOldAt = 0;
        if (!todo.length && !mTodo.length && !pTodo.length) {   // 送れるものが無い（発表案の中身だけが待っている）
          if (was.ver !== v) { var w0 = sent(id); w0.ver = v; keep(w0); }
          return "old";
        }
        var marks = {};
        mTodo.forEach(function (m) { marks[m] = k.marks[m]; });
        if (marks.start && k.start) marks.startNo = k.start.no;          // どの案のときに始めたか
        var payload = { kind: "kikaku", cls: id.cls, num: id.num, drafts: todo.map(wire), marks: marks };
        if (pTodo.length) payload.plans = pTodo.map(wirePlan);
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
          var back2 = (j.marks && typeof j.marks === "object") ? j.marks : {};
          mTodo.forEach(function (m) { if (Number(back2[m]) > 0) now.marks[m] = k.marks[m]; });   // 受け側のらんに日付が入っているものだけ
          if (pTodo.length && j.plans === 1) {                                                    // 発表案も、受け側が「入っている」と返したものだけ
            var hasP = {};
            pTodo.forEach(function (p) { hasP[String(p.ts)] = 1; });
            (j.gotPlans || []).forEach(function (g) { g = String(g); if (hasP[g]) now.plans[g] = 1; });
          }
          now.ver = v; now.at = Date.now(); keep(now);
          var rest = kikaku();
          if (pending(rest, now).length || markWaits(rest, now).length) return "part";
          if (planWaits(rest, now).length) return (v >= NEED_PLAN) ? "part" : "old";
          return "ok";
        });
      }).then(done, function () { return done("fail"); });
      note();
      return busy;
    } catch (e) { busy = null; return P("fail"); }
  }

  /* 「先生に届いたか」の表示（#kkSend）。届いたことを確かめられた端末でだけ「届いています」と書く。場所の無いページでは何もしない。 */
  function words(st) {
    if (st === "ok") return ["ok", hasPlans() ? "✓ 企画書と発表案は、先生にも届いています" : "✓ 企画書は、先生にも届いています"];
    if (st === "noid") return ["ask", "学年と番号を入れると、企画書が先生にも届きます"];
    if (st === "other") return ["ask", "番号が前とちがうので、まだ送っていません"];
    if (st === "old") return ["", (planOldAt && !oldAt) ? "発表案の中身は、この端末に残っています（送った日は届いています）。先生のシートの準備ができたら、まとめて届きます"
      : "企画書はこの端末に残っています。先生のシートの準備ができたら、まとめて届きます"];
    if (st === "trial") return ["", "実証モードでは、企画書はこの端末にだけ残ります"];
    if (st === "mihon") return ["", "見本なので、送りません"];
    if (st === "none") return ["", "企画書を送ると、マイページと先生に届きます（学年と番号がいります）"];
    return ["", busy ? "先生に送っています… 届くと、ここに ✓ が出ます"
      : failed ? "先生にはまだ届いていません。このページを開きなおすと、もう一度送ります" : "先生に送ります…"];
  }
  function hasPlans() { try { return plansOf(kikaku()).length > 0; } catch (e) { return false; } }
  function note() {
    try {
      var st = status(), w = words(st);
      ["kkSend", "hpSend"].forEach(function (id) {       // hpSend＝STEAM探求の5（発表案の段）にある、同じ表示
        var el = document.getElementById(id); if (!el) return;
        el.textContent = w[1]; el.setAttribute("data-s", w[0]);
      });
    } catch (e) {}
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();
  }

  window.TaneSend = { flush: flush, status: status, note: note, other: other, same: same, forget: forget, words: words,
    info: function () { return { oldVer: oldVer, need: NEED, needPlan: NEED_PLAN }; } };
})();
