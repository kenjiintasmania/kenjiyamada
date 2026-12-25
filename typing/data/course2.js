/* typing/data/course2.js ─ 高速例文タイピング　コース2「たったこれだけ音読文２」
 * ------------------------------------------------------------------
 * 出典：小中学生のための「たったこれだけ英文法」41〜42ページ「たったこれだけ音読文２」（I AM A DRAGON）。
 *       英文と訳（ja）は本のとおり。ただし打てるように、次の3点だけ形を変えてある（★仮）。
 *         ・“ ” は、キーボードの " にした（“ ” で打っても " として受ける）。
 *         ・… は、ピリオド3つ ... にした。
 *         ・本で1つのわくに入っている “Yes. But … berries. And … ice cream.” は、長いので2つの文に分けた。
 *       「“It's sooooooo delicious!” the boss dragon.」は本のまま（動詞なし）。
 *       説明の行「I = a dragon.」は入れていない。
 *
 * unit … その文で練習している文法名。フェイズ1〜5の打つ画面に出る（ゴッドモードでは出ない）。
 *   ★本の音読文２には文ごとの単元名が無いので、作り手が付けた（仮）。丸数字つきは本の単元名と同じ言い方。
 *     「be動詞」「三人称単数現在形」「動名詞」は本の単元名に無い、作り手の言い方。
 * chunks・vEnd・end の意味は course1.js と同じ。
 *   ★chunks の日本語（語順訳）は本に無いので、作り手が付けた。直すときはこのファイルだけ直せばよい。
 *   せりふの始まりの " は、日本語にしたとき「 で見せる。終わりの " は記号として英語のまま出る。
 * ------------------------------------------------------------------ */
