/* typing/typing.js ─ 高速例文タイピングの画面
 * ------------------------------------------------------------------
 * 計算は typing/core.js、文と区切りは typing/data/*.js。このファイルは「見せる」「キーを受ける」「端末に残す」だけ。
 * 記録の置き場所：端末の保存キー typing_v1（書くのはこのページだけ。先生へは typing/send.js が「いまの形」だけを送る）。
 *   { view:"basic"|"detail", course:"いま開いているコースid",
 *     c:{ コースid:{ best:{1〜5: 一番広かった回}, runs:{1〜6: 回数}, fast:{最高WPM}, time:{打ちきりの最短ミリ秒},
 *                    god:{time, sents, wpm},
 *                    eqv:{best:{一番広かった回}, runs:回数} } } }   ← 「＝ か V か」（えらんでから打つ練習・2026-12-26）。お題のあるコースだけ
 * 「＝ か V か」の数えかたは typing/eqv_core.js。ピラミッドの形と面積には入れない（別の練習なので、まぜない）。
 * 「聞いて打つ」と「自分の文」（2026-12-28）は typing/extra.js が受け持つ（保存キーは typing_kiku_v1・typing_mine_v1 で別）。
 *   このファイルがするのは3つだけ：ホームを描いたあとに知らせる／フェイズ2〜でヒントを見た文を、終わった時に渡す／画面の部品を貸す（TypingScreen）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var C = window.TypingCore, E = window.TypingEqv, COURSES = window.TYPING_COURSES || [], course = COURSES[0];
  if (!C || !course) return;
  var KEY = "typing_v1", GOD = 6, N = C.RULES.PHASES;
  var PH = {
    1: { t: "見て写す", d: "英文を見て、そのまま写す" },
    2: { t: "動詞だけ日本語", d: "動詞だけ日本語。あとは英語" },
    3: { t: "動詞までが日本語", d: "主語・助動詞・動詞までが日本語。あとは英語" },
    4: { t: "ぜんぶ日本語", d: "英語の語順にならべた日本語だけ" },
    5: { t: "1文字目だけ", d: "文の最初の1文字だけ。あとは何も出ない" },
    6: { t: "ゴッドモード", d: "1文字目も出ない。何も見ずにぜんぶの文" }
  };
  var texts = [];
  /* コースを切りかえる。記録はコースid ごとに別（c.c1・c.c2 …）なので、まざらない。 */
  function setCourse(id) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === id) course = COURSES[i];
    texts = course.sentences.map(function (s) { return s.en; });
  }
  function courseNo() { return COURSES.indexOf(course) + 1; }
  /* トップ画面の「まずはここから」などから来たとき（?course=c1）は、そのコースでひらく。ここでは保存しない（2026-12-28）。 */
  (function () { var id, q = null; try { id = (JSON.parse(localStorage.getItem("typing_v1") || "{}") || {}).course; } catch (e) {}
    try { q = /[?&]course=(c\d+)(&|$)/.exec(location.search); } catch (e) {}
    setCourse(id || course.id); if (q) setCourse(q[1]); })();

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function show(id) { ["home", "play", "result"].forEach(function (x) { $(x).classList.toggle("hide", x !== id); }); window.scrollTo(0, 0); }
  function sec(ms) { return (ms / 1000).toFixed(1) + "秒"; }
  function phName(p) { return p === GOD ? "⚡ ゴッドモード" : "フェイズ" + p + "　" + PH[p].t; }

  /* ---------- 端末の記録 ---------- */
  function load() {
    var o; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { o = {}; }
    o.c = o.c || {};
    var c = o.c[course.id] = o.c[course.id] || {};
    c.best = c.best || {}; c.runs = c.runs || {}; c.fast = c.fast || {}; c.time = c.time || {}; c.god = c.god || {};
    return o;
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function rec(o) { return o.c[course.id]; }
  function bestList(c) { var b = [null]; for (var p = 1; p <= N; p++) b[p] = c.best[p] || null; return b; }

  /* ---------- ピラミッド ---------- */
  function apexHTML(c, shape) {
    if (c.god.time) return '<div class="apex gold"><span title="ゴッドモードでぜんぶの文を打ちきった最短タイム">⚡ ' + sec(c.god.time) + '</span></div>';
    if (shape.god) return '<div class="apex open"><span>⚡ ゴッドモード 解放中</span></div>';
    return '<div class="apex"><span>🔒</span></div>';
  }
  function over(r) { return r && r.wpm > C.RULES.WPM_MAX ? r.wpm / C.RULES.WPM_MAX : 0; }
  function tip(p, r) { return r ? "フェイズ" + p + "：" + r.wpm + " WPM・一発 " + r.acc + "%" : "フェイズ" + p + "：まだ"; }

  /* 基本表示モード：上から フェイズ5のはやさ・正確さ … フェイズ1のはやさ・正確さ の10段。まん中そろえ。 */
  function basicHTML(best) {
    var h = "";
    for (var p = N; p >= 1; p--) {
      var r = best[p], o = over(r);
      h += '<div class="pr" title="' + esc(tip(p, r)) + '"><span class="lab">' + p + '</span>' +
        (r ? (o ? '<i class="gh" style="width:' + (Math.min(o, 1.75) * 56).toFixed(2) + '%"></i>' : "") +
             '<i class="bar s" style="width:' + (r.sp * 0.56).toFixed(2) + '%"></i>' : '<i class="mt"></i>') + '</div>' +
        '<div class="pr gapb" title="' + esc(tip(p, r)) + '">' +
        (r ? '<i class="bar a" style="width:' + (r.ap * 0.56).toFixed(2) + '%"></i>' : '<i class="mt"></i>') + '</div>';
    }
    return h;
  }
  /* 実力確認モードの1段：まん中の線から左に正確さ、右にはやさ。 */
  function barRow(label, r, o, right) {
    return '<div class="dr"><span class="lab">' + esc(label) + '</span>' +
      '<span class="num l">' + (r ? r.acc + "%" : "") + '</span>' +
      '<div class="tl">' + (r ? '<i class="bar a" style="width:' + r.ap + '%"></i>' : "") + '</div>' +
      '<div class="tr"><i class="cap"></i>' +
        (r ? (o ? '<i class="gh" style="width:' + (Math.min(o, 1.5) * 66.667).toFixed(2) + '%"></i>' : "") +
             '<i class="bar s" style="width:' + (r.sp * 0.66667).toFixed(2) + '%"></i>' : "") + '</div>' +
      '<span class="num r">' + esc(right) + '</span></div>';
  }
  function detailRow(label, r) { return barRow(label, r, over(r), r ? r.wpm + " WPM" : "まだ"); }
  /* 「＝ か V か」の1段：左に正確さ（1回目でえらべた割合）、右にえらぶはやさ（1問1.5秒で満点）。 */
  function eqRow(label, r) {
    return barRow(label, r, r && r.rate > E.RULES.RATE_MAX ? r.rate / E.RULES.RATE_MAX : 0, r ? "1問 " + r.avg + "秒" : "まだ");
  }
  function detailAxis(t) { return '<div class="axis"><span></span><span></span><span></span><div class="ar"><span>' + (t || "60 WPM") + '</span></div><span></span></div>'; }
  var EQ_AXIS = "1問 1.5秒";
  function detailHTML(best) {
    var h = "";
    for (var p = N; p >= 1; p--) h += detailRow(String(p), best[p]);
    return h + detailAxis();
  }

  var HINTS = {
    none: "フェイズ1を打つと、土台ができます。",
    daichi: "フェイズ3まで打つと、台地に塔が立ちます。",
    tou5: "5つの層がどれも60点（1層の満点は200）をこえると、ピラミッドになります。",
    tou: "5つのフェイズをぜんぶ打つと、ピラミッドに近づきます。",
    pyramid: "10本のバーがどれも50点以上で、面積が700をこえると、ジッグラトになります。ゴッドモードが開きます。",
    ziggurat: "ジッグラトができました。ゴッドモードが開いています。"
  };

  function renderHome() {
    var o = load(), c = rec(o), best = bestList(c), shape = C.shapeOf(best), view = o.view === "detail" ? "detail" : "basic";
    $("courseLine").textContent = "コース" + courseNo() + "　" + course.title + "　「" + course.sub + "」　" + texts.length + "文";
    $("courseTabs").innerHTML = COURSES.length < 2 ? "" : COURSES.map(function (k, i) {
      return '<button class="ctab" type="button" role="tab" data-c="' + esc(k.id) + '" aria-selected="' + (k === course) + '">' +
        '<b>コース' + (i + 1) + '</b><small>' + esc(k.title) + '（' + k.sentences.length + '文）</small></button>';
    }).join("");
    $("shapeName").textContent = C.SHAPE_NAMES[shape.id];
    $("areaNum").textContent = shape.area; $("areaMax").textContent = shape.max;
    $("viewBtn").textContent = view === "basic" ? "基本表示モード ▶ 実力確認モードへ" : "実力確認モード ▶ 基本表示モードへ";
    var pyr = $("pyr"); pyr.className = view;
    pyr.innerHTML = apexHTML(c, shape) + (view === "basic" ? basicHTML(best) : detailHTML(best));
    $("shapeHint").textContent = HINTS[shape.id === "tou" && shape.played === N ? "tou5" : shape.id];

    /* つぎはここ：まだのフェイズのうち一番下。ぜんぶ打ってあれば、一番うすい層。 */
    var next = 0, thin = 1e9;
    for (var p = 1; p <= N && !next; p++) if (!best[p]) next = p;
    if (!next) for (p = 1; p <= N; p++) if (C.layer(best[p]) < thin) { thin = C.layer(best[p]); next = p; }
    var h = "";
    for (p = 1; p <= N; p++) {
      var r = best[p];
      h += '<button class="ph" type="button" data-p="' + p + '"><span class="no">フェイズ' + p + '</span>' +
        '<span class="t">' + PH[p].t + (p === next ? '<span class="nx">つぎはここ</span>' : "") + '</span>' +
        '<span class="rec">' + (r ? '<b>' + r.wpm + '</b> WPM・一発 <b>' + r.acc + '</b>%' +
          (c.time[p] ? '<br>打ちきり ' + sec(c.time[p]) : "") : "まだ") + '</span>' +
        '<span class="d">' + PH[p].d + '</span></button>';
    }
    if (shape.god) {
      h += '<button class="ph god" type="button" data-p="' + GOD + '"><span class="no">⚡</span><span class="t">ゴッドモード</span>' +
        '<span class="rec">' + (c.god.time ? '最速 <b>' + sec(c.god.time) + '</b>' : (c.god.sents ? c.god.sents + "文まで" : "まだ")) + '</span>' +
        '<span class="d">' + PH[GOD].d + '。打ちきると、ピラミッドの頂点にタイムが光ります</span></button>';
    } else {
      h += '<div class="ph lock"><span class="no">🔒</span><span class="t">ゴッドモード</span><span class="rec"></span>' +
        '<span class="d">ジッグラトの形になると開きます</span></div>';
    }
    $("phaseList").innerHTML = h;
    renderEqCard(c);
    if (window.TypingExtra) TypingExtra.renderHome();   // 「聞いて打つ」「自分の文」のカード（typing/extra.js）
  }

  /* 「＝ か V か」のカード：お題のあるコース（いまはコース1）でだけ出す。ピラミッドとは別の記録。 */
  function eqOK() { return !!E && E.usable(course.sentences); }
  function renderEqCard(c) {
    var card = $("eqCard"); if (!card) return;
    card.classList.toggle("hide", !eqOK());
    if (!eqOK()) return;
    var b = (c.eqv && c.eqv.best) || null, n = (c.eqv && c.eqv.runs) || 0;
    $("eqBars").innerHTML = eqRow("", b) + detailAxis(EQ_AXIS);
    $("eqRec").innerHTML = b ? '1回目でえらべた <b>' + b.acc + '</b>%・1問 <b>' + b.avg + '</b>秒（' + n + '回やった中で一番広かった回）' : "まだ";
  }

  /* ---------- 打つ画面 ---------- */
  var run = null, phase = 0, timer = null, composing = false;
  var helped = {};                      // この回で、ヒントか うすい文字を見た文の番号（フェイズ2〜とゴッドモード）。終わった時に「自分の文」へ渡す
  function noteHelp() { if (run && !run.done && phase >= 2) helped[run.si] = true; }
  var eq = null, eqSents = [];          // 「＝ か V か」の1回ぶん（やっていないときは null）と、出す順にならべた文

  function isJa(s, i) { return phase === 2 ? s.chunks[i][2] === "v" : phase === 3 ? i <= s.vEnd : phase === 4; }
  function promptHTML(s, cur) {
    if (phase === GOD) return '<span class="none">（何も出ません）</span>';
    if (phase === 5) return '<span class="one">' + esc(s.en.charAt(0)) + '</span>';
    return s.chunks.map(function (c, i) {
      var ja = isJa(s, i), tail = (c[3] || "") + (i === s.chunks.length - 1 ? (s.end || "") : "");
      var st = cur < 0 ? "" : i < cur ? " past" : i === cur ? " now" : "";
      if (!ja) return '<span class="ch e' + st + '">' + esc(c[0] + tail) + '</span>';
      return '<span class="ch j' + st + '">' + esc(c[1]) + '</span>' + (tail ? '<span class="ch e tail' + (st === " past" ? st : "") + '">' + esc(tail) + '</span>' : "");
    }).join("");
  }
  function renderPlay(miss) {
    var s = course.sentences[run.si], ci = run.ci;
    $("p_prog").textContent = "文 " + (run.si + 1) + " / " + texts.length;
    var g = $("p_gram"), gu = phase === GOD ? "" : (s.unit || "");   // 文法名はフェイズ1〜5だけ。ゴッドモードは何も出さない
    g.classList.toggle("hide", !gu); g.innerHTML = gu ? '文法<b>' + esc(gu) + '</b>' : "";
    $("p_prompt").innerHTML = promptHTML(s, C.chunkAt(s, ci));
    $("p_typed").innerHTML = typedHTML(run, miss);
    var nx = course.sentences[run.si + 1];
    $("p_next").innerHTML = phase === GOD ? "" : !nx ? "これが最後の文" :
      "つぎ　" + (phase === 5 ? '<span class="ch e">' + esc(nx.en.charAt(0)) + '</span>' : promptHTML(nx, -1));
  }
  function typedHTML(t, miss) {
    var text = t.texts[t.si], ci = t.ci, as = C.assisted(t), to = Math.max(t.assistTo, ci), cur = as ? text.charAt(ci) : "";
    return esc(text.slice(0, ci)) +
      '<span class="cur' + (miss ? " miss" : "") + (as ? " as" : "") + '">' + (cur === " " || !cur ? "\u00a0" : esc(cur)) + '</span>' +
      (as && to > ci ? '<span class="as">' + esc(text.slice(ci + 1, to + 1)) + '</span>' : "");
  }
  function tick() {
    var R = eq || run;
    if (!R || R.start === null) return;
    var left = R.limit - (Date.now() - R.start);
    if (left <= 0) { if (eq) { E.finish(eq, Date.now()); finishEq(); } else { C.finish(run, Date.now()); finishRun(); } return; }
    var sLeft = Math.ceil(left / 1000);
    $("p_left").textContent = Math.floor(sLeft / 60) + ":" + ("0" + (sLeft % 60)).slice(-2);
    $("p_bar").style.width = (left / run.limit * 100).toFixed(1) + "%";
  }
  function eqMode(on) {     // 打つ画面を、ふつうのフェイズ用／「＝ か V か」用に切りかえる
    ["p_pick", "p_fnote", "p_go"].forEach(function (id) { $(id).classList.toggle("hide", !on); });
    $("p_help").textContent = on ? "「はじめる」（スペースキー）で、2分のタイマーが動きます。枠は F＝「＝」／J＝「V」でえらび、えらんだらすぐ英文を打ちます。"
      : "打ちはじめると、2分のタイマーが動きます。";
  }
  function start(p) {
    phase = p; eq = null; run = C.createRun(texts); composing = false; helped = {};
    eqMode(false);
    $("p_title").textContent = phName(p);
    $("p_left").textContent = "2:00"; $("p_bar").style.width = "100%";
    $("p_ime").classList.add("hide"); $("p_help").classList.remove("hide");
    show("play"); renderPlay(false);
    var cap = $("cap"); cap.value = ""; try { cap.focus({ preventScroll: true }); } catch (e) { cap.focus(); }
    clearInterval(timer); timer = setInterval(tick, 100);
  }
  function feed(ch) {
    if (eq) { feedEq(ch); return; }
    if (!run || run.done) return;
    var res = C.key(run, ch, Date.now());
    if (res === "skip") return;
    if (res === "miss" && C.assisted(run)) noteHelp();
    if (run.start !== null) $("p_help").classList.add("hide");
    if (run.done) { finishRun(); return; }
    renderPlay(res === "miss");
  }
  function feedText(v) { v = C.norm(v); for (var i = 0; i < v.length; i++) feed(v.charAt(i)); }
  function useHint() {
    if (eq) { if (!eq.done && eq.stage === "type") { E.hint(eq); renderEq(""); } $("cap").focus(); return; }
    if (!run || run.done) return; noteHelp(); C.hint(run); renderPlay(false); $("cap").focus();
  }
  function quit() { clearInterval(timer); run = null; eq = null; renderHome(); show("home"); }

  /* ---------- 「＝ か V か」：お題を見て、先に枠をえらび、すぐ打つ ----------
     ・「はじめる」までは、お題を出さない（読む時間が はやさ に入らないように）。
     ・お題の順は毎回ならべかえる（順番でおぼえて答えないように）。次のお題は先に見せない。
     ・ちがう枠をえらんだら、合っている枠が光る。その枠をえらぶと進む。×も減点も無い。 */
  function startEq() {
    if (!eqOK()) return;
    var order = E.shuffle(course.sentences.length);
    eqSents = order.map(function (i) { return course.sentences[i]; });
    run = null; phase = 0; composing = false;
    eq = E.createRun(eqSents.map(function (s) { return { en: s.en, frame: s.frame }; }));
    eqMode(true);
    $("p_title").textContent = "＝ か V か";
    $("p_left").textContent = "2:00"; $("p_bar").style.width = "100%";
    $("p_ime").classList.add("hide"); $("p_help").classList.remove("hide");
    $("p_gram").classList.add("hide"); $("p_next").innerHTML = "";
    show("play"); renderEq("");
    var cap = $("cap"); cap.value = ""; try { cap.focus({ preventScroll: true }); } catch (e) { cap.focus(); }
    clearInterval(timer); timer = setInterval(tick, 100);
  }
  function beginEq() { if (!eq || eq.start !== null) return; E.begin(eq, Date.now()); renderEq(""); $("cap").focus(); }
  function pickEq(f) {
    if (!eq || eq.done || eq.start === null || eq.stage !== "pick") return;
    var res = E.pick(eq, f, Date.now());
    if (eq.done) { finishEq(); return; }
    renderEq(res);
    $("cap").focus();
  }
  function feedEq(ch) {
    if (!eq || eq.done) return;
    if (eq.start === null) { if (ch === " ") beginEq(); return; }
    if (eq.stage === "pick") {
      var k = C.norm(ch).toLowerCase(), f = (k === "f" || k === "=") ? "eq" : (k === "j" || k === "v") ? "v" : "";
      if (f) pickEq(f);
      return;
    }
    var res = E.key(eq, ch, Date.now());
    if (res === "skip") return;
    if (eq.done) { finishEq(); return; }
    renderEq(res);
  }
  function renderEq(res) {
    var on = eq.start !== null, s = eqSents[eq.i], last = eq.log[eq.log.length - 1], typing = on && eq.stage === "type";
    $("p_prog").textContent = "お題 " + (eq.i + 1) + " / " + eqSents.length;
    $("p_go").classList.toggle("hide", on);
    $("p_prompt").innerHTML = on ? '<span class="odai">' + esc(s.odai) + '</span>' : '<span class="none">「はじめる」で お題が出ます</span>';
    var pk = $("p_pick"); pk.classList.toggle("wait", !on);
    var want = on && !typing && eq.missed ? (s.frame === "both" ? "" : s.frame) : "";
    ["eq", "v"].forEach(function (f) {
      var b = pk.querySelector('[data-f="' + f + '"]');
      b.className = typing ? (last.choice === f ? "on" : "dim") : want ? (want === f ? "want" : "dim") : "";
    });
    var fn = $("p_fnote"); fn.className = "fnote";
    if (!on) fn.textContent = "";
    else if (typing) {
      fn.textContent = s.frame === "both" ? "この文は、どちらの枠でも合っています（" + (s.fnote || "") + "）。そのまま英文を打ちます。"
        : "「" + E.FRAMES[last.choice] + "」の枠で、英文を打ちます。";
    } else if (want) { fn.classList.add("go"); fn.textContent = "この文は「" + E.FRAMES[want] + "」の枠です。光っているほうをえらぶと進みます。"; }
    else fn.textContent = "先に、＝ か V かを決めます。";
    $("p_typed").innerHTML = typing ? typedHTML(eq.t, res === "miss") : '<span class="as">' + (on ? "＝ か V を えらぶと、ここに打てます" : "") + '</span>';
  }
  function finishEq() {
    clearInterval(timer);
    var r = E.result(eq), sents = eqSents; eq = null;
    var o = load(), c = rec(o), msgs = [];
    c.eqv = c.eqv || {};
    var prev = c.eqv.best || null;
    if (r.picks > 0) {
      c.eqv.runs = (c.eqv.runs || 0) + 1;
      if (r.complete) msgs.push(["good", r.total + "文を、枠をえらんでから打ちきりました：" + sec(r.ms)]);
      if (E.better(prev, r)) {
        c.eqv.best = { sp: r.sp, ap: r.ap, rate: r.rate, avg: r.avg, acc: r.acc, picks: r.picks, first: r.first, sents: r.sents, wpm: r.wpm, at: new Date().toISOString() };
        msgs.push(["good", prev ? "バーが広がりました（面積 ＋" + (E.layer(r) - E.layer(prev)) + "）" : "「＝ か V か」の記録ができました"]);
      } else msgs.push(["calm", "記録には、これまでで一番広かった回（1回目でえらべた " + prev.acc + "%・1問 " + prev.avg + "秒）が残っています。"]);
      save(o);
      if (window.TypingSend) TypingSend.flush();
      if (window.DayLog) DayLog.add("typing", { q: r.sents });   // この7日間の数：打てた文1つ＝1問
    } else msgs.push(["calm", "まだえらんでいないので、記録はしていません。"]);

    $("r_title").textContent = "＝ か V か";
    $("r_bars").innerHTML = eqRow("今", r.picks ? r : null) + detailAxis(EQ_AXIS);
    $("r_kpi").innerHTML =
      '<div><b>' + (r.picks ? r.avg + "秒" : "–") + '</b><span>えらぶはやさ（1問あたり）</span></div>' +
      '<div><b>' + r.first + ' / ' + r.picks + '</b><span>1回目でえらべた数</span></div>' +
      '<div><b>' + r.sents + ' / ' + r.total + '</b><span>打てた文</span></div>' +
      '<div><b>' + r.wpm + '</b><span>打つはやさ（WPM・参考）</span></div>';
    var h = msgs.map(function (m) { return '<div class="' + m[0] + '">' + esc(m[1]) + '</div>'; }).join("");
    if (r.again.length) {
      h += '<div class="again"><b>つぎは、この文の枠を先に思い出すと速くなります</b><ul>' + r.again.map(function (i) {
        var s = sents[i];
        return '<li>' + esc(s.odai) + ' <span class="fr">' + E.FRAMES[s.frame] + '</span> <span class="en">' + esc(s.en) + '</span></li>';
      }).join("") + '</ul></div>';
    }
    $("r_msg").innerHTML = h;
    $("r_next").classList.add("hide"); $("r_next").onclick = null;
    $("r_again").onclick = startEq;
    show("result");
  }

  /* ---------- 終わったとき ---------- */
  function finishRun() {
    clearInterval(timer);
    var r = C.result(run), p = phase; run = null;
    var o = load(), c = rec(o), before = C.shapeOf(bestList(c)), prev = c.best[p] || null, msgs = [];
    if (r.chars > 0) {
      r.at = new Date().toISOString();
      c.runs[p] = (c.runs[p] || 0) + 1;
      if (p === GOD) {
        c.god.sents = Math.max(c.god.sents || 0, r.sents); c.god.wpm = Math.max(c.god.wpm || 0, r.wpm);
        if (r.complete) {
          var gb = !c.god.time || r.ms < c.god.time; if (gb) c.god.time = r.ms;
          msgs.push(["good", "⚡ 何も見ずに" + r.total + "文を打ちきりました：" + sec(r.ms) + (gb ? "。ピラミッドの頂点に光ります" : "（最速は " + sec(c.god.time) + "）")]);
        } else msgs.push(["calm", r.sents + "文まで進みました。打ちきると、ピラミッドの頂点にタイムが光ります。"]);
      } else {
        c.fast[p] = Math.max(c.fast[p] || 0, r.wpm);
        if (r.complete) {
          var tb = !c.time[p] || r.ms < c.time[p]; if (tb) c.time[p] = r.ms;
          msgs.push(["good", r.total + "文を打ちきりました：" + sec(r.ms) + (tb && prev ? "（これまでで最速）" : "")]);
        }
        if (C.better(prev, r)) {
          c.best[p] = r;
          msgs.push(["good", prev ? "この層が広がりました（面積 ＋" + (C.layer(r) - C.layer(prev)) + "）" : "フェイズ" + p + "の層ができました"]);
        } else msgs.push(["calm", "ピラミッドには、これまでで一番広かった回（" + prev.wpm + " WPM・一発 " + prev.acc + "%）が残っています。"]);
        var after = C.shapeOf(bestList(c));
        if (after.id !== before.id) msgs.push(["good", "形が「" + C.SHAPE_NAMES[after.id] + "」になりました" + (after.god ? "。ゴッドモードが開きました" : "")]);
      }
      save(o);
      if (window.TypingSend) TypingSend.flush();   // 先生の一覧用に、いまの形だけを届ける（typing/send.js）
      if (window.DayLog) DayLog.add("typing", { q: r.sents });   // この7日間の数：打てた文1つ＝1問（打った中身は入れない）
      /* ヒントを見た文は「自分の文」にも入れる（別の保存キー。ピラミッドの記録は変えない。送らない）。 */
      var mine = window.TypingExtra ? TypingExtra.stumbles(course, Object.keys(helped), p === GOD ? "ゴッドモード" : "フェイズ" + p) : 0;
      if (mine) msgs.push(["calm", "ヒントを見た" + mine + "文は「自分の文」に入っています。ホームの「自分の文」で、その文だけをもう一度打てます。"]);
    } else msgs.push(["calm", "まだ打っていないので、記録はしていません。"]);

    $("r_title").textContent = phName(p);
    $("r_bars").innerHTML = detailRow("今", r) + detailAxis();
    $("r_kpi").innerHTML =
      '<div><b>' + r.wpm + '</b><span>はやさ（WPM）</span></div>' +
      '<div><b>' + r.acc + '%</b><span>正確さ（一発で打てた文字）</span></div>' +
      '<div><b>' + r.sents + ' / ' + r.total + '</b><span>打てた文</span></div>' +
      '<div><b>' + (r.complete ? sec(r.ms) : r.chars + "文字") + '</b><span>' + (r.complete ? "打ちきりタイム" : "2分で打てた文字") + '</span></div>';
    $("r_msg").innerHTML = msgs.map(function (m) { return '<div class="' + m[0] + '">' + esc(m[1]) + '</div>'; }).join("");
    var nb = $("r_next"), np = p < N ? p + 1 : (p === N && C.shapeOf(bestList(c)).god ? GOD : 0);
    nb.classList.toggle("hide", !np); nb.textContent = np ? (np === GOD ? "ゴッドモードへ" : "フェイズ" + np + "へ") : "";
    nb.onclick = function () { if (np) start(np); };
    $("r_again").onclick = function () { start(p); };
    show("result");
  }

  /* ---------- キーを受ける ----------
     ・ふつうのキーボード：keydown で1文字ずつ受ける。
     ・画面のキーボード（スマホ）や日本語入力中：見えない入力らんに入った文字を受ける。
       日本語入力のかな・漢字は受けず、「半角英数に切りかえて」と出す。全角の英数は半角にして受ける。 */
  document.addEventListener("keydown", function (e) {
    if (eq ? eq.done : (!run || run.done)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Tab") { e.preventDefault(); useHint(); return; }
    if (e.isComposing || e.keyCode === 229 || e.key === "Process" || e.key === "Unidentified") return;
    if (eq && eq.start === null) {      // 「＝ か V か」：スペースか Enter で始める
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) beginEq(); }
      return;
    }
    if (eq && eq.stage === "pick" && e.repeat) { e.preventDefault(); return; }   // おしっぱなしで、次のお題までえらんでしまわないように
    if (e.key === "Backspace" || e.key === "Enter") { e.preventDefault(); return; }
    if (e.key && e.key.length === 1) { e.preventDefault(); $("p_ime").classList.add("hide"); feed(e.key); }
  });
  var cap = $("cap");
  cap.addEventListener("compositionstart", function () { composing = true; $("p_ime").classList.remove("hide"); });
  cap.addEventListener("compositionend", function (e) {
    composing = false;
    var v = C.norm(e.data || cap.value || ""); cap.value = "";
    if (/^[\x20-\x7e]+$/.test(v)) { $("p_ime").classList.add("hide"); feedText(v); }
  });
  cap.addEventListener("input", function () {
    if (composing) return;
    var v = cap.value; cap.value = "";
    if (v) feedText(v);
  });
  $("stage").addEventListener("click", function () { cap.focus(); });
  $("p_hint").addEventListener("click", useHint);
  $("p_go").addEventListener("click", beginEq);
  $("p_pick").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-f]") : null;
    if (b) pickEq(b.getAttribute("data-f"));
  });
  $("eqStart").addEventListener("click", startEq);
  $("p_quit").addEventListener("click", quit);
  $("r_home").addEventListener("click", function () { renderHome(); show("home"); });
  $("viewBtn").addEventListener("click", function () { var o = load(); o.view = o.view === "detail" ? "basic" : "detail"; save(o); renderHome(); });
  $("courseTabs").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-c]") : null;
    if (!b) return;
    setCourse(b.getAttribute("data-c"));
    var o = load(); o.course = course.id; save(o); renderHome();
  });
  $("phaseList").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-p]") : null;
    if (b) start(parseInt(b.getAttribute("data-p"), 10));
  });

  /* 学年・番号：ほかのページと同じ保存キー（mado_year・mado_num）。入れたらすぐ、いまの形を先生へ送る。
     このらんが無かったころは、ほかのページで入れていない端末の記録が、だまって届かないままになっていた（2026-12-24 先生の指摘）。 */
  (function () {
    var fc = $("f_cls"), fn = $("f_num"), t = null;
    if (!fc || !fn) return;
    function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
    function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
    function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function go() { clearTimeout(t); t = setTimeout(function () { if (window.TypingSend) { TypingSend.note(); TypingSend.flush(); } }, 700); }
    fc.value = get("mado_year"); if (fc.value !== get("mado_year")) fc.value = "";
    fn.value = han(get("mado_num"));
    fc.addEventListener("change", function () { set("mado_year", fc.value); go(); });
    fn.addEventListener("input", function () { fn.value = han(fn.value); set("mado_num", fn.value); go(); });
  })();

  /* typing/extra.js（聞いて打つ・自分の文）に貸す、画面の部品。 */
  window.TypingScreen = {
    home: function () { renderHome(); show("home"); },
    hide: function () { ["home", "play", "result"].forEach(function (x) { $(x).classList.add("hide"); }); },
    course: function () { return course; }, courseNo: courseNo,
    typedHTML: typedHTML, detailRow: detailRow, detailAxis: detailAxis, esc: esc, sec: sec
  };

  renderHome();
  if (window.TypingSend) TypingSend.flush();
})();
