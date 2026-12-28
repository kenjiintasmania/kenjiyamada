/* typing/mine_core.js ─ 「自分の文」（その人だけのタイピング材料）の置き場所と集めかた（画面を持たない部分）
 * ------------------------------------------------------------------
 * 2026-12-28 先生「自分専用の材料：言えなかった文を、その人のタイピング材料にします」。
 * 画面（typing/extra.js）とテスト（tools/tests/typing_mine.test.mjs）の両方から使う。
 *
 * ■ 置き場所：端末の保存キー typing_mine_v1（typing_v1 とは別。先生へは送らない）
 *   { v:1, seq:つぎの番号, items:[ 文 ], off:{ はずした文のキー:1 }, runs:{copy,kiku,one: 回数} }
 *   文 = { id, en, ja, src, from, at, n, lamp:{ copy, kiku, one } }
 *     src … どこから来たか： "typing" タイピングでヒントを見た文 ／ "bamen" 場面で会話のカードの言い方 ／
 *                           "kana" AI会話でカタカナで届いた言い方 ／ "own" 自分で足した文
 *     lamp … 3つのランプ。ついた日時が入る。いちどついたら消えない（足し算だけ。減点は無い）。
 *            copy＝見て写せた ／ kiku＝聞いて打てた ／ one＝1文字目だけで打てた
 *
 * ■ どこから集めるか（★仮。リポジトリを読んで決めた。くわしくは typing/extra.js の頭）
 *   ・タイピング（フェイズ2〜5・ゴッドモード・聞いて打つ）で、ヒントか うすい文字を見た文 … 自動で入る。
 *   ・場面で会話（kaiwa_v1 の mode:"bamen"）で、そのカードのいちばん新しい回に「まだ」のミッションがある
 *     → そのカードの言い方（kaiwa/bamen_data.js の ph）を「足せる言い方」として出す。足すかは本人がえらぶ。
 *     （どのミッションにどの言い方が合うかの対応は、データに無い。カードの言い方ぜんぶを候補にする。）
 *   ・AI会話の発言の [カ: …]（カタカナで届いて、AI が英語に直した言い方）で、2語以上のもの
 *     → 同じく「足せる言い方」として出す。AI が書いた英語なので、正しさはアプリでは確かめていない。
 *   ・自分で足す … 本人が入れた英文。アプリは英語が正しいかを確かめない。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TypingMine = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var RULES = {
    MIN_LEN: 2,        // 仮：これより短いものは文として受けない
    MAX_LEN: 80,       // 仮：1文の長さの上限（コース1〜3でいちばん長い文は45文字）
    MAX_ITEMS: 100,    // 仮：ためておける数の上限
    RUN_MAX: 12,       // 仮：1回（2分）に出す文の数の上限
    KANA_WORDS: 2      // 仮：カタカナで届いた言い方は、この語数以上だけ候補にする（1語は文ではないので）
  };
  var LAMPS = ["copy", "kiku", "one"];
  var LAMP_NAMES = { copy: "見て写せた", kiku: "聞いて打てた", one: "1文字目だけで打てた" };
  var SRC_NAMES = { typing: "タイピングでヒントを見た文", bamen: "場面で会話の言い方", kana: "カタカナで届いた言い方", own: "自分で足した文" };
  var OK_CHARS = /^[A-Za-z0-9 .,'!?"\-:;$%&()\/]+$/;      // キーボードでそのまま打てる字だけ（～ や かな は入れない）

  /* 英文をそろえる。打てない文は "" を返す。 */
  function clean(en) {
    var s = String(en == null ? "" : en);
    try { s = s.normalize("NFKC"); } catch (e) {}
    s = s.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2026/g, "...")
      .replace(/\s+/g, " ").trim();
    if (s.length < RULES.MIN_LEN || s.length > RULES.MAX_LEN) return "";
    if (!OK_CHARS.test(s) || !/[A-Za-z]/.test(s)) return "";
    return s;
  }
  /* 同じ文かどうかを見るキー（大文字小文字と記号のちがいは同じ文とする）。 */
  function keyOf(en) { return String(en).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }

  function empty() { return { v: 1, seq: 1, items: [], off: {}, runs: {} }; }
  /* 保存から読んだものを、こわれていても使える形にそろえる。 */
  function norm(o) {
    if (!o || typeof o !== "object") o = {};
    var s = empty();
    s.seq = Number(o.seq) > 0 ? Math.floor(Number(o.seq)) : 1;
    if (o.off && typeof o.off === "object") for (var k in o.off) if (o.off[k]) s.off[k] = 1;
    if (o.runs && typeof o.runs === "object") LAMPS.forEach(function (l) { if (Number(o.runs[l]) > 0) s.runs[l] = Math.floor(Number(o.runs[l])); });
    (Array.isArray(o.items) ? o.items : []).forEach(function (x) {
      var en = x && clean(x.en); if (!en || find(s, en)) return;
      var it = { id: String(x.id || ("m" + s.seq++)), en: en, ja: String(x.ja || "").slice(0, 80),
        src: SRC_NAMES[x.src] ? x.src : "own", from: String(x.from || "").slice(0, 60), at: String(x.at || ""), n: Number(x.n) > 0 ? Math.floor(Number(x.n)) : 1, lamp: {} };
      LAMPS.forEach(function (l) { if (x.lamp && x.lamp[l]) it.lamp[l] = String(x.lamp[l]); });
      s.items.push(it);
    });
    return s;
  }
  function find(s, en) {
    var k = keyOf(en);
    for (var i = 0; i < s.items.length; i++) if (keyOf(s.items[i].en) === k) return s.items[i];
    return null;
  }
  function byId(s, id) {
    for (var i = 0; i < s.items.length; i++) if (s.items[i].id === id) return s.items[i];
    return null;
  }

  /* 文を足す。返り値： "added" 足した ／ "dup" もう入っている ／ "bad" 打てない文 ／ "off" 本人がはずした文 ／ "full" いっぱい
     opt.force … 本人が自分で足すとき。はずした文でも足せる。 */
  function add(s, item, now, opt) {
    var en = clean(item && item.en); if (!en) return "bad";
    var k = keyOf(en); if (!k) return "bad";
    var had = find(s, en);
    if (had) { if (item.src === "typing") had.n = (had.n || 1) + 1; return "dup"; }
    if (s.off[k] && !(opt && opt.force)) return "off";
    if (s.items.length >= RULES.MAX_ITEMS) return "full";
    delete s.off[k];
    s.items.push({ id: "m" + s.seq++, en: en, ja: String(item.ja || "").replace(/\s+/g, " ").trim().slice(0, 80),
      src: SRC_NAMES[item.src] ? item.src : "own", from: String(item.from || "").slice(0, 60),
      at: now || "", n: 1, lamp: {} });
    return "added";
  }
  /* 文をはずす。はずした文は、自動ではもう入れない（本人が自分で足せば戻る）。 */
  function remove(s, id) {
    for (var i = 0; i < s.items.length; i++) if (s.items[i].id === id) { s.off[keyOf(s.items[i].en)] = 1; s.items.splice(i, 1); return true; }
    return false;
  }

  /* ランプをつける。新しくついたら true。いちどついたランプは消さない。 */
  function light(s, id, lamp, now) {
    var it = byId(s, id);
    if (!it || LAMPS.indexOf(lamp) < 0 || it.lamp[lamp]) return false;
    it.lamp[lamp] = now || "1";
    return true;
  }
  function isDone(it) { return LAMPS.every(function (l) { return !!it.lamp[l]; }); }
  function counts(s) {
    var c = { items: s.items.length, done: 0, lamps: 0, copy: 0, kiku: 0, one: 0 };
    s.items.forEach(function (it) { LAMPS.forEach(function (l) { if (it.lamp[l]) { c[l]++; c.lamps++; } }); if (isDone(it)) c.done++; });
    return c;
  }

  /* 1回ぶんの文をえらぶ：そのランプがまだの文を、新しい順に。ぜんぶついていたら、どの文も出す。 */
  function pick(s, lamp, max) {
    var all = s.items.slice().reverse(), un = all.filter(function (it) { return !it.lamp[lamp]; });
    return (un.length ? un : all).slice(0, max || RULES.RUN_MAX);
  }

  /* 場面で会話の記録 → 足せる言い方。list は kaiwa_v1 の list、cards は KAIWA_SCENES.CARDS。 */
  function fromBamen(list, cards) {
    var last = {}, out = [], seen = {};
    (list || []).forEach(function (e) {
      if (!e || e.mode !== "bamen" || !e.card || !Array.isArray(e.ms) || !e.ms.length) return;
      if (!last[e.card] || Number(e.t || 0) >= Number(last[e.card].t || 0)) last[e.card] = e;
    });
    (cards || []).forEach(function (c) {
      var e = last[c.id];
      if (!e || e.ms.indexOf(0) < 0) return;                 // いちばん新しい回でミッションがぜんぶ ○ なら、出さない
      (c.ph || []).forEach(function (p) {
        var en = clean(p[0]), k = en && keyOf(en);
        if (!en || seen[k]) return; seen[k] = 1;
        out.push({ en: en, ja: String(p[1] || ""), src: "bamen", from: String(c.ja || "") });
      });
    });
    return out;
  }
  /* AI会話の発言の [カ: …] → 足せる言い方（2語以上）。 */
  var KANA_PART = /[\[［(（]\s*カ(?:タカナ)?\s*[:：]([^\]］)）]*)[\]］)）]/g;
  function fromKana(list) {
    var out = [], seen = {};
    (list || []).forEach(function (e) {
      if (!e || !Array.isArray(e.lines)) return;
      e.lines.forEach(function (line) {
        String(line).replace(KANA_PART, function (all, inner) {
          var en = clean(inner), k = en && keyOf(en);
          if (!en || seen[k] || k.split(" ").length < RULES.KANA_WORDS) return all;
          seen[k] = 1; out.push({ en: en, ja: "", src: "kana", from: "AI会話" });
          return all;
        });
      });
    });
    return out;
  }
  /* 候補のうち、まだ入っていなくて、はずしてもいないものだけ。 */
  function fresh(s, cands) {
    var seen = {};
    return (cands || []).filter(function (c) {
      var k = keyOf(c.en);
      if (!k || seen[k] || s.off[k] || find(s, c.en)) return false;
      seen[k] = 1; return true;
    });
  }

  /* 「1文字目だけ」で日本語が無い文に出す、語ごとの1文字目（例： I l s）。 */
  function initials(en) { return String(en).split(" ").map(function (w) { var m = /[A-Za-z0-9]/.exec(w); return m ? m[0] : ""; }).filter(Boolean).join(" "); }

  return { RULES: RULES, LAMPS: LAMPS, LAMP_NAMES: LAMP_NAMES, SRC_NAMES: SRC_NAMES, clean: clean, keyOf: keyOf, empty: empty, norm: norm,
    find: find, byId: byId, add: add, remove: remove, light: light, isDone: isDone, counts: counts, pick: pick,
    fromBamen: fromBamen, fromKana: fromKana, fresh: fresh, initials: initials };
});