(function (root) {
  "use strict";
  var COURSE = {
    id: "c2",
    title: "たったこれだけ音読文２",
    sub: "I AM A DRAGON",
    sentences: [
      { en: "I am a dragon.", ja: "私はドラゴン。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["I", "私は", "s"], ["am", "＝", "v"], ["a dragon", "ドラゴン", "o"]] },
      { en: "My name is Gon.", ja: "名前はゴン。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["My name", "私の名前は", "s"], ["is", "＝", "v"], ["Gon", "ゴン", "o"]] },
      { en: "You are my friend.", ja: "あなたは友達。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["You", "あなたは", "s"], ["are", "＝", "v"], ["my friend", "私の友達", "o"]] },
      { en: "We are friends.", ja: "私達は友達。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["We", "私達は", "s"], ["are", "＝", "v"], ["friends", "友達", "o"]] },
      { en: "They are bad dragons.", ja: "彼らは悪いドラゴン。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["They", "彼らは", "s"], ["are", "＝", "v"], ["bad dragons", "悪いドラゴン", "o"]] },
      { en: "And that is the boss.", ja: "で、あれがボス。", unit: "be動詞（am・are・is）", end: ".", vEnd: 2,
        chunks: [["And", "で", "o"], ["that", "あれは", "s"], ["is", "＝", "v"], ["the boss", "ボス", "o"]] },
      { en: "Please help me!", ja: "私を助けて！", unit: "③命令文", end: "!", vEnd: 1,
        chunks: [["Please", "お願い", "o"], ["help", "助けて", "v"], ["me", "私を", "o"]] },
      { en: "Let's go to the mountain!", ja: "山に行こう！", unit: "③命令文", end: "!", vEnd: 1,
        chunks: [["Let's", "～しよう", "a"], ["go", "行く", "v"], ["to the mountain", "山に", "o"]] },
      { en: "Don't be afraid!", ja: "こわがらないで！", unit: "③命令文", end: "!", vEnd: 1,
        chunks: [["Don't", "ダメ", "a"], ["be", "＝", "v"], ["afraid", "こわがって", "o"]] },
      { en: "I have wings.", ja: "ぼくには翼がある。", unit: "②言葉の並び順（語順）", end: ".", vEnd: 1,
        chunks: [["I", "ぼくは", "s"], ["have", "持っている", "v"], ["wings", "翼を", "o"]] },
      { en: "So I can fly.", ja: "だから飛べるんだ。", unit: "⑦助動詞", end: ".", vEnd: 3,
        chunks: [["So", "だから", "o"], ["I", "ぼくは", "s"], ["can", "～できる", "a"], ["fly", "飛ぶ", "v"]] },
      { en: "We will go there soon.", ja: "すぐにあそこへ着くでしょう。", unit: "⑦助動詞", end: ".", vEnd: 2,
        chunks: [["We", "ぼくらは", "s"], ["will", "～でしょう", "a"], ["go", "行く", "v"], ["there", "あそこへ", "o"], ["soon", "すぐに", "o"]] },
      { en: "He is the boss dragon.", ja: "彼がボスドラゴン。", unit: "be動詞（am・are・is）", end: ".", vEnd: 1,
        chunks: [["He", "彼は", "s"], ["is", "＝", "v"], ["the boss dragon", "ボスドラゴン", "o"]] },
      { en: "He has fire.", ja: "彼は火を持ってる。", unit: "三人称単数現在形（三単現のs）", end: ".", vEnd: 1,
        chunks: [["He", "彼は", "s"], ["has", "持っている", "v"], ["fire", "火を", "o"]] },
      { en: "He burned this forest.", ja: "この森を焼いたんだ。", unit: "⑥過去形", end: ".", vEnd: 1,
        chunks: [["He", "彼は", "s"], ["burned", "焼いた", "v"], ["this forest", "この森を", "o"]] },
      { en: "Animals are burned.", ja: "動物たちも焼かれてる。", unit: "⑩受け身", end: ".", vEnd: 2,
        chunks: [["Animals", "動物たちは", "s"], ["are", "＝", "a"], ["burned", "焼かれている", "v"]] },
      { en: "Dragons are eating steak.", ja: "ステーキ食べてるところだ。", unit: "⑨進行形", end: ".", vEnd: 2,
        chunks: [["Dragons", "ドラゴンたちは", "s"], ["are", "＝", "a"], ["eating", "食べています", "v"], ["steak", "ステーキを", "o"]] },
      { en: "They have eaten all animals.", ja: "動物はみな食べられてしまった。", unit: "⑧完了形", end: ".", vEnd: 2,
        chunks: [["They", "彼らは", "s"], ["have", "もう", "a"], ["eaten", "食べてしまった", "v"], ["all animals", "動物をみな", "o"]] },
      { en: "\"Well...\" my friend says.", ja: "「えっと」友達は言います。", unit: "三人称単数現在形（三単現のs）", end: ".", vEnd: 2,
        chunks: [["\"Well...\"", "「えっと…」", "o"], ["my friend", "私の友達は", "s"], ["says", "言います", "v"]] },
      { en: "\"How about eating this?\"", ja: "「これ食べてみて」", unit: "⑬疑問詞（How系）", end: "?\"", vEnd: 1,
        chunks: [["\"How about", "「～はどう", "o"], ["eating", "食べるのは", "v"], ["this", "これを", "o"]] },
      { en: "\"This is a strawberry parfait!\"", ja: "「これは、いちごパフェだよ！」", unit: "be動詞（am・are・is）", end: "!\"", vEnd: 1,
        chunks: [["\"This", "「これは", "s"], ["is", "＝", "v"], ["a strawberry parfait", "いちごパフェ", "o"]] },
      { en: "\"It's sooooooo delicious!\" the boss dragon.", ja: "「とってもおいしい！」ボスはさけびます。", unit: "be動詞（am・are・is）", end: ".", vEnd: 0,
        chunks: [["\"It's", "「それは＝", "v"], ["sooooooo", "とーーーっても", "o"], ["delicious", "おいしい", "o", "!\""], ["the boss dragon", "ボスドラゴン", "o"]] },
      { en: "\"Yes. But we need forest for the berries.", ja: "「うん。でも木の実には森が必要で、", unit: "⑯接続詞", end: ".", vEnd: 3,
        chunks: [["\"Yes", "「うん", "o", "."], ["But", "でも", "o"], ["we", "ぼくらは", "s"], ["need", "必要とする", "v"], ["forest", "森を", "o"], ["for the berries", "木の実のために", "o"]] },
      { en: "And we need animals' milk for the ice cream.\"", ja: "アイスにも動物のミルクが必要なんだ」", unit: "⑯接続詞", end: ".\"", vEnd: 2,
        chunks: [["And", "そして", "o"], ["we", "ぼくらは", "s"], ["need", "必要とする", "v"], ["animals' milk", "動物のミルクを", "o"], ["for the ice cream", "アイスのために", "o"]] },
      { en: "\"OK...we stop firing forests.\"", ja: "「わかったよ……森を焼くのはやめる」", unit: "動名詞（～ing）", end: ".\"", vEnd: 1,
        chunks: [["\"OK...we", "「わかった…ぼくらは", "s"], ["stop", "やめる", "v"], ["firing", "焼くのを", "o"], ["forests", "森を", "o"]] },
      { en: "Then we all are friends now!", ja: "そしてぼくらは今やみんな友達！", unit: "be動詞（am・are・is）", end: "!", vEnd: 2,
        chunks: [["Then", "そして", "o"], ["we all", "ぼくらみんなは", "s"], ["are", "＝", "v"], ["friends", "友達", "o"], ["now", "今", "o"]] }
    ]
  };
  if (typeof module === "object" && module.exports) module.exports = COURSE;
  else { root.TYPING_COURSES = root.TYPING_COURSES || []; root.TYPING_COURSES.push(COURSE); }
})(typeof window !== "undefined" ? window : this);
