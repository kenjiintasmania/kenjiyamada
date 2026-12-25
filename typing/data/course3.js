/* typing/data/course3.js ─ 高速例文タイピング　コース3「音読文１の単語入れかえ」
 * ------------------------------------------------------------------
 * ★このコースの英文は本に無い。コース1（たったこれだけ音読文１）の17文と同じ文法・同じ語順のまま、
 *   単語だけを入れかえて作り手が書いた（仮）。訳（ja）と語順の日本語（chunks）も作り手が付けた。
 *   直すときはこのファイルだけ直せばよい。文の数は変えてもよい（画面は文の数を自分で数える）。
 *   入れかえ：park→library／tennis→English／play→study／boy→girl／He→She／rackets→books／walking→running など。
 *
 * unit … その文で練習している文法名。コース1の同じ番号の文の単元名（本のとおり）をそのまま付けた。
 * chunks・vEnd・end の意味は course1.js と同じ。
 * ------------------------------------------------------------------ */
(function (root) {
  "use strict";
  var COURSE = {
    id: "c3",
    title: "音読文１の単語入れかえ",
    sub: "同じ文法で、単語だけちがう17文",
    sentences: [
      { en: "Let's go to the library!", ja: "図書館いこうよ。", unit: "①英単語の種類（品詞）", end: "!", vEnd: 1,
        chunks: [["Let's", "～しよう", "a"], ["go", "行く", "v"], ["to the library", "図書館に", "o"]] },
      { en: "I am Yuki.", ja: "わたしはユキ。", unit: "②言葉の並び順（語順）", end: ".", vEnd: 1,
        chunks: [["I", "わたしは", "s"], ["am", "＝", "v"], ["Yuki", "ユキ", "o"]] },
      { en: "Look at that girl!", ja: "あの女子を見て。", unit: "③命令文", end: "!", vEnd: 0,
        chunks: [["Look", "見て", "v"], ["at that girl", "あの女子を", "o"]] },
      { en: "She is Mika.", ja: "彼女はミカ。", unit: "④人を表す言葉（人称代名詞）", end: ".", vEnd: 1,
        chunks: [["She", "かのじょは", "s"], ["is", "＝", "v"], ["Mika", "ミカ", "o"]] },
      { en: "We have three books.", ja: "わたしたち本を３冊持っててさ。", unit: "⑤名詞（単数と複数）", end: ".", vEnd: 1,
        chunks: [["We", "わたしたちは", "s"], ["have", "持っている", "v"], ["three", "３冊の", "o"], ["books", "本を", "o"]] },
      { en: "We studied English yesterday.", ja: "昨日英語を勉強したんだ。", unit: "⑥過去形", end: ".", vEnd: 1,
        chunks: [["We", "わたしたちは", "s"], ["studied", "勉強した", "v"], ["English", "英語を", "o"], ["yesterday", "昨日", "o"]] },
      { en: "We will study it today, too.", ja: "今日もするつもり。", unit: "⑦助動詞", end: ".", vEnd: 2,
        chunks: [["We", "わたしたちは", "s"], ["will", "～するつもり", "a"], ["study", "勉強する", "v"], ["it", "それを", "o"], ["today", "今日", "o", ","], ["too", "も", "o"]] },
      { en: "We have studied for a long time.", ja: "ずっと勉強してきたんだ。", unit: "⑧完了形", end: ".", vEnd: 2,
        chunks: [["We", "わたしたちは", "s"], ["have", "今までずっと", "a"], ["studied", "勉強してきた", "v"], ["for a long time", "長いあいだ", "o"]] },
      { en: "We are running to the library now.", ja: "今、図書館まで走ってるところ。", unit: "⑨進行形", end: ".", vEnd: 2,
        chunks: [["We", "わたしたちは", "s"], ["are", "＝", "a"], ["running", "走っています", "v"], ["to the library", "図書館まで", "o"], ["now", "今", "o"]] },
      { en: "Are you interested in English?", ja: "英語に興味ある？", unit: "⑩受け身", end: "?", vEnd: 2,
        chunks: [["Are", "～ですか", "a"], ["you", "きみは", "s"], ["interested", "きょうみがある", "v"], ["in English", "英語に", "o"]] },
      { en: "Will you study with us?", ja: "一緒に勉強するかい？", unit: "⑪疑問文", end: "?", vEnd: 2,
        chunks: [["Will", "～するつもり？", "a"], ["you", "きみは", "s"], ["study", "勉強する", "v"], ["with us", "わたしたちと", "o"]] },
      { en: "Who studies well?", ja: "誰がよく勉強するかな？", unit: "⑫疑問詞（Wh-系）", end: "?", vEnd: 1,
        chunks: [["Who", "だれが", "s"], ["studies", "勉強する", "v"], ["well", "よく", "o"]] },
      { en: "How do you study English?", ja: "どうやって英語を勉強するの？", unit: "⑬疑問詞（How系）", end: "?", vEnd: 3,
        chunks: [["How", "どうやって", "o"], ["do", "～か", "a"], ["you", "きみは", "s"], ["study", "勉強する", "v"], ["English", "英語を", "o"]] },
      { en: "Let's go to the library to study English!", ja: "英語を勉強しに図書館行こう！", unit: "⑭to不定詞", end: "!", vEnd: 1,
        chunks: [["Let's", "～しよう", "a"], ["go", "行く", "v"], ["to the library", "図書館に", "o"], ["to study", "勉強するために", "o"], ["English", "英語を", "o"]] },
      { en: "But Mika is the best.", ja: "でもまぁ、ミカが最強だけどね。", unit: "⑮比較級と最上級", end: ".", vEnd: 2,
        chunks: [["But", "でも", "o"], ["Mika", "ミカは", "s"], ["is", "＝", "v"], ["the best", "最強", "o"]] },
      { en: "So read it slowly!", ja: "だからゆっくり読みなよ。", unit: "⑯接続詞", end: "!", vEnd: 1,
        chunks: [["So", "だから", "o"], ["read", "読んで", "v"], ["it", "それを", "o"], ["slowly", "ゆっくり", "o"]] },
      { en: "We'll see who is the best.", ja: "誰が最強かすぐにわかるよ。", unit: "⑰２つの文をつなぐ接着剤", end: ".", vEnd: 1,
        chunks: [["We'll", "わたしたちは～だろう", "s"], ["see", "わかる", "v"], ["who", "だれが", "o"], ["is", "＝", "v"], ["the best", "最強", "o"]] }
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = COURSE;
  else { root.TYPING_COURSES = root.TYPING_COURSES || []; root.TYPING_COURSES.push(COURSE); }
})(typeof window !== "undefined" ? window : this);
