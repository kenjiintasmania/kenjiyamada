/* assets/ruby.js ─ ルビ（ふりがな）の書き方を1つにそろえる小さな道具（2026-12-28）
 *
 * 先生の依頼：「中学生には逆に読みにくい　ルビにして」「ひらがなばかりになるよりいい」。
 * 小学生も読む所は、小1〜2の漢字はそのまま、それより上の漢字が入る語（漢語・用語・名前）は 漢字にルビ、やさしい言葉は ひらがな。
 *
 * ■ データの中での書き方（青空文庫と同じ形）
 *     ｜分岐訓練《ぶんきくんれん》の ｜第《だい》1｜分岐《ぶんき》
 *   「｜」から「《」までが漢字の語、「《 》」の中が よみ（ひらがな）。
 *
 * ■ 使い方
 *   Ruby.html(文)  … 画面に出す HTML（< > & " は文字にしてから、ルビだけ <ruby>語<rt>よみ</rt></ruby> にする）
 *   Ruby.plain(文) … ルビを外した文（漢字のまま）。aria-label、読み上げ、検索、判定など、文字として使う所はこちら
 *   Ruby.kana(文)  … 語を よみ に置きかえた文
 *   Ruby.has(文)   … ルビの書き方が入っているか
 *   Ruby.table(表) … ルビつきの文をならべた表から、「元の文 → 画面に出す HTML」の関数を作る。表に無い文は、そのまま（文字にして）出す。
 *                    元のデータを変えずに、出す所だけルビにしたいときに使う（7級・6級の 問い・会話・訳。表は tools/make_ruby76.mjs が作る）
 *
 * 画面に出す所は かならず html() を通す。通さないと「｜」「《》」が文字のまま出る。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Ruby = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";
  var RE = /｜([^｜《》]+)《([^｜《》]+)》/g;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function html(t) { return esc(t).replace(RE, "<ruby>$1<rt>$2</rt></ruby>"); }
  function plain(t) { return String(t == null ? "" : t).replace(RE, "$1"); }
  function kana(t) { return String(t == null ? "" : t).replace(RE, "$2"); }
  function has(t) { RE.lastIndex = 0; return RE.test(String(t == null ? "" : t)); }
  function table(list) {
    var m = {};
    (list || []).forEach(function (s) { m[plain(s)] = s; });
    return function (t) { t = String(t == null ? "" : t); return Object.prototype.hasOwnProperty.call(m, t) ? html(m[t]) : esc(t); };
  }
  return { html: html, plain: plain, kana: kana, has: has, esc: esc, table: table };
});
