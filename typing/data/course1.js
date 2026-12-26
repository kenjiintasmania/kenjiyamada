/* typing/data/course1.js ─ 高速例文タイピング　コース1「たったこれだけ音読文１」
 * ------------------------------------------------------------------
 * 出典：小中学生のための「たったこれだけ英文法」3ページ「たったこれだけ音読文１」の17行。
 *       英文・訳（ja）・単元名（unit）は本のとおり。
 *
 * chunks … 英文を、英語の語順のまま区切ったもの。1つが [英語, 日本語, 役割, うしろに付く記号]。
 *   役割  s=主語  a=助動詞（Let's・will・have・be＋ing の be・疑問文で前に出る語）  v=動詞  o=そのほか
 *   日本語は本の書き方（「（私は）＝（しています）（テニスを）（今）」）にならって、英語の語順でならべる。
 *   ★この日本語（語順訳）は本に無いので、作り手が付けた。直すときはこのファイルだけ直せばよい。
 *     ただし 17番の who は、先生が「だれ」と決めた（2026-12-27。「だれ ＝ 最強」と左右がそろって見えるように）。
 * vEnd … フェイズ3で「ここまでを日本語にする」区切りの番号（0から数える。動詞の区切り）。
 * end  … 文の終わりの記号。
 * unit … その文で練習している文法名。フェイズ1〜5の打つ画面に出る（ゴッドモードでは出ない）。
 * odai・frame・fnote … 「＝ か V か」（えらんでから打つ練習・2026-12-26）で使う。
 *   odai  … 主語を落とした自然な日本語のお題。★本に無いので、作り手が付けた（仮）。
 *           ただし 17番のお題「最強が誰か、すぐわかるよ。」は先生が決めた（2026-12-27。「ベスト ＝ 誰か」の向きに合わせた）。
 *   frame … その文の枠。eq＝「＝」（左右でつりあう情報をならべる）／v＝「V」（動作を言う）／both＝どちらをえらんでも合っているあつかい。
 *           ★分け方は仮。ただし 9番（進行形）・10番（受け身）・17番は、先生が「＝」と決めた（2026-12-27）。
 *             先生の考え方：時制を支配するのがメインの動詞（are walking・Are … interested の be）。
 *             17番は「ベスト ＝ 誰か、すぐ分かる」と捉える（who is the best がメインの文法）。
 *           both はいまは使っていない（決めていない文が出てきたときのために、画面と計算には残してある）。
 *   fnote … both の文で、えらんだあとに出すひとこと（文のつくり）。いまは使っていない。
 *
 * コースを足すとき：同じ形のファイルをもう1つ作り、typing/index.html で読みこむ（画面と判定は変えなくてよい）。
 * ------------------------------------------------------------------ */
