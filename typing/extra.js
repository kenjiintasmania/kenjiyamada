/* typing/extra.js ─ 高速例文タイピングの「聞いて打つ」と「自分の文」の画面（2026-12-28）
 * ------------------------------------------------------------------
 * 先生の指示（2026-12-28）：「聞いて打つ段：タイピングに、英文を聞いて打つ段を足します。マイクは使いません。」
 *                          「自分専用の材料：言えなかった文を、その人のタイピング材料にします。」
 *
 * ■ 変えていないもの
 *   5つのフェイズ・ピラミッド・ゴッドモード・「＝ か V か」の数えかた、記録（typing_v1）、先生への送信（typing/send.js）。
 *   ここで作る記録は別の保存キーで、この端末にだけ残る。先生へ送るのは、打てた文の数だけ（2026-12-30〜・assets/daylog.js。打った中身は送らない）。
 *     typing_kiku_v1 … 聞いて打つ { rate:"slow"|"norm", c:{ コースid:{ best:{一番広かった回}, runs:回数, time:打ちきりの最短ミリ秒 } } }
 *     typing_mine_v1 … 自分の文（形は typing/mine_core.js の頭）
 *
 * ■ 聞いて打つ（★仮の点は typing/kiku_core.js の頭にまとめてある）
 *   ・音は、端末の読み上げ（speechSynthesis）。読み物の「耳から読む」と同じやり方。マイクもAIも使わない。音はどこにも送らない。
 *   ・英文も日本語も文法名も出さない。出すのは、打てた字だけ。文の順は毎回ならべかえる（順番でおぼえて打たないように）。
 *   ・「はじめる」で2分の時計が動き、1文目が流れる。1文打ちきると、次の文が自動で流れる。
 *   ・Enterキー（または「もう一度聞く」）で、何回でも聞き直せる。引かない。
 *   ・音が出ない端末：読み上げの機能が無ければ、カードに理由を出して「やってみる」をおせなくする。
 *     機能はあるのに聞こえないとき（音量0・イヤホンなど）は、アプリからは分からないので、「音をためす」を先におせるようにした。
 *     回の途中で聞こえなくても、ヒント（Tab）で語がうすく出るので、止まったままにはならない。
 *
 * ■ 自分の文
 *   ・集めかたは typing/mine_core.js。この端末の記録だけを読む（kaiwa_v1 は読むだけ。書かない）。
 *   ・1つの文にランプが3つ：見て写せた／聞いて打てた／1文字目だけで打てた。ヒント無しで打ちきるとつく。消えない。
 *   ・バー（はやさ・正確さ）は、その回だけ見せる。残すのはランプだけ（文が人によってちがうので、バーをくらべる意味が無い）。
 * ------------------------------------------------------------------ */
