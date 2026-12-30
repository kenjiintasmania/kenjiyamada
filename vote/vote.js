/* vote/vote.js ─ ディベート投票（生徒の投票ページ index.html と、先生の結果ページ result.html が共通で使う）
 *
 * 去年のスプレッドシート「ディベート＆自学シート」の投票（タブ 4️⃣PvsP）をアプリにしたもの。
 * 聞いている生徒が、10の観点ごとに「賛成派がよかった／いい勝負／反対派がよかった」をえらんで送る。
 *   送り先：成績ブックのタブ「ディベート投票」（score_gas の kind:"vote"・jigaku-31〜）。1人・1試合で1行。
 *   同じ日・同じ試合をもう一度送ると、その行が書きかわる（投票しなおし）。名前は送らない。
 *   集計は action:"voteresult"（先生の合言葉が要る）。
 * ★観点の順番は GAS の VOTE_ITEMS と同じにすること（送るのは a／b／t の並びだけなので、ずれると列がずれる）。
 */
(function () {
  "use strict";
  var GAS_URL = "";   // 送信先は assets/school.js（導入先ごとの設定）から。SITE.gasFor が返す
  var ITEMS = [
    { role: "ディベーター", t: "声が大きい", e: "Loud voice" },
    { role: "ディベーター", t: "英語がスムーズ", e: "Smooth English" },
    { role: "ディベーター", t: "ジェスチャーをしている", e: "Uses gestures" },
    { role: "スライダー", t: "文字が大きい", e: "Big letters" },
    { role: "スライダー", t: "データが見やすい", e: "Data is easy to see" },
    { role: "リサーチャー", t: "データ（理由）が多い", e: "Many reasons (data)" },
    { role: "リサーチャー", t: "データ（理由）に納得できる", e: "Convincing reasons (data)" },
    { role: "チーム全体", t: "前半戦（主張）に納得できた", e: "First half (opinions) was convincing" },
    { role: "チーム全体", t: "後半戦（反論）がいいところをついている", e: "Second half (rebuttals) made good points" },
    { role: "チーム全体", t: "相手の反論に言い返せている", e: "Answered the other team's rebuttals" }
  ];
  /* ページごとの設定（2026-12-22〜）。happyo.html（スライドなし・発表のみ）は skipRoles でスライダーとリサーチャーを出さない。
     出さない観点は空のまま送る（受け側は空を数えない）ので、送る並びと GAS の列は10のまま変わらない。 */
  /* 結果ページは英語と日本語を並べて書く（2026-12-22〜）。投票ページは日本語のまま。 */
  var ROLE_EN = { "ディベーター": "Debater", "スライダー": "Slide maker", "リサーチャー": "Researcher", "チーム全体": "Whole team" };
  function bi(en, ja) { return '<span class="bi"><span class="en">' + esc(en) + '</span><span class="ja">' + esc(ja) + "</span></span>"; }
  var CFG = window.VOTE_CFG || {}, SKIP = CFG.skipRoles || [];
  function shown(i) { return SKIP.indexOf(ITEMS[i].role) < 0; }
  var SHOWN = ITEMS.filter(function (it, i) { return shown(i); }).length;
  var MATCHES = 12;
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ident(k) { try { return String(localStorage.getItem("mado_" + k) || "").trim(); } catch (e) { return ""; } }
  function identSet(k, v) { try { localStorage.setItem("mado_" + k, v); } catch (e) {} }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function post(obj) {
    var url = GAS_URL; if (window.SITE) url = SITE.gasFor("summary", url);
    if (!url) return Promise.reject(new Error("__NOURL__"));
    if (window.SITE) SITE.tag(obj);
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj) })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error("__HTML__"); } });
  }
  function matchOptions(sel, cur, both) {
    var h = ""; for (var i = 1; i <= MATCHES; i++) h += '<option value="' + i + '"' + (i === cur ? " selected" : "") + ">" + (both ? "Match " + i + "　" : "") + "第" + i + "試合</option>";
    sel.innerHTML = h;
  }

  /* ================= 生徒：投票 ================= */
  function initVote() {
    var KEY = "vote_v1", v = [], box = $("v_items"), msg = $("v_msg"), btn = $("v_send");
    function store() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
    function keep(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
    function slot() { return today() + "|" + $("v_cls").value + "|" + $("v_match").value; }
    function say(cls, html) { msg.className = "msg show " + cls; msg.innerHTML = html; }

    $("v_cls").value = ident("year"); $("v_num").value = han(ident("num"));
    var st = store(); if (st.day !== today()) { st = { day: today(), match: 1, votes: {} }; keep(st); }
    matchOptions($("v_match"), st.match || 1);
    $("v_cls").addEventListener("change", function () { identSet("year", this.value); load(); });
    $("v_num").addEventListener("input", function () { this.value = han(this.value); identSet("num", this.value); });
    $("v_match").addEventListener("change", function () { var s = store(); s.match = Number(this.value); keep(s); load(); });

    // 観点のならび（役割ごとに見出し）
    var h = "", role = "";
    ITEMS.forEach(function (it, i) {
      if (!shown(i)) return;
      if (it.role !== role) { role = it.role; h += '<div class="role">' + esc(role) + "</div>"; }
      h += '<div class="item" data-i="' + i + '"><div class="q">' + esc(it.t) + '</div><div class="pick">' +
        '<button type="button" class="a" data-v="a">賛成</button><button type="button" class="t" data-v="t">いい勝負</button><button type="button" class="b" data-v="b">反対</button></div></div>';
    });
    box.innerHTML = h;
    box.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("button[data-v]") : null; if (!b) return;
      var i = Number(b.parentNode.parentNode.getAttribute("data-i"));
      v[i] = (v[i] === b.getAttribute("data-v")) ? "" : b.getAttribute("data-v");   // もう一度おすと取り消し
      paint(); msg.className = "msg";
    });
    function paint() {
      var a = 0, b = 0, t = 0;
      Array.prototype.forEach.call(box.querySelectorAll(".item"), function (el) {
        var i = Number(el.getAttribute("data-i"));
        Array.prototype.forEach.call(el.querySelectorAll("button"), function (x) { x.classList.toggle("on", x.getAttribute("data-v") === v[i]); });
        if (v[i] === "a") a++; else if (v[i] === "b") b++; else if (v[i] === "t") t++;
      });
      var left = SHOWN - a - b - t;
      $("v_count").innerHTML = '<span class="ca">賛成 <b>' + a + '</b></span><span class="ct">いい勝負 <b>' + t + '</b></span><span class="cb">反対 <b>' + b + "</b></span>" +
        (left ? '<span class="left">のこり ' + left + "</span>" : "");
      return { a: a, b: b, t: t, left: left };
    }
    // その試合に、きょう この端末で送った票があれば、えらんだ状態にもどす
    function load() {
      var s = store(), old = (s.votes || {})[slot()];
      v = old ? old.slice() : [];
      $("v_sent").textContent = old ? "この試合は投票ずみです。えらび直して送ると、書きかわります。" : "";
      btn.textContent = old ? "投票しなおす" : "投票する"; btn.disabled = false;
      msg.className = "msg"; paint();
    }
    load();

    btn.addEventListener("click", function () {
      var cls = $("v_cls").value, num = han($("v_num").value), match = Number($("v_match").value), c = paint();
      if (!cls || !num) return say("ng", "学年と番号を入れてね。");
      if (c.a + c.b + c.t === 0) return say("ng", "1つはえらんでから送ろう。");
      var send = [], mySlot = slot(); for (var i = 0; i < ITEMS.length; i++) send.push(shown(i) ? (v[i] || "") : "");
      btn.disabled = true; say("", "送っています…");
      post({ kind: "vote", cls: cls, num: num, match: match, v: send })
        .then(function (j) {
          if (j && j.result === "ok") {
            var s = store(); s.votes = s.votes || {}; s.votes[mySlot] = send; keep(s);
            if (window.DayLog) window.DayLog.once("vote", mySlot + "|" + num);   // この7日間の数：1試合の投票＝1問（投票しなおしは数えない）
            say("ok", "第" + match + "試合に投票しました ✓　賛成 " + j.a + "・いい勝負 " + j.t + "・反対 " + j.b +
              (j.updated ? "（前の投票を書きかえました）" : "") + (c.left ? "<br>えらんでいない観点が " + c.left + " つあります。あとから足して、もう一度送れます。" : ""));
            $("v_sent").textContent = "この試合は投票ずみです。えらび直して送ると、書きかわります。";
            btn.textContent = "投票しなおす"; $("v_next").classList.remove("hide");
          } else if (j && /kind/.test(String(j.message || ""))) say("ng", "先生のサーバーが、まだ投票に対応していません（先生に伝えてね）。");
          else say("ng", esc((j && j.message) || "送れませんでした。もう一度おしてね。"));
        })
        .catch(function () { say("ng", "送れませんでした。電波をたしかめて、もう一度おしてね。"); })
        .then(function () { btn.disabled = false; });
    });
    $("v_next").addEventListener("click", function () {
      var m = Math.min(MATCHES, Number($("v_match").value) + 1);
      $("v_match").value = String(m); var s = store(); s.match = m; keep(s);
      this.classList.add("hide"); load(); window.scrollTo(0, 0);
    });
  }

  /* ================= 先生：結果 ================= */
  function initResult() {
    var pin = $("r_pin"), msg = $("r_msg"), timer = null, busy = false, lastData = null;
    try { var saved = localStorage.getItem("admin_pin"); if (saved) pin.value = saved; } catch (e) {}
    pin.addEventListener("input", function () { try { localStorage.setItem("admin_pin", pin.value); } catch (e) {} });
    $("r_cls").value = ident("year") || "2";
    matchOptions($("r_match"), 1, true);
    // 日付えらび（2026-12-14〜）：はじめは、きょう（この端末の日付）。前の日をえらぶと、その日の票を集計する。
    function today() { var n = new Date(), p2 = function (x) { return (x < 10 ? "0" : "") + x; }; return n.getFullYear() + "-" + p2(n.getMonth() + 1) + "-" + p2(n.getDate()); }
    var dateEl = $("r_date"); dateEl.value = today(); dateEl.max = today();
    function pickedDate() { return /^\d{4}-\d{2}-\d{2}$/.test(dateEl.value) ? dateEl.value : today(); }
    function say(cls, t) { msg.className = "msg" + (t ? " show " + cls : ""); msg.textContent = t || ""; }
    function bar(a, b, t) {
      var n = a + b + t; if (!n) return '<div class="bar empty"></div>';
      function seg(c, x) { return x ? '<i class="' + c + '" style="flex:' + x + '">' + x + "</i>" : ""; }
      return '<div class="bar">' + seg("a", a) + seg("t", t) + seg("b", b) + "</div>";
    }
    function render() {
      var d = lastData, box = $("r_box"); if (!d) return;
      var key = String(Number($("r_match").value)), m = (d.matches || {})[key];
      var keys = Object.keys(d.matches || {}).sort(function (x, y) { return x - y; });
      var h = "";
      if (!m) h += '<p class="none">No votes yet for Match ' + esc(key) + ".　第" + esc(key) + "試合の票は、まだありません。</p>";
      else {
        var win = m.a > m.b ? bi("Agree side wins", "賛成派の勝ち") : m.b > m.a ? bi("Disagree side wins", "反対派の勝ち") : bi("Draw", "引き分け");
        h += '<div class="score"><div class="side a"><small>' + bi("Agree", "賛成派") + '</small><b>' + m.a + '</b></div><div class="mid"><span class="win ' + (m.a > m.b ? "a" : m.b > m.a ? "b" : "t") + '">' + win +
          "</span><small>" + bi("Voters", "投票") + " " + m.n + "　／　" + bi("Close", "いい勝負") + " " + m.t + '</small></div><div class="side b"><small>' + bi("Disagree", "反対派") + '</small><b>' + m.b + "</b></div></div>";
        // 票が1つも無い役割（発表のみの試合のスライダー・リサーチャー）は、行を出さない
        var role = "", votes = {};
        ITEMS.forEach(function (it, i) { var x = m.items[i] || [0, 0, 0]; votes[it.role] = (votes[it.role] || 0) + x[0] + x[1] + x[2]; });
        ITEMS.forEach(function (it, i) {
          var x = m.items[i] || [0, 0, 0];
          if (!votes[it.role]) return;
          if (it.role !== role) { role = it.role; h += '<div class="role">' + bi(ROLE_EN[role] || "", role) + "</div>"; }
          h += '<div class="rrow"><div class="q">' + bi(it.e, it.t) + "</div>" + bar(x[0], x[1], x[2]) + "</div>";
        });
        h += '<p class="legend"><i class="a"></i>' + bi("Agree was better", "賛成が◯") + '　<i class="t"></i>' + bi("Close", "いい勝負") + '　<i class="b"></i>' + bi("Disagree was better", "反対が◯") + "</p>";
      }
      if (keys.length) {
        h += '<div class="role">' + (d.date && d.date !== today() ? bi("Matches on " + d.date, d.date + " の試合") : bi("Today's matches", "きょうの試合")) + '</div><table class="all"><thead><tr><th>' + bi("Match", "試合") + "</th><th>" + bi("Agree", "賛成") + "</th><th>" + bi("Disagree", "反対") + "</th><th>" + bi("Close", "いい勝負") + "</th><th>" + bi("Voters", "投票") + "</th></tr></thead><tbody>";
        keys.forEach(function (k) { var x = d.matches[k];
          h += "<tr" + (k === key ? ' class="cur"' : "") + "><td>" + bi("Match " + k, "第" + k + "試合") + '</td><td class="a">' + x.a + '</td><td class="b">' + x.b + "</td><td>" + x.t + "</td><td>" + x.n + "</td></tr>"; });
        h += "</tbody></table>";
      }
      box.innerHTML = h;
    }
    function fetchNow(quiet) {
      if (busy) return;
      busy = true; if (!quiet) say("", "Loading…　読みこんでいます…");
      post({ action: "voteresult", kind: "admin", pin: pin.value.trim(), cls: $("r_cls").value, date: pickedDate() })
        .then(function (j) {
          if (j && j.result === "ok" && j.matches) { lastData = j; render(); say("ok", "Updated 更新 " + new Date().toLocaleTimeString("ja-JP") + "（" + j.date + "・Grade " + j.cls + "　" + j.cls + "年）"); }
          else if (j && /kind/.test(String(j.message || ""))) { stop(); say("ng", "サーバーがまだ投票に対応していません（tools/score_gas.gs を貼って、新バージョンで再デプロイしてください）。"); }
          else if (j && /合言葉|PIN/.test(String(j.message || ""))) {   // 受け側が前の版（合言葉が要る版）のあいだだけ、合言葉の欄を出す
            stop(); $("r_pinbox").classList.remove("hide");
            say("ng", pin.value.trim() ? "合言葉が違います。" : "サーバーが前の版なので、今回は先生の合言葉を入れてください（tools/score_gas.gs を貼って再デプロイすると、合言葉なしで見られます）。"); }
          else { stop(); say("ng", (j && j.message) || "Could not load.　読めませんでした。"); }
        })
        .catch(function () { say("ng", "Could not load. Check your connection.　読めませんでした。電波をたしかめてください。"); })
        .then(function () { busy = false; });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }   // 読めないあいだは自動更新を止める（チェックは残す。次に「結果を見る」を押すと再開）
    function auto() { if (timer) clearInterval(timer); timer = null; if ($("r_auto").checked && pickedDate() === today()) timer = setInterval(function () { fetchNow(true); }, 10000); }
    $("r_go").addEventListener("click", function () { fetchNow(false); auto(); });
    $("r_auto").addEventListener("change", auto);
    $("r_match").addEventListener("change", render);
    $("r_cls").addEventListener("change", function () { lastData = null; $("r_box").innerHTML = ""; fetchNow(false); auto(); });
    dateEl.addEventListener("change", function () { lastData = null; $("r_box").innerHTML = ""; fetchNow(false); auto(); });   // 前の日は自動更新しない（票が増えないので）
  }

  window.Vote = { ITEMS: ITEMS };
  function init() { if ($("v_items")) initVote(); if ($("r_box")) initResult(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