(function (root) {
  "use strict";
  var COURSE = {
    id: "c1",
    title: "たったこれだけ音読文１",
    sub: "Who is the best?　最強は誰だ？",
    sentences: [
      { en: "Let's go to the park!", ja: "公園いこうよ。", unit: "①英単語の種類（品詞）", end: "!", vEnd: 1,
        odai: "公園いこうよ！", frame: "v",
        chunks: [["Let's", "～しよう", "a"], ["go", "行く", "v"], ["to the park", "公園に", "o"]] },
      { en: "I am Satoru.", ja: "ぼくはサトル。", unit: "②言葉の並び順（語順）", end: ".", vEnd: 1,
        odai: "サトルだよ。", frame: "eq",
        chunks: [["I", "ぼくは", "s"], ["am", "＝", "v"], ["Satoru", "サトル", "o"]] },
      { en: "Look at that boy!", ja: "あの男子を見て。", unit: "③命令文", end: "!", vEnd: 0,
        odai: "あの男子、見て！", frame: "v",
        chunks: [["Look", "見て", "v"], ["at that boy", "あの男子を", "o"]] },
      { en: "He is Kent.", ja: "彼はケント。", unit: "④人を表す言葉（人称代名詞）", end: ".", vEnd: 1,
        odai: "ケントだよ。", frame: "eq",
        chunks: [["He", "かれは", "s"], ["is", "＝", "v"], ["Kent", "ケント", "o"]] },
      { en: "We have two rackets.", ja: "ぼくら２本ラケット持っててさ。", unit: "⑤名詞（単数と複数）", end: ".", vEnd: 1,
        odai: "ラケット2本持っててさ。", frame: "v",
        chunks: [["We", "ぼくらは", "s"], ["have", "持っている", "v"], ["two", "２本の", "o"], ["rackets", "ラケットを", "o"]] },
      { en: "We played tennis yesterday.", ja: "昨日テニスしたんだ。", unit: "⑥過去形", end: ".", vEnd: 1,
        odai: "昨日テニスしたんだ。", frame: "v",
        chunks: [["We", "ぼくらは", "s"], ["played", "した", "v"], ["tennis", "テニスを", "o"], ["yesterday", "昨日", "o"]] },
      { en: "We will play it today, too.", ja: "今日もするつもり。", unit: "⑦助動詞", end: ".", vEnd: 2,
        odai: "今日もやるつもり。", frame: "v",
        chunks: [["We", "ぼくらは", "s"], ["will", "～するつもり", "a"], ["play", "する", "v"], ["it", "それを", "o"], ["today", "今日", "o", ","], ["too", "も", "o"]] },
      { en: "We have played for a long time.", ja: "ずっとテニスやってきたんだ。", unit: "⑧完了形", end: ".", vEnd: 2,
        odai: "長いこと、ずっとやってきたんだ。", frame: "v",
        chunks: [["We", "ぼくらは", "s"], ["have", "今までずっと", "a"], ["played", "してきた", "v"], ["for a long time", "長いあいだ", "o"]] },
      { en: "We are walking to the park now.", ja: "今、公園まで歩いてるところさ。", unit: "⑨進行形", end: ".", vEnd: 2,
        odai: "今、公園まで歩いてるところ。", frame: "eq",
        chunks: [["We", "ぼくらは", "s"], ["are", "＝", "a"], ["walking", "歩いています", "v"], ["to the park", "公園まで", "o"], ["now", "今", "o"]] },
      { en: "Are you interested in tennis?", ja: "テニスに興味ある？", unit: "⑩受け身", end: "?", vEnd: 2,
        odai: "テニスに興味ある？", frame: "eq",
        chunks: [["Are", "～ですか", "a"], ["you", "きみは", "s"], ["interested", "きょうみがある", "v"], ["in tennis", "テニスに", "o"]] },
      { en: "Will you play with us?", ja: "一緒にやるかい？", unit: "⑪疑問文", end: "?", vEnd: 2,
        odai: "一緒にやる？", frame: "v",
        chunks: [["Will", "～するつもり？", "a"], ["you", "きみは", "s"], ["play", "する", "v"], ["with us", "ぼくらと", "o"]] },
      { en: "Who plays well?", ja: "誰がうまいかな？", unit: "⑫疑問詞（Wh-系）", end: "?", vEnd: 1,
        odai: "誰がうまくプレーするかな？", frame: "v",
        chunks: [["Who", "だれが", "s"], ["plays", "する", "v"], ["well", "じょうずに", "o"]] },
      { en: "How do you play tennis?", ja: "どうやってテニスをするの？", unit: "⑬疑問詞（How系）", end: "?", vEnd: 3,
        odai: "テニスってどうやるの？", frame: "v",
        chunks: [["How", "どうやって", "o"], ["do", "～か", "a"], ["you", "きみは", "s"], ["play", "する", "v"], ["tennis", "テニスを", "o"]] },
      { en: "Let's go to the park to play tennis!", ja: "テニスしに公園行こう！", unit: "⑭to不定詞", end: "!", vEnd: 1,
        odai: "テニスしに公園いこう！", frame: "v",
        chunks: [["Let's", "～しよう", "a"], ["go", "行く", "v"], ["to the park", "公園に", "o"], ["to play", "するために", "o"], ["tennis", "テニスを", "o"]] },
      { en: "But I am the best.", ja: "でもまぁ、ぼくが最強だけどね。", unit: "⑮比較級と最上級", end: ".", vEnd: 2,
        odai: "でもまあ、最強だけどね。", frame: "eq",
        chunks: [["But", "でも", "o"], ["I", "ぼくは", "s"], ["am", "＝", "v"], ["the best", "最強", "o"]] },
      { en: "So take it easy!", ja: "だから気楽にやりなよ。", unit: "⑯接続詞", end: "!", vEnd: 1,
        odai: "だから気楽にやりなよ。", frame: "v",
        chunks: [["So", "だから", "o"], ["take", "やって", "v"], ["it", "それを", "o"], ["easy", "気楽に", "o"]] },
      { en: "We'll know who is the best.", ja: "誰が最強かすぐにわかるよ。", unit: "⑰２つの文をつなぐ接着剤", end: ".", vEnd: 1,
        odai: "最強が誰か、すぐわかるよ。", frame: "eq",
        chunks: [["We'll", "ぼくらは～だろう", "s"], ["know", "わかる", "v"], ["who", "だれ", "o"], ["is", "＝", "v"], ["the best", "最強", "o"]] }
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = COURSE;
  else { root.TYPING_COURSES = root.TYPING_COURSES || []; root.TYPING_COURSES.push(COURSE); }
})(typeof window !== "undefined" ? window : this);
