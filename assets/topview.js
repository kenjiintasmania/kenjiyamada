/* assets/topview.js ─ トップ画面の4つの表示を、入口の表（assets/entries.js）から描く（2026-12-28）
 * ------------------------------------------------------------------
 * ここにあるのは「表 → HTML の文字列」にする関数だけ。画面には自分でさわらない（index.html が innerHTML に入れる）。
 * だから Node でそのまま試せる（tools/tests/top_entries.test.mjs）。
 *
 * ■ 4つの表示（切りかえは本人がえらぶ。えらんだ表示は端末がおぼえる＝index.html 側、キー top_view_v1）
 *   main  メイン表示       … 上におすすめと新しく入ったもの、下は 読む・聞く・書く・話す の4段＋土台（単語・文法）。
 *   level 難易度順         … 縦が級、横が4技能のマス目。「どの級でも」の行と、土台の行がつく。
 *   start まずはここから   … 入口を5つにしぼる。できた所に灯がつくだけ（点は出さない）。
 *   plan  おすすめ         … 診断（shindan/）をした人にだけ出る。「いまの出発点」の4本の棒と、今週の3つ。
 *
 * ■ 決まり
 *   ・どの表示でも、今までトップから入れたページにはぜんぶ入れる（start と plan は「ほかの入口」をたたんで下に置く）。
 *   ・端末の記録は読むだけ。ここからは何も書かない、どこにも送らない。
 *   ・減点はしない。灯は「ついた所」だけを出し、ついていない所を数えない。
 *
 * ctx … { hide:[school.js の hide], get:function(key){ 端末の記録（文字列）か null }, shindan: ShindanCore（あれば） }
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./entries.js"), require("./ruby.js"));
  else root.TopView = factory(root.TopEntries, root.Ruby);
})(typeof window !== "undefined" ? window : this, function (E, R) {
  "use strict";

  var VIEWS = [
    { id: "main", name: "メイン表示" },
    { id: "level", name: "難易度順", rb: "｜難易度順《なんいどじゅん》" },
    { id: "start", name: "まずはここから" },
    { id: "plan", name: "おすすめ表示" }
  ];
  var TABS_LABEL = "表示切り替え：";
  /* ルビ（ふりがな）。2026-12-28・先生の依頼「中学生には逆に読みにくい　ルビにして」「ひらがなばかりになるよりいい」。
     書き方と道具は assets/ruby.js（｜語《よみ》）。小1〜2より上の字が入る語（漢語・用語・名前）に、語ごと付ける（仮）。 */
  function rb(t) { return R.html(t); }
  var LEVEL_LEAD = "｜縦《たて》が｜級《きゅう》、｜横《よこ》が4つの｜技能《ぎのう》。やさしい｜段《だん》から、上へ。どの｜段《だん》から入ってもかまいません。";
  var SHINDAN_HREF = "shindan/index.html";

  /* 「記録が1つも無い端末」を見るためのキー。読むだけ。画面の設定（色・表示の切りかえ など）は入れない。 */
  var RECORD_KEYS = ["daylog_v1", "kaiwa_v1", "typing_v1", "bunki_v1", "bunki_iken_v1", "yomimono_v1", "yomimono_mimi_v1",
    "tango_v2", "challenge_v1", "dojo_v1", "mogi_best_v1", "gojun_v1", "jigaku_v1", "furikaeri_v1", "listening_v1", "tane_v1", "vote_v1",
    "mado_loop_stats_v1", "mado_loop_lasttest_v1", "mado_fullruns_v1", "mado_num", "mado_name", "shindan_v1"];

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function getter(ctx) { return (ctx && ctx.get) || function () { return null; }; }
  function json(ctx, key) { var t = getter(ctx)(key); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }
  function hideOf(ctx) { return ((ctx && ctx.hide) || []).map(String); }

  function hasAnyRecord(ctx) {
    var g = getter(ctx);
    for (var i = 0; i < RECORD_KEYS.length; i++) { var v = g(RECORD_KEYS[i]); if (v !== null && v !== undefined && v !== "") return true; }
    return false;
  }

  /* できた所の灯（まずはここから）。どれも端末の記録を読むだけ。条件は仮（先生の返事で変える所）。
     typing … コース1のどれかのフェイズを1回でも終えた ／ words … 単語アプリで1語でもクリアした
     bunki  … 第1分岐をクリアした ／ mimi7 … 7級の本を1冊「耳から読む」で最後まで聞いた ／ bamen … 場面で会話の記録が1つある */
  var LAMPS = {
    typing: function (ctx) { var o = json(ctx, "typing_v1"), b = o && o.c && o.c.c1 && o.c.c1.best; if (!b) return false;
      for (var k in b) if (b[k]) return true; return false; },
    words: function (ctx) { var o = json(ctx, "tango_v2"), c = o && o.cleared; if (!c) return false; for (var k in c) if (c[k]) return true; return false; },
    bunki: function (ctx) { var o = json(ctx, "bunki_v1"); return !!(o && o.c && o.c.s1); },
    mimi7: function (ctx) { var o = json(ctx, "yomimono_mimi_v1"), b = o && o.books; if (!b) return false;
      for (var k in b) if (/^7-/.test(k) && b[k] && b[k].at) return true; return false; },
    bamen: function (ctx) { var o = json(ctx, "kaiwa_v1"), l = o && o.list; if (!Array.isArray(l)) return false;
      for (var i = 0; i < l.length; i++) if (l[i] && l[i].mode === "bamen") return true; return false; }
  };
  function lamp(ctx, name) { try { return !!(LAMPS[name] && LAMPS[name](ctx)); } catch (e) { return false; } }

  function shindanResult(ctx) {
    var SC = ctx && ctx.shindan; if (!SC) return null;
    try { return SC.read(getter(ctx)("shindan_v1")); } catch (e) { return null; }
  }
  function hasPlan(ctx) { return !!shindanResult(ctx); }

  /* ---------- 部品 ---------- */
  function tile(e, o) {
    o = o || {};
    return '<a class="tile" data-id="' + esc(e.id) + '" href="' + esc(o.href || e.href) + '" style="--bar:' + esc(e.bar || "var(--accent)") + '">' +
      '<span class="em" aria-hidden="true">' + esc(e.e) + '</span><span class="tx"><b>' + esc(o.t || e.t) + '</b><small>' + esc(o.d || e.d) + '</small></span></a>';
  }
  function chip(e, o) {
    o = o || {};
    return '<a class="chip" data-id="' + esc(e.id) + '" href="' + esc(o.href || e.href) + '"><span aria-hidden="true">' + esc(e.e) + '</span> ' + (o.rb ? rb(o.t || e.t) : esc(o.t || e.t)) + '</a>';
  }
  /* 灯の列の言葉（2026-12-28・先生の依頼「未挑戦とか挑戦済みとかの方がまだ分かる」）。
     列の上に見出し「挑戦状況」、ついた灯の下に「挑戦済み」、ついていない灯の下に「未挑戦」。
     灯がつく条件は変えていない。数（何個中何個）は出さない。 */
  var LAMP_HEAD = "挑戦状況", LAMP_ON = "挑戦済み", LAMP_OFF = "未挑戦";
  /* まずはここから では、同じ言葉を ひらがな で出す（小学生も読む所。2026-12-28・先生の依頼）。おすすめ表示は漢字のまま。 */
  var LAMP_KID = { head: "｜挑戦《ちょうせん》｜状況《じょうきょう》", on: "｜挑戦済《ちょうせんず》み", off: "｜未挑戦《みちょうせん》" };
  function lampHead(kid) { return '<div class="steps-h' + (kid ? " kid" : "") + '" aria-hidden="true"><span>' + (kid ? rb(LAMP_KID.head) : LAMP_HEAD) + '</span></div>'; }
  function lampHtml(on, kid) {
    var t = kid ? (on ? LAMP_KID.on : LAMP_KID.off) : (on ? LAMP_ON : LAMP_OFF);
    return '<span class="lampbox' + (on ? " on" : "") + (kid ? " kid" : "") + '" role="img" aria-label="' + (kid ? R.plain(LAMP_KID.head) : LAMP_HEAD) + "：" + R.plain(t) + '"><span class="lamp' + (on ? " on" : "") + '" aria-hidden="true"></span><span class="lamp-t" aria-hidden="true">' + (kid ? rb(t) : t) + '</span></span>';
  }
  function myButtons(ctx) {
    return E.visible(hideOf(ctx)).filter(function (e) { return e.skill === "my"; }).map(function (e) {
      return '<a class="mypage" data-id="' + esc(e.id) + '" href="' + esc(e.href) + '"><span class="emoji">' + esc(e.e) + '</span><span>' + esc(e.t) + '<small>' + esc(e.d) + '</small></span></a>';
    }).join("");
  }
  /* ほかの入口（ぜんぶ）。しぼった表示（start・plan）の下に、たたんで置く。 */
  function allList(ctx) {
    var list = E.visible(hideOf(ctx)).filter(function (e) { return e.skill !== "my"; }), h = "";
    E.SKILLS.forEach(function (s) {
      var part = list.filter(function (e) { return e.skill === s.id; });
      if (!part.length) return;
      h += '<div class="all-row"><span class="all-h">' + esc(s.e + " " + s.name) + '</span>' + part.map(function (e) { return chip(e); }).join("") + '</div>';
    });
    return '<details class="all"><summary>ほかの入口（ぜんぶ）を見る</summary>' + h + '</details>';
  }
  /* 診断への入口（どの表示にも1つ出す）。 */
  function shindanLink(ctx, kid) {
    var done = hasPlan(ctx);
    /* まずはここから では、小1〜2の漢字はそのまま、漢語はルビ、やさしい言葉は ひらがな。行き先は同じ。 */
    if (kid) return '<a class="diag" href="' + SHINDAN_HREF + '"><span aria-hidden="true">🧪</span> ' +
      rb(done ? "｜診断《しんだん》しなおす（10分）" : "｜診断《しんだん》モード（10分）") + '<small>' +
      rb(done ? "いまの ｜出発点《しゅっぱつてん》を、もう いちど たしかめる" : "4つの みじかい ｜練習《れんしゅう》で 「いまの ｜出発点《しゅっぱつてん》」を 見て、今週の 3つを 出す。｜結果《けっか》は この ｜端末《たんまつ》だけ") + '</small></a>';
    return '<a class="diag" href="' + SHINDAN_HREF + '"><span aria-hidden="true">🧪</span> ' +
      (done ? "診断しなおす（10分）" : "診断モード（10分）") + '<small>' +
      (done ? "いまの出発点を、もう一度たしかめる" : "4つの短い練習で「いまの出発点」を見て、今週の3つを出す。結果はこの端末だけ") + '</small></a>';
  }

  /* ---------- 表示の切りかえボタン ---------- */
  function tabs(ctx, cur) {
    var plan = hasPlan(ctx);
    /* 頭に「表示切り替え：」を置く（2026-12-28・先生の依頼「ここが表示切り替えだと認識できなかった」）。
       「表示」という言葉が、頭と「メイン表示」の2回は見える形にする。 */
    return '<span class="vt-h" id="viewTabsH">' + TABS_LABEL + '</span>' + VIEWS.filter(function (v) { return v.id !== "plan" || plan; }).map(function (v) {
      /* ルビのあるボタンは、読み上げが二重にならないよう aria-label に名前を入れる。 */
      return '<button type="button" data-view-go="' + v.id + '" aria-pressed="' + (v.id === cur ? "true" : "false") + '"' + (v.rb ? ' class="has-rb" aria-label="' + esc(v.name) + '"' : "") + '>' + (v.rb ? rb(v.rb) : esc(v.name)) + '</button>';
    }).join("");
  }
  /* えらんだ表示が出せないとき（診断していないのに plan など）は main にする。 */
  function pick(ctx, want) {
    var ok = VIEWS.some(function (v) { return v.id === want; });
    if (!ok) return "main";
    if (want === "plan" && !hasPlan(ctx)) return "main";
    return want;
  }

  /* ---------- メイン表示 ---------- */
  /* 上の段（見出しのすぐ下・「この7日間」の上）：はじめての人への入口、おすすめ、新しく入ったもの。メイン表示のときに出す（まずはここから では、ひとことだけ）。 */
  function top(ctx, view) {
    var v = pick(ctx, view);
    /* まずはここから：「この7日間」を出さないかわりに、ここに ひとこと を置く。 */
    if (v === "start") return '<div class="startbox"><b>🌱 まずはここから</b><span>' + rb("この5つを、上から ｜順番《じゅんばん》に。1つ ｜挑戦《ちょうせん》する たびに、右の 「｜挑戦状況《ちょうせんじょうきょう》」の あかりが ついて、「｜挑戦済《ちょうせんず》み」に なります。点は つきません。") + '</span></div>';
    if (v !== "main") return "";
    var list = E.visible(hideOf(ctx)), h = "";
    if (!hasAnyRecord(ctx)) {
      h += '<button type="button" class="first" data-view-go="start"><span class="f-tag">はじめての人は</span><b>ここから ▶</b>' +
        '<small>入口を5つにしぼった「まずはここから」をひらく</small></button>';
    }
    var tr = list.filter(function (e) { return e.trend; })[0];
    if (tr) {
      h += '<a class="trend" data-id="' + esc(tr.id) + '" href="' + esc(tr.href) + '"><span class="tr-tag">🔥 おすすめ</span>' +
        '<span class="tr-main"><b>' + esc(tr.e + " " + tr.t) + '</b><small>いま人気。' + esc(tr.d) + '</small></span>' +
        '<span class="tr-my" id="trendMy"></span><span class="tr-go">はじめる ▶</span></a>';
    }
    var nw = E.newest(list.filter(function (e) { return !e.trend && e.skill !== "my"; }), 6);
    if (nw.length) h += '<div class="newrow"><span class="nr-h">🆕 新しく入ったもの</span>' + nw.map(function (e) { return chip(e); }).join("") + '</div>';
    return h;
  }
  function main(ctx) {
    var hide = hideOf(ctx), list = E.visible(hide), h = "";
    E.SKILLS.forEach(function (s) {
      var part = [];
      list.forEach(function (e) {
        if (e.skill === s.id) part.push(tile(e));
        (e.also || []).forEach(function (a) { if (a.skill === s.id) part.push(tile(e, a)); });
      });
      if (!part.length) return;
      h += '<section class="sec" data-skill="' + s.id + '" style="--bar:' + s.bar + '"><h2 class="sec-h"><b>' + esc(s.e + " " + s.name) + '</b><span>' + esc(s.lead) + '</span></h2>' +
        '<div class="tiles">' + part.join("") + '</div></section>';
    });
    h += '<div class="foot-row">' + shindanLink(ctx) + '</div>';
    return h;
  }

  /* ---------- 難易度順 ---------- */
  function cellsFor(list, lv, kid) {
    /* kid … 小学生も読む行（7級・6級）。入口の名前を ひらがな多め（kt）で出す。行き先は同じ。 */
    /* lv … 級のしるし。null なら「どの級でも」の行。返り値は { read:[html…], listen:[…], write:[…], speak:[…], base:[…] } */
    var out = { read: [], listen: [], write: [], speak: [], base: [] };
    list.forEach(function (e) {
      if (e.skill === "my") return;
      var on = lv ? E.inLevel(e, lv) : e.lv === "any";
      if (!on) return;
      var href = E.hrefFor(e, lv);
      if (out[e.skill]) out[e.skill].push(chip(e, { href: href, t: kid ? (e.kt || e.t) : e.t, rb: kid }));
      if (lv) (e.lvCols || []).forEach(function (c) { if (out[c.skill]) out[c.skill].push(chip(e, { href: href, t: kid ? (c.kt || c.t) : c.t, rb: kid })); });
      else (e.also || []).forEach(function (a) { if (e.lv === "any" && out[a.skill]) out[a.skill].push(chip(e, { t: a.t })); });
    });
    return out;
  }
  function level(ctx) {
    var list = E.visible(hideOf(ctx)), four = E.SKILLS.filter(function (s) { return E.FOUR.indexOf(s.id) >= 0; });
    var h = '<p class="v-lead lv-lead">' + rb(LEVEL_LEAD) + '</p><div class="lvgrid" role="table" aria-label="難易度順の入口">';
    h += '<div class="lv-row lv-head" role="row"><div class="lvn" role="columnheader"></div>' + four.map(function (s) {
      return '<div class="lvc hd" role="columnheader">' + esc(s.e + " " + s.name) + '</div>'; }).join("") + '</div>';
    function row(name, sub, cells, cls) {
      /* 7級・6級の行（lv-kid）は、ルビの書き方（｜語《よみ》）が入るので rb() を通す。 */
      var r = '<div class="lv-row' + (cls ? " " + cls : "") + '" role="row"><div class="lvn" role="rowheader"><b>' + (cls ? rb(name) : esc(name)) + '</b><small>' + (cls ? rb(sub) : esc(sub)) + '</small></div>';
      four.forEach(function (s) {
        r += '<div class="lvc" role="cell" data-sk="' + esc(s.name) + '"' + (cells[s.id].length ? "" : ' data-empty="1"') + '>' + cells[s.id].join("") + '</div>';
      });
      return r + '</div>';
    }
    E.LEVELS.forEach(function (L) { h += row(L.kid ? (L.kname || L.name) : L.name, L.kid ? (L.ksub || L.sub) : L.sub, cellsFor(list, L.id, !!L.kid), L.kid ? "lv-kid" : ""); });
    var any = cellsFor(list, null);
    h += row("どの級でも", "いつでも使える", any, "lv-any");
    h += '</div>';
    if (any.base.length) h += '<div class="lv-base"><span class="all-h">🧱 土台（単語・文法）・どの級でも</span>' + any.base.join("") + '</div>';
    h += '<div class="foot-row">' + shindanLink(ctx) + '</div>';
    return h;
  }

  /* ---------- まずはここから ---------- */
  function start(ctx) {
    var hide = hideOf(ctx), n = 0;
    var h = lampHead(true) + '<ol class="steps">';
    E.START.forEach(function (s) {
      var e = E.byId(s.id); if (!e || !E.shown(e, hide)) return;
      n++;
      h += '<li class="step"><a data-id="' + esc(e.id) + '" href="' + esc(s.href || e.href) + '"><span class="no">' + n + '</span>' +
        '<span class="tx"><b>' + esc(e.e) + " " + rb(s.t) + '</b><small>' + rb(s.d) + '</small></span>' + lampHtml(lamp(ctx, s.lamp), true) + '</a></li>';
    });
    h += '</ol><p class="v-note">' + rb("5つとも 「｜挑戦済《ちょうせんず》み」に なったら、上の ボタンで ｜表示《ひょうじ》を 切りかえて、すきな ところへ。") + '</p>';
    h += '<div class="foot-row">' + shindanLink(ctx, true) + '</div>' + allList(ctx);
    return h;
  }

  /* ---------- おすすめ（診断した人にだけ） ---------- */
  function plan(ctx) {
    var SC = ctx && ctx.shindan, res = shindanResult(ctx);
    if (!SC || !res) return '<p class="v-lead">まだ診断をしていません。</p><div class="foot-row">' + shindanLink(ctx) + '</div>' + allList(ctx);
    var bars = SC.bars(res), items = SC.plan(res, hideOf(ctx)), seen = SC.seen(res, ctx.now), h = "";
    h += '<p class="v-lead">いまの出発点（' + esc(SC.dateJa(res.at)) + ' に見たもの）。この端末にだけ置いてあります。先生には送りません。</p>';
    h += '<div class="bars">' + bars.map(function (b) {
      return '<div class="bar-row"><span class="bn">' + esc(b.name) + '</span><span class="bt"><i style="width:' + Math.max(0, Math.min(100, Math.round(b.pct))) + '%"></i></span><span class="bl">' + esc(b.label) + '</span></div>';
    }).join("") + '</div>';
    h += '<h2 class="sec-h plan-h"><b>📌 今週の3つ</b><span>上から順に。ひらいた所が「挑戦済み」になります</span></h2>' + lampHead() + '<ol class="steps">';
    items.forEach(function (it, i) {
      var e = E.byId(it.id) || { id: it.id, e: "" };
      h += '<li class="step"><a data-id="' + esc(e.id) + '" data-plan="' + esc(it.k) + '" href="' + esc(it.href) + '"><span class="no">' + (i + 1) + '</span>' +
        '<span class="tx"><em class="kind ' + (it.kind === "strong" ? "k-strong" : "k-grow") + '">' + (it.kind === "strong" ? "得意を1段上で" : "次にのびる所") + '</em>' +
        '<b>' + esc((e.e ? e.e + " " : "") + it.t) + '</b><small>' + esc(it.d) + '</small></span>' + lampHtml(!!seen[it.k]) + '</a></li>';
    });
    h += '</ol><p class="v-note">週がかわると、「挑戦状況」は新しい週のぶんになります。出発点を見なおしたいときは、もう一度 診断を。</p>';
    h += '<div class="foot-row">' + shindanLink(ctx) + '</div>' + allList(ctx);
    return h;
  }

  var RENDER = { main: main, level: level, start: start, plan: plan };
  function render(ctx, view) { return RENDER[pick(ctx, view)](ctx); }

  return { VIEWS: VIEWS, RECORD_KEYS: RECORD_KEYS, LAMPS: LAMPS, hasAnyRecord: hasAnyRecord, lamp: lamp, hasPlan: hasPlan,
    tabs: tabs, pick: pick, top: top, main: main, level: level, start: start, plan: plan, render: render, myButtons: myButtons, allList: allList };
});
