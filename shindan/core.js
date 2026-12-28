/* shindan/core.js ─ 診断モードの決まり（画面を持たない部分）　2026-12-28
 * ------------------------------------------------------------------
 * 画面（shindan/index.html）、トップ画面の「おすすめ」表示（assets/topview.js）、テスト（tools/tests/shindan_core.test.mjs）から使う。
 *
 * ■ 先生が決めたこと（2026-12-28）
 *   ・診断は、英検のクイックに 速さ1分・「＝ か V か」10問・耳の2択1冊 を足した4つ。10分で終わる量。
 *   ・結果は4本の棒。「いまの出発点」として、この端末にだけ置く（キー shindan_v1）。
 *     推定級としてはあつかわない。先生にも送らない（GAS には何も送らない）。
 *   ・おすすめカリキュラムは「今週の3つ」を順に出す。言葉は「次にのびる所」。
 *   ・減点方式は使わない。できた数だけを出し、できなかった数は出さない。
 *
 * ■ 仮の値（先生の返事で変える所。RULES にまとめてある）
 *   ・読む・ことば … 英検アプリの増量ぶん（eiken/data/bank2.js）の「単語」「文法」の4択から、2問ずつ4回（合計8問＝クイックと同じ数）。
 *     2問とも合ったら1つ上の段へ、2問ともちがったら1つ下の段へ、1問なら同じ段。最後にいる段が「出発点の段」。
 *     最初の段は、はじめにえらんだ学年のめやす（START）。
 *   ・打つはやさ … タイピングのコース1を見たまま1分。数えかたはタイピングと同じ（typing/core.js）。棒は 60 でいっぱい。
 *   ・＝ か V か … コース1のお題（主語を落とした日本語）から10問（＝ と V を5問ずつ）。1回えらんだら次へ。
 *   ・耳でつかむ … 読み物の本だなの、出発点の段の1冊目の「耳から読む」の、はじめの8問。記録（yomimono_mimi_v1）にはさわらない。
 *   ・今週の3つ … 4本のうち、のびしろの大きい2つを「次にのびる所」、いちばん進んでいる1つを「得意を1段上で」。
 *     くらべる数は、読む＝8問のうち合った割合／打つ＝40 を1とした速さ／＝かV＝合った割合／耳＝合った割合。同じなら ＝かV・打つ・耳・読む の順。
 *   ・灯 … 今週の3つは、ひらいた所に灯がつく。週（月曜はじまり）がかわると、灯は新しい週のぶんになる。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ShindanCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var KEY = "shindan_v1";
  var RULES = {
    READ_ROUNDS: 4,     // 仮：読む・ことば は 2問×4回
    READ_PER: 2,
    TYPE_MS: 60000,     // 打つのは1分
    WPM_BAR: 60,        // 棒がいっぱいになる速さ（タイピングの WPM_MAX と同じ）
    WPM_REF: 40,        // 仮：今週の3つをえらぶときに 1 とみなす速さ
    FRAME_N: 10,        // ＝ か V か は10問
    EAR_N: 8            // 仮：耳の2択は、はじめの8問
  };

  /* 段（読み物の本だな・トップの難易度順と同じならび）。bank＝英検アプリの問題のしるし。 */
  var LEVELS = [
    { id: "7", name: "7級", bank: "7" }, { id: "6", name: "6級", bank: "6" }, { id: "5", name: "5級", bank: "5" },
    { id: "4", name: "4級", bank: "4" }, { id: "3", name: "3級", bank: "3" }, { id: "p2", name: "準2級", bank: "pre2" },
    { id: "p2p", name: "準2級プラス", bank: "pre2plus" }, { id: "2", name: "2級", bank: "2" }
  ];
  /* はじめにえらぶ学年のめやす → 最初の段。 */
  var START = [
    { id: "7", t: "小学生・英語ははじめて" }, { id: "5", t: "中学1年" }, { id: "4", t: "中学2年" },
    { id: "3", t: "中学3年" }, { id: "p2", t: "高校生から上" }
  ];
  var PARTS = [
    { id: "read", name: "読む・ことば" }, { id: "type", name: "打つはやさ" },
    { id: "frame", name: "＝ か V か" }, { id: "ear", name: "耳でつかむ" }
  ];

  function lvIndex(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return i; return -1; }
  function lvName(id) { var i = lvIndex(id); return i < 0 ? "" : LEVELS[i].name; }
  function clampLv(i) { return Math.max(0, Math.min(LEVELS.length - 1, i)); }
  function shuffle(a, rnd) { a = a.slice(); rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- 読む・ことば（段をのぼる8問） ---------- */
  function ladder(startId) {
    var i = lvIndex(startId); if (i < 0) i = lvIndex("5");
    return { lv: i, round: 0, inRound: 0, okRound: 0, ok: 0, n: 0, used: {}, done: false, path: [LEVELS[i].id] };
  }
  /* その段の問題を1つえらぶ（単語と文法の4択だけ。同じ問題は出さない）。bank＝EIKEN_BANK2.BANK。無ければ null。 */
  function ladderNext(st, bank, rnd) {
    if (st.done) return null;
    var L = LEVELS[st.lv], g = (bank || {})[L.bank] || {}, pool = [];
    ["vocab", "grammar"].forEach(function (genre) {
      (g[genre] || []).forEach(function (q, k) {
        var id = L.bank + "/" + genre + "/" + k;
        if (q && q.t === "mc" && Array.isArray(q.ch) && q.ch.length >= 2 && !q.p && !st.used[id]) pool.push({ id: id, q: q });
      });
    });
    if (!pool.length) return null;
    var p = shuffle(pool, rnd)[0];
    st.used[p.id] = 1;
    var right = p.q.ch[p.q.a || 0];
    return { id: p.id, lv: L.id, en: p.q.en || "", q: p.q.q || "", ch: shuffle(p.q.ch, rnd), right: right };
  }
  /* 答えを1つ受ける。2問ごとに段を動かす。 */
  function ladderAnswer(st, right) {
    if (st.done) return st;
    st.n++; st.inRound++;
    if (right) { st.ok++; st.okRound++; }
    if (st.inRound >= RULES.READ_PER) {
      if (st.okRound >= RULES.READ_PER) st.lv = clampLv(st.lv + 1);
      else if (st.okRound === 0) st.lv = clampLv(st.lv - 1);
      st.round++; st.inRound = 0; st.okRound = 0; st.path.push(LEVELS[st.lv].id);
      if (st.round >= RULES.READ_ROUNDS) st.done = true;
    }
    return st;
  }
  function ladderResult(st) { return { lv: LEVELS[st.lv].id, ok: st.ok, n: st.n }; }

  /* ---------- ＝ か V か（10問） ---------- */
  /* sentences＝タイピングのコース（odai・frame・en）。＝ と V を半分ずつ、まぜて返す。 */
  function frameItems(sentences, rnd) {
    var eq = [], v = [];
    (sentences || []).forEach(function (s) { if (!s || !s.odai) return; if (s.frame === "eq") eq.push(s); else if (s.frame === "v") v.push(s); });
    var half = Math.floor(RULES.FRAME_N / 2);
    var a = shuffle(eq, rnd).slice(0, half), b = shuffle(v, rnd).slice(0, RULES.FRAME_N - a.length);
    return shuffle(a.concat(b), rnd).map(function (s) { return { odai: s.odai, en: s.en, frame: s.frame }; });
  }

  /* ---------- 結果（端末に置く形） ---------- */
  /* parts＝{ start, read:{lv,ok,n}|null, type:{wpm,acc,chars}|null, frame:{ok,n}|null, ear:{lv,ok,n}|null }。とばした所は null。 */
  function make(parts, now) {
    function num(x) { return typeof x === "number" && isFinite(x) && x >= 0 ? x : 0; }
    var r = { v: 1, at: +now || 0, start: lvIndex(parts.start) >= 0 ? parts.start : "5", read: null, type: null, frame: null, ear: null, week: null };
    if (parts.read && lvIndex(parts.read.lv) >= 0) r.read = { lv: parts.read.lv, ok: num(parts.read.ok), n: num(parts.read.n) };
    if (parts.type) r.type = { wpm: num(parts.type.wpm), acc: num(parts.type.acc), chars: num(parts.type.chars) };
    if (parts.frame) r.frame = { ok: num(parts.frame.ok), n: num(parts.frame.n) };
    if (parts.ear && lvIndex(parts.ear.lv) >= 0) r.ear = { lv: parts.ear.lv, ok: num(parts.ear.ok), n: num(parts.ear.n) };
    return r;
  }
  /* 端末の文字列 → 結果。こわれていたら null（＝診断していないあつかい）。 */
  function read(text) {
    var o = null;
    try { o = typeof text === "string" ? JSON.parse(text) : text; } catch (e) { o = null; }
    if (!o || o.v !== 1 || !o.at) return null;
    var r = make(o, o.at);
    if (!r.read && !r.type && !r.frame && !r.ear) return null;
    if (o.week && typeof o.week.k === "string" && o.week.seen && typeof o.week.seen === "object") {
      r.week = { k: o.week.k, seen: {} };
      Object.keys(o.week.seen).forEach(function (k) { if (o.week.seen[k]) r.week.seen[k] = 1; });
    }
    return r;
  }

  /* 4本の棒。pct＝棒の長さ（0〜100）。label＝できた数だけを言う文。とばした所は「まだ」。 */
  function bars(res) {
    var out = [];
    PARTS.forEach(function (p) {
      var x = res && res[p.id], b = { id: p.id, name: p.name, pct: 0, label: "まだ見ていません（次の診断で）", done: !!x };
      if (x) {
        if (p.id === "read") { b.pct = (lvIndex(x.lv) + 1) / LEVELS.length * 100; b.label = "出発点は「" + lvName(x.lv) + "の段」。" + x.ok + "問つかめた"; }
        if (p.id === "type") { b.pct = Math.min(x.wpm, RULES.WPM_BAR) / RULES.WPM_BAR * 100; b.label = "1分で " + x.chars + "文字（はやさ " + Math.round(x.wpm) + "）"; }
        if (p.id === "frame") { b.pct = x.n ? x.ok / x.n * 100 : 0; b.label = x.ok + "問、まよわずえらべた"; }
        if (p.id === "ear") { b.pct = x.n ? x.ok / x.n * 100 : 0; b.label = lvName(x.lv) + "の本で、" + x.ok + "つ 耳でつかめた"; }
      }
      out.push(b);
    });
    return out;
  }

  /* 今週の3つをえらぶときにくらべる数（0〜1）。大きいほど進んでいる。 */
  function ratio(res, id) {
    var x = res[id]; if (!x) return null;
    if (id === "type") return Math.min(1, x.wpm / RULES.WPM_REF);
    return x.n ? Math.min(1, x.ok / x.n) : 0;
  }
  var TIE = ["frame", "type", "ear", "read"];
  function up(lvId) { return LEVELS[clampLv(lvIndex(lvId) + 1)].id; }

  /* のびる所（grow）と、得意を1段上で（strong）の中身。id＝トップの入口の表（assets/entries.js）のしるし。 */
  function item(res, part, kind) {
    var x = res[part], lv, nm;
    if (part === "frame") {
      if (kind === "grow") return { id: "bunki", href: "bunki/index.html", t: "分岐訓練の 第1分岐から", d: "「＝ か V か」を、まよわず決められるように" };
      return { id: "gojun", href: "gojun/index.html", t: "語順文法テスト", d: "＝ と V の先へ。箱に入れて、文をまるごと組む" };
    }
    if (part === "type") {
      if (kind === "grow") return { id: "typing", href: "typing/index.html?course=c1", t: "タイピングの コース1", d: "2分ずつ。打つほど、形が大きくなる" };
      return { id: "typing", href: "typing/index.html?course=c2", t: "タイピングの コース2", d: "新しい例文で、同じ速さを" };
    }
    if (part === "ear") {
      lv = kind === "grow" ? x.lv : up(x.lv); nm = lvName(lv);
      return { id: "yomimono", href: "yomimono/index.html#lv=" + lv, t: "読み物 " + nm + "の「耳から読む」",
        d: kind === "grow" ? nm + "の段の本を1冊、耳で聞いてつかむ" : "1つ上の " + nm + "の段の本を、耳で" };
    }
    lv = kind === "grow" ? x.lv : up(x.lv); nm = lvName(lv);
    return { id: "yomimono", href: "yomimono/index.html#lv=" + lv, t: "読み物 " + nm + "の段から1冊",
      d: kind === "grow" ? "出発点の段で、楽しく1冊。点はつきません" : "1つ上の " + nm + "の段に、1冊だけ手をのばす" };
  }

  /* 今週の3つ。[{k, kind:"grow"|"strong", id, href, t, d}]。hide＝その導入先で出さない入口のしるし（その入口は出さない）。 */
  function plan(res, hide) {
    if (!res) return [];
    hide = hide || [];
    var have = TIE.filter(function (id) { return ratio(res, id) !== null; });
    var asc = have.slice().sort(function (a, b) { var d = ratio(res, a) - ratio(res, b); return d || TIE.indexOf(a) - TIE.indexOf(b); });
    var out = [], strong = asc.length > 2 ? asc[asc.length - 1] : null;
    asc.slice(0, 2).forEach(function (p) { var it = item(res, p, "grow"); it.k = "grow-" + p; it.kind = "grow"; out.push(it); });
    if (strong) { var s = item(res, strong, "strong"); s.k = "strong-" + strong; s.kind = "strong"; out.push(s); }
    /* 4つのうち見た所が少なくて3つに足りないときは、まだ診断していない「話す」を足す（出発点の段の、場面で会話）。 */
    if (out.length < 3) {
      var lv = (res.read && res.read.lv) || res.start || "5", K = { "7": "K7", "6": "K6", "5": "L1", "4": "L2", "3": "L3", p2: "L4", p2p: "L5", "2": "L6" };
      out.push({ k: "grow-speak", kind: "grow", id: "bamen", href: "kaiwa/bamen.html?lv=" + K[lv], t: "場面で会話 " + lvName(lv) + "の段", d: "診断では見ていない「話す」を、ここから" });
    }
    return out.filter(function (it) { return hide.indexOf(it.id) < 0; }).slice(0, 3);
  }

  /* ---------- 週と灯 ---------- */
  function z(n) { return (n < 10 ? "0" : "") + n; }
  /* その日をふくむ週の月曜日（端末のこよみ）。"2026-12-28" の形。 */
  function weekKey(d) {
    d = d ? new Date(+d) : new Date();
    var m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
    return m.getFullYear() + "-" + z(m.getMonth() + 1) + "-" + z(m.getDate());
  }
  function seen(res, now) { return (res && res.week && res.week.k === weekKey(now)) ? res.week.seen : {}; }
  /* 今週の3つのどれかをひらいた。端末の文字列を受けて、灯を足した文字列を返す（診断していなければ null）。 */
  function markSeen(text, k, now) {
    var r = read(text); if (!r || !k) return null;
    var wk = weekKey(now);
    if (!r.week || r.week.k !== wk) r.week = { k: wk, seen: {} };
    r.week.seen[String(k)] = 1;
    return JSON.stringify(r);
  }
  function dateJa(ts) { var d = new Date(+ts || 0); return (d.getMonth() + 1) + "月" + d.getDate() + "日"; }

  return { KEY: KEY, RULES: RULES, LEVELS: LEVELS, START: START, PARTS: PARTS, lvIndex: lvIndex, lvName: lvName, shuffle: shuffle,
    ladder: ladder, ladderNext: ladderNext, ladderAnswer: ladderAnswer, ladderResult: ladderResult, frameItems: frameItems,
    make: make, read: read, bars: bars, ratio: ratio, plan: plan, weekKey: weekKey, seen: seen, markSeen: markSeen, dateJa: dateJa };
});
