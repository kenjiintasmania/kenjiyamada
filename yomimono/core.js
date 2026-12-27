/* yomimono/core.js ─ 読み物の本だなの決まり（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは、本だなのならび・開く順・感想の見かた・記録の形だけ。
 * 画面（yomimono/index.html）、マイページ（me/index.html）、テスト（tools/tests/yomimono_core.test.mjs）から使う。
 * 本の中身は yomimono/books.js。
 *
 * ■ 先生が決めたこと（2026-12-27）
 *   ・楽しむための読み物。採点はしない。読んだかどうかの確認は「日本語と英語で感想が言えたか」だけ。
 *     感想の質は問わない。話に関係のあるコメントならクリア。
 *   ・日本語で感想が言えたら、日本語訳が開く。英語で感想が言えたら、次の1冊が開く。
 *   ・感想は文字で打つだけ（声・マイク・AIモードは使わない）。アプリだけで見る。全員が打つ練習になる。
 *   ・むずかしさは英検の級に連動（7級〜2級の8段）。どの級も1冊目だけは最初から開いている。
 *     どの級から読んでもよい。あきたら別の級へ、行きづまったらやさしい級へ。
 *   ・7級〜2級の本ぜんぶに日本語と英語の感想を言いおえたら（読破）、準1級の1冊が開く。
 *     準1級に日本語と英語で感想を言えたら、1級の1冊が開く。どちらも1冊で完結、続編なし。
 *     最後は「次はあなたが英語で本を書く番です。」で終わる。
 *   ・減点方式にしない（2026-12-22）。通らないときは、聞き返すだけ。
 *
 * ■ 調整役の案に先生が「作業開始」と言ったもの
 *   ・感想は、その巻の「原作とちがう所の言葉」にふれていれば通す（原作のあらすじだけの感想は聞き返す）。
 *   ・英語で先に感想を言えた人には、訳と次の1冊の両方を開ける。
 *   ・英語の感想が本文の1文をそのまま写しただけのときは、「あなたの言葉で」と聞き返す。
 *
 * ■ 仮のもの（先生の返事で変える所）
 *   ・各段は3冊。本のしるしは "級-巻"（7-1 など）。
 *   ・日本語の感想：ちがいの言葉が1つ入っていて、その言葉のほかに2文字以上あれば通す（言葉1つだけのときは聞き返す）。
 *   ・英語の感想：3語以上・2種類以上の語で、ちがいの言葉が1つ入っていれば通す。文の形（主語や動詞）は見ない。
 *     本文の文（5語以上）とまったく同じ文は、数に入れない（4語までの短い文は、たまたま同じになるので通す。
 *     ただし、どの文も本文と同じで合わせて5語以上なら、写しと見る）。
 *     かな・漢字が入っているときは、日本語入力の案内を出す。
 *   ・一度通った感想は、そのまま残す（書きなおしはできない）。通らなかった入力は、どこにも残さない。
 *   ・「読んだ本」＝日本語か英語のどちらかの感想が通った本。「読破」＝両方が通った本。
 *   ・記録はこの端末に残す（localStorage の yomimono_v1）。感想には、通った時刻を付けてある。
 *     先生のシートへは、send.js が rows() の形で送る（受け側は tools/score_gas.gs の kind:"yomimono"・jigaku-42〜・タブ「読み物」）。
 *     受け側が前の版のうちは送らず、新しくなったら、ここまでの記録をまとめて送る。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.YomiCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var KEY = "yomimono_v1";
  var FINAL_MESSAGE = "次はあなたが英語で本を書く番です。";   // 先生の言葉のまま
  var VOLS = 3;            // 1段の冊数
  var MAX_LEN = 400;       // 感想として残す長さの上限（文字）
  var COPY_MIN = 5;        // 本文と同じ文を「写し」と見る語数の下限
  var RUN_MIN = 8;         // 文のとちゅうからでも、本文と同じならびがこの語数つづいたら「写し」と見る（コンマでつないだ写し）
  var COPY_MIN_JA = 10;    // 日本語訳と同じならびを「写し」と見る字数の下限（くらべる形で）

  /* 本だなの段。sub は英検アプリ（eiken/）の級の説明に合わせた目安。 */
  var SHELVES = [
    { id: "7", name: "7級", sub: "小学校中学年くらい" },
    { id: "6", name: "6級", sub: "小学校高学年くらい" },
    { id: "5", name: "5級", sub: "中学1年くらい" },
    { id: "4", name: "4級", sub: "中学2年くらい" },
    { id: "3", name: "3級", sub: "中学3年くらい" },
    { id: "p2", name: "準2級", sub: "高校1〜2年くらい" },
    { id: "p2p", name: "準2級プラス", sub: "高校2年くらい" },
    { id: "2", name: "2級", sub: "高校3年くらい" }
  ];
  /* 読破のあとに開く2冊（1冊で完結）。 */
  var FINALS = [
    { id: "p1", name: "準1級", sub: "8段ぜんぶ読破すると開く" },
    { id: "1", name: "1級", sub: "準1級の1冊を読破すると開く" }
  ];

  /* ---------- 本のならび ---------- */
  function bookId(grade, vol) { return grade + "-" + vol; }
  function find(books, id) { for (var i = 0; i < (books || []).length; i++) if (books[i].id === id) return books[i]; return null; }
  /* 8段×3冊のしるし（まだ書いていない本もふくむ）。 */
  function shelfIds() {
    var out = [];
    SHELVES.forEach(function (s) { for (var v = 1; v <= VOLS; v++) out.push(bookId(s.id, v)); });
    return out;
  }
  function parseId(id) { var m = /^([a-z0-9]+)-(\d+)$/.exec(String(id || "")); return m ? { grade: m[1], vol: Number(m[2]) } : null; }
  function gradeName(g) {
    var all = SHELVES.concat(FINALS);
    for (var i = 0; i < all.length; i++) if (all[i].id === g) return all[i].name;
    return "";
  }
  /* 英文の語の数（数字と、' や - でつながった語は1語）。 */
  function countWords(s) { var m = String(s || "").match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g); return m ? m.length : 0; }
  function wordCount(book) { var n = 0; ((book && book.paras) || []).forEach(function (p) { n += countWords(p[0]); }); return n; }

  /* ---------- 記録 ---------- */
  function readStore(raw) {
    var o = null;
    try { o = typeof raw === "string" ? JSON.parse(raw) : raw; } catch (e) { o = null; }
    if (!o || typeof o !== "object") o = {};
    var st = { v: 1, books: {} };
    var b = (o.books && typeof o.books === "object") ? o.books : {};
    Object.keys(b).forEach(function (id) {
      var r = b[id]; if (!r || typeof r !== "object" || !parseId(id)) return;
      var e = {};
      ["ja", "en"].forEach(function (k) {
        var c = r[k];
        if (c && typeof c.t === "string" && c.t) e[k] = { t: c.t.slice(0, MAX_LEN), at: Number(c.at) || 0 };
      });
      if (e.ja || e.en) { e.ti = typeof r.ti === "string" ? r.ti : ""; e.w = Number(r.w) || 0; st.books[id] = e; }
    });
    return st;
  }
  function writeStore(st) { return JSON.stringify({ v: 1, books: st.books }); }
  function done(st, id, lang) { var r = st && st.books && st.books[id]; return !!(r && r[lang]); }
  function bothDone(st, id) { return done(st, id, "ja") && done(st, id, "en"); }
  /* 通った感想を残す。すでに残っているものは変えない。 */
  function setDone(st, book, lang, text, now) {
    if (!book || (lang !== "ja" && lang !== "en")) return st;
    var r = st.books[book.id] = st.books[book.id] || {};
    if (!r[lang]) r[lang] = { t: String(text || "").trim().slice(0, MAX_LEN), at: Number(now) || 0 };
    r.ti = book.title || ""; r.w = wordCount(book);
    return st;
  }

  /* ---------- 開く順 ---------- */
  /* 8段の本がぜんぶ書かれていて、ぜんぶに日本語と英語の感想があるか（読破）。 */
  function shelvesCleared(books, st) {
    return shelfIds().every(function (id) { return !!find(books, id) && bothDone(st, id); });
  }
  /* 1冊のようす。all＝先生のためし読み（ぜんぶ開いて見る。記録は書かない）。
     exists 書いてある／open 読める／trans 日本語訳が開いている／ja・en 感想が通った／why 開いていない理由 */
  function state(books, st, id, all) {
    var p = parseId(id), book = find(books, id);
    var s = { id: id, exists: !!book, open: false, trans: false, ja: done(st, id, "ja"), en: done(st, id, "en"), why: "" };
    s.both = s.ja && s.en;
    if (!p) { s.why = "none"; return s; }
    if (!book) { s.why = "soon"; return s; }              // 準備中
    if (all) { s.open = true; s.trans = true; return s; }
    if (p.grade === "p1") { s.open = shelvesCleared(books, st); if (!s.open) s.why = "shelves"; }
    else if (p.grade === "1") { s.open = bothDone(st, bookId("p1", 1)); if (!s.open) s.why = "p1"; }
    else if (p.vol === 1) s.open = true;                   // どの級も1冊目は最初から開いている
    else { s.open = done(st, bookId(p.grade, p.vol - 1), "en"); if (!s.open) s.why = "prev"; }
    if (s.ja || s.en) s.open = true;                       // 一度感想を言えた本は、いつでも読める
    s.trans = s.open && (s.ja || s.en);                    // 英語が先でも訳は開く
    return s;
  }
  /* 英語の感想で開く「次の1冊」のしるし（段の最後の本・準1級・1級には無い）。 */
  function nextId(id) {
    var p = parseId(id); if (!p) return "";
    if (p.grade === "p1" || p.grade === "1") return "";
    return p.vol < VOLS ? bookId(p.grade, p.vol + 1) : "";
  }
  /* 1級を読破したか（最後のひとことを出すとき）。 */
  function finished(st) { return bothDone(st, bookId("1", 1)); }

  /* ぜんたいの数。read＝どちらかの感想が通った本／both＝読破した本／words＝読んだ本の英語の語数／
     typed＝自分で打った英語の感想の語数／shelf＝8段の本のうち読破した数（24のうち）／written＝書いてある本の数 */
  function progress(books, st) {
    var o = { read: 0, both: 0, words: 0, typed: 0, shelf: 0, shelfTotal: shelfIds().length, written: (books || []).length };
    Object.keys(st.books).forEach(function (id) {
      var r = st.books[id], b = find(books, id);
      o.read++; if (r.ja && r.en) o.both++;
      o.words += b ? wordCount(b) : (r.w || 0);
      if (r.en) o.typed += countWords(r.en.t);
    });
    shelfIds().forEach(function (id) { if (bothDone(st, id)) o.shelf++; });
    return o;
  }
  /* マイページ用：感想を言えた本を、新しい順に。 */
  function list(books, st) {
    return Object.keys(st.books).map(function (id) {
      var r = st.books[id], b = find(books, id), p = parseId(id);
      return { id: id, grade: p.grade, gradeName: gradeName(p.grade), vol: p.vol, title: b ? b.title : (r.ti || id), titleJa: b ? b.titleJa : "",
        words: b ? wordCount(b) : (r.w || 0), ja: r.ja ? r.ja.t : "", en: r.en ? r.en.t : "",
        at: Math.max(r.ja ? r.ja.at : 0, r.en ? r.en.at : 0) };
    }).sort(function (a, b) { return b.at - a.at; });
  }
  /* 先生のシートへ送るときの1冊1行（下ごしらえ。いまは、どこからも送っていない）。 */
  function rows(books, st) {
    return list(books, st).reverse().map(function (x) {
      var r = st.books[x.id];
      return { id: x.id, grade: x.gradeName, vol: x.vol, title: x.title, words: x.words,
        ja: x.ja, jaAt: r.ja ? r.ja.at : 0, en: x.en, enAt: r.en ? r.en.at : 0, enWords: countWords(x.en) };
    });
  }

  /* ---------- 感想の見かた ---------- */
  function nfkc(s) { s = String(s == null ? "" : s); try { return s.normalize("NFKC"); } catch (e) { return s; } }
  function hira(s) { return s.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  /* 日本語をくらべる形に：全角半角をそろえ、カタカナをひらがなにし、空白と記号を取る。 */
  function normJa(s) { return hira(nfkc(s)).toLowerCase().replace(/[\s\u3000、。，．,.!?！？「」『』（）()・…〜~\-—:：;；'"’”“]/g, ""); }
  function hasJa(s) { return /[\u3041-\u3096\u30a1-\u30fa\u4e00-\u9fff々]/.test(String(s || "")); }
  /* 英語をくらべる形に：小文字にし、記号を空白にする（' はのこす）。 */
  function normEn(s) { return nfkc(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9']+/g, " ").trim(); }
  function tokens(s) { var t = normEn(s); return t ? t.split(" ") : []; }
  function sentences(s) {
    return nfkc(s).split(/[.!?]+|\n+/).map(function (x) { return normEn(x); }).filter(Boolean);
  }
  /* 語の形ちがい（複数形・三単現・所有）を1つに寄せる。wolves のような形は keys に書く。 */
  function stem(w) {
    w = w.replace(/'s$/, "").replace(/'$/, "");
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 4 && /(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }

  /* 過去形で書いた感想も、keys の元の形に当たるようにする（4級から上の本は、地の文が過去形）。
     ここは「当たる形をふやす」だけ。keys に無い語が通るようにはならない。 */
  var DOUBLE_ED = /([b-df-hj-np-tv-z])\1ed$/, DOUBLE_ING = /([b-df-hj-np-tv-z])\1ing$/;
  var PAST = { ate: "eat", became: "become", began: "begin", bought: "buy", broke: "break", brought: "bring", built: "build",
    came: "come", caught: "catch", drank: "drink", fell: "fall", felt: "feel", flew: "fly", forgot: "forget", found: "find",
    gave: "give", got: "get", grew: "grow", heard: "hear", held: "hold", hid: "hide", kept: "keep", knew: "know", left: "leave",
    lost: "lose", made: "make", met: "meet", paid: "pay", ran: "run", said: "say", sang: "sing", sat: "sit", saw: "see",
    sent: "send", slept: "sleep", sold: "sell", stood: "stand", swam: "swim", taught: "teach", thought: "think", threw: "throw",
    told: "tell", took: "take", went: "go", won: "win", wore: "wear", wrote: "write" };

  /* 題名を、シリーズ名・巻の数字・副題に分ける（「柿太郎 1　柿から生まれた男の子」→ 柿太郎／柿から生まれた男の子）。 */
  function titleParts(t) {
    t = nfkc(t);
    var m = /^(.*?)\s+\d+\s*[:：]?\s+(.+)$/.exec(t) || /^(.*?)\s+\d+\s*[:：]\s*(.+)$/.exec(t);
    return m ? [t, m[2], m[1]] : [t];
  }
  /* 題名を打っただけか（題名・副題・シリーズ名・数字を取りのぞいて、何も残らない）。聞き返すだけで、何も引かない。 */
  function onlyTitleJa(book, n) {
    var rest = n;
    titleParts((book && book.titleJa) || "").map(normJa).filter(Boolean).sort(function (a, b) { return b.length - a.length; })
      .forEach(function (t) { rest = rest.split(t).join(""); });
    rest = rest.replace(/[0-9]/g, "");
    return rest.length < 2 && rest.length < n.length;
  }
  function onlyTitleEn(book, words) {
    var line = " " + words.join(" ") + " ";
    titleParts((book && book.title) || "").map(normEn).filter(Boolean).sort(function (a, b) { return b.length - a.length; })
      .forEach(function (t) { line = line.split(" " + t + " ").join(" "); });
    var rest = line.split(" ").filter(function (w) { return w && !/^[0-9]+$/.test(w); });
    return rest.length === 0;
  }
  /* 日本語訳をくらべる形に（段落をつないだ1本）。 */
  function transLine(book) {
    return ((book && book.paras) || []).map(function (p) { return normJa(p[1]); }).join("");
  }
  /* 日本語の感想を文に分ける。 */
  function sentencesJa(s) { return nfkc(s).split(/[。．.!?！？\n]+/).map(normJa).filter(Boolean); }

  /* 日本語の感想。返すもの：{ok:true} か {ok:false, why, ask}。why＝empty・noja・title・copy・nokey・bare
     どれも「聞き返す」だけ（入力は残り、何も引かれない）。 */
  function judgeJa(book, text) {
    var raw = String(text == null ? "" : text).trim();
    if (!raw) return { ok: false, why: "empty", ask: "ひとことで大丈夫。思ったことを日本語で書いてみよう。" };
    if (!hasJa(raw)) return { ok: false, why: "noja", ask: "ここは日本語で書くところだよ。英語の感想は、下のらんに打とう。" };
    var n = normJa(raw), hit = "";
    if (onlyTitleJa(book, n)) return { ok: false, why: "title", ask: "それは本の題名だね。読んで思ったことを、ひとこと足してみよう。" };
    /* 日本語訳の写し：訳と同じならびの文（くらべる形で10字以上）は、自分の言葉に数えない。
       ぜんぶが写しなら「あなたの言葉で」と聞き返す。写しに自分の文が足してあれば、自分の文だけで見る。 */
    var T = transLine(book), parts = sentencesJa(raw);
    var anyLong = T && parts.some(function (x) { return x.length >= COPY_MIN_JA && T.indexOf(x) >= 0; });
    if (anyLong) {
      var own = parts.filter(function (x) { return T.indexOf(x) < 0; });
      if (!own.length) return { ok: false, why: "copy", ask: "日本語訳と同じだね。あなたの言葉で、ひとこと足してみよう。" };
      n = own.join("");
    }
    ((book && book.keysJa) || []).some(function (k) { var nk = normJa(k); if (nk && n.indexOf(nk) >= 0) { hit = nk; return true; } return false; });
    if (!hit) return { ok: false, why: "nokey", ask: (book && book.askJa) || "どの場面のこと？ 話に出てきた人や物を、1つ入れてみよう。" };
    if (n.length - hit.length < 2) return { ok: false, why: "bare", ask: "それが、どうだった？ ひとこと足してみよう。" };
    return { ok: true };
  }

  /* 本文の文の一覧（くらべる形）。 */
  function textSentences(book) {
    var set = {};
    ((book && book.paras) || []).forEach(function (p) { sentences(p[0]).forEach(function (s) { set[s] = 1; }); });
    return set;
  }
  /* 英語の感想。返すもの：{ok:true, words} か {ok:false, why, ask}。why＝empty・ja・short・copy・nokey */
  function judgeEn(book, text) {
    var raw = String(text == null ? "" : text).trim();
    if (!raw) return { ok: false, why: "empty", ask: "3語からで大丈夫。I like ___. の形でも書けるよ。" };
    if (hasJa(raw)) return { ok: false, why: "ja", ask: "かなや漢字が入っているよ。日本語入力を切って、英語（半角）で打ってみよう。" };
    var all = tokens(raw);
    if (all.length < 3) return { ok: false, why: "short", ask: "あと少し。3語以上の文にしてみよう。たとえば I like ___." };
    if (onlyTitleEn(book, all)) return { ok: false, why: "title", ask: "それは本の題名だね。あなたの言葉で、3語以上のひとことを足してみよう。たとえば I like ___." };
    var inText = textSentences(book), copied = 0;
    var sents = sentences(raw);
    /* どの文も本文と同じで、合わせて5語以上なら、短い文のつなぎ合わせでも「写し」と見る。 */
    var allSame = sents.length > 0 && sents.every(function (s) { return !!inText[s]; }) && sents.join(" ").split(" ").length >= COPY_MIN;
    /* ピリオドをコンマに変えた写しも「写し」と見る：本文と同じならびが8語以上つづく文、
       または、コンマで切ったどのかたまりも本文と同じならびで、合わせて8語以上のとき。 */
    var TL = " " + ((book && book.paras) || []).map(function (p) { return normEn(p[0]); }).join(" ") + " ";
    var inRun = function (s) { return !!s && TL.indexOf(" " + s + " ") >= 0; };
    var chunks = nfkc(raw).split(/[.!?,;:]+|\n+/).map(normEn).filter(Boolean);
    /* らんいっぱいまで写すと、最後の語がとちゅうで切れる。そのときは、最後の語をのぞいてくらべる。 */
    if (raw.length >= MAX_LEN - 1 && chunks.length) {
      var tail = chunks[chunks.length - 1].split(" "); tail.pop();
      if (tail.length) chunks[chunks.length - 1] = tail.join(" "); else chunks.pop();
    }
    var allRun = all.length >= RUN_MIN && chunks.length > 0 && chunks.every(inRun);
    var own = sents.filter(function (s) {
      var isCopy = allRun || (inText[s] && (allSame || s.split(" ").length >= COPY_MIN)) || (s.split(" ").length >= RUN_MIN && inRun(s));
      if (isCopy) copied++;
      return !isCopy;
    });
    var words = own.join(" ").split(" ").filter(Boolean);
    var kinds = {}; words.forEach(function (w) { kinds[w] = 1; });
    if (words.length < 3 || Object.keys(kinds).length < 2) {
      if (copied) return { ok: false, why: "copy", ask: "本の文と同じだね。あなたの言葉で、3語以上のひとことを足してみよう。たとえば I like ___." };
      return { ok: false, why: "short", ask: "あと少し。3語以上の文にしてみよう。たとえば I like ___." };
    }
    var line = " " + words.join(" ") + " ", stems = {};
    words.forEach(function (w) {
      stems[stem(w)] = 1; stems[w] = 1;
      if (w.length > 4 && /ed$/.test(w)) { stems[w.slice(0, -2)] = 1; stems[w.slice(0, -1)] = 1; }       // helped・liked
      if (w.length > 4 && /ied$/.test(w)) stems[w.slice(0, -3) + "y"] = 1;                                // carried・cried
      if (w.length > 5 && DOUBLE_ED.test(w)) stems[w.slice(0, -3)] = 1;                                   // stopped・hugged
      if (w.length > 5 && /ing$/.test(w)) { stems[w.slice(0, -3)] = 1; stems[w.slice(0, -3) + "e"] = 1; } // reading・hiding
      if (w.length > 5 && DOUBLE_ING.test(w)) stems[w.slice(0, -4)] = 1;                                  // running・swimming
      if (PAST.hasOwnProperty(w)) stems[PAST[w]] = 1;                                                     // taught・ran
    });
    var hit = ((book && book.keysEn) || []).some(function (k) {
      var nk = normEn(k); if (!nk) return false;
      return nk.indexOf(" ") >= 0 ? line.indexOf(" " + nk + " ") >= 0 : !!stems[nk];
    });
    if (!hit) return { ok: false, why: "nokey", ask: (book && book.askEn) || "話に出てきた人や物を、1つ入れてみよう。" };
    return { ok: true, words: all.length };
  }

  return { KEY: KEY, FINAL_MESSAGE: FINAL_MESSAGE, VOLS: VOLS, MAX_LEN: MAX_LEN, SHELVES: SHELVES, FINALS: FINALS,
    bookId: bookId, find: find, shelfIds: shelfIds, parseId: parseId, gradeName: gradeName, countWords: countWords, wordCount: wordCount,
    readStore: readStore, writeStore: writeStore, done: done, bothDone: bothDone, setDone: setDone,
    shelvesCleared: shelvesCleared, state: state, nextId: nextId, finished: finished, progress: progress, list: list, rows: rows,
    normJa: normJa, normEn: normEn, hasJa: hasJa, judgeJa: judgeJa, judgeEn: judgeEn };
});
