/* yomimono/send.js ─ 読み物の本だなの記録（読んだ本と、通った感想）を、先生のシートへ とどける
 * ------------------------------------------------------------------
 * 送るもの ：本ごとに 本のしるし・題・本文の語数・日本語の感想と通った時刻・英語の感想と通った時刻・英語の語数。
 *            耳から読む（2択）を最後まで聞いた本は、その数も（下の ★耳から読む）。
 *            名前は送らない。「学年＋番号」でシートとつき合わせる。通らなかった入力は、もともと端末にも残していない。
 * いつ送る ：本だな・マイページを開いたとき、感想が通ったとき、学年や番号を入れたとき。
 *            まだ届いていない感想がある本だけを、まとめて送る（受け側が新しくなる前に読んだぶんも、ここで届く）。
 * 受け側   ：tools/score_gas.gs の kind:"yomimono"（jigaku-42〜）。タブ「読み物」に、1人・1冊で1行。
 *            もう入っている感想は書きかえない。入っている感想を got（"7-1:ja" など）で返す。got にあるものだけを送信ずみにする。
 * ★古い受け側には送らない：
 *   先に、受け側の版だけを聞く（action:"policy"。自学のページが前から使っている、読むだけの問い合わせ）。
 *   版が jigaku-42 より前のうちは、感想を1つも送らない。記録は端末に残り、受け側が新しくなったあと、
 *   次にページを開いたとき（開いたままなら10分たってから）に、まとめて届く。長い待ちは置かない。
 *   一度 jigaku-42 以上と分かった端末は、次からは版を聞かずに送る。
 * 送らないとき：実証モード（?site=…）、先生のためし読み（?open=all）、学年か番号が無い端末。
 * 端末に書くもの：yomimono_sent_v1（どれが届いたかの控え）と、yomimono_owner_v1（この本だなの記録が、どの学年・番号の人のものか）。
 *            yomimono_v1 は読むだけ。書くのは、本だなを人ごとに切りかえるとき（swap）だけ。
 * ★1台を何人かで使うとき：
 *   記録のある本だなで、学年・番号が前とちがう人のものになったら、送らずに止める（other）。本だなのページが
 *   「同じ人（番号を直した）」か「ちがう人」かを聞く。ちがう人なら、いまの本だなを yomimono_shelf_v1 にしまって、
 *   その人の本だな（無ければ空）に切りかえる。しまった記録は消さない。番号をもどすと、また出てくる。
 * ★耳から読む（2択）の記録（yomimono_mimi_v1）も送る（2026-12-28・受け側 jigaku-43〜）：
 *   最後まで聞いた本の「耳でつかめた数・問題数・聞いた回数・はじめて最後まで聞いた時刻・いちばん新しい回の時刻・耳が先か」を、
 *   その本の感想と同じ行にのせる（mn・mq・mc・mAt・mLa・mf）。感想がまだ無い本（耳だけ）も送る。とちゅうでやめた回は送らない。
 *   ・受け側が jigaku-42 のうちは、耳の数は送らない（感想は、今までどおり送る）。耳の数は端末に残り、
 *     受け側が jigaku-43 になったあと、次にページを開いたとき（開いたままなら10分たってから）に届く。
 *   ・届いた控えは yomimono_sent_v1 の ear（本ごとに「数/問題数/回数」）。やりなおして数や回数が変わったら、もう一度送る。
 *   ・本だなを人ごとに切りかえるときは、感想の記録といっしょに しまう・出す。
 *   耳の記録だけがある本だな（感想はまだ無い）でも、学年・番号が前とちがう人になったら、同じ人かどうかを聞く。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var MIMI = "yomimono_mimi_v1";   // 耳から読む（2択）の記録。読むだけ（書くのは、本だなの切りかえのときだけ）
  var NEED_EAR = 43;               // 耳の数を受けとれる受け側の版
  var earOldAt = 0;                // 受け側がまだ jigaku-42 と分かった時刻（耳の数だけが待っている）
  var KEY = "yomimono_v1", SENT = "yomimono_sent_v1", OWNER = "yomimono_owner_v1", SHELF = "yomimono_shelf_v1", NEED = 42, RETRY_MS = 10 * 60 * 1000;
  var busy = null, oldAt = 0, oldVer = "", failed = false;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  /* 番号の頭の 0 は取る（05 と 5 を同じ人として送る。受け側は番号を数として持つので、05 のままだと行が2つに分かれる）。 */
  function ident() { return { cls: String(ls("mado_year") || "").trim(), num: han(ls("mado_num")).replace(/^0+(?=[0-9])/, "") }; }
  function preview() { try { return /[?&]open=all(&|$)/.test(location.search); } catch (e) { return false; } }
  function trial() { return !!(window.SITE && SITE.isTrial); }

  /* 届いた控え。学年か番号が変わっていたら、前の控えは使わない（別の人のぶんを「届いた」と思わないように）。 */
  function sent(id) {
    var o; try { o = JSON.parse(ls(SENT) || "{}") || {}; } catch (e) { o = {}; }
    if (!o || typeof o !== "object" || o.who !== id.cls + "/" + id.num) return { who: id.cls + "/" + id.num, got: {}, ear: {}, ver: 0 };
    if (!o.got || typeof o.got !== "object") o.got = {};
    if (!o.ear || typeof o.ear !== "object") o.ear = {};
    o.ver = Number(o.ver) || 0;
    return o;
  }
  function keep(o) { try { localStorage.setItem(SENT, JSON.stringify(o)); } catch (e) {} }

  /* 端末の記録 → 送る形（感想が1つでも通った本だけ）。 */
  function rows() {
    var C = window.YomiCore, B = window.YOMI_BOOKS || [];
    if (!C || !C.rows) return [];
    return C.rows(B, C.readStore(ls(KEY))).map(function (r) {
      return { id: r.id, title: r.title, words: r.words, ja: r.ja || "", jaAt: r.jaAt || 0, en: r.en || "", enAt: r.enAt || 0, enWords: r.enWords || 0 };
    }).filter(function (r) { return r.ja || r.en; });
  }
  /* 耳に入ったことのある本の数（耳の記録。本のページを開いただけの印は、数えない）。 */
  function ears() {
    var C = window.YomiCore; if (!C || !C.readMimi) return 0;
    var b = C.readMimi(ls(MIMI)).books;
    return Object.keys(b).filter(function (id) { return !!b[id].s; }).length;
  }
  /* 最後まで聞いた本の耳の記録 → { 本のしるし: {n, q, c, at, la, f} }。 */
  function earMap() {
    var C = window.YomiCore, out = {}; if (!C || !C.readMimi) return out;
    var b = C.readMimi(ls(MIMI)).books;
    Object.keys(b).forEach(function (id) { var e = b[id]; if (e.at && e.q) out[id] = e; });
    return out;
  }
  function earSig(r) { return r.mn + "/" + r.mq + "/" + r.mc; }
  /* 送るもの ぜんぶ：感想が通った本に、耳の数をのせる。耳だけの本も、1行にする。 */
  function allRows() {
    var C = window.YomiCore, B = window.YOMI_BOOKS || [], list = rows(), E = earMap(), at = {};
    var put = function (r, e) { r.mn = e.n || 0; r.mq = e.q; r.mc = e.c || 1; r.mAt = e.at; r.mLa = e.la || e.at; r.mf = e.f ? 1 : 0; return r; };
    list.forEach(function (r) { at[r.id] = 1; if (E[r.id]) put(r, E[r.id]); });
    Object.keys(E).forEach(function (id) {
      if (at[id]) return;
      var b = C.find(B, id);
      list.push(put({ id: id, title: b ? b.title : id, words: b ? C.wordCount(b) : 0, ja: "", jaAt: 0, en: "", enAt: 0, enWords: 0 }, E[id]));
    });
    return list;
  }
  function earWaits(r, was) { return !!r.mq && was.ear[r.id] !== earSig(r); }
  /* まだ届いていない感想がある本。 */
  function pending(list, was) {
    return list.filter(function (r) { return (r.ja && !was.got[r.id + ":ja"]) || (r.en && !was.got[r.id + ":en"]); });
  }
  /* まだ届いていない耳の数がある本。 */
  function pendingEar(list, was) { return list.filter(function (r) { return earWaits(r, was); }); }
  /* 耳の数をのせない形（受け側が jigaku-42 のうちに送る形。今までと同じ）。 */
  function plain(r) { return { id: r.id, title: r.title, words: r.words, ja: r.ja, jaAt: r.jaAt, en: r.en, enAt: r.enAt, enWords: r.enWords }; }

  /* ---------- この本だなの記録は、だれのものか ---------- */
  function whoOf(id) { return id.cls + "/" + id.num; }
  /* 持ち主の控え。まだ控えが無い端末（前の版から使っている端末）は、最後に届けた相手を持ち主と見る。 */
  function owner() {
    var o = ls(OWNER); if (o !== null) return String(o);
    try { var s = JSON.parse(ls(SENT) || "{}"); if (s && s.who && s.got && Object.keys(s.got).length) return String(s.who); } catch (e) {}
    return "";
  }
  function setOwner(w) { try { localStorage.setItem(OWNER, w); } catch (e) {} }
  /* 記録があって、持ち主と、いま入っている学年・番号がちがうとき {owner, who, kept}。そうでなければ null。 */
  function other() {
    try {
      if (trial() || preview() || (!rows().length && !ears())) return null;
      var id = ident(); if (!id.cls || !id.num) return null;
      var o = owner(), w = whoOf(id);
      if (!o || o === w) return null;
      var kept = false; try { var all = JSON.parse(ls(SHELF) || "{}"); kept = !!(all && ((typeof all[w] === "string" && all[w]) || (typeof all["mimi:" + w] === "string" && all["mimi:" + w]))); } catch (e2) {}
      return { owner: o, who: w, kept: kept };   // kept＝いまの学年・番号の人の本だなが、しまってある
    } catch (e) { return null; }
  }
  /* 同じ人（番号を直しただけ）：いまの学年・番号を持ち主にして、送る。 */
  function same() { var id = ident(); if (id.cls && id.num) setOwner(whoOf(id)); return flush(); }
  /* ちがう人：いまの本だなをしまって、その人の本だな（無ければ空）に切りかえる。しまえなかったら、何も変えない。 */
  function swap() {
    var x = other(), C = window.YomiCore; if (!x || !C) return false;
    try {
      var all; try { all = JSON.parse(ls(SHELF) || "{}"); } catch (e) { all = null; }
      if (!all || typeof all !== "object") all = {};
      var mine = ls(KEY) || "", mineM = ls(MIMI) || "";
      var next = (typeof all[x.who] === "string" && all[x.who]) ? all[x.who] : C.writeStore(C.readStore(null));
      /* 耳の記録も、同じ人のぶんとして、いっしょにしまう・出す（しまう名前は "mimi:学年/番号"）。 */
      var nextM = (typeof all["mimi:" + x.who] === "string" && all["mimi:" + x.who]) ? all["mimi:" + x.who] : (C.writeMimi ? C.writeMimi(C.readMimi(null)) : "");
      all[x.owner] = mine; all["mimi:" + x.owner] = mineM;
      localStorage.setItem(SHELF, JSON.stringify(all));
      var back = JSON.parse(ls(SHELF) || "{}");
      if (!back || back[x.owner] !== mine || back["mimi:" + x.owner] !== mineM) return false;
      localStorage.setItem(KEY, next);
      if (nextM || mineM) localStorage.setItem(MIMI, nextM);
      localStorage.setItem(OWNER, x.who);
      return ls(KEY) === next;
    } catch (e) { return false; }
  }

  /* いまの様子：trial＝実証モード／preview＝ためし読み／noid＝学年か番号がまだ／none＝記録がまだ／other＝前の人の記録（送らない）／
     ok＝ぜんぶ届いている／old＝受け側がまだ前の版（送っていない）／yet＝これから送る・まだ届いていない */
  function status() {
    try {
      if (trial()) return "trial";
      if (preview()) return "preview";
      var list = allRows();
      if (!list.length && !ears()) return "none";
      var id = ident();
      if (!id.cls || !id.num) return list.length ? "noid" : "none";
      if (other()) return "other";
      if (!list.length) return "none";          // とちゅうまでの耳の記録だけ：送るものは、まだ無い
      var was = sent(id), pk = pending(list, was).length, pe = pendingEar(list, was).length;
      if (!pk && !pe) return "ok";
      if (!pk) return (earOldAt && !busy) ? "old" : "yet";   // 耳の数だけが待っている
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
      if (preview()) return P("preview");
      var id = ident(), list = allRows();
      if (!list.length && !ears()) { setOwner(id.cls && id.num ? whoOf(id) : ""); note(); return P("none"); }   // 記録がまだ無い本だなは、いまの人のもの
      if (!list.length) {                        // とちゅうまでの耳の記録だけがある本だな：送るものは無い。持ち主だけ見る
        if (id.cls && id.num) { if (other()) { note(); return P("other"); } if (owner() !== whoOf(id)) setOwner(whoOf(id)); }
        note(); return P("none");
      }
      if (!id.cls || !id.num) { note(); return P("noid"); }
      if (other()) { note(); return P("other"); }          // 前の人の記録。本だなのページで、同じ人かどうかを聞いてから
      if (owner() !== whoOf(id)) setOwner(whoOf(id));
      var was = sent(id), todoK = pending(list, was), todoE = pendingEar(list, was);
      if (!todoK.length && !todoE.length) { note(); return P("ok"); }
      if (busy) return busy.then(function () { return flush(); });   // 送っている最中に次が来たら、終わってからもう一度くらべる
      if (oldAt && Date.now() - oldAt < RETRY_MS) { note(); return P("old"); }   // 前の版と分かったばかり。開いたままなら10分おいて聞きなおす
      var earHold = earOldAt && Date.now() - earOldAt < RETRY_MS;                // 受け側が jigaku-42 と分かったばかり（耳の数は、まだ送れない）
      if (!todoK.length && earHold) { note(); return P("old"); }
      var url = window.SITE ? SITE.gasFor("summary", "") : "";
      if (!url) return P("nourl");
      var done = function (v) { busy = null; failed = (v === "fail" || v === "part"); note(); return v; };
      /* 版を聞くのは：まだ版を知らない端末と、耳の数が待っているのに 受け側が jigaku-43 以上だと分かっていない端末。 */
      var ask = !(was.ver >= NEED) || (todoE.length && !(was.ver >= NEED_EAR) && !earHold);
      var gate = ask ? post(url, { action: "policy" }).then(verNum) : P(was.ver);
      busy = gate.then(function (v) {
        if (!(v >= NEED)) {                       // 前の版（または版が読めない）→ 感想は送らない
          if (v > 0) { oldAt = Date.now(); oldVer = "jigaku-" + v; return "old"; }
          return "fail";
        }
        oldAt = 0;
        var ear = v >= NEED_EAR;                  // 耳の数を受けとれる受け側か
        if (ear) earOldAt = 0; else if (todoE.length) { earOldAt = Date.now(); oldVer = "jigaku-" + v; }
        var todo = ear ? list.filter(function (r) { return todoK.indexOf(r) >= 0 || todoE.indexOf(r) >= 0; }) : todoK.map(plain);
        if (!todo.length) { var k0 = sent(id); k0.ver = v; keep(k0); return "old"; }   // 耳の数だけが待っていて、受け側がまだ jigaku-42
        var payload = { kind: "yomimono", cls: id.cls, num: id.num, rows: todo };
        if (window.SITE) SITE.tag(payload);
        return post(url, payload).then(function (j) {
          if (!(j && j.result === "ok" && j.yomimono === 1)) {
            if (j && /未知の kind/.test(String(j.message || ""))) {   // 受け側が前の版にもどっていた → 控えの版を消して、次は聞きなおす
              var back = sent(id); back.ver = 0; keep(back); oldAt = Date.now(); oldVer = String(j.ver || ""); return "old";
            }
            return "fail";
          }
          var now = sent(id), has = {}, hasEar = {};
          todo.forEach(function (r) { if (r.ja) has[r.id + ":ja"] = 1; if (r.en) has[r.id + ":en"] = 1; if (ear && r.mq) hasEar[r.id + ":ear"] = [r.id, earSig(r)]; });
          (j.got || []).forEach(function (g) {     // 送ったもののうち、受け側が「入っている」と返したものだけ
            g = String(g);
            if (has[g]) now.got[g] = 1;
            if (hasEar[g] && j.ears === 1) now.ear[hasEar[g][0]] = hasEar[g][1];
          });
          var v2 = v;
          if (ear && j.ears !== 1) { v2 = NEED; if (todoE.length) { earOldAt = Date.now(); oldVer = "jigaku-" + NEED; } }   // 受け側が jigaku-42 にもどっていた → 耳の数は、次に聞きなおす
          now.ver = v2; now.at = Date.now(); keep(now);
          var rest = allRows();
          if (pending(rest, now).length) return "part";
          if (!pendingEar(rest, now).length) return "ok";
          return earOldAt ? "old" : "part";
        });
      }).then(done, function () { return done("fail"); });
      note();
      return busy;
    } catch (e) { busy = null; return P("fail"); }
  }

  /* 「先生に届いたか」の表示（#yomiSend）。届いたことを確かめられた端末でだけ「届いています」と書く。場所の無いページでは何もしない。 */
  function words(st) {
    if (st === "ok") return ["ok", earSent() ? "✓ 読んだ本と感想・耳でつかめた数は、先生にも届いています" : "✓ 読んだ本と感想は、先生にも届いています"];
    if (st === "noid") return ["ask", "学年と番号を入れると、読んだ本と感想が先生にも届きます"];
    if (st === "other") return ["ask", "番号が前とちがうので、まだ送っていません。読み物の本だなで、同じ人かどうかをえらぶと届きます"];
    if (st === "old") return ["", "記録はこの端末に残っています。先生のシートの準備ができたら、まとめて届きます"];
    if (st === "trial") return ["", "実証モードでは、記録はこの端末にだけ残ります"];
    if (st === "preview") return ["", ""];
    if (st === "none") return ["", "学年と番号が入っていると、読んだ本と感想は先生にも届きます"];
    return ["", busy ? "先生に送っています… 届くと、ここに ✓ が出ます"
      : failed ? "先生にはまだ届いていません。このページを開きなおすと、もう一度送ります" : "先生に送ります…"];
  }
  /* 耳の数が、1冊ぶんでも届いている端末か（「届いています」の言い方を決める）。 */
  function earSent() { try { var id = ident(); return Object.keys(sent(id).ear).length > 0; } catch (e) { return false; } }
  function note() {
    try {
      var el = document.getElementById("yomiSend"); if (!el) return;
      var st = status(), w = words(st);
      el.textContent = w[1]; el.setAttribute("data-s", w[0]);
      var box = document.getElementById("yomiWho");
      if (box) box.classList.toggle("hide", st === "trial" || st === "preview");
    } catch (e) {}
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();
  }

  window.YomiSend = { flush: flush, status: status, note: note, rows: rows, other: other, same: same, swap: swap, allRows: allRows, info: function () { return { oldVer: oldVer, need: NEED, needEar: NEED_EAR }; } };
})();