(function () {
  "use strict";
  var C = window.TypingCore, K = window.TypingKiku, M = window.TypingMine, S = window.TypingScreen;
  if (!C || !K || !M || !S || !document.getElementById("kkCard")) return;
  var KKEY = "typing_kiku_v1", MKEY = "typing_mine_v1", KAIWA_KEY = "kaiwa_v1";
  var esc = S.esc, sec = S.sec;
  function $(id) { return document.getElementById(id); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function write(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function kload() { var o = read(KKEY); if (typeof o !== "object") o = {}; o.c = o.c || {}; o.rate = o.rate === "slow" ? "slow" : "norm"; return o; }
  function mload() { return M.norm(read(MKEY)); }
  function nowISO() { return new Date().toISOString(); }
  function show(id) {
    S.hide();
    ["xplay", "xresult"].forEach(function (x) { $(x).classList.toggle("hide", x !== id); });
    window.scrollTo(0, 0);
  }
  function goHome() { ["xplay", "xresult"].forEach(function (x) { $(x).classList.add("hide"); }); S.home(); }

  /* ---------- 読み上げ（端末の声）。yomimono/index.html「耳から読む」と同じやり方 ---------- */
  var TTS = ("speechSynthesis" in window) && ("SpeechSynthesisUtterance" in window), voice = null, voiceCount = 0, seq = 0, gap = null;
  function pickVoice() {
    if (!TTS) return;
    var vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
    var us = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); }), en = vs.filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
    voice = us[0] || en[0] || null; voiceCount = vs.length;
  }
  if (TTS) { pickVoice(); try { if (speechSynthesis.onvoiceschanged !== undefined) speechSynthesis.onvoiceschanged = function () { pickVoice(); soundNote(); }; } catch (e) {} }
  function hush() { seq++; clearTimeout(gap); if (TTS) { try { speechSynthesis.cancel(); } catch (e) {} } }
  /* 最初の1回は、ボタンをおしたその場で音を出しておく（おした直後でないと音が出ない端末がある）。音量0の、短い空の読み上げ。 */
  function prime() { if (!TTS) return; try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "en-US"; speechSynthesis.speak(u); } catch (e) {} }
  function speak(text) {
    if (!TTS) return;
    hush();
    var my = seq, r = K.RATES[kload().rate] || 1;
    gap = setTimeout(function () {       // 止めた直後に流すと、落ちる端末がある。ひと呼吸おく
      if (my !== seq) return;
      try { var u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = r; if (voice) u.voice = voice; speechSynthesis.speak(u); } catch (e) {}
    }, 70);
  }
  /* 声の一覧に英語の声が無い端末では、聞き取りにくいことがある。そのことだけ先に伝える。 */
  function soundNote() {
    var el = $("kkNo"); if (!el) return;
    var msg = !TTS ? "この端末（ブラウザ）には、英文を読み上げる機能がありません。「聞いて打つ」は、読み上げのある端末で使えます。ほかの練習は、そのまま使えます。"
      : (voiceCount > 0 && !voice) ? "この端末には英語の声が入っていないようです。端末の標準の声で読むので、聞き取りにくいことがあります。先に「音をためす」で聞いてみよう。" : "";
    el.textContent = msg; el.classList.toggle("hide", !msg);
  }

  /* ---------- ホームのカード ---------- */
  function renderHome() { renderKiku(); renderMine(); }
  function renderKiku() {
    var o = kload(), course = S.course(), c = o.c[course.id] || {}, b = c.best || null, n = c.runs || 0;
    $("kkBars").innerHTML = S.detailRow("", b) + S.detailAxis();
    $("kkRec").innerHTML = b ? '<b>' + b.wpm + '</b> WPM・1回目で打てた <b>' + b.acc + '</b>%・1回聞いただけで打てた <b>' + (b.once || 0) + '</b>文（' + n + '回やった中で一番広かった回）' : "まだ";
    $("kkStart").disabled = !TTS; $("kkTest").disabled = !TTS;
    rateBtns();
    soundNote();
  }
  function rateBtns() {
    var r = kload().rate, bs = document.querySelectorAll("#kkRate button");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].getAttribute("data-r") === r));
  }

  /* 会話の記録から「足せる言い方」を出す。場面カードのデータは、要るときだけ読みこむ（80KB あるので）。 */
  var cands = [], scenesAsked = false;
  function kaiwaList() { var o = read(KAIWA_KEY); return Array.isArray(o.list) ? o.list : []; }
  function needScenes(list) {
    return list.some(function (e) { return e && e.mode === "bamen" && e.card && Array.isArray(e.ms) && e.ms.indexOf(0) >= 0; });
  }
  function collect(store) {
    var list = kaiwaList(), cards = window.KAIWA_SCENES && window.KAIWA_SCENES.CARDS;
    if (!cards && !scenesAsked && needScenes(list)) {
      scenesAsked = true;
      var sc = document.createElement("script"); sc.src = "../kaiwa/bamen_data.js?v=1228a";
      sc.onload = function () { if (!X) renderMine(); };
      document.body.appendChild(sc);
    }
    return M.fresh(store, M.fromBamen(list, cards || []).concat(M.fromKana(list)));
  }
  function lampsHTML(it) {
    return '<span class="lamps" aria-label="ランプ">' + M.LAMPS.map(function (l) {
      return '<i class="' + (it.lamp[l] ? "on" : "") + '" title="' + M.LAMP_NAMES[l] + (it.lamp[l] ? "" : "（まだ）") + '"></i>'; }).join("") + '</span>';
  }
  function renderMine() {
    var s = mload(), c = M.counts(s);
    cands = collect(s);
    $("mnCount").textContent = c.items ? c.items + "文・ランプ " + c.lamps + " / " + (c.items * 3) + (c.done ? "・3つそろった文 " + c.done : "") : "まだ0文";
    var modes = document.querySelectorAll("#mnModes button");
    for (var i = 0; i < modes.length; i++) {
      var m = modes[i].getAttribute("data-mode");
      modes[i].disabled = !c.items || (m === "kiku" && !TTS);
      modes[i].querySelector("small").textContent = c.items ? c[m] + " / " + c.items : "";
    }
    $("mnEmpty").classList.toggle("hide", !!c.items);
    /* 足せる言い方（会話の記録から） */
    var cb = $("mnCand"); cb.classList.toggle("hide", !cands.length);
    if (cands.length) {
      $("mnCandSum").textContent = "会話の記録から、足せる言い方が " + cands.length + " 個あります";
      $("mnCandList").innerHTML = cands.slice(0, 30).map(function (x, i) {
        return '<li><button class="btn ghost sm" type="button" data-add="' + i + '" aria-label="この文を足す">＋</button>' +
          '<span class="en">' + esc(x.en) + '</span><small>' + esc(x.ja ? x.ja + "・" : "") + esc(x.src === "bamen" ? "場面で会話「" + x.from + "」" : "カタカナで届いた言い方（AI が英語にしたもの）") + '</small></li>';
      }).join("");
    }
    /* いまの一覧 */
    $("mnListSum").textContent = "文の一覧（" + c.items + "）";
    $("mnList").innerHTML = s.items.slice().reverse().map(function (it) {
      return '<li>' + lampsHTML(it) + '<span class="en">' + esc(it.en) + '</span>' + (M.isDone(it) ? '<b class="star" title="3つのランプがそろった文">★</b>' : "") +
        '<small>' + esc(it.ja ? it.ja + "・" : "") + esc(M.SRC_NAMES[it.src]) + (it.from ? "（" + esc(it.from) + "）" : "") + '</small>' +
        '<button class="btn ghost sm" type="button" data-del="' + esc(it.id) + '">はずす</button></li>';
    }).join("") || '<li class="none">まだありません。</li>';
  }
  function say(el, cls, text) { el.className = cls; el.textContent = text; }

  /* タイピングのフェイズ（typing.js）から：ヒントを見た文を渡される。入っている数を返す。 */
  function stumbles(course, idx, label) {
    var s = mload(), n = 0, no = S.courseNo();
    (idx || []).forEach(function (i) {
      var st = course.sentences[Number(i)]; if (!st) return;
      var res = M.add(s, { en: st.en, ja: st.ja, src: "typing", from: "コース" + no + "・" + label }, nowISO());
      if (res === "added" || res === "dup") n++;
    });
    if (n) write(MKEY, s);
    return n;
  }

  /* ---------- 打つ画面 ---------- */
  var X = null, timer = null, composing = false;
  var MODE_T = { copy: "見て写す", kiku: "🎧 聞いて打つ", one: "1文字目だけ" };
  function startCourseKiku() {
    if (!TTS) return;
    var course = S.course(), order = K.shuffle(course.sentences.length);
    var items = order.map(function (i) { return { en: course.sentences[i].en, ja: course.sentences[i].ja, i: i }; });
    X = { scope: "course", mode: "kiku", items: items, courseId: course.id, course: course,
      title: "🎧 聞いて打つ　コース" + S.courseNo(), run: K.createRun(items.map(function (x) { return x.en; })) };
    open();
  }
  function startMine(mode) {
    if (mode === "kiku" && !TTS) return;
    var picked = M.pick(mload(), mode, M.RULES.RUN_MAX); if (!picked.length) return;
    var order = K.shuffle(picked.length);
    var items = order.map(function (i) { return { en: picked[i].en, ja: picked[i].ja, id: picked[i].id }; });
    X = { scope: "mine", mode: mode, items: items, title: "自分の文　" + MODE_T[mode],
      run: K.createRun(items.map(function (x) { return x.en; }), { exact: mode !== "kiku" }) };
    open();
  }
  function open() {
    composing = false; hush();
    var kiku = X.mode === "kiku";
    $("x_title").textContent = X.title;
    $("x_left").textContent = "2:00"; $("x_bar").style.width = "100%";
    $("x_ime").classList.add("hide");
    $("x_go").classList.toggle("hide", !kiku); $("x_say").classList.add("hide");
    var help = $("x_help"); help.classList.remove("hide");
    help.textContent = kiku ? "「はじめる」（スペースキー）で、2分のタイマーが動き、英文が流れます。聞こえたとおりに打ちます。記号は自動で入ります。大文字・小文字はどちらでも進みます。"
      : "打ちはじめると、2分のタイマーが動きます。";
    show("xplay"); render(false);
    focusCap();
    clearInterval(timer); timer = setInterval(tick, 100);
  }
  function focusCap() { var cap = $("xcap"); cap.value = ""; try { cap.focus({ preventScroll: true }); } catch (e) { cap.focus(); } }
  function promptHTML(it, on) {
    if (X.mode === "kiku") return '<span class="none">' + (on ? "🎧 聞こえた英文を打とう" : "「はじめる」で 英文が流れます") + '</span>';
    var ja = it.ja ? '<div class="xja">' + esc(it.ja) + '</div>' : "";
    if (X.mode === "copy") return '<span class="xen">' + esc(it.en) + '</span>' + ja;
    return it.ja ? '<span class="one">' + esc(it.en.charAt(0)) + '</span>' + ja
      : '<span class="one sm">' + esc(M.initials(it.en)) + '</span><div class="xja">語ごとの1文字目</div>';
  }
  function render(miss) {
    var t = X.run.t, on = t.start !== null, it = X.items[t.si];
    $("x_prog").textContent = "文 " + (t.si + 1) + " / " + X.items.length;
    $("x_prompt").innerHTML = promptHTML(it, on);
    $("x_typed").innerHTML = (X.mode === "kiku" && !on) ? '<span class="as"></span>' : S.typedHTML(t, miss);
    if (X.mode === "kiku") { $("x_go").classList.toggle("hide", on); $("x_say").classList.toggle("hide", !on); }
  }
  function tick() {
    if (!X) return;
    var t = X.run.t; if (t.start === null) return;
    var left = t.limit - (Date.now() - t.start);
    if (left <= 0) { K.finish(X.run, Date.now()); finish(); return; }
    var sLeft = Math.ceil(left / 1000);
    $("x_left").textContent = Math.floor(sLeft / 60) + ":" + ("0" + (sLeft % 60)).slice(-2);
    $("x_bar").style.width = (left / t.limit * 100).toFixed(1) + "%";
  }
  function sayNow() { var t = X.run.t; if (!t.done) speak(t.texts[t.si]); }
  function begin() {
    if (!X || X.mode !== "kiku" || X.run.t.start !== null) return;
    prime();
    K.begin(X.run, Date.now());
    $("x_help").classList.add("hide");
    render(false); sayNow(); focusCap();
  }
  function replay() {
    if (!X || X.mode !== "kiku" || X.run.t.start === null || X.run.t.done) return;
    K.replay(X.run); sayNow(); focusCap();
  }
  function feed(ch) {
    if (!X) return;
    var t = X.run.t; if (t.done) return;
    if (X.mode === "kiku" && t.start === null) { if (ch === " ") begin(); return; }
    var si = t.si, res = K.key(X.run, ch, Date.now());
    if (res === "skip") return;
    if (t.start !== null) $("x_help").classList.add("hide");
    if (t.done) { finish(); return; }
    if (X.mode === "kiku" && t.si !== si) sayNow();
    render(res === "miss");
  }
  function feedText(v) { v = C.norm(v); for (var i = 0; i < v.length; i++) feed(v.charAt(i)); }
  function useHint() {
    if (!X || X.run.t.done) return;
    if (X.mode === "kiku" && X.run.t.start === null) { focusCap(); return; }
    K.hint(X.run); render(false); focusCap();
  }
  function quit() { clearInterval(timer); hush(); X = null; goHome(); }

  /* ---------- 終わったとき ---------- */
  function finish() {
    clearInterval(timer); hush();
    var x = X, r = K.result(x.run); X = null;
    var msgs = x.scope === "course" ? finishCourse(x, r) : finishMine(x, r);
    if (r.chars > 0 && window.DayLog) DayLog.add("typing", { q: r.sents });   // この7日間の数：打てた文1つ＝1問
    $("xr_title").textContent = x.title;
    $("xr_bars").innerHTML = S.detailRow("今", r.chars ? r : null) + S.detailAxis();
    var kiku = x.mode === "kiku";
    $("xr_kpi").innerHTML =
      '<div><b>' + r.wpm + '</b><span>はやさ（WPM' + (kiku ? "・聞く時間もふくむ" : "") + '）</span></div>' +
      '<div><b>' + r.acc + '%</b><span>正確さ（一発で打てた文字）</span></div>' +
      '<div><b>' + r.sents + ' / ' + r.total + '</b><span>打てた文</span></div>' +
      (kiku ? '<div><b>' + r.once + '</b><span>1回聞いただけで打てた文</span></div>'
            : '<div><b>' + (r.complete ? sec(r.ms) : r.chars + "文字") + '</b><span>' + (r.complete ? "打ちきりタイム" : "2分で打てた文字") + '</span></div>');
    $("xr_msg").innerHTML = msgs.map(function (m) { return '<div class="' + m[0] + '">' + (m[2] ? m[1] : esc(m[1])) + '</div>'; }).join("");
    $("xr_again").onclick = function () { $("xresult").classList.add("hide"); if (x.scope === "course") startCourseKiku(); else startMine(x.mode); };
    show("xresult");
  }
  function listHTML(title, items) {
    return '<div class="again"><b>' + esc(title) + '</b><ul>' + items.map(function (it) {
      return '<li><span class="en">' + esc(it.en) + '</span>' + (it.ja ? '　' + esc(it.ja) : "") + '</li>'; }).join("") + '</ul></div>';
  }
  function finishCourse(x, r) {
    var msgs = [];
    if (!r.chars) return [["calm", "まだ打っていないので、記録はしていません。"]];
    var o = kload(), c = o.c[x.courseId] = o.c[x.courseId] || {}, prev = c.best || null;
    c.runs = (c.runs || 0) + 1;
    if (r.complete) {
      var tb = !c.time || r.ms < c.time; if (tb) c.time = r.ms;
      msgs.push(["good", "聞いて、" + r.total + "文を打ちきりました：" + sec(r.ms) + (tb && prev ? "（これまでで最速）" : "")]);
    }
    if (C.better(prev, r)) {
      c.best = { sp: r.sp, ap: r.ap, wpm: r.wpm, acc: r.acc, sents: r.sents, total: r.total, chars: r.chars, once: r.once, replays: r.replays, rate: o.rate, at: nowISO() };
      msgs.push(["good", prev ? "バーが広がりました（面積 ＋" + (C.layer(r) - C.layer(prev)) + "）" : "「聞いて打つ」の記録ができました"]);
    } else msgs.push(["calm", "記録には、これまでで一番広かった回（" + prev.wpm + " WPM・1回目で打てた " + prev.acc + "%）が残っています。"]);
    write(KKEY, o);
    if (r.replays) msgs.push(["calm", "聞き直しは " + r.replays + " 回。何回聞き直しても、記録はへりません。"]);
    /* ヒントを見た文は「自分の文」へ */
    var s = mload(), put = [];
    r.helped.forEach(function (i) {
      var it = x.items[i], res = M.add(s, { en: it.en, ja: it.ja, src: "typing", from: "コース" + S.courseNo() + "・聞いて打つ" }, nowISO());
      if (res === "added" || res === "dup") put.push(it);
    });
    if (put.length) { write(MKEY, s); msgs.push(["", listHTML("ヒントを見たこの文は「自分の文」に入っています。そこで、その文だけをもう一度打てます", put), true]); }
    return msgs;
  }
  function finishMine(x, r) {
    if (!r.chars) return [["calm", "まだ打っていないので、記録はしていません。"]];
    var s = mload(), lit = [], stars = [], msgs = [];
    r.clean.forEach(function (i) {
      var it = x.items[i], was = M.byId(s, it.id);
      if (!was) return;
      var before = M.isDone(was);
      if (M.light(s, it.id, x.mode, nowISO())) { lit.push(it); if (!before && M.isDone(was)) stars.push(it); }
    });
    s.runs[x.mode] = (s.runs[x.mode] || 0) + 1;
    write(MKEY, s);
    if (lit.length) msgs.push(["", '<div class="good">' + lit.length + '文に「' + M.LAMP_NAMES[x.mode] + '」のランプがつきました</div>' + listHTML("ランプがついた文", lit), true]);
    else if (r.clean.length) msgs.push(["calm", "ヒント無しで打ちきった" + r.clean.length + "文は、もう「" + M.LAMP_NAMES[x.mode] + "」のランプがついています。ほかの打ちかたで、のこりのランプをつけられます。"]);
    else msgs.push(["calm", "ヒント無しで1文打ちきると、その文にランプがつきます。ついたランプは消えません。"]);
    if (stars.length) msgs.push(["good", "★ 3つのランプがそろった文：" + stars.length + "文"]);
    msgs.push(["calm", "自分の文のバーは、この回だけの表示です。残るのはランプです。"]);
    return msgs;
  }

  /* ---------- キーを受ける（typing.js と同じやり方。あちらは、回をやっていない間は何も受けない） ---------- */
  document.addEventListener("keydown", function (e) {
    if (!X || X.run.t.done) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Tab") { e.preventDefault(); useHint(); return; }
    if (e.isComposing || e.keyCode === 229 || e.key === "Process" || e.key === "Unidentified") return;
    if (X.mode === "kiku" && X.run.t.start === null) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) begin(); }
      return;
    }
    if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) replay(); return; }
    if (e.key === "Backspace") { e.preventDefault(); return; }
    if (e.key && e.key.length === 1) { e.preventDefault(); $("x_ime").classList.add("hide"); feed(e.key); }
  });
  var cap = $("xcap");
  cap.addEventListener("compositionstart", function () { composing = true; $("x_ime").classList.remove("hide"); });
  cap.addEventListener("compositionend", function (e) {
    composing = false;
    var v = C.norm(e.data || cap.value || ""); cap.value = "";
    if (/^[\x20-\x7e]+$/.test(v)) { $("x_ime").classList.add("hide"); feedText(v); }
  });
  cap.addEventListener("input", function () {
    if (composing) return;
    var v = cap.value; cap.value = "";
    if (v) feedText(v);
  });
  $("xstage").addEventListener("click", function () { if (X) cap.focus(); });
  $("x_go").addEventListener("click", begin);
  $("x_say").addEventListener("click", replay);
  $("x_hint").addEventListener("click", useHint);
  $("x_quit").addEventListener("click", quit);
  $("xr_home").addEventListener("click", goHome);

  /* ホームのボタン */
  $("kkStart").addEventListener("click", startCourseKiku);
  $("kkTest").addEventListener("click", function () { prime(); speak("Hello. Can you hear me?"); });
  $("kkRate").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-r]") : null; if (!b) return;
    var o = kload(); o.rate = b.getAttribute("data-r") === "slow" ? "slow" : "norm"; write(KKEY, o); rateBtns();
  });
  $("mnModes").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-mode]") : null;
    if (b && !b.disabled) startMine(b.getAttribute("data-mode"));
  });
  $("mnCandList").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-add]") : null; if (!b) return;
    var x = cands[Number(b.getAttribute("data-add"))]; if (!x) return;
    var s = mload(); M.add(s, x, nowISO(), { force: true }); write(MKEY, s); renderMine();
  });
  $("mnCandAll").addEventListener("click", function () {
    var s = mload(); cands.forEach(function (x) { M.add(s, x, nowISO(), { force: true }); }); write(MKEY, s); renderMine();
  });
  $("mnList").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-del]") : null; if (!b) return;
    var s = mload(), it = M.byId(s, b.getAttribute("data-del")); if (!it) return;
    var lamps = M.LAMPS.some(function (l) { return it.lamp[l]; });
    if (lamps && !window.confirm("「" + it.en + "」を、自分の文からはずします。この文のランプも消えます。")) return;
    M.remove(s, it.id); write(MKEY, s); renderMine();
  });
  $("mnAdd").addEventListener("click", function () {
    var en = $("mnEn").value, s = mload(), msg = $("mnMsg");
    var res = M.add(s, { en: en, ja: $("mnJa").value, src: "own", from: "" }, nowISO(), { force: true });
    if (res === "added") { write(MKEY, s); $("mnEn").value = ""; $("mnJa").value = ""; say(msg, "hint ok", "足しました：" + M.clean(en)); renderMine(); }
    else if (res === "dup") say(msg, "hint", "その文は、もう入っています。");
    else if (res === "full") say(msg, "hint", "いまは " + M.RULES.MAX_ITEMS + " 文まで入ります。ランプがそろった文をはずすと、足せます。");
    else say(msg, "hint", "半角の英字で、" + M.RULES.MAX_LEN + "文字までの英文を入れてください（日本語入力のままだと入りません）。");
  });
  $("mnEn").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("mnAdd").click(); } });

  window.TypingExtra = { renderHome: renderHome, stumbles: stumbles };
  renderHome();
})();
