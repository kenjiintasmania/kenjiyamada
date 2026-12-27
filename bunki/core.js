/* bunki/core.js ─ 分岐訓練の材料と進めかた（画面を持たない部分）
 * ------------------------------------------------------------------
 * ここにあるのは、出す問題と、えらぶ・進む・開く・合わせるの決まりだけ。
 * 画面（bunki/index.html）とテスト（tools/tests/bunki_core.test.mjs）の両方から使う。
 *
 * ■ 先生が決めたこと
 *   ・これは、暗記した例文を出させる練習ではない。新しい自分の発想を形にするときの、思考回路の分岐の訓練（2026-12-26）。
 *   ・第1分岐：「感想・ようすをいいたいとき」のようにジャンルを出す → 枠 ＝・V から正しいほうをえらぶ →
 *     合っていたら ジャンル／文法構造／例文 の順に出す → 「次の問題へ進む」ボタンで進む（2026-12-27）。
 *   ・ウォーミングアップ＝タイピング例文の ＝ V 分析（typing/ の「＝ か V か」）。
 *   ・第1分岐をクリアした人に第2分岐が開く。2をクリアしたら3が開く（2026-12-27）。
 *   ・第2分岐：前半は ＝ ばかり、後半は V ばかり。主語を入れ分ける練習。
 *   ・第3分岐：前半・後半はそのまま。助動詞／時制を使い分ける練習。
 *   ・第4分岐：目的語／補語を使い分ける。
 *   ・第5分岐：動詞の前や文末の副詞、場所、時間を足す練習。
 *   ・実践：シチュエーション（言いたいこと）のメモや短文を日本語で出し、英語で打つ。足場かけは次の4つ（2026-12-27「実践もこれで作る」）。
 *       1 ＝ か V かを先にえらぶと、そのルートの英文が打つ目標になる（どちらでも言えるお題は両方通す）
 *       2 ヒントは自分で開ける。主語 → 動詞の形 → 右側の語 の順
 *       3 点は足すだけ。ヒントを開けても引かない。ヒントなしで打てた文は、別の色のバーで上に積む
 *       4 お題は、単語のメモ → 短文 → 生徒が自分で書いたメモ の順
 *   ・減点はしない（2026-12-22）。
 *   ・実践のつぎ（2026-12-27「これで作る」）：1 否定・疑問 → 2 2文 → 3 3文から1パラグラフ（1つの流れで一気に）→ 4 論説文。
 *     どの段も、先に入力練習（Are you / Do you / Can you だけ、don't / doesn't / won't だけ、because / for example / but、
 *     first / second / third）をしてから、どの状況でどれを使うかの使い分けに入る。
 *     語句の一覧と、論説文の出だし（I think that 〜、Some people say 〜, but 〜、For these reasons, など10個ほど）は、チャットで出した案を先生が見て決めた。
 *     1文を長くする練習（後置修飾、that 〜）は、今回は作らない。
 *   ・3つの帯（2026-12-27）：訓練 → 練習試合 → 実践 の3段階。メモから英語で打つ段と第6〜第9分岐は「練習試合」あつかいで、
 *     明るい版はアンバー、暗い版はダークパープル。その下に「実践」（ビビッドパープルやゴールド）を置く。
 *     実践は、ほんとうに一から作文する課題で、2段階。
 *       第一段階：1つの文の小テストのくり返し。メモが出る →「言いたいことはこれです。文章にしなさい」。
 *       第二段階：少し多めのメモ・表・グラフが出る → 1段落で、理由つき・具体例つきで、この情報を主張する。何問か。
 *
 * ■ 仮のもの（先生の返事で変える所）
 *   ・第1分岐の11本の分け方・文法構造の書き方・例文（1本目「感想・ようす／主語 ＝ 形容詞／It is fun.」だけは先生が例に使った）。
 *   ・第2〜第5分岐の問題の中身と数（どれも ＝ 6問・V 6問の12問）、選択肢、合ったときに出す3行の文。
 *   ・第4・第5分岐も、前半 ＝・後半 V にした（先生の言葉で前半・後半が決まっているのは第2・第3）。
 *   ・「クリア」＝その分岐を最後の問題まで進めること。1回目でえらべた数は見せるだけで、クリアの条件にしていない。
 *   ・ちがうものをえらんだとき：進まない。えらんだものがうすくなり、のこりからえらぶ。のこり1つになると光る。点は引かない。
 *   ・開いた分岐の記録：その端末の中だけ（画面側で localStorage の bunki_v1）。送らない。ほかのページの記録は読まない・変えない。
 *   ・実践が開く条件＝第5分岐のクリア。お題は 単語のメモ 8題・短文 8題から、1周に5題ずつ。
 *   ・実践の合わせ方：大文字小文字・文末の . ! ?・コンマ・空白の数は区別しない。it's などの短い形は is などにひらいて比べる。
 *     目標の文のほかに、同じ意味のよくある言い方（alt）も通す。一覧にない言い方は、正しくても「合った」にならない。
 *   ・実践の3段目（自分で書いたメモ）：正誤は出さない。形の確認（大文字で始まる・文末の記号・＝ なら be動詞）だけして、別の色で積む。
 *   ・つづきの4段を「第6〜第9分岐」とよぶこと。第6分岐が開く条件＝実践のお題（単語のメモ・短文）を最後まで進めたこと。
 *   ・つづきの4段の問題・お題の中身と数、入力練習の回数（第6〜第8は2回ずつ、第9は1回ずつ）、「I have two reasons.」を出だしに入れたこと。
 *   ・because / but / so は前の文につなげて書き、For example, / Also, は新しい文で始める形にしたこと。
 *   ・文を打つ所のヒント＝出だし → 語の頭文字 → 全文（自分で開ける。点は引かない）。
 *   ・目標の文と合わなかったあとは「自分の言い方で進む」をえらべる（正誤は見ない。見本とならべて出す）。第6分岐の（　）にはない。
 *   ・帯の分け方：訓練＝第1〜第5分岐／練習試合＝メモ作文（v3 までの「実践」）と第6〜第9分岐／実践＝第一段階・第二段階。
 *     v3 までの「実践」の段は、よび名を「メモ作文」に変えた（中身と記録はそのまま。記録の印は jissen のまま）。
 *   ・実践の色：暗い版＝ビビッドパープル、明るい版＝ゴールド。色がつくのは分岐一覧の行と、実践の画面のふち・バー。
 *   ・実践が開く条件：第一段階＝第9分岐のクリア／第二段階＝第一段階のクリア。クリア＝1周を最後まで進めたこと。
 *   ・第一段階：10問（10種類の言いたいことから1問ずつ。お題は20）。ヒントも枠えらびも出さない。
 *     一覧の言い方と合えば「合った文」。合わなかったあとは「この文で進む」（正誤は見ない。形の確認と見本を出す）。
 *     「見本を見て進む」もいつでもえらべる（何も足さない・引かない）。
 *   ・第二段階：1周3問（メモ → 表 → グラフ。お題は6）。正誤は見ない。形だけを見て、そろったものを足す
 *     （主張のことば／理由のことば／具体例のことば／資料のことばや数字／3文以上）。書き足して何度でもたしかめられ、へらない。
 *     そのあと見本を横にならべる。書いた文は、どこにも残さない・送らない（AI にも見せない）。
 *   ・実践の記録：クリアの印と、書いた文・段落の本数だけ（bunki_v1 の t）。
 *   ・実践 第三段階（自分の意見を AIモードに話す・書く）の仮のものは、下の「実践 第三段階」の所にまとめて書いてある。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BunkiCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var FRAMES = { eq: "＝", v: "V" };

  /* 第1分岐で出す11本。genre＝ジャンル（何を言いたいか）／shape＝文法構造／ex＝例文／frame＝枠（eq か v）。
     hint＝実践の3段目（自分のメモ）で開けるヒント。主語／動詞の形／右側の語 の順。 */
  var ROUTES = [
    { id: "e1", frame: "eq", genre: "感想・ようすをいいたいとき", shape: "主語 ＝ 形容詞", ex: ["It is fun."],
      hint: ["感想を言いたいもの・人（It / This book / She など）", "am / is / are（すんだ話は was / were、これからは will be）", "形容詞（fun / kind / difficult など）"] },
    { id: "e2", frame: "eq", genre: "正体・現状をいいたいとき", shape: "主語 ＝ 名詞", ex: ["She is my teacher."],
      hint: ["正体を言いたい人・もの", "am / is / are（すんだ話は was / were）", "名詞（a teacher / my friend など）"] },
    { id: "e3", frame: "eq", genre: "いる場所・あるものをいいたいとき", shape: "主語 ＝ 場所 ／ There ＝ もの", ex: ["He is in the gym."],
      hint: ["いる人（「〜がある」は There）", "is / are（すんだ話は was / were）", "場所（in the gym / on the desk など）"] },
    { id: "e4", frame: "eq", genre: "している最中をいいたいとき", shape: "主語 ＝ 〜ing", ex: ["We are walking."],
      hint: ["している人", "am / is / are（すんだ話は was / were）", "〜ing（walking / studying など）"] },
    { id: "e5", frame: "eq", genre: "される側をいいたいとき", shape: "主語 ＝ 過去分詞", ex: ["It is loved by everyone."],
      hint: ["される側の人・もの", "is / are（すんだ話は was / were）", "過去分詞（loved / built / used など）。する人は by のあと"] },
    { id: "v1", frame: "v", genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["I play soccer."],
      hint: ["I / You / We / They", "原形（play / study など）", "「〜を」にあたる語。そのあとに場所・時間"] },
    { id: "v2", frame: "v", genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["She plays soccer."],
      hint: ["He / She / It / 人の名前", "原形に s（plays / studies など）", "「〜を」にあたる語。そのあとに場所・時間"] },
    { id: "v3", frame: "v", genre: "過去の出来事をいいたいとき", shape: "主語 ＋ 過去形", ex: ["I played soccer."],
      hint: ["した人", "過去形（played / went など）", "「〜を」にあたる語。そのあとに場所・時間"] },
    { id: "v4", frame: "v", genre: "未来の出来事をいいたいとき", shape: "主語 ＋ will ＋ 原形", ex: ["I will play soccer."],
      hint: ["する人", "will ＋ 原形（will play など）", "「〜を」にあたる語。そのあとに場所・時間"] },
    { id: "v5", frame: "v", genre: "経験・続いていることをいいたいとき", shape: "主語 ＋ have ＋ 過去分詞", ex: ["I have played it before."],
      hint: ["した人・続けている人", "have / has ＋ 過去分詞（have played など）", "「〜を」にあたる語。そのあとに before / for 〜 / since 〜"] },
    { id: "v6", frame: "v", genre: "相手に動いてほしいとき", shape: "原形から始める", ex: ["Let's play.", "Please come."],
      hint: ["置かない（Let's / Please から始めてもよい）", "原形（play / come など）", "「〜を」にあたる語。そのあとに場所・時間"] }
  ];

  /* 3つの帯。訓練 → 練習試合 → 実践。色は画面側（bunki/index.html）で帯ごとに決める。 */
  var BANDS = [
    { id: "train", name: "訓練", lead: "えらんで、文の形を決める" },
    { id: "match", name: "練習試合", lead: "目標の文に合わせて打つ" },
    { id: "real", name: "実践", lead: "ルートを自分でえらんで組む" }
  ];

  /* 分岐のならび。前のものをクリアすると次が開く。band＝どの帯か。
     id が jissen の段は、v3 までは「実践」とよんでいた段（いまは「メモ作文」）。記録の印をそのまま使うため、id は変えない。 */
  var STAGES = [
    { id: "s1", band: "train", no: "第1分岐", name: "＝ か V か", lead: "言いたいことを見て、枠をえらぶ", ask: "これを英語で言うなら、どっちの枠？" },
    { id: "s2", band: "train", no: "第2分岐", name: "主語を入れる", lead: "前半は ＝、後半は V。主語を入れ分ける", ask: "だれ・何を主語にする？" },
    { id: "s3", band: "train", no: "第3分岐", name: "動詞の形をえらぶ", lead: "前半は ＝、後半は V。助動詞・時制を使い分ける", ask: "（　）に入る形は？" },
    { id: "s4", band: "train", no: "第4分岐", name: "右側に置くもの", lead: "補語・目的語を使い分ける", ask: "（　）に入るのは？" },
    { id: "s5", band: "train", no: "第5分岐", name: "足すもの", lead: "動詞の前や文末に、副詞・場所・時間を足す", ask: "足したあとの文は、どれ？" },
    { id: "jissen", band: "match", no: "メモ作文", name: "メモから英語で打つ", lead: "日本語のメモや短文を見て、英語で打つ", ask: "" },
    { id: "s6", band: "match", no: "第6分岐", name: "たずねる・打ち消す", lead: "入力練習 → 使い分け。Are you / Do you … と isn't / don't …", ask: "" },
    { id: "s7", band: "match", no: "第7分岐", name: "2文をつなぐ", lead: "入力練習 → 使い分け。because / but / so / For example, / Also,", ask: "" },
    { id: "s8", band: "match", no: "第8分岐", name: "3文から1パラグラフ", lead: "入力練習 → 意見・理由・例の3文 → 1パラグラフに広げる", ask: "" },
    { id: "s9", band: "match", no: "第9分岐", name: "論説文", lead: "入力練習 → キーセンテンスをならべる → 段落に広げる", ask: "" },
    { id: "t1", band: "real", no: "実践 第一段階", name: "パーツで1文を組む", lead: "メモを見て、パーツをならべて1文を組む。＝ でも V でも組める。動詞の形・always・打ち消す・たずねる もまざる。6問", ask: "言いたいことは、これです。パーツをならべて、1文の英語にしなさい。" },
    { id: "t2", band: "real", no: "実践 第二段階", name: "カードで1段落を組む", lead: "メモ・表・グラフを見て、主張・理由・具体例・しめのカードをならべる。3問", ask: "" },
    { id: "t3", band: "real", no: "実践 第三段階", name: "自分の意見を AI に話す・書く", lead: "答えの決まっていないお題に、自分の意見を言う。AIモードが聞き手", ask: "" }
  ];

  /* 第2〜第5分岐の問題。half＝前半（eq）か後半（v）／jp＝言いたいこと／frame＝英文のわく（（　）が入る所）／
     第2分岐の選択肢は「主語＋それに合う動詞」の組（v8 から）。どの選択肢も主語と動詞の形は合っていて、言いたいことを読まないと決まらない。
     第5分岐の合わない選択肢は、生徒が実際に書く形（be動詞ぬけ・I am always play・副詞や時間の置き場所ちがい）にしてある。
     add＝足す語（第5分岐）／c＝選択肢（1つ目が合っているもの。出すときにならべかえる）／
     genre・shape・ex＝合ったときに出す ジャンル／文法構造／例文。 */
  var QUIZ = {
    s2: [
      { id: "2e1", half: "eq", jp: "サッカー、楽しい！", frame: "（　）fun.", c: ["It is", "I am", "He is"],
        genre: "感想・ようすをいいたいとき", shape: "It ＝ 形容詞（感想を言うものを左に置く）", ex: ["It is fun."] },
      { id: "2e2", half: "eq", jp: "わたし、おなかすいた", frame: "（　）hungry.", c: ["I am", "It is", "You are"],
        genre: "感想・ようすをいいたいとき", shape: "I ＝ 形容詞（ようすを言う本人を左に置く。I なら am）", ex: ["I am hungry."] },
      { id: "2e3", half: "eq", jp: "母は看護師", frame: "（　）a nurse.", c: ["My mother is", "I am", "It is"],
        genre: "正体・現状をいいたいとき", shape: "人 ＝ 名詞（正体を言う人を左に置く）", ex: ["My mother is a nurse."] },
      { id: "2e4", half: "eq", jp: "机の上に本がある", frame: "（　）a book on the desk.", c: ["There is", "It is", "The desk is"],
        genre: "いる場所・あるものをいいたいとき", shape: "There ＝ もの ＋ 場所（「〜がある」は There から）", ex: ["There is a book on the desk."] },
      { id: "2e5", half: "eq", jp: "わたしたち、いま歩いてるところ", frame: "（　）walking now.", c: ["We are", "I am", "They are"],
        genre: "している最中をいいたいとき", shape: "している人 ＝ 〜ing", ex: ["We are walking now."] },
      { id: "2e6", half: "eq", jp: "この歌は、みんなに愛されてる", frame: "（　）loved by everyone.", c: ["This song is", "Everyone is", "I am"],
        genre: "される側をいいたいとき", shape: "される側 ＝ 過去分詞（する人は by のあと）", ex: ["This song is loved by everyone."] },
      { id: "2v1", half: "v", jp: "わたしは毎日サッカーをする", frame: "（　）soccer every day.", c: ["I play", "She plays", "My brother plays"],
        genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["I play soccer every day."] },
      { id: "2v2", half: "v", jp: "姉は毎日ピアノをひく", frame: "（　）the piano every day.", c: ["My sister plays", "I play", "They play"],
        genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["My sister plays the piano every day."] },
      { id: "2v3", half: "v", jp: "わたしたちは歩いて学校に行く", frame: "（　）to school.", c: ["We walk", "He walks", "My friend walks"],
        genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["We walk to school."] },
      { id: "2v4", half: "v", jp: "かれは東京に住んでいる", frame: "（　）in Tokyo.", c: ["He lives", "I live", "They live"],
        genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["He lives in Tokyo."] },
      { id: "2v5", half: "v", jp: "きのう、雨がふった", frame: "（　）yesterday.", c: ["It rained", "I rained", "We rained"],
        genre: "過去の出来事をいいたいとき", shape: "It ＋ 過去形（天気は It から）", ex: ["It rained yesterday."] },
      { id: "2v6", half: "v", jp: "窓を開けてください", frame: "（　）open the window, please.", c: ["（置かない）", "I", "We"],
        genre: "相手に動いてほしいとき", shape: "原形から始める（主語は置かない）", ex: ["Open the window, please."] }
    ],
    s3: [
      { id: "3e1", half: "eq", jp: "きのうの試合、楽しかった", frame: "The game （　）fun.", c: ["was", "is", "will be", "can be"],
        genre: "すんだことの感想をいいたいとき", shape: "主語 ＝（was / were）形容詞", ex: ["The game was fun."] },
      { id: "3e2", half: "eq", jp: "あしたは晴れる", frame: "It （　）sunny tomorrow.", c: ["will be", "is", "was", "can be"],
        genre: "これからのようすをいいたいとき", shape: "主語 ＝（will be）形容詞", ex: ["It will be sunny tomorrow."] },
      { id: "3e3", half: "eq", jp: "いま、ねむい", frame: "I （　）sleepy now.", c: ["am", "was", "will be", "can be"],
        genre: "いまのようすをいいたいとき", shape: "主語 ＝（am / is / are）形容詞", ex: ["I am sleepy now."] },
      { id: "3e4", half: "eq", jp: "父は、むかし野球選手だった", frame: "My father （　）a baseball player.", c: ["was", "is", "will be", "can be"],
        genre: "むかしの正体をいいたいとき", shape: "主語 ＝（was / were）名詞", ex: ["My father was a baseball player."] },
      { id: "3e5", half: "eq", jp: "だれでもヒーローになれる", frame: "Anyone （　）a hero.", c: ["can be", "is", "was", "will be"],
        genre: "なれる・ありうるをいいたいとき", shape: "主語 ＝（can be）名詞", ex: ["Anyone can be a hero."] },
      { id: "3e6", half: "eq", jp: "かのじょは、いま図書館にいる", frame: "She （　）in the library now.", c: ["is", "was", "will be", "can be"],
        genre: "いまいる場所をいいたいとき", shape: "主語 ＝（am / is / are）場所", ex: ["She is in the library now."] },
      { id: "3v1", half: "v", jp: "わたしは毎日サッカーをする", frame: "I （　）soccer every day.", c: ["play", "plays", "played", "will play"],
        genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["I play soccer every day."] },
      { id: "3v2", half: "v", jp: "姉は毎日ピアノをひく", frame: "My sister （　）the piano every day.", c: ["plays", "play", "played", "will play"],
        genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["My sister plays the piano every day."] },
      { id: "3v3", half: "v", jp: "きのう、公園でサッカーをした", frame: "I （　）soccer in the park yesterday.", c: ["played", "play", "plays", "will play"],
        genre: "過去の出来事をいいたいとき", shape: "主語 ＋ 過去形", ex: ["I played soccer in the park yesterday."] },
      { id: "3v4", half: "v", jp: "あした、図書館で勉強する", frame: "I （　）in the library tomorrow.", c: ["will study", "study", "studied", "can study"],
        genre: "未来の出来事をいいたいとき", shape: "主語 ＋ will ＋ 原形", ex: ["I will study in the library tomorrow."] },
      { id: "3v5", half: "v", jp: "わたしは、ギターがひける", frame: "I （　）the guitar.", c: ["can play", "play", "played", "will play"],
        genre: "できることをいいたいとき", shape: "主語 ＋ can ＋ 原形", ex: ["I can play the guitar."] },
      { id: "3v6", half: "v", jp: "3年前からずっと、ここに住んでいる", frame: "I （　）here for three years.", c: ["have lived", "live", "lived", "will live"],
        genre: "経験・続いていることをいいたいとき", shape: "主語 ＋ have ＋ 過去分詞", ex: ["I have lived here for three years."] }
    ],
    s4: [
      { id: "4e1", half: "eq", jp: "サッカーは楽しい", frame: "Soccer is （　）.", c: ["fun", "enjoy", "play"],
        genre: "感想・ようすをいいたいとき", shape: "主語 ＝ 形容詞（＝ の右に、動詞の原形は置かない）", ex: ["Soccer is fun."] },
      { id: "4e2", half: "eq", jp: "母は看護師", frame: "My mother is （　）.", c: ["a nurse", "work", "at a nurse"],
        genre: "正体・現状をいいたいとき", shape: "主語 ＝ 名詞", ex: ["My mother is a nurse."] },
      { id: "4e3", half: "eq", jp: "かれは体育館にいる", frame: "He is （　）.", c: ["in the gym", "the gym", "go to the gym"],
        genre: "いる場所・あるものをいいたいとき", shape: "主語 ＝ 場所（in / at / on などをつけて置く）", ex: ["He is in the gym."] },
      { id: "4e4", half: "eq", jp: "わたしたちは、いま歩いている", frame: "We are （　）now.", c: ["walking", "walk", "walked"],
        genre: "している最中をいいたいとき", shape: "主語 ＝ 〜ing", ex: ["We are walking now."] },
      { id: "4e5", half: "eq", jp: "この歌は、みんなに愛されている", frame: "This song is （　）by everyone.", c: ["loved", "love", "loving"],
        genre: "される側をいいたいとき", shape: "主語 ＝ 過去分詞", ex: ["This song is loved by everyone."] },
      { id: "4e6", half: "eq", jp: "きょうは、ひま", frame: "I am （　）today.", c: ["free", "a free", "freedom"],
        genre: "感想・ようすをいいたいとき", shape: "主語 ＝ 形容詞（形容詞だけのときは a をつけない）", ex: ["I am free today."] },
      { id: "4v1", half: "v", jp: "わたしは毎日サッカーをする", frame: "I play （　）every day.", c: ["soccer", "to soccer", "in soccer"],
        genre: "「〜を」があるとき", shape: "主語 ＋ V ＋ 目的語（V のすぐあとに、そのまま置く）", ex: ["I play soccer every day."] },
      { id: "4v2", half: "v", jp: "わたしは学校に行く", frame: "I go （　）.", c: ["to school", "school", "in school"],
        genre: "行き先をいいたいとき", shape: "主語 ＋ V ＋ to 場所（go は目的語をとらない）", ex: ["I go to school."] },
      { id: "4v3", half: "v", jp: "かれは犬が好き", frame: "He likes （　）.", c: ["dogs", "to dogs", "for dogs"],
        genre: "好きなものをいいたいとき", shape: "主語 ＋ V ＋ 目的語（「〜が好き」の「〜」も目的語）", ex: ["He likes dogs."] },
      { id: "4v4", half: "v", jp: "母がわたしにプレゼントをくれた", frame: "My mother gave （　）.", c: ["me a present", "a present me", "to me a present"],
        genre: "「だれに・何を」があるとき", shape: "主語 ＋ V ＋ 人 ＋ もの", ex: ["My mother gave me a present."] },
      { id: "4v5", half: "v", jp: "わたしたちは、その犬をポチとよぶ", frame: "We call （　）.", c: ["the dog Pochi", "Pochi the dog", "the dog is Pochi"],
        genre: "「何を・どうよぶ」があるとき", shape: "主語 ＋ V ＋ 目的語 ＋ 補語（よび名は、目的語のすぐ後ろ）", ex: ["We call the dog Pochi."] },
      { id: "4v6", half: "v", jp: "うれしそうだね", frame: "You look （　）.", c: ["happy", "happily", "at happy"],
        genre: "見たようすをいいたいとき", shape: "主語 ＋ V ＋ 補語（look のあとは形容詞）", ex: ["You look happy."] }
    ],
    s5: [
      { id: "5e1", half: "eq", jp: "かれは、いつも親切だ", frame: "He is kind.", add: "always",
        c: ["He is always kind.", "He always kind.", "Always he is kind."],
        genre: "「いつも」を足したいとき", shape: "主語 ＝ 副詞 ＋ 形容詞（always は ＝ のすぐあと）", ex: ["He is always kind."] },
      { id: "5e2", half: "eq", jp: "わたしは、きのう家にいた", frame: "I was at home.", add: "yesterday",
        c: ["I was at home yesterday.", "I was yesterday at home.", "I yesterday was at home."],
        genre: "「いつ」を足したいとき", shape: "主語 ＝ 場所 ＋ 時間（時間は文末）", ex: ["I was at home yesterday."] },
      { id: "5e3", half: "eq", jp: "この店は、日曜日はこんでいる", frame: "This shop is crowded.", add: "on Sundays",
        c: ["This shop is crowded on Sundays.", "This shop is on Sundays crowded.", "This shop on Sundays is crowded."],
        genre: "「いつ」を足したいとき", shape: "主語 ＝ 形容詞 ＋ 時間（時間は文末）", ex: ["This shop is crowded on Sundays."] },
      { id: "5e4", half: "eq", jp: "わたしたちは、いま公園で歩いている", frame: "We are walking.", add: "in the park ／ now",
        c: ["We are walking in the park now.", "We are in the park now walking.", "We now in the park are walking."],
        genre: "「どこで・いつ」を足したいとき", shape: "主語 ＝ 〜ing ＋ 場所 ＋ 時間（場所 → 時間の順）", ex: ["We are walking in the park now."] },
      { id: "5e5", half: "eq", jp: "かのじょは、ときどき学校におくれる", frame: "She is late for school.", add: "sometimes",
        c: ["She is sometimes late for school.", "She sometimes late for school.", "She sometimes lates for school."],
        genre: "「ときどき」を足したいとき", shape: "主語 ＝ 副詞 ＋ 形容詞（sometimes は ＝ のすぐあと）", ex: ["She is sometimes late for school."] },
      { id: "5e6", half: "eq", jp: "この寺は、500年前に京都で建てられた", frame: "This temple was built.", add: "in Kyoto ／ 500 years ago",
        c: ["This temple was built in Kyoto 500 years ago.", "This temple was 500 years ago in Kyoto built.", "This temple in Kyoto 500 years ago was built."],
        genre: "「どこで・いつ」を足したいとき", shape: "主語 ＝ 過去分詞 ＋ 場所 ＋ 時間（場所 → 時間の順）", ex: ["This temple was built in Kyoto 500 years ago."] },
      { id: "5v1", half: "v", jp: "わたしは、いつもサッカーをする", frame: "I play soccer.", add: "always",
        c: ["I always play soccer.", "I play always soccer.", "I am always play soccer."],
        genre: "「いつも」を足したいとき", shape: "主語 ＋ 副詞 ＋ V ＋ 目的語（always は V のすぐ前）", ex: ["I always play soccer."] },
      { id: "5v2", half: "v", jp: "わたしは、公園でサッカーをする", frame: "I play soccer.", add: "in the park",
        c: ["I play soccer in the park.", "I in the park play soccer.", "I play in the park soccer."],
        genre: "「どこで」を足したいとき", shape: "主語 ＋ V ＋ 目的語 ＋ 場所（場所は文末）", ex: ["I play soccer in the park."] },
      { id: "5v3", half: "v", jp: "わたしは、きのうサッカーをした", frame: "I played soccer.", add: "yesterday",
        c: ["I played soccer yesterday.", "I yesterday played soccer.", "I played yesterday soccer."],
        genre: "「いつ」を足したいとき", shape: "主語 ＋ V ＋ 目的語 ＋ 時間（時間は文末）", ex: ["I played soccer yesterday."] },
      { id: "5v4", half: "v", jp: "わたしは、毎日公園でサッカーをする", frame: "I play soccer.", add: "in the park ／ every day",
        c: ["I play soccer in the park every day.", "I every day in the park play soccer.", "I play every day soccer in the park."],
        genre: "「どこで・いつ」を足したいとき", shape: "主語 ＋ V ＋ 目的語 ＋ 場所 ＋ 時間（場所 → 時間の順）", ex: ["I play soccer in the park every day."] },
      { id: "5v5", half: "v", jp: "姉は、ふつう7時に朝ごはんを食べる", frame: "My sister eats breakfast.", add: "usually ／ at seven",
        c: ["My sister usually eats breakfast at seven.", "My sister eats usually breakfast at seven.", "My sister at seven usually eats breakfast."],
        genre: "「ふつう・何時に」を足したいとき", shape: "主語 ＋ 副詞 ＋ V ＋ 目的語 ＋ 時間", ex: ["My sister usually eats breakfast at seven."] },
      { id: "5v6", half: "v", jp: "わたしは、あした図書館で英語を勉強する", frame: "I will study English.", add: "in the library ／ tomorrow",
        c: ["I will study English in the library tomorrow.", "I will tomorrow in the library study English.", "I will study in the library English tomorrow."],
        genre: "「どこで・いつ」を足したいとき", shape: "主語 ＋ will ＋ V ＋ 目的語 ＋ 場所 ＋ 時間（場所 → 時間の順）", ex: ["I will study English in the library tomorrow."] }
    ]
  };

  /* 実践のお題。dan＝1 単語のメモ／2 短文。eq・v＝そのルートで言うときの目標の文（言えないルートは null）。
     h＝ヒント（主語／動詞の形／右側の語）／full＝目標の文／alt＝同じ意味で通すほかの言い方。 */
  var JISSEN = [
    { id: "j101", dan: 1, jp: "サッカー／楽しい",
      eq: { h: ["Soccer", "is", "fun"], full: "Soccer is fun.", alt: ["It is fun."] },
      v: { h: ["I", "like", "soccer"], full: "I like soccer.", alt: ["I enjoy soccer.", "I love soccer."] } },
    { id: "j102", dan: 1, jp: "母／看護師",
      eq: { h: ["My mother", "is", "a nurse"], full: "My mother is a nurse.", alt: ["My mom is a nurse."] }, v: null },
    { id: "j103", dan: 1, jp: "わたし／毎日／ピアノ／ひく", eq: null,
      v: { h: ["I", "play", "the piano every day"], full: "I play the piano every day.", alt: ["I play piano every day.", "Every day I play the piano."] } },
    { id: "j104", dan: 1, jp: "兄／いま／体育館",
      eq: { h: ["My brother", "is", "in the gym now"], full: "My brother is in the gym now.",
        alt: ["My brother is now in the gym.", "Now my brother is in the gym.", "My brother is at the gym now."] }, v: null },
    { id: "j105", dan: 1, jp: "きのう／映画／見た", eq: null,
      v: { h: ["I", "watched", "a movie yesterday"], full: "I watched a movie yesterday.",
        alt: ["I saw a movie yesterday.", "Yesterday I watched a movie.", "Yesterday I saw a movie."] } },
    { id: "j106", dan: 1, jp: "テスト／むずかしかった",
      eq: { h: ["The test", "was", "difficult"], full: "The test was difficult.",
        alt: ["The test was hard.", "It was difficult.", "It was hard."] }, v: null },
    { id: "j107", dan: 1, jp: "あした／雨",
      eq: { h: ["It", "will be", "rainy tomorrow"], full: "It will be rainy tomorrow.",
        alt: ["Tomorrow will be rainy.", "It is going to be rainy tomorrow."] },
      v: { h: ["It", "will rain", "tomorrow"], full: "It will rain tomorrow.",
        alt: ["Tomorrow it will rain.", "It is going to rain tomorrow."] } },
    { id: "j108", dan: 1, jp: "姉／ねこ／好き", eq: null,
      v: { h: ["My sister", "likes", "cats"], full: "My sister likes cats.", alt: ["My sister loves cats."] } },
    { id: "j201", dan: 2, jp: "このカレー、おいしい。",
      eq: { h: ["This curry", "is", "delicious"], full: "This curry is delicious.",
        alt: ["This curry is good.", "This curry is tasty.", "This curry is yummy."] },
      v: { h: ["This curry", "tastes", "good"], full: "This curry tastes good.",
        alt: ["This curry tastes delicious.", "I like this curry."] } },
    { id: "j202", dan: 2, jp: "わたしは毎朝6時に起きる。", eq: null,
      v: { h: ["I", "get up", "at six every morning"], full: "I get up at six every morning.",
        alt: ["I get up at 6 every morning.", "I wake up at six every morning.", "I wake up at 6 every morning.",
          "Every morning I get up at six.", "Every morning I get up at 6."] } },
    { id: "j203", dan: 2, jp: "かれはいま、宿題をしている。",
      eq: { h: ["He", "is", "doing his homework now"], full: "He is doing his homework now.",
        alt: ["He is doing homework now.", "He is doing his homework.", "He is now doing his homework.", "Now he is doing his homework."] }, v: null },
    { id: "j204", dan: 2, jp: "この歌はみんなに愛されている。",
      eq: { h: ["This song", "is", "loved by everyone"], full: "This song is loved by everyone.", alt: ["This song is loved by everybody."] },
      v: { h: ["Everyone", "loves", "this song"], full: "Everyone loves this song.", alt: ["Everybody loves this song."] } },
    { id: "j205", dan: 2, jp: "わたしは去年、京都に行った。", eq: null,
      v: { h: ["I", "went", "to Kyoto last year"], full: "I went to Kyoto last year.",
        alt: ["Last year I went to Kyoto.", "I visited Kyoto last year.", "Last year I visited Kyoto."] } },
    { id: "j206", dan: 2, jp: "父は野球選手だった。",
      eq: { h: ["My father", "was", "a baseball player"], full: "My father was a baseball player.", alt: ["My dad was a baseball player."] }, v: null },
    { id: "j207", dan: 2, jp: "窓を開けてください。", eq: null,
      v: { h: ["置かない（Please から始める）", "open", "the window"], full: "Please open the window.",
        alt: ["Open the window, please."] } },
    { id: "j208", dan: 2, jp: "わたしは、あしたはひまです。",
      eq: { h: ["I", "will be", "free tomorrow"], full: "I will be free tomorrow.",
        alt: ["I am free tomorrow.", "Tomorrow I will be free.", "Tomorrow I am free."] }, v: null }
  ];
  var JISSEN_PER_DAN = 5;

  function shuffle(a, rnd) {
    var i, j, x; a = a.slice();
    for (i = a.length - 1; i > 0; i--) { j = Math.floor((rnd || Math.random)() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function byId(id) { for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].id === id) return ROUTES[i]; return null; }
  function stage(id) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i]; return null; }

  /* 第1分岐の出す順（0〜10 をならべかえたもの）。lastId＝前の周の最後に出したもの（同じものからは始めない）。
     rnd は 0〜1 を返す関数（テストでは決まった数を入れる）。 */
  function order(lastId, rnd) {
    var n = ROUTES.length, a = [], i, x;
    for (i = 0; i < n; i++) a.push(i);
    a = shuffle(a, rnd);
    if (lastId && n > 1 && ROUTES[a[0]].id === lastId) { x = a[0]; a[0] = a[n - 1]; a[n - 1] = x; }
    return a;
  }

  /* 1周ぶんの問題をつくる。どの分岐も同じ形にそろえる：
     { src＝もとの材料, half, opts:[{ t＝ボタンの字, right＝合っているか }] }
     第1分岐は ＝・V の2つ（ならべかえない）。第2〜第5分岐は、前半 ＝・後半 V（それぞれの中でならべかえ、選択肢もならべかえる）。
     opt.keep＝ならべかえない（テスト用）／opt.order＝第1分岐の出す順を決める（テスト用）。 */
  function makeRound(stageId, opt) {
    opt = opt || {};
    var rnd = opt.rnd, qs = [];
    if (stageId === "s1") {
      (opt.order || order(opt.lastId, rnd)).forEach(function (i) {
        var r = ROUTES[i];
        qs.push({ src: r, half: r.frame, opts: [{ t: FRAMES.eq, right: r.frame === "eq" }, { t: FRAMES.v, right: r.frame === "v" }] });
      });
    } else {
      var items = QUIZ[stageId]; if (!items) return null;
      ["eq", "v"].forEach(function (h) {
        var part = items.filter(function (it) { return it.half === h; });
        (opt.keep ? part : shuffle(part, rnd)).forEach(function (it) {
          var o = it.c.map(function (t, k) { return { t: t, right: k === 0 }; });
          qs.push({ src: it, half: it.half, opts: opt.keep ? o : shuffle(o, rnd) });
        });
      });
    }
    return { stage: stageId, qs: qs, i: 0, phase: "pick", missed: false, tried: [], first: 0, again: [], done: false };
  }

  function current(round) { return round.done ? null : round.qs[round.i]; }

  /* k 番目のボタンをえらぶ。返り値："ok" 合っている（答えを見せる番になった）／"miss" ちがう（進まない）／"skip" いまは受けない。 */
  function pick(round, k) {
    if (round.done || round.phase !== "pick") return "skip";
    var q = current(round);
    if (typeof k !== "number" || k < 0 || k >= q.opts.length || k !== Math.floor(k)) return "skip";
    if (round.tried.indexOf(k) >= 0) return "skip";
    if (!q.opts[k].right) { round.missed = true; round.tried.push(k); return "miss"; }
    if (round.missed) round.again.push(q.src.id); else round.first++;
    round.phase = "show";
    return "ok";
  }

  /* まだえらんでいないボタンが1つだけになったら、その番号（光らせる）。そうでなければ -1。 */
  function lastLeft(round) {
    var q = current(round), left = [], k;
    if (!q || round.phase !== "pick") return -1;
    for (k = 0; k < q.opts.length; k++) if (round.tried.indexOf(k) < 0) left.push(k);
    return left.length === 1 ? left[0] : -1;
  }

  /* 「次の問題へ進む」。返り値："next" 次が出た／"end" 1周おわった／"skip" いまは受けない。 */
  function next(round) {
    if (round.done || round.phase !== "show") return "skip";
    round.i++; round.missed = false; round.tried = [];
    if (round.i >= round.qs.length) { round.done = true; round.phase = "end"; return "end"; }
    round.phase = "pick";
    return "next";
  }

  /* 1周のまとめ。first＝1回目でえらべた数／again＝えらび直してから進んだもの（出した順）。 */
  function summary(round) {
    var map = {};
    round.qs.forEach(function (q) { map[q.src.id] = q.src; });
    return { total: round.qs.length, first: round.first, again: round.again.map(function (id) { return map[id]; }) };
  }

  /* ---- 開く・クリア（記録の中身。置き場所は画面側） ---- */
  var CHAIN = STAGES.map(function (s) { return s.id; });

  /* 端末から読んだ文字列を、決まった形にそろえる。こわれていたら、何もクリアしていない形にする。 */
  function readProg(text) {
    var p = { c: {}, j: { plain: 0, hint: 0, own: 0 }, t: { one: 0, para: 0, oneT: 0, paraT: 0, full1: 0, full2: 0 } }, o = null;
    try { o = typeof text === "string" ? JSON.parse(text) : text; } catch (e) { o = null; }
    if (o && typeof o === "object") {
      CHAIN.forEach(function (id) { if (o.c && o.c[id]) p.c[id] = 1; });
      ["plain", "hint", "own"].forEach(function (k) {
        var n = o.j && Number(o.j[k]); if (n > 0 && isFinite(n)) p.j[k] = Math.floor(n);
      });
      ["one", "para", "oneT", "paraT"].forEach(function (k) {                   // 実践で組めた文・段落の本数と、そのうち見ないで打てた本数
        var n = o.t && Number(o.t[k]); if (n > 0 && isFinite(n)) p.t[k] = Math.floor(n);
      });
      ["full1", "full2"].forEach(function (k) { if (o.t && o.t[k]) p.t[k] = 1; });   // 第一段階・第二段階を、見本を見ずに1周組めた印（第三段階が開く条件）
    }
    return p;
  }
  /* 第三段階（自分の意見）が開く条件：第一段階と第二段階を、どちらも見本を見ずに1周組めたこと。 */
  function realOpen(prog) { return !!(prog && prog.t && prog.t.full1 && prog.t.full2); }
  function isOpen(prog, id) {
    var k = CHAIN.indexOf(id);
    if (k < 0) return false;
    if (id === "t3") return realOpen(prog);
    return k === 0 || !!(prog && prog.c && prog.c[CHAIN[k - 1]]);
  }
  function isClear(prog, id) { return !!(prog && prog.c && prog.c[id]); }
  /* クリアを書く。返り値：{ first＝はじめてのクリアか, opened＝これで開いた分岐の id（なければ ""） }。 */
  function setClear(prog, id) {
    var k = CHAIN.indexOf(id);
    if (k < 0) return { first: false, opened: "" };
    var first = !prog.c[id]; prog.c[id] = 1;
    var nx = first && k + 1 < CHAIN.length ? CHAIN[k + 1] : "";
    return { first: first, opened: nx && isOpen(prog, nx) ? nx : "" };   // 第三段階は、クリアだけでは開かない（realOpen）
  }
  /* 第一段階（which＝1）・第二段階（which＝2）を、見本を見ずに1周組めた印をつける。返り値：これで第三段階が開いたか。 */
  function setFull(prog, which) {
    var was = realOpen(prog);
    prog.t[which === 2 ? "full2" : "full1"] = 1;
    return !was && realOpen(prog);
  }
  function nextStage(id) { var k = CHAIN.indexOf(id); return k >= 0 && k + 1 < CHAIN.length ? CHAIN[k + 1] : ""; }

  /* ---- 実践 ---- */
  /* 1周ぶんのお題：[単語のメモ n 題, 短文 n 題]。 */
  function jissenSet(rnd, n) {
    n = n || JISSEN_PER_DAN;
    return [1, 2].map(function (d) {
      return shuffle(JISSEN.filter(function (it) { return it.dan === d; }), rnd).slice(0, n);
    });
  }
  /* お題をそのルートで言うときの目標（言えないルートは null）。 */
  function routeOf(item, frame) { return item && (frame === "eq" || frame === "v") ? item[frame] : null; }

  var SHORT = [[/\b(it|he|she|that|there|this|what|who)'s\b/g, "$1 is"], [/\bi'm\b/g, "i am"],
    [/\b(we|you|they)'re\b/g, "$1 are"], [/\b(i|you|he|she|it|we|they)'ll\b/g, "$1 will"],
    [/\b(i|you|we|they)'ve\b/g, "$1 have"]];
  /* 比べる前のそろえ方：全角を半角に、小文字に、文の記号（. , ! ?）をのぞき、空白を1つに、短い形をひらく。 */
  function norm(text) {
    var s = String(text == null ? "" : text);
    if (s.normalize) s = s.normalize("NFKC");
    s = s.replace(/[\u2018\u2019\u02BC`\u00B4]/g, "'").toLowerCase().replace(/[.,!?\u3002\u3001]/g, " ");
    SHORT.forEach(function (p) { s = s.replace(p[0], p[1]); });
    return s.replace(/\s+/g, " ").replace(/^ | $/g, "");
  }
  /* 打った文を、目標の文と合わせる。ok＝目標か、通す言い方のどれかと同じ／hit＝合った文／
     lead＝目標の文と頭から何語同じか／total＝目標の文の語数／empty＝何も打っていない。 */
  function judge(route, text) {
    var t = norm(text), all = [route.full].concat(route.alt || []), k, hit = "";
    for (k = 0; k < all.length; k++) if (t && norm(all[k]) === t) { hit = all[k]; break; }
    var a = t ? t.split(" ") : [], b = norm(route.full).split(" "), lead = 0;
    while (lead < a.length && lead < b.length && a[lead] === b[lead]) lead++;
    return { ok: !!hit, hit: hit, lead: lead, total: b.length, empty: !t };
  }
  /* 自分で書いた文の、形の確認（正誤ではない）。 */
  function formCheck(text, frame) {
    var s = String(text == null ? "" : text); if (s.normalize) s = s.normalize("NFKC");
    s = s.replace(/[\u2018\u2019]/g, "'").replace(/^\s+|\s+$/g, "");
    var out = [{ label: "大文字で始まっている", ok: /^[A-Z]/.test(s) },
      { label: "文の終わりに . か ! か ? がある", ok: /[.!?]$/.test(s) }];
    if (frame === "eq") out.push({ label: "＝ にあたる語（am / is / are / was / were / be）が入っている",
      ok: /(^|[^a-z])(am|is|are|was|were|be|been)([^a-z]|$)|[a-z]'(m|s|re)([^a-z]|$)/i.test(s) });
    return out;
  }
  /* 積むバーのならび：ヒントを開けて打てた文 → 自分の文 → ヒントなしで打てた文（画面ではこれが上に来る）。同じ色の中は打った順。 */
  var RANK = { hint: 0, own: 1, plain: 2 };
  function stackOrder(bars) {
    return bars.map(function (b, i) { return { b: b, i: i }; })
      .sort(function (x, y) { return (RANK[x.b.kind] - RANK[y.b.kind]) || (x.i - y.i); })
      .map(function (x) { return x.b; });
  }

  /* ==================================================================
     つづきの4段（第6〜第9分岐）。先生の依頼 2026-12-27「これで作る」。
     どの段も 入力練習（決まった語句を見て打つ）→ 使い分け（状況を見て、えらんで打つ）の順。
       第6分岐＝たずねる・打ち消す／第7分岐＝2文をつなぐ／第8分岐＝3文から1パラグラフ／第9分岐＝論説文。
     t＝見て打つ語句／jp＝その語句のはたらき、または言いたいこと／ex＝例文／full＝目標の文／
     alt＝同じ意味で通すほかの言い方。（a|b）と書くと、a の形と b の形の両方を通す。
     ================================================================== */
  var NEXT = {
    s6: {
      laps: 2,
      drill: [
        { t: "Are you", jp: "＝ の文をたずねる", ex: "Are you free?" },
        { t: "Do you", jp: "V の文をたずねる（ふだんの話）", ex: "Do you like dogs?" },
        { t: "Did you", jp: "V の文をたずねる（すんだ話）", ex: "Did you play tennis yesterday?" },
        { t: "Can you", jp: "できるかをたずねる", ex: "Can you swim?" },
        { t: "Will you", jp: "これからのことをたずねる", ex: "Will you come tomorrow?" },
        { t: "isn't", jp: "＝ の文を打ち消す", ex: "He isn't busy." },
        { t: "don't", jp: "V の文を打ち消す（I / you / we / they）", ex: "I don't like coffee." },
        { t: "doesn't", jp: "V の文を打ち消す（he / she / it）", ex: "She doesn't play tennis." },
        { t: "didn't", jp: "V の文を打ち消す（すんだ話）", ex: "We didn't go." },
        { t: "won't", jp: "これからのことを打ち消す", ex: "I won't go." },
        { t: "can't", jp: "できないと言う", ex: "I can't swim." }
      ],
      pal: { q: ["Are you", "Do you", "Did you", "Can you", "Will you"], n: ["isn't", "don't", "doesn't", "didn't", "won't", "can't"] },
      use: [
        { id: "6q1", half: "q", jp: "相手に、いまひまか聞きたい", frame: "（　）free now?", a: "Are you", k: "＝ の文（ひま＝形容詞）",
          genre: "＝ の文をたずねたいとき", shape: "＝ を前に出す（Are you 〜?）", ex: "Are you free now?" },
        { id: "6q2", half: "q", jp: "相手に、犬が好きか聞きたい", frame: "（　）like dogs?", a: "Do you", k: "V の文・ふだんの話",
          genre: "V の文をたずねたいとき（ふだんの話）", shape: "do を呼んで前に置く（Do you ＋ 原形 〜?）", ex: "Do you like dogs?" },
        { id: "6q3", half: "q", jp: "相手に、きのうテニスをしたか聞きたい", frame: "（　）play tennis yesterday?", a: "Did you", k: "V の文・すんだ話",
          genre: "V の文をたずねたいとき（すんだ話）", shape: "did を呼んで前に置く（Did you ＋ 原形 〜?）", ex: "Did you play tennis yesterday?" },
        { id: "6q4", half: "q", jp: "相手に、ピアノがひけるか聞きたい", frame: "（　）play the piano?", a: "Can you", k: "「できる」の文",
          genre: "できるかをたずねたいとき", shape: "can を前に出す（Can you ＋ 原形 〜?）", ex: "Can you play the piano?" },
        { id: "6q5", half: "q", jp: "相手に、あしたのパーティーに来るか聞きたい", frame: "（　）come to the party tomorrow?", a: "Will you", k: "これからの話",
          genre: "これからのことをたずねたいとき", shape: "will を前に出す（Will you ＋ 原形 〜?）", ex: "Will you come to the party tomorrow?" },
        { id: "6q6", half: "q", jp: "相手に、おなかがすいているか聞きたい", frame: "（　）hungry?", a: "Are you", k: "＝ の文（おなかがすいた＝形容詞）",
          genre: "＝ の文をたずねたいとき", shape: "＝ を前に出す（Are you 〜?）", ex: "Are you hungry?" },
        { id: "6n1", half: "n", jp: "かれは、いまいそがしくない", frame: "He （　）busy now.", a: "isn't", alt: ["is not"], k: "＝ の文",
          genre: "＝ の文を打ち消したいとき", shape: "＝ のあとに not（is not → isn't）", ex: "He isn't busy now." },
        { id: "6n2", half: "n", jp: "わたしはコーヒーを飲まない", frame: "I （　）drink coffee.", a: "don't", alt: ["do not"], k: "V の文・主語は I",
          genre: "V の文を打ち消したいとき（I / you / we / they）", shape: "do を呼んで not（don't ＋ 原形）", ex: "I don't drink coffee." },
        { id: "6n3", half: "n", jp: "姉はテレビを見ない", frame: "My sister （　）watch TV.", a: "doesn't", alt: ["does not"], k: "V の文・主語は My sister（ひとり）",
          genre: "V の文を打ち消したいとき（he / she / it）", shape: "does を呼んで not（doesn't ＋ 原形。s は does が持っていく）", ex: "My sister doesn't watch TV." },
        { id: "6n4", half: "n", jp: "わたしたちは、きのう学校に行かなかった", frame: "We （　）go to school yesterday.", a: "didn't", alt: ["did not"], k: "V の文・すんだ話",
          genre: "すんだ話を打ち消したいとき", shape: "did を呼んで not（didn't ＋ 原形）", ex: "We didn't go to school yesterday." },
        { id: "6n5", half: "n", jp: "わたしは、あしたは行かない", frame: "I （　）go tomorrow.", a: "won't", alt: ["will not"], k: "これからの話",
          genre: "これからのことを打ち消したいとき", shape: "will のあとに not（will not → won't ＋ 原形）", ex: "I won't go tomorrow." },
        { id: "6n6", half: "n", jp: "わたしは泳げない", frame: "I （　）swim.", a: "can't", alt: ["cannot", "can not"], k: "「できる」の文",
          genre: "できないと言いたいとき", shape: "can のあとに not（can't ＋ 原形）", ex: "I can't swim." }
      ]
    },
    s7: {
      laps: 2,
      drill: [
        { t: "because", jp: "理由を足す", ex: "I like summer because I can swim." },
        { t: "but", jp: "逆のことを足す", ex: "I like dogs, but I don't like cats." },
        { t: "so", jp: "結果を足す", ex: "It was rainy, so I stayed home." },
        { t: "For example,", jp: "例を足す", ex: "I like sports. For example, I play tennis." },
        { t: "Also,", jp: "つけ足す", ex: "I like music. Also, I like movies." }
      ],
      pal: ["because", "but", "so", "For example,", "Also,"],
      con: {
        because: { genre: "理由を足したいとき", shape: "1文目 ＋ because ＋ 理由の文（前の文に、そのままつなげる）" },
        but: { genre: "逆のことを足したいとき", shape: "1文目, but ＋ 逆の文（コンマでつなげる）" },
        so: { genre: "結果を足したいとき", shape: "1文目, so ＋ 結果の文（コンマでつなげる）" },
        "For example,": { genre: "例を足したいとき", shape: "1文目. For example, ＋ 例の文（新しい文で始める）" },
        "Also,": { genre: "つけ足したいとき", shape: "1文目. Also, ＋ つけ足す文（新しい文で始める）" }
      },
      use: [
        { id: "7a1", con: "because", s1: "I like summer.", jp: "泳げるから。", full: "because I can swim.", alt: [],
          join: "I like summer because I can swim." },
        { id: "7a2", con: "because", s1: "I was late for school.", jp: "おそく起きたから。", full: "because I got up late.",
          alt: ["because I (woke up|got up) late.", "because I overslept."], join: "I was late for school because I got up late." },
        { id: "7b1", con: "but", s1: "I like dogs.", jp: "でも、ねこは好きじゃない。", full: "but I don't like cats.",
          alt: ["but I do not like cats."], join: "I like dogs, but I don't like cats." },
        { id: "7b2", con: "but", s1: "This bag is nice.", jp: "でも、高い。", full: "but it is expensive.",
          alt: ["but it is (very |too |)expensive."], join: "This bag is nice, but it is expensive." },
        { id: "7c1", con: "so", s1: "It was rainy yesterday.", jp: "だから、家にいた。", full: "so I stayed home.",
          alt: ["so I stayed (at home|home).", "so I was (at home|home)."], join: "It was rainy yesterday, so I stayed home." },
        { id: "7c2", con: "so", s1: "I am hungry.", jp: "だから、何か食べたい。", full: "so I want to eat something.",
          alt: ["so I want something to eat."], join: "I am hungry, so I want to eat something." },
        { id: "7d1", con: "For example,", s1: "I like sports.", jp: "たとえば、テニスをする。", full: "For example, I play tennis.",
          alt: [], join: "I like sports. For example, I play tennis." },
        { id: "7d2", con: "For example,", s1: "I like Japanese food.", jp: "たとえば、すしをよく食べる。", full: "For example, I often eat sushi.",
          alt: ["For example, I eat sushi (often|a lot)."], join: "I like Japanese food. For example, I often eat sushi." },
        { id: "7e1", con: "Also,", s1: "I like music.", jp: "それに、映画も好き。", full: "Also, I like movies.",
          alt: ["I also like movies.", "Also, I like movies too.", "I like movies too."], join: "I like music. Also, I like movies." },
        { id: "7e2", con: "Also,", s1: "My brother plays soccer.", jp: "それに、野球もする。", full: "Also, he plays baseball.",
          alt: ["He also plays baseball.", "Also, he plays baseball too.", "He plays baseball too."], join: "My brother plays soccer. Also, he plays baseball." }
      ]
    },
    s8: {
      laps: 2, paraTitle: "書いているパラグラフ", bridge: "3文そろいました。ここからは、同じお題で、1パラグラフに広げます。",
      drill: [
        { t: "First,", jp: "1つ目の理由を言う", ex: "First, it is fun." },
        { t: "Second,", jp: "2つ目の理由を言う", ex: "Second, it is easy." },
        { t: "Third,", jp: "3つ目の理由を言う", ex: "Third, it is cheap." }
      ],
      pal: ["First,", "Second,", "Third,", "For example,", "So"],
      topics: [
        { id: "8t1", title: "好きな季節", lines: [
          { part: "3文", role: "意見", jp: "わたしは夏が好き。", full: "I like summer.", alt: ["I love summer."], slot: 10 },
          { part: "3文", role: "理由", jp: "海で泳げる。", full: "I can swim in the sea.", alt: ["(I|We|You) can swim in the (sea|ocean)."], slot: 20 },
          { part: "3文", role: "例", jp: "たとえば、毎年、家族とビーチに行く。", full: "For example, I go to the beach with my family every year.",
            alt: ["For example, I go to the beach every year with my family.", "For example, every year I go to the beach with my family."], slot: 30 },
          { part: "1パラグラフ", role: "1つ目の理由", ask: "理由の文に First, をつけて、打ち直す", jp: "1つ目に、海で泳げる。", full: "First, I can swim in the sea.",
            alt: ["First, (I|we|you) can swim in the (sea|ocean)."], slot: 20 },
          { part: "1パラグラフ", role: "2つ目の理由", jp: "2つ目に、夏休みが長い。", full: "Second, the summer vacation is long.",
            alt: ["Second, (the |)summer vacation is long.", "Second, (we|I) have a long summer vacation."], slot: 40 },
          { part: "1パラグラフ", role: "3つ目の理由", jp: "3つ目に、スイカがおいしい。", full: "Third, watermelon is delicious.",
            alt: ["Third, (watermelon is|watermelons are) (delicious|good|tasty|yummy).", "Third, (watermelon tastes|watermelons taste) (good|delicious)."], slot: 50 },
          { part: "1パラグラフ", role: "しめの文", jp: "だから、夏はわたしのいちばん好きな季節だ。", full: "So summer is my favorite season.",
            alt: ["So summer is my favourite season.", "So I like summer (the |)best.", "That is why summer is my (favorite|favourite) season."], slot: 60 }
        ] },
        { id: "8t2", title: "ペットにするなら", lines: [
          { part: "3文", role: "意見", jp: "犬はいいペットだ。", full: "Dogs are good pets.", alt: ["A dog is a good pet.", "Dogs are (great|nice) pets."], slot: 10 },
          { part: "3文", role: "理由", jp: "犬は人なつこい。", full: "Dogs are friendly.", alt: ["Dogs are very friendly.", "A dog is friendly."], slot: 20 },
          { part: "3文", role: "例", jp: "たとえば、うちの犬はいつもわたしと遊ぶ。", full: "For example, my dog always plays with me.", alt: [], slot: 30 },
          { part: "1パラグラフ", role: "1つ目の理由", ask: "理由の文に First, をつけて、打ち直す", jp: "1つ目に、犬は人なつこい。", full: "First, dogs are friendly.",
            alt: ["First, dogs are very friendly.", "First, a dog is friendly."], slot: 20 },
          { part: "1パラグラフ", role: "2つ目の理由", jp: "2つ目に、犬はかしこい。", full: "Second, dogs are smart.",
            alt: ["Second, dogs are (clever|very smart|very clever|intelligent)."], slot: 40 },
          { part: "1パラグラフ", role: "3つ目の理由", jp: "3つ目に、犬といっしょに散歩できる。", full: "Third, I can walk with my dog.",
            alt: ["Third, (I|we|you) can (walk|take a walk|go for a walk) with (my dog|our dog|your dog|a dog|dogs)."], slot: 50 },
          { part: "1パラグラフ", role: "しめの文", jp: "だから、わたしは犬がほしい。", full: "So I want a dog.",
            alt: ["So I want to have a dog.", "That is why I want a dog."], slot: 60 }
        ] },
        { id: "8t3", title: "読書", lines: [
          { part: "3文", role: "意見", jp: "読書は楽しい。", full: "Reading is fun.", alt: ["Reading (books|a book) is fun."], slot: 10 },
          { part: "3文", role: "理由", jp: "新しいことを学べる。", full: "I can learn new things.",
            alt: ["(I|We|You) can learn (new things|many new things|a lot of new things)."], slot: 20 },
          { part: "3文", role: "例", jp: "たとえば、先週、歴史の本を読んだ。", full: "For example, I read a history book last week.",
            alt: ["For example, last week I read a history book.", "For example, I read a book about history last week.", "For example, last week I read a book about history."], slot: 30 },
          { part: "1パラグラフ", role: "1つ目の理由", ask: "理由の文に First, をつけて、打ち直す", jp: "1つ目に、新しいことを学べる。", full: "First, I can learn new things.",
            alt: ["First, (I|we|you) can learn (new things|many new things|a lot of new things)."], slot: 20 },
          { part: "1パラグラフ", role: "2つ目の理由", jp: "2つ目に、本はどこでも読める。", full: "Second, I can read books anywhere.",
            alt: ["Second, (I|we|you) can read (books|a book) (anywhere|everywhere)."], slot: 40 },
          { part: "1パラグラフ", role: "3つ目の理由", jp: "3つ目に、図書館の本は無料だ。", full: "Third, library books are free.",
            alt: ["Third, (the |)books (in|at) the library are free."], slot: 50 },
          { part: "1パラグラフ", role: "しめの文", jp: "だから、わたしは毎日、本を読む。", full: "So I read books every day.",
            alt: ["So I read a book every day.", "So I read every day.", "That is why I read books every day."], slot: 60 }
        ] }
      ]
    },
    s9: {
      laps: 1, paraTitle: "書いている論説文", bridge: "キーセンテンスがそろいました。ここからは、段落に1文ずつ足して広げます。",
      drill: [
        { t: "I think that", jp: "意見を言う", ex: "I think that school uniforms are good." },
        { t: "In my opinion,", jp: "意見を言う", ex: "In my opinion, students need smartphones." },
        { t: "I agree with", jp: "賛成する", ex: "I agree with this idea." },
        { t: "I disagree with", jp: "反対する", ex: "I disagree with this idea." },
        { t: "I have two reasons.", jp: "理由の数を先に言う", ex: "I have two reasons." },
        { t: "Some people say", jp: "反対側の意見を出す", ex: "Some people say uniforms are expensive, but we can wear them for three years." },
        { t: "It is true that", jp: "反対側の意見を、いったんみとめる", ex: "It is true that homework is hard, but it is important." },
        { t: "For these reasons,", jp: "理由をまとめて、しめる", ex: "For these reasons, I think that school uniforms are good." },
        { t: "In conclusion,", jp: "結論を言って、しめる", ex: "In conclusion, students need smartphones." },
        { t: "That is why", jp: "「だから〜だ」としめる", ex: "That is why we need homework." }
      ],
      pal: ["I think that", "In my opinion,", "I agree with", "I disagree with", "I have two reasons.", "Some people say",
        "It is true that", "For these reasons,", "In conclusion,", "That is why", "First,", "Second,", "For example,", "So"],
      topics: [
        { id: "9t1", title: "制服はあったほうがいい？", lines: [
          { part: "キーセンテンス", role: "意見", jp: "わたしは、制服はよいと思う。", full: "I think that school uniforms are good.",
            alt: ["I think (that |)(school |)uniforms are good.", "In my opinion, (school |)uniforms are good."], p: 1, slot: 10 },
          { part: "キーセンテンス", role: "理由1", jp: "1つ目に、朝の時間を節約できる。", full: "First, we can save time in the morning.",
            alt: ["First, (we|I|you|students) can save time (in the morning|every morning)."], p: 2, slot: 30 },
          { part: "キーセンテンス", role: "理由2", jp: "2つ目に、みんなが同じ服を着る。", full: "Second, everyone wears the same clothes.",
            alt: ["Second, (everyone|everybody) wears the same clothes.", "Second, (all students|we all|we) wear the same clothes."], p: 3, slot: 50 },
          { part: "キーセンテンス", role: "反対側への一言", jp: "制服は高い、と言う人もいる。でも、3年間着られる。",
            full: "Some people say uniforms are expensive, but we can wear them for three years.",
            alt: ["Some people say (that |)(school |)uniforms are expensive, but (we|I|you|students) can wear them for (three|3) years."], p: 4, slot: 70 },
          { part: "キーセンテンス", role: "しめの文", jp: "これらの理由で、わたしは、制服はよいと思う。", full: "For these reasons, I think that school uniforms are good.",
            alt: ["For these reasons, I think (that |)(school |)uniforms are good.", "For these reasons, (school |)uniforms are good."], p: 4, slot: 80 },
          { part: "段落に広げる", role: "意見の段落に足す文", jp: "理由は2つある。", full: "I have two reasons.",
            alt: ["I have 2 reasons.", "There are (two|2) reasons."], p: 1, slot: 20 },
          { part: "段落に広げる", role: "理由1の段落に足す文（例）", jp: "たとえば、わたしは5分で着がえられる。", full: "For example, I can change clothes in five minutes.",
            alt: ["For example, I can change (my |)clothes in (five|5) minutes.", "For example, I can get dressed in (five|5) minutes."], p: 2, slot: 40 },
          { part: "段落に広げる", role: "理由2の段落に足す文（結果）", jp: "だから、だれも服の心配をしない。", full: "So no one worries about clothes.",
            alt: ["So (no one|nobody) worries about (their |)clothes.", "So (we|students) (don't|do not) worry about clothes."], p: 3, slot: 60 }
        ] },
        { id: "9t2", title: "中学生にスマホは必要？", lines: [
          { part: "キーセンテンス", role: "意見", jp: "わたしの意見では、中学生にはスマホが必要だ。", full: "In my opinion, junior high school students need smartphones.",
            alt: ["In my opinion, (junior high school |)students need (smartphones|a smartphone).",
              "I think (that |)(junior high school |)students need (smartphones|a smartphone)."], p: 1, slot: 10 },
          { part: "キーセンテンス", role: "理由1", jp: "1つ目に、いつでも家族に電話できる。", full: "First, we can call our family anytime.",
            alt: ["First, (we can call our|I can call my|students can call their|they can call their|you can call your) family (anytime|any time|at any time)."], p: 2, slot: 30 },
          { part: "キーセンテンス", role: "理由2", jp: "2つ目に、スマホで勉強できる。", full: "Second, we can study with smartphones.",
            alt: ["Second, (we|I|students|they|you) can study (with|on) (smartphones|a smartphone)."], p: 3, slot: 50 },
          { part: "キーセンテンス", role: "反対側への一言", jp: "スマホは目に悪い、というのは本当だ。でも、ルールを作れる。",
            full: "It is true that smartphones are bad for our eyes, but we can make rules.",
            alt: ["It is true (that |)smartphones are bad for (our|the|your) eyes, but (we|you|students) can make (rules|some rules|a rule)."], p: 4, slot: 70 },
          { part: "キーセンテンス", role: "しめの文", jp: "結論として、中学生にはスマホが必要だ。", full: "In conclusion, junior high school students need smartphones.",
            alt: ["In conclusion, (junior high school |)students need (smartphones|a smartphone).",
              "For these reasons, (junior high school |)students need (smartphones|a smartphone)."], p: 4, slot: 80 },
          { part: "段落に広げる", role: "意見の段落に足す文", jp: "理由は2つある。", full: "I have two reasons.",
            alt: ["I have 2 reasons.", "There are (two|2) reasons."], p: 1, slot: 20 },
          { part: "段落に広げる", role: "理由1の段落に足す文（例）", jp: "たとえば、わたしは部活のあとで母に電話する。", full: "For example, I call my mother after club activities.",
            alt: ["For example, I call my (mother|mom) after (club activities|my club activities|club|my club|the club)."], p: 2, slot: 40 },
          { part: "段落に広げる", role: "理由2の段落に足す文（例）", jp: "たとえば、わたしは英語の動画を見る。", full: "For example, I watch English videos.",
            alt: ["For example, I watch videos in English."], p: 3, slot: 60 }
        ] },
        { id: "9t3", title: "「中学生に宿題はいらない」という意見", lines: [
          { part: "キーセンテンス", role: "意見", jp: "わたしは、この意見に反対だ。", full: "I disagree with this idea.",
            alt: ["I disagree with (this|the|that) (idea|opinion).", "I (don't|do not) agree with (this|the|that) (idea|opinion)."], p: 1, slot: 10 },
          { part: "キーセンテンス", role: "理由1", jp: "1つ目に、宿題は役に立つ。", full: "First, homework is useful.",
            alt: ["First, homework is (helpful|very useful)."], p: 2, slot: 30 },
          { part: "キーセンテンス", role: "理由2", jp: "2つ目に、宿題がないと、わたしは家で勉強しない。", full: "Second, I don't study at home without homework.",
            alt: ["Second, I (don't|do not) study at home without homework.", "Second, without homework, I (don't|do not) study at home."], p: 3, slot: 50 },
          { part: "キーセンテンス", role: "反対側への一言", jp: "宿題は大変だ、というのは本当だ。でも、それは大切だ。",
            full: "It is true that homework is hard, but it is important.",
            alt: ["It is true (that |)homework is (hard|tough|difficult), but it is important."], p: 4, slot: 70 },
          { part: "キーセンテンス", role: "しめの文", jp: "だから、わたしたちには宿題が必要だ。", full: "That is why we need homework.",
            alt: ["That is why (we|students|junior high school students) need homework.", "(For these reasons|In conclusion), (we|students) need homework."], p: 4, slot: 80 },
          { part: "段落に広げる", role: "意見の段落に足す文", jp: "理由は2つある。", full: "I have two reasons.",
            alt: ["I have 2 reasons.", "There are (two|2) reasons."], p: 1, slot: 20 },
          { part: "段落に広げる", role: "理由1の段落に足す文（例）", jp: "たとえば、わたしは宿題で新しい単語を覚える。", full: "For example, I learn new words from homework.",
            alt: ["For example, I (learn|remember) new words (from|with|through|by doing) (homework|my homework)."], p: 2, slot: 40 },
          { part: "段落に広げる", role: "理由2の段落に足す文（結果）", jp: "だから、宿題はわたしの助けになる。", full: "So homework helps me.",
            alt: ["So homework helps me a lot.", "So homework is helpful for me."], p: 3, slot: 60 }
        ] },
        { id: "9t4", title: "「中学生は毎日、本を読むべきだ」という意見", lines: [
          { part: "キーセンテンス", role: "意見", jp: "わたしは、この意見に賛成だ。", full: "I agree with this idea.",
            alt: ["I agree with (this|the|that) (idea|opinion)."], p: 1, slot: 10 },
          { part: "キーセンテンス", role: "理由1", jp: "1つ目に、本から新しい単語を学べる。", full: "First, we can learn new words from books.",
            alt: ["First, (we|I|you|students) can learn (many |)new words from (books|a book)."], p: 2, slot: 30 },
          { part: "キーセンテンス", role: "理由2", jp: "2つ目に、読書は楽しい。", full: "Second, reading is fun.",
            alt: ["Second, reading (books |)is (fun|interesting)."], p: 3, slot: 50 },
          { part: "キーセンテンス", role: "反対側への一言", jp: "時間がない、と言う人もいる。でも、10分なら読める。",
            full: "Some people say we don't have time, but we can read for ten minutes.",
            alt: ["Some people say (that |)(we|they|students) (don't|do not) have time, but (we|they|students) can read for (ten|10) minutes."], p: 4, slot: 70 },
          { part: "キーセンテンス", role: "しめの文", jp: "これらの理由で、わたしたちは毎日、本を読むべきだ。", full: "For these reasons, we should read books every day.",
            alt: ["For these reasons, (we|students|junior high school students) should read (books|a book) every day.",
              "For these reasons, I agree with (this|the|that) (idea|opinion)."], p: 4, slot: 80 },
          { part: "段落に広げる", role: "意見の段落に足す文", jp: "理由は2つある。", full: "I have two reasons.",
            alt: ["I have 2 reasons.", "There are (two|2) reasons."], p: 1, slot: 20 },
          { part: "段落に広げる", role: "理由1の段落に足す文（例）", jp: "たとえば、わたしは本の中で、よく新しい単語を見つける。", full: "For example, I often find new words in books.",
            alt: ["For example, I (often |)find new words in (books|a book)."], p: 2, slot: 40 },
          { part: "段落に広げる", role: "理由2の段落に足す文（例）", jp: "たとえば、わたしはミステリーが好きだ。", full: "For example, I like mystery stories.",
            alt: ["For example, I like (mystery stories|mysteries|mystery books|mystery novels)."], p: 3, slot: 60 }
        ] }
      ]
    }
  };

  /* （a|b）を、a の形と b の形にひらく。（that |）のように空を入れると、あってもなくてもよい語になる。 */
  function expand(p) {
    var m = /\(([^()]*)\)/.exec(p), out = [];
    if (!m) return [p.replace(/\s+/g, " ").replace(/^ | $/g, "")];
    m[1].split("|").forEach(function (o) { out = out.concat(expand(p.slice(0, m.index) + o + p.slice(m.index + m[0].length))); });
    return out;
  }
  function expandAll(list) {
    var out = [], seen = {};
    (list || []).forEach(function (p) { expand(p).forEach(function (s) { var k = norm(s); if (k && !seen[k]) { seen[k] = 1; out.push(s); } }); });
    return out;
  }
  /* 語の頭文字だけを残す：First, we can … → F____, w_ c__ … */
  function initials(full) {
    return String(full).replace(/[A-Za-z0-9][A-Za-z0-9']*/g, function (w) { return w.charAt(0) + new Array(w.length).join("_"); });
  }
  /* 文を打つ所のヒント（自分で開ける。開けても点は引かない）。出だし → 語の頭文字 → 全文。 */
  function lineHints(full, first) {
    return [first || { l: "出だしの2語", t: full.split(" ").slice(0, 2).join(" "), en: true },
      { l: "語の頭文字", t: initials(full), en: true }, { l: "全文（見て打つ）", t: full, en: true }];
  }

  /* 1周ぶんの手順をつくる。どの段も 入力練習 → 使い分け の順。
     手順1つ＝{ kind（drill 見て打つ／use えらんで打つ／line 文を打つ）, part, k, of, ask, jp, show, ctx, pal, right, palCheck,
       route:{full, alt}, hints, rows, own（自分の言い方で進めるか）, slot・p（文章のどこに入るか） }。
     opt.keep＝ならべかえない（テスト用）／opt.topic＝お題を決める（テスト用）／opt.lastTopic＝前の周のお題（同じものは続けない）。 */
  function makeLesson(stageId, opt) {
    opt = opt || {};
    var d = NEXT[stageId]; if (!d) return null;
    var rnd = opt.rnd, steps = [], dr = [], lap, part, topic = null;
    for (lap = 0; lap < d.laps; lap++) {
      part = lap === 0 || opt.keep ? d.drill.slice() : shuffle(d.drill, rnd);
      if (dr.length && part.length > 1 && part[0] === dr[dr.length - 1]) { part.push(part.shift()); }
      dr = dr.concat(part);
    }
    dr.forEach(function (x, k) {
      steps.push({ kind: "drill", id: stageId + "d" + (k + 1), part: "入力練習", k: k + 1, of: dr.length, ask: "見て、同じに打つ", jp: x.jp, show: x.t, ctx: [x.ex],
        pal: null, right: -1, palCheck: false, route: { full: x.t, alt: [x.ex] }, hints: [], rows: [], own: false });
    });
    if (stageId === "s6") {
      var n6 = 0;
      ["q", "n"].forEach(function (h) {
        var list = d.use.filter(function (it) { return it.half === h; });
        (opt.keep ? list : shuffle(list, rnd)).forEach(function (it) {
          var forms = [it.a].concat(it.alt || []), alt = (it.alt || []).slice();
          forms.forEach(function (f) { alt.push(it.frame.replace("（　）", f + " ")); });
          steps.push({ kind: "use", id: it.id, part: "使い分け", k: ++n6, of: d.use.length, chip: h === "q" ? "前半 たずねる" : "後半 打ち消す",
            ask: "（　）に入るものを、下からえらんで打つ", jp: it.jp, show: "", ctx: [it.frame], pal: d.pal[h], right: d.pal[h].indexOf(it.a), palCheck: true,
            route: { full: it.a, alt: expandAll(alt) }, hints: [{ l: "どの文か", t: it.k, en: false }, { l: "入る語", t: it.a, en: true }],
            rows: [["ジャンル", it.genre, ""], ["文法構造", it.shape, ""], ["例文", it.ex, "en"]], own: false });
        });
      });
    } else if (stageId === "s7") {
      (opt.keep ? d.use : shuffle(d.use, rnd)).forEach(function (it, k) {
        var c = d.con[it.con], forms = [it.full].concat(expandAll(it.alt)), alt7 = forms.slice(1);
        var sep = it.con === "because" ? " " : it.con === "but" || it.con === "so" ? ", " : ". ";
        forms.forEach(function (f) { alt7.push(it.s1.replace(/\.$/, "") + sep + f); });   // 1文目から打ち直した形も通す
        steps.push({ kind: "use", id: it.id, part: "使い分け", k: k + 1, of: d.use.length,
          ask: "1文目に、これを足したい。つなぎ言葉を下からえらんで、つづきを打つ", jp: it.jp, show: "", ctx: [it.s1, "＋（つづきを打つ）"],
          pal: d.pal, right: d.pal.indexOf(it.con), palCheck: true, route: { full: it.full, alt: alt7 },
          hints: lineHints(it.full, { l: "つなぎ言葉", t: it.con, en: true }),
          rows: [["足したいこと", c.genre, ""], ["文法構造", c.shape, ""], ["例文", it.join, "en"]], own: true });
      });
    } else {
      var pool = d.topics.filter(function (t) { return t.id !== opt.lastTopic; });
      if (!pool.length) pool = d.topics;
      topic = opt.topic ? d.topics.filter(function (t) { return t.id === opt.topic; })[0] : shuffle(pool, rnd)[0];
      var count = {}, seen = {};
      topic.lines.forEach(function (ln) { count[ln.part] = (count[ln.part] || 0) + 1; });
      topic.lines.forEach(function (ln, k) {
        seen[ln.part] = (seen[ln.part] || 0) + 1;
        steps.push({ kind: "line", id: topic.id + "-" + (k + 1), part: ln.part, k: seen[ln.part], of: count[ln.part], ask: ln.ask || ln.role + "を打つ", role: ln.role,
          jp: ln.jp, show: "", ctx: [], pal: d.pal, right: -1, palCheck: false, route: { full: ln.full, alt: expandAll(ln.alt) },
          hints: lineHints(ln.full), rows: [], own: true, slot: ln.slot, p: ln.p || 1 });
      });
    }
    steps.forEach(function (st, k) {                                           // 段のかわり目で出す、ひとこと
      var pv = steps[k - 1];
      if (!pv || st.kind === "drill") return;
      if (pv.kind === "drill") st.intro = "入力練習はここまで。ここからは、日本語を見て、下の語句を使って打ちます。";
      else if (pv.part !== st.part && d.bridge) st.intro = d.bridge;
    });
    var total = steps.filter(function (s) { return s.kind !== "drill"; }).length;
    return { stage: stageId, steps: steps, i: 0, phase: "type", opened: 0, misses: 0, tried: [], done: false,
      total: total, plain: 0, hint: 0, own: 0, drilled: 0, built: [],
      topic: topic ? topic.id : "", title: topic ? topic.title : "", paraTitle: d.paraTitle || "" };
  }
  function lessonStep(les) { return les.done ? null : les.steps[les.i]; }

  /* 入力練習で、打った字が見本とぴったり同じか（大文字小文字だけは区別しない。コンマやピリオドも打つ）。 */
  function drillExact(step, text) {
    var s = String(text == null ? "" : text); if (s.normalize) s = s.normalize("NFKC");
    s = s.replace(/[\u2018\u2019\u02BC`\u00B4]/g, "'").replace(/\s+/g, " ").replace(/^ | $/g, "").toLowerCase();
    return !!step && step.kind === "drill" && s === step.show.toLowerCase();
  }

  function finish(les, st, kind, text) {
    les.phase = "done";
    if (kind === "drill") les.drilled++; else les[kind]++;
    if (st.slot != null) {
      les.built = les.built.filter(function (b) { return b.slot !== st.slot; });
      les.built.push({ slot: st.slot, p: st.p, text: text, kind: kind });
    }
  }
  /* ヒントを1つ開ける。 */
  function lessonHint(les) {
    var st = lessonStep(les);
    if (!st || les.phase !== "type" || les.opened >= st.hints.length) return false;
    les.opened++; return true;
  }
  /* 打ったものをたしかめる。返り値の res：
       "ok" 合った（kind＝drill／plain ヒントなし／hint ヒントを開けて、hit＝合った文）
       "pal" 下にならんだ語句のうち、ちがうものから始めた（k＝その番号、left＝のこり1つならその番号、そうでなければ -1）
       "miss" それ以外で合わない（lead＝目標の文と頭から何語同じか）／"empty" 何も打っていない／"skip" いまは受けない。 */
  function lessonTry(les, text) {
    var st = lessonStep(les);
    if (!st || les.phase !== "type") return { res: "skip" };
    var r = judge(st.route, text), kind, t, k, c, left = [];
    if (r.empty) return { res: "empty" };
    if (r.ok) {
      kind = st.kind === "drill" ? "drill" : les.opened ? "hint" : "plain";
      finish(les, st, kind, r.hit);
      return { res: "ok", kind: kind, hit: r.hit };
    }
    les.misses++;
    if (st.palCheck) {
      t = norm(text);
      for (k = 0; k < st.pal.length; k++) {
        c = norm(st.pal[k]);
        if (k !== st.right && (t === c || t.indexOf(c + " ") === 0)) {
          if (les.tried.indexOf(k) < 0) les.tried.push(k);
          for (c = 0; c < st.pal.length; c++) if (les.tried.indexOf(c) < 0) left.push(c);
          return { res: "pal", k: k, left: left.length === 1 ? left[0] : -1 };
        }
      }
    }
    return { res: "miss", lead: r.lead, total: r.total };
  }
  /* 目標の文と合わなかったあと、自分の言い方のまま進む（正誤は見ない）。 */
  function lessonOwn(les, text) {
    var st = lessonStep(les), s = String(text == null ? "" : text).replace(/^\s+|\s+$/g, "");
    if (!st || les.phase !== "type" || !st.own || les.misses < 1 || !norm(s)) return false;
    finish(les, st, "own", s);
    return true;
  }
  /* 次へ。返り値："next" 次が出た／"end" 1周おわった／"skip" いまは受けない。 */
  function lessonNext(les) {
    if (les.done || les.phase !== "done") return "skip";
    les.i++; les.opened = 0; les.misses = 0; les.tried = [];
    if (les.i >= les.steps.length) { les.done = true; les.phase = "end"; return "end"; }
    les.phase = "type";
    return "next";
  }
  /* 合ったあとに出す行。 */
  function lessonRows(st, kind, text) {
    var rows = [];
    if (st.kind === "line") {
      rows.push([st.role, text, "en"]);
      if (kind === "own") rows.push(["見本", st.route.full, "en"]);
      return rows;
    }
    if (kind === "own") rows.push(["書いた文", text, "en"]);
    else if (st.own && norm(text) !== norm(st.route.full)) rows.push(["打った文", text, "en"]);
    return rows.concat(st.rows);
  }
  /* 書いた文を、段落ごとにまとめる：[[{text, kind}, …], …]。 */
  function paragraphs(built) {
    var list = (built || []).slice().sort(function (a, b) { return a.slot - b.slot; }), out = [], cur = null, p = null;
    list.forEach(function (b) { if (b.p !== p) { cur = []; out.push(cur); p = b.p; } cur.push({ text: b.text, kind: b.kind }); });
    return out;
  }
  function lessonSummary(les) {
    return { total: les.total, plain: les.plain, hint: les.hint, own: les.own, drilled: les.drilled, paras: paragraphs(les.built) };
  }

  /* ==================================================================
     実践（パーツ並べかえの作文・2段階）。先生の依頼 2026-12-27。
       「＝ と V、どっちにも文章が成立するような、間違った選択肢付きのパーツ並べかえ作文」。
       第一段階（t1）＝メモを見て、山のパーツをならべて1文を組む。＝ のルートでも V のルートでも組める。
                       ルートを混ぜた組み立て（am と play、was と stayed など）は通らない。v8 からは、動詞の形ちがい・always の置き場所・
                       打ち消しとたずねる形のパーツもまざっていて、主語に合わない形や順番も通らない（どれも、パーツが山にもどるだけ）。
       第二段階（t2）＝メモ・表・グラフを見て、主張・理由・具体例・しめのカードをならべて1段落を組む。
                       山には、資料と合わないカードと、資料には合うが理由や例になっていないカードがまざっている。主張のカードは ＝ の言い方と V の言い方の2まい。
     合わないときは、パーツが山にもどるだけ（点は引かない）。組めた文は、見ないで打てると別の色で積める。
     パーツが決まっているので、合う文はぜんぶ書き出してある（AI は使わない）。お題・数・開く順は、どれも仮。
     ================================================================== */

  /* 第一段階のお題。kind＝言いたいことの種類（1周に、種類ごとに1問）／jp＝メモ／tiles＝山のパーツ／
     eq＝＝ のルートで合う文（パーツを半角の空白でつないだ形）／v＝V のルートで合う文／time＝時を表すパーツ（文の最後か最初に置く）／
     near＝文の形は合っているが、メモの中身がまだ足りない形（パーツは山にもどさず、そのまま直せる）／end＝文末の記号（たずねる文は "?"）。
     合う文は、ここに書いたものがぜんぶ。メモの中身がぜんぶ入った文だけを書いてある。
     v8（先生の「ぜんぶ直す」2026-12-27）：山に、もう一方のルートのパーツだけでなく、動詞の形ちがい（am／is、love／loves、was／is、stayed／stay）、
     will のあとの過去形（had／went）、always、打ち消し（not／don't／doesn't）、たずねる形（Are／Do／Does）をまぜて、第3・第5・第6分岐の総合にした。
     種類＝1 感想／2 他人ひとりの「いつも」／3 過去／4 未来／5 打ち消す／6 たずねる。合う文に使わないパーツが、まぜたパーツ。 */
  var PARTS1 = [
    { id: "q1a", kind: 1, jp: "この歌／大好き", tiles: ["this song", "I", "is", "am", "love", "loves", "my favorite"],
      eq: ["this song is my favorite", "my favorite is this song"], v: ["I love this song"] },
    { id: "q1b", kind: 1, jp: "このカレー／おいしい（大好き）", tiles: ["this curry", "I", "is", "am", "love", "loves", "delicious"],
      eq: ["this curry is delicious"], v: ["I love this curry"] },
    { id: "q2a", kind: 2, jp: "兄／いつも／いそがしい（やることが多い）", tiles: ["my brother", "is", "has", "have", "always", "busy", "a lot of things to do"],
      eq: ["my brother is always busy"], v: ["my brother always has a lot of things to do"],
      near: ["my brother is busy", "my brother has a lot of things to do"] },
    { id: "q2b", kind: 2, jp: "姉／いつも／やさしい（助けてくれる）", tiles: ["my sister", "is", "helps", "help", "always", "kind to me", "me"],
      eq: ["my sister is always kind to me"], v: ["my sister always helps me"],
      near: ["my sister is kind to me", "my sister helps me"] },
    { id: "q3a", kind: 3, jp: "きのう／雨", tiles: ["it", "was", "is", "rained", "rains", "rainy", "yesterday"], time: "yesterday",
      eq: ["it was rainy yesterday", "yesterday it was rainy", "yesterday was rainy"], v: ["it rained yesterday", "yesterday it rained"] },
    { id: "q3b", kind: 3, jp: "わたし／きのう／家にいた", tiles: ["I", "was", "am", "stayed", "stay", "at home", "yesterday"], time: "yesterday",
      eq: ["I was at home yesterday", "yesterday I was at home"], v: ["I stayed at home yesterday", "yesterday I stayed at home"], near: ["I stayed", "I stayed yesterday", "yesterday I stayed"] },
    { id: "q4a", kind: 4, jp: "兄／あした／ひま", tiles: ["my brother", "will", "be", "have", "had", "free", "free time", "tomorrow"], time: "tomorrow",
      eq: ["my brother will be free tomorrow", "tomorrow my brother will be free"],
      v: ["my brother will have free time tomorrow", "tomorrow my brother will have free time"] },
    { id: "q4b", kind: 4, jp: "姉／来年／高校生になる", tiles: ["my sister", "will", "be", "go", "went", "a high school student", "to high school", "next year"], time: "next year",
      eq: ["my sister will be a high school student next year", "next year my sister will be a high school student"],
      v: ["my sister will go to high school next year", "next year my sister will go to high school"],
      near: ["my sister will go", "my sister will go next year", "next year my sister will go"] },
    { id: "q5a", kind: 5, jp: "わたし／テニスはしない", tiles: ["I", "am", "not", "don't", "doesn't", "play", "a tennis player", "tennis"],
      eq: ["I am not a tennis player"], v: ["I don't play tennis"], near: ["I don't play"] },
    { id: "q5b", kind: 5, jp: "兄／ひまじゃない", tiles: ["my brother", "is", "not", "doesn't", "have", "has", "free", "free time"],
      eq: ["my brother is not free"], v: ["my brother doesn't have free time"] },
    { id: "q6a", kind: 6, jp: "（友だちに聞く）テニス／する？", tiles: ["are", "do", "does", "you", "play", "a tennis player", "tennis"], end: "?",
      eq: ["are you a tennis player"], v: ["do you play tennis"], near: ["do you play"] },
    { id: "q6b", kind: 6, jp: "（友だちに聞く）お兄さん／大学生？", tiles: ["is", "does", "do", "your brother", "go", "goes", "a college student", "to college"], end: "?",
      eq: ["is your brother a college student"], v: ["does your brother go to college"], near: ["does your brother go"] }
  ];
  var PARTS1_KINDS = 6;

  /* ＝ のルートの動詞のパーツと、V のルートの動詞のパーツ（do・does・don't・doesn't も V の側）。
     合わなかったときに、「＝ と V を両方入れた組み立て」だったかどうかを見分けるためだけに使う。 */
  var PARTS1_BE = ["am", "is", "are", "was", "be"];
  var PARTS1_VB = ["love", "loves", "has", "have", "helps", "help", "rained", "rains", "stayed", "stay", "had", "go", "goes", "went", "play",
    "do", "does", "don't", "doesn't"];
  function partsMixed(words) {
    var be = false, vb = false;
    words.forEach(function (w) { if (PARTS1_BE.indexOf(w) >= 0) be = true; if (PARTS1_VB.indexOf(w) >= 0) vb = true; });
    return be && vb;
  }
  /* パーツをつないだ形 → 画面に出す文（頭を大文字にして、文末の記号をつける。end を書かなければピリオド）。 */
  function sentenceOf(joined, end) { var s = String(joined); return s.charAt(0).toUpperCase() + s.slice(1) + (end || "."); }
  function partsAnswers(it) { return it.eq.concat(it.v); }
  function partsRoute(it, joined) { return it.eq.indexOf(joined) >= 0 ? "eq" : it.v.indexOf(joined) >= 0 ? "v" : ""; }
  /* 文の形は合っているが、メモの中身がまだ足りない形。時を表すパーツがまだ入っていない形（合う文の最後から、時のパーツをとったもの）と、
     お題に書いてある near。 */
  function partsNear(it) {
    var out = (it.near || []).slice();
    if (!it.time) return out;
    var tail = " " + it.time;
    partsAnswers(it).forEach(function (a) {
      if (a.length > tail.length && a.slice(-tail.length) === tail) out.push(a.slice(0, -tail.length));
    });
    return out;
  }
  function joinLine(tiles, line) { return line.map(function (k) { return tiles[k]; }).join(" "); }
  function putTile(t, k, max) {
    if (t.done || t.phase !== "build" || k !== Math.floor(k) || k < 0 || k >= max || t.line.indexOf(k) >= 0) return false;
    t.line.push(k); return true;
  }
  function takeTile(t, k) {
    var at = t.line.indexOf(k);
    if (t.done || t.phase !== "build" || at < 0) return false;
    t.line.splice(at, 1); return true;
  }
  function clearLine(t) { if (t.done || t.phase !== "build" || !t.line.length) return false; t.line = []; return true; }

  /* 第一段階の1周：種類ごとに1問（前の周に出たお題 opt.last は、さける）。ならびと、山のパーツのならびは毎回かえる。
     opt.keep＝ならべかえない（試験用）／opt.rnd＝乱数。pile＝山に出す順（tiles の番号）。 */
  function makeBuild1(opt) {
    opt = opt || {};
    var rnd = opt.rnd, last = opt.last || [], qs = [], k;
    for (k = 1; k <= PARTS1_KINDS; k++) {
      var all = PARTS1.filter(function (it) { return it.kind === k; });
      var pool = all.filter(function (it) { return last.indexOf(it.id) < 0; });
      if (!pool.length) pool = all;
      var it = opt.keep ? pool[0] : shuffle(pool, rnd)[0];
      var idx = it.tiles.map(function (x, n) { return n; });
      qs.push({ item: it, pile: opt.keep ? idx : shuffle(idx, rnd) });
    }
    if (!opt.keep) qs = shuffle(qs, rnd);
    return { stage: "t1", qs: qs, i: 0, phase: "build", line: [], tries: 0, cur: null, res: [], done: false };
  }
  function build1Step(t) { return t.done ? null : t.qs[t.i]; }
  function build1Put(t, k) { var q = build1Step(t); return !!q && putTile(t, k, q.item.tiles.length); }
  function build1Take(t, k) { return takeTile(t, k); }
  function build1Clear(t) { return clearLine(t); }
  /* たしかめる。res＝ok（合う文になった。route＝eq／v、text＝組んだ文、other＝もう一方のルートの言い方）／
     near（文の形は合っているが、メモの中身がまだ足りない。パーツはそのまま）／
     back（合わなかった。パーツは山にもどる。why＝"mix" なら ＝ と V の動詞を両方入れていた。点は引かない）／empty／skip。 */
  function build1Check(t) {
    var q = build1Step(t);
    if (!q || t.phase !== "build") return { res: "skip" };
    if (!t.line.length) return { res: "empty" };
    var joined = joinLine(q.item.tiles, t.line), route = partsRoute(q.item, joined);
    if (route) {
      t.phase = "built";
      t.cur = { id: q.item.id, route: route, text: sentenceOf(joined, q.item.end), typed: false };
      return { res: "ok", route: route, text: t.cur.text, other: sentenceOf(route === "eq" ? q.item.v[0] : q.item.eq[0], q.item.end) };
    }
    if (partsNear(q.item).indexOf(joined) >= 0) return { res: "near" };
    var why = partsMixed(t.line.map(function (k) { return q.item.tiles[k]; })) ? "mix" : "";
    t.tries++; t.line = [];
    return { res: "back", why: why };
  }
  /* 「見本を見て進む」。何も足さない・引かない。＝ のルートと V のルートの言い方を1つずつ返す。 */
  function build1See(t) {
    var q = build1Step(t);
    if (!q || t.phase !== "build") return null;
    t.phase = "built"; t.line = [];
    t.cur = { id: q.item.id, route: "seen", text: "", typed: false };
    return { eq: sentenceOf(q.item.eq[0], q.item.end), v: sentenceOf(q.item.v[0], q.item.end) };
  }
  /* 見ないで打つ（組めたあと・見本を見たあと。やらなくても進める）。このお題の合う文のどれかと同じなら ok。
     大文字小文字・文末の記号・空白は区別しない。何度でも打てる。 */
  function build1Type(t, text) {
    var q = build1Step(t);
    if (!q || t.phase !== "built" || !t.cur) return { res: "skip" };
    var s = loose(text), all = partsAnswers(q.item), k;   // 短い形（don't・isn't）と開いた形（do not・is not）は、どちらで打っても同じに見る
    if (!s) return { res: "empty" };
    for (k = 0; k < all.length; k++) {
      if (loose(all[k]) === s) { t.cur.typed = true; t.cur.typedText = sentenceOf(all[k], q.item.end); return { res: "ok", hit: t.cur.typedText }; }
    }
    return { res: "miss" };
  }
  function build1Next(t) {
    if (t.done || t.phase !== "built") return "skip";
    t.res.push(t.cur); t.cur = null;
    t.i++; t.phase = "build"; t.line = []; t.tries = 0;
    if (t.i >= t.qs.length) { t.done = true; return "end"; }
    return "next";
  }
  /* バー：組めた文は built、見ないで打てた文は typed（組めた文が、そのまま色がわり）。見本を見ただけの問題はバーにならない。 */
  function buildBars(res, cur) {
    var all = res.concat(cur ? [cur] : []), out = [];
    all.forEach(function (r) {
      if (r.route !== "seen") out.push({ kind: r.typed ? "typed" : "built", route: r.route, text: r.text });
      else if (r.typed) out.push({ kind: "typed", route: "seen", text: r.typedText });
    });
    return out;
  }
  function build1Summary(t) {
    var n = { eq: 0, v: 0, seen: 0 }, typed = 0;
    t.res.forEach(function (r) { n[r.route]++; if (r.typed) typed++; });
    return { total: t.qs.length, eq: n.eq, v: n.v, seen: n.seen, typed: typed, bars: buildBars(t.res, t.cur),
      ids: t.qs.map(function (q) { return q.item.id; }) };
  }

  /* 第二段階のお題。src＝見せる資料（memo＝メモ／table＝表／bar＝グラフ）／cap＝資料の題／ask＝すること／
     cards＝山のカード。r＝eq（主張・＝ の言い方）／v（主張・V の言い方）／reason（理由）／example（具体例）／close（しめ）／
       side（資料やメモと食いちがってはいないが、この主張の理由や例になっていないカード）／off（資料と合わないカード）。
     合うならびは、主張（eq か v のどちらか1まい）→ 理由 → 具体例 → しめ の2通りだけ。ans に書き出してある（cards の番号）。
     v8（先生の「ぜんぶ直す」2026-12-27）：外れのカードが「資料と逆」だけだったのを、1まいは side に入れかえ、しめのカードと枠を足した。
     side と off は、お題ごとに「ふつうの文」と「For example, で始まる文」を入れかえてある。For example, の印だけでは、具体例のカードが決まらない。 */
  var PARTS2 = [
    { id: "p1a", src: { kind: "memo", lines: ["主張：中学生は朝ごはんを食べるべき", "理由：午前の授業に集中できる", "例：食べなかった日、2時間目にねむくなった", "しめ：だから、毎朝食べよう"] },
      cap: "言いたいことのメモ", ask: "このメモの内容を、カードをならべて1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "Breakfast is important for junior high school students." },
        { r: "v", t: "Junior high school students should eat breakfast." },
        { r: "reason", t: "We can focus on our morning classes after breakfast." },
        { r: "example", t: "For example, I got sleepy in the second period when I did not eat breakfast." },
        { r: "close", t: "So we should eat breakfast every morning." },
        { r: "side", t: "Many students eat bread and milk for breakfast." },
        { r: "off", t: "For example, I got sleepy in the fifth period after a big breakfast." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] },
    { id: "p1b", src: { kind: "memo", lines: ["主張：学校に読書の時間がほしい", "理由：家では本を読む時間がとれない", "例：先月は部活と宿題で、1冊も読めなかった", "しめ：だから、学校で読む時間が必要"] },
      cap: "言いたいことのメモ", ask: "このメモの内容を、カードをならべて1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "Reading time at school is necessary for us." },
        { r: "v", t: "We need reading time at school." },
        { r: "reason", t: "We do not have enough time to read books at home." },
        { r: "example", t: "For example, I could not read any books last month because of club activities and homework." },
        { r: "close", t: "That is why we need time to read at school." },
        { r: "side", t: "For example, I like mystery stories the best." },
        { r: "off", t: "We have a lot of free time to read books at home." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] },
    { id: "p2a", src: { kind: "table", head: ["Event", "Students"], rows: [["Sports day", "12"], ["School festival", "9"], ["Chorus contest", "6"], ["Field trip", "3"]] },
      cap: "2年A組 30人に聞いた「いちばん好きな学校行事」", ask: "来年、時間をふやすなら、どの行事がよいか。この表に合うカードをならべて、1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "More time for sports day is a good idea." },
        { r: "v", t: "Our school should give more time to sports day." },
        { r: "reason", t: "It is the most popular event in our class." },
        { r: "example", t: "For example, 12 of the 30 students chose sports day." },
        { r: "close", t: "So sports day should be longer next year." },
        { r: "side", t: "The field trip is the least popular event in our class." },
        { r: "off", t: "For example, 20 of the 30 students chose sports day." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] },
    { id: "p2b", src: { kind: "table", head: ["", "Ken", "Class average"], rows: [["Sleep", "6 hours", "8 hours"], ["Smartphone", "3 hours", "1.5 hours"], ["Study at home", "1 hour", "1.5 hours"]] },
      cap: "ケンの平日と、クラスの平均（1日あたり）", ask: "ケンに何をすすめるか。この表に合うカードをならべて、1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "Less smartphone time is better for Ken." },
        { r: "v", t: "Ken should use his smartphone less." },
        { r: "reason", t: "He uses it much more than his classmates." },
        { r: "example", t: "For example, he uses it for 3 hours a day, but the class average is 1.5 hours." },
        { r: "close", t: "So Ken should spend less time on his smartphone." },
        { r: "side", t: "For example, he studies at home for 1 hour a day, but the class average is 1.5 hours." },
        { r: "off", t: "He uses it much less than his classmates." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] },
    { id: "p3a", src: { kind: "bar", unit: "books", items: [["April", 120], ["May", 150], ["June", 90], ["July", 60]] },
      cap: "学校図書館で借りられた本の数", ask: "図書委員として、何をするべきか。このグラフに合うカードをならべて、1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "A book event in July is a good plan for our library." },
        { r: "v", t: "The library should hold a book event in July." },
        { r: "reason", t: "Students borrow fewer books in July." },
        { r: "example", t: "For example, students borrowed 150 books in May, but only 60 books in July." },
        { r: "close", t: "So July is the best month for a book event." },
        { r: "side", t: "Students borrowed 120 books in April." },
        { r: "off", t: "For example, students borrowed 60 books in May, but 150 books in July." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] },
    { id: "p3b", src: { kind: "bar", unit: "students", items: [["Walk", 90], ["Bike", 70], ["Bus", 30], ["Car", 10]] },
      cap: "全校 200人の通学方法", ask: "学校に自転車置き場をふやすべきか。このグラフに合うカードをならべて、1段落で主張しなさい。",
      cards: [
        { r: "eq", t: "More bike parking is necessary for our school." },
        { r: "v", t: "Our school needs more bike parking." },
        { r: "reason", t: "Many students come to school by bike." },
        { r: "example", t: "For example, 70 of the 200 students use a bike." },
        { r: "close", t: "So our school should build more bike parking." },
        { r: "side", t: "For example, 90 of the 200 students walk to school." },
        { r: "off", t: "Only a few students come to school by bike." }],
      ans: [[0, 2, 3, 4], [1, 2, 3, 4]] }
  ];
  var PARTS2_KINDS = ["memo", "table", "bar"];
  var SLOTS2 = ["主張", "理由", "具体例", "しめ"];

  /* 第二段階の1周：メモ → 表 → グラフ の順に1問ずつ（前の周に出たお題 opt.last は、さける）。山のカードのならびは毎回かえる。 */
  function makeBuild2(opt) {
    opt = opt || {};
    var last = opt.last || [], qs = [];
    PARTS2_KINDS.forEach(function (kind) {
      var all = PARTS2.filter(function (it) { return it.src.kind === kind; });
      var pool = all.filter(function (it) { return last.indexOf(it.id) < 0; });
      if (!pool.length) pool = all;
      var task = opt.keep ? pool[0] : shuffle(pool, opt.rnd)[0];
      var idx = task.cards.map(function (x, n) { return n; });
      qs.push({ task: task, pile: opt.keep ? idx : shuffle(idx, opt.rnd) });
    });
    return { stage: "t2", qs: qs, i: 0, phase: "build", line: emptySlots(), tries: 0, cur: null, res: [], done: false };
  }
  /* 第二段階のならび line は、主張・理由・具体例・しめの4つの枠（空の枠は null）。カードは、空いているいちばん上の枠に入る。 */
  function emptySlots() { return SLOTS2.map(function () { return null; }); }
  function build2Step(t) { return t.done ? null : t.qs[t.i]; }
  function build2Put(t, k) {
    var q = build2Step(t), at = t.line.indexOf(null);
    if (!q || t.phase !== "build" || at < 0 || k !== Math.floor(k) || k < 0 || k >= q.task.cards.length || t.line.indexOf(k) >= 0) return false;
    t.line[at] = k; return true;
  }
  function build2Take(t, k) {
    var at = k === null ? -1 : t.line.indexOf(k);
    if (t.done || t.phase !== "build" || at < 0) return false;
    t.line[at] = null; return true;
  }
  function build2Clear(t) {
    if (t.done || t.phase !== "build" || t.line.every(function (x) { return x === null; })) return false;
    t.line = emptySlots(); return true;
  }
  function sameLine(a, b) { return a.length === b.length && a.every(function (x, n) { return x === b[n]; }); }
  function otherClaim(task, route) {
    var want = route === "eq" ? "v" : "eq", hit = "";
    task.cards.forEach(function (c) { if (c.r === want && !hit) hit = c.t; });
    return hit;
  }
  /* たしかめる。res＝ok（合うならびになった。route＝主張のカードの言い方、sens＝ならべた4文、other＝主張のもう一方の言い方）／
     back（合わなかった。カードは山にもどる。side＝理由や例になっていないカードが入っていた。点は引かない）／short（4まい、まだならんでいない）／skip。 */
  function build2Check(t) {
    var q = build2Step(t);
    if (!q || t.phase !== "build") return { res: "skip" };
    if (t.line.indexOf(null) >= 0) return { res: "short" };
    var hit = q.task.ans.some(function (a) { return sameLine(a, t.line); });
    if (!hit) {
      var side = t.line.some(function (k) { return q.task.cards[k].r === "side"; });
      t.tries++; t.line = emptySlots(); return { res: "back", side: side };
    }
    var sens = t.line.map(function (k) { return q.task.cards[k].t; }), route = q.task.cards[t.line[0]].r;
    t.phase = "built";
    t.cur = { id: q.task.id, route: route, sens: sens, typed: 0, hit: SLOTS2.map(function () { return false; }) };
    return { res: "ok", route: route, sens: sens, other: otherClaim(q.task, route) };
  }
  /* 「見本を見て進む」。何も足さない・引かない。 */
  function build2See(t) {
    var q = build2Step(t);
    if (!q || t.phase !== "build") return null;
    var sens = q.task.ans[0].map(function (k) { return q.task.cards[k].t; });
    t.phase = "built"; t.line = emptySlots();
    t.cur = { id: q.task.id, route: "seen", sens: sens, typed: 0, hit: SLOTS2.map(function () { return false; }) };
    return { sens: sens, other: otherClaim(q.task, "eq") };
  }
  /* 見ないで打つ（やらなくても進める）。打った中に、合う段落の文（主張はどちらの言い方でも）が入っているかを、
     主張・理由・具体例・しめの順に見る。いちど入った文の印は、打ち直してもへらない。hit＝これまでに入った文、now＝今回入った数。 */
  function build2Type(t, text) {
    var q = build2Step(t);
    if (!q || t.phase !== "built" || !t.cur) return { res: "skip" };
    var s = loose(text);
    if (!s) return { res: "empty" };
    var hay = " " + s + " ", has = function (x) { return hay.indexOf(" " + loose(x) + " ") >= 0; };
    var cards = q.task.cards, a = q.task.ans[0];
    var now = [cards.some(function (c) { return (c.r === "eq" || c.r === "v") && has(c.t); }), has(cards[a[1]].t), has(cards[a[2]].t), has(cards[a[3]].t)];
    now.forEach(function (x, n) { if (x) t.cur.hit[n] = true; });
    t.cur.typed = t.cur.hit.filter(Boolean).length;
    return { res: "ok", now: now.filter(Boolean).length, hit: t.cur.hit.slice(), best: t.cur.typed, all: SLOTS2.length };
  }
  /* 見ないで打つときだけの、ゆるいそろえ方：norm に加えて、don't などの短い打ち消しをひらく（did not と didn't を同じに見る）。
     第一段階（build1Type）と第二段階（build2Type）の両方で使う。 */
  function loose(text) {
    return norm(text).replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not")
      .replace(/\b(do|does|did|could|should|is|are|was|were|have|has)n't\b/g, "$1 not");
  }
  function build2Next(t) {
    if (t.done || t.phase !== "built") return "skip";
    t.res.push(t.cur); t.cur = null;
    t.i++; t.phase = "build"; t.line = emptySlots(); t.tries = 0;
    if (t.i >= t.qs.length) { t.done = true; return "end"; }
    return "next";
  }
  function build2Summary(t) {
    var built = 0, typed = 0;
    t.res.forEach(function (r) { if (r.route !== "seen") built++; typed += r.typed; });
    return { total: t.qs.length, built: built, seen: t.res.length - built, typed: typed, max: t.qs.length * SLOTS2.length,
      rows: t.res.map(function (r, k) { return { cap: t.qs[k].task.cap, route: r.route, typed: r.typed }; }),
      ids: t.qs.map(function (q) { return q.task.id; }) };
  }

  /* ============ 実践 第三段階：自分の意見（スピーチ・作文）を AIモードに投げる ============
   * 先生の依頼（2026-12-27）：
   *   「答えの決まった文章の並べ替え作文で満点までいけた場合、今度は答えの決まってない自分の意見からのスピーチや作文」
   *   「ここで初めて AI モードに投げるシステムが有効になる」
   *   「文法の正確性と文章構造の正確性と主張の強さとか具体性、その3指標ぐらいで AI モードとの音声やタイピング入力の結果を測る」
   *   「どんな主張をしたかは生徒のマイページにも記録されていくようにする。簡単な要約でいいから」
   * やり方は AI会話（kaiwa/）と同じ：プロンプトをコピー → AIモードで話す・書く → AIが最後に出すまとまりを貼る → アプリが数える。
   * AI に点はつけさせない。AI が書き出すのは「分かった文」「入っていた部分」「具体的なもの」だけで、数えるのはアプリ。
   * ■ 3つの数（どれも足すだけ。引く所は1つも無い）
   *   文法＝言えた文を足す。正しい形の文 [A]＝1、まちがいがあっても伝わる文 [B]＝0.5。まったく分からない文は書き出されない（＝0）。
   *         声（スピーチ）は、音声入力の字からは形が分からないので、どの文も 0.5 まで。
   *   構造＝主張・理由・具体例・しめ の4つのうち、入っていた数。
   *   主張＝数字 [N]・固有の名前 [P]・自分の体験 [E]・反対側への一言 [O] が入るたびに 1。
   * ■ 仮のもの（先生の返事で変える所）
   *   ・段の名前（実践 第三段階）と色（実践の帯と同じ）。
   *   ・開く条件：第一段階の6問と、第二段階の3問を、どちらも見本を見ずに組めた周があること（先生の「満点までいけた場合」の読み）。
   *   ・お題8つ（＋自分で決める）、長さの目安（4〜6文くらい）、「That's all.」のあとに AI が反対側からの質問を1つだけすること。
   *   ・同じ文・同じ具体的なものは、1回ぶんだけ数える。書き出されたものが自分の文に見あたらないときは数えない。
   *   ・記録：この端末（localStorage の bunki_iken_v1）と、先生のシートの新しいタブ「意見スピーチ・作文」（kind:"iken"・jigaku-41〜）。
   *     声と打つは、同じ一覧に「入れ方」をつけて残す。前の自分とくらべるのは、同じ入れ方どうし。 */
  var IKEN_AI_URL = "https://www.google.com/search?udm=50";   // 生徒が使うAIモード（AI会話と同じ）
  var IKEN_KEEP = 200;
  /* お題。v8（先生の「ぜんぶ直す」2026-12-27）：第7〜第9分岐のお手本（夏・ペット・読書・制服・スマホ・宿題はいらない・毎日読書）と、
     第二段階の資料（朝ごはん・読書の時間・体育祭・スマホの時間・図書館・自転車置き場）と重ならないものにした。
     お手本の文をそのまま言えば棒がのびるお題を、置かないため。入れかえたのは4つ（制服・スマホ・紙の本と電子の本・夏休み）。 */
  var IKEN_TOPICS = [
    { id: "clean", ja: "学校のそうじは生徒がするべきか", en: "Should students clean their school?" },
    { id: "saturday", ja: "土曜日にも授業があるほうがよいか", en: "Should we have classes on Saturdays?" },
    { id: "lunch", ja: "給食と弁当、どちらがよいか", en: "Which is better, school lunch or a lunch box?" },
    { id: "club", ja: "部活動には全員が入るべきか", en: "Should all students join a club?" },
    { id: "city", ja: "住むなら都会か、いなかか", en: "Which is better to live in, the city or the countryside?" },
    { id: "aihw", ja: "宿題にAIを使ってよいか", en: "Is it OK to use AI for homework?" },
    { id: "trip", ja: "修学旅行は国内がよいか、海外がよいか", en: "Which is better for a school trip, Japan or a foreign country?" },
    { id: "morning", ja: "勉強するなら朝がよいか、夜がよいか", en: "Which is better for studying, the morning or the night?" }
  ];
  /* v7 までのお題。一覧にはもう出さない。前に写した AI への文の結果を貼ったときと、前の記録のために、id からお題を引けるように残してある。 */
  var IKEN_TOPICS_OLD = [
    { id: "uniform", ja: "学校に制服は必要か", en: "Do we need school uniforms?" },
    { id: "phone", ja: "中学生にスマホは必要か", en: "Do junior high school students need smartphones?" },
    { id: "book", ja: "本は紙がよいか、電子がよいか", en: "Which is better, paper books or e-books?" },
    { id: "summer", ja: "夏休みは長いほうがよいか", en: "Should summer vacation be longer?" }
  ];
  var IKEN_PARTS = [
    { id: "op", en: "Opinion", ja: "主張" }, { id: "re", en: "Reason", ja: "理由" },
    { id: "ex", en: "Example", ja: "具体例" }, { id: "cl", en: "Closing", ja: "しめ" }
  ];
  var IKEN_MARKS = { N: "数字", P: "固有の名前", E: "自分の体験", O: "反対側への一言" };
  var IKEN_INPUT = { voice: "声で話す", type: "打つ" };

  function ikenLine(x, max) { return String(x == null ? "" : x).replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max); }
  function ikenInput(x) { return x === "voice" ? "voice" : "type"; }
  /* お題。id が一覧（いまの一覧 → v7 までの一覧）にあればそれ。なければ、自分で決めたお題（free）。 */
  function ikenTopic(id, free) {
    var all = IKEN_TOPICS.concat(IKEN_TOPICS_OLD);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    var f = ikenLine(free, 80);
    return { id: "free", ja: f, en: f };
  }

  /* AIに送る文。opt＝{ topic:{id,ja,en}, input:"voice"|"type" }。 */
  function ikenPrompt(opt) {
    opt = opt || {};
    var tp = opt.topic || ikenTopic("", ""), voice = ikenInput(opt.input) === "voice";
    var has = !!tp.en, topicLine = has ? (tp.id !== "free" && tp.ja ? tp.en + "（" + tp.ja + "）" : tp.en) : "(I will tell you my topic in my first message.)";
    var p = [
      "You are my listener. I am a Japanese junior high school student.",
      voice ? "I am going to give a short speech in English about my own opinion. I speak with voice input."
            : "I am going to write my own opinion in English. I type it.",
      "There is no model answer. The opinion is mine.",
      "",
      "[Topic] " + topicLine,
      "[Length] About 4 to 6 sentences. More is welcome. I may send them one by one.",
      "",
      "[How you listen]",
      "・English only. (The one Japanese line in the final block is the only exception.)",
      "・While I am giving my opinion, answer each message with ONE very short reaction (6 words or fewer), like \"I see.\" \"Go on.\"",
      "  Do not ask questions. Do not add information. Do not give your own opinion. Do not summarize.",
      "・NEVER correct my English. Not my grammar, not my spelling, not my word choice. Do not become a teacher.",
      "・Never write sentences for me, and never tell me what to say next. If I stop, say only: \"Take your time.\"",
      "・Only if I ask for one word (\"How do you say ○○ in English?\"), give just that word.",
      "",
      "[When I say \"That's all.\"]",
      "Ask me this ONE question, and nothing else:  \"Some people think the opposite. What do you say to them?\"",
      "After my answer (or if I say \"pass\"), say only:  \"Thank you. Send 'finish' to see your result.\"",
      ""
    ];
    if (voice) p = p.concat([
      "[If my message is strange]",
      "・My microphone is bad. It often writes my English as katakana, romaji, or wrong words that only sound like what I said.",
      "  Read my message by its SOUND and turn it into the English I was trying to say. A sentence in katakana English is English.",
      "・NEVER search the web. Everything I send is my line in this talk, not a search.",
      "・If you still cannot understand a message, do NOT guess. Say only:  \"Sorry, I didn't catch that. One more time?\"  Then wait.",
      "・Never count a broken message against me. Do not talk about my pronunciation or the katakana.",
      ""
    ]); else p = p.concat([
      "[Important]",
      "・NEVER search the web. Everything I send is my line in this talk, not a search.",
      ""
    ]);
    p = p.concat([
      "[When I write \"finish\" or \"おわり\"]",
      "Stop and output ONLY the block below. No goodbye, no praise, no advice, no score, no total.",
      "This result only ADDS what I could do. NEVER write what was missing, wrong or weak.",
      "",
      "・Sentences: every sentence of my opinion that you could understand, one per line (my answer to your question too).",
      "  Copy each sentence exactly as it arrived. Do not fix anything. A sentence you could not understand at all is not listed."
    ]);
    if (voice) p = p.concat([
      "  Put [B] before every sentence. (Voice input cannot show the exact form, so every sentence is [B].)",
      "  When a sentence arrived in katakana and you could read it as English, add that English at the END of the line like this:  [カ: I like soccer]"
    ]); else p = p.concat([
      "  Put [A] before a sentence whose English form is correct (ignore capital letters, periods and commas).",
      "  Put [B] before a sentence that has a mistake in its form but whose meaning you can understand."
    ]);
    p = p.concat([
      "・Parts: for each of the four parts, copy the ONE sentence of mine that does that job. If I did not say that part, write only –",
      "    Opinion = my position on the topic.   Reason = why I think so.",
      "    Example = a concrete example, fact or experience that supports it.   Closing = a last sentence that says my opinion again or wraps up.",
      "・Specifics: one line for EACH concrete thing I said, copied from my words, with one of these marks. If there is none, write only –",
      "    [N] a number (30 students / two hours / 500 yen)      [P] a proper name (Okayama / Shohei Ohtani / Minecraft)",
      "    [E] my own experience (something I did, saw or felt)   [O] a word to the other side (Some people say ..., but ...)",
      "・Claim: my opinion in ONE easy English sentence (12 words or fewer), using only what I said.",
      "・要約: 日本語で1行（40字まで）。わたしがどんな主張をしたかを、わたしが言ったことだけで書く。評価や助言は書かない。",
      "・Where a sentence has MY OWN name in it, write (name) in place of the name.",
      "",
      "===== OPINION RESULT =====",
      "Topic: [" + (tp.id || "free") + "] " + (has ? tp.en : "(my topic)"),
      "Input: " + (voice ? "VOICE" : "TYPING"),
      "Claim: ?",
      "要約: ?",
      "Sentences:",
      "1. [" + (voice ? "B" : "A") + "] (my sentence)",
      "2. [B] (my sentence)",
      "Parts:",
      "Opinion: ?",
      "Reason: ?",
      "Example: ?",
      "Closing: ?",
      "Specifics:",
      "- [N] ?",
      "- [E] ?",
      "===== END =====",
      "",
      "[Start]",
      has ? "Say only this:  \"Topic: " + tp.en + "  Please start when you are ready.\"  Nothing else."
          : "Say only this:  \"What is your topic?\"  Nothing else."
    ]);
    return p.join("\n");
  }

  /* 貼られた文 → 1回ぶんの記録。読み取れなければ null。数えるのはアプリ（AI が数字を書いていても使わない）。
     送った文ごと貼られると、文の中のひな形が先に見つかるので、後ろのまとまりから読む。 */
  var IKEN_EMPTY = /^(?:[?？]+|[-–—―ー−・.…]+|none|nothing|n\/a|なし|無し|\(.*\)|（.*）)$/i;
  var IKEN_NUM = /\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|half|once|twice|first|second|third)\b/i;
  function ikenWords(s) { return (String(s).replace(/\(name\)/gi, " ").match(/[A-Za-z][A-Za-z'’-]*/g) || []).map(function (w) { return w.toLowerCase().replace(/[’]/g, "'"); }); }
  function ikenKey(s) { return String(s).toLowerCase().replace(/[^a-z0-9぀-ヿ一-鿿]/g, ""); }
  function ikenMask(s) {   // 自分の名前を残さない（AI にも (name) と書かせている。ここは取りこぼしを拾うだけ）
    return String(s).replace(/\b(my\s+name\s*(?:is|'s|’s)|(?:please\s+)?call\s+me)\s+([^\s,.!?、。！？()（）\[\]]+)/gi, function (all, lead) { return lead + " (name)"; });
  }
  function ikenStrip(x) { return String(x).replace(/^\s*(?:\d+\s*[.)．:：]|[-・*•])\s*/, "").trim(); }
  function ikenParseOne(b, fallbackInput) {
    var end = b.search(/^[ \t=]*END[ \t=]*$/im); if (end >= 0) b = b.slice(0, end);
    var rows = b.split("\n"), sec = "", sents = [], srows = [], seenS = {}, parts = {}, items = [], seenI = {}, topic = "", tid = "", input = "", claim = "", sum = "", m;
    for (var i = 0; i < rows.length; i++) {
      var raw = rows[i].trim(); if (!raw || /^=+$/.test(raw)) continue;
      if ((m = raw.match(/^Topic\s*[:：]\s*(?:[\[［]\s*([A-Za-z0-9_-]{1,16})\s*[\]］])?\s*(.*)$/i))) { tid = m[1] || ""; topic = IKEN_EMPTY.test(m[2].trim()) ? "" : ikenLine(m[2], 80); sec = ""; continue; }
      if ((m = raw.match(/^Input\s*[:：]\s*(VOICE|TYPING)/i))) { input = /voice/i.test(m[1]) ? "voice" : "type"; sec = ""; continue; }
      if ((m = raw.match(/^Claim\s*[:：]\s*(.*)$/i))) { claim = IKEN_EMPTY.test(m[1].trim()) ? "" : ikenMask(ikenLine(m[1], 120)); sec = ""; continue; }
      if ((m = raw.match(/^(?:要約|Summary|Youyaku)\s*(?:[(（][^)）]*[)）])?\s*[:：]\s*(.*)$/i))) { sum = IKEN_EMPTY.test(m[1].trim()) ? "" : ikenLine(m[1], 60); sec = ""; continue; }
      if (/^Sentences\s*[:：]?\s*$/i.test(raw)) { sec = "s"; continue; }
      if (/^Parts\s*[:：]?\s*$/i.test(raw)) { sec = "p"; continue; }
      if (/^Specifics\s*[:：]?\s*$/i.test(raw)) { sec = "k"; continue; }
      if ((m = raw.match(/^[-・*•\s]*(Opinion|Reason|Example|Closing)\s*[:：]\s*(.*)$/i))) {   // 「Parts:」の見出しが無くても読む
        var v = ikenStrip(m[2]).replace(/^[\[［(（]\s*[AB]\s*[\]］)）]\s*/i, "").replace(/^["“「]|["”」]$/g, "").trim();
        var pid = { opinion: "op", reason: "re", example: "ex", closing: "cl" }[m[1].toLowerCase()];
        if (v && !IKEN_EMPTY.test(v)) parts[pid] = ikenMask(ikenLine(v, 200));
        sec = "p"; continue;
      }
      var line = ikenStrip(raw);
      if (sec === "s") {
        m = line.match(/^[\[［(（]\s*([ABab])\s*[\]］)）]\s*[:：]?\s*(.*)$/);
        var txt = (m ? m[2] : line).trim();
        if (!txt || IKEN_EMPTY.test(txt)) continue;
        srows.push({ m: m ? m[1].toUpperCase() : "", t: txt, listed: line !== raw });   // listed＝行の頭に番号か「・」がついていた
      } else if (sec === "k") {
        m = line.match(/^[\[［(（]\s*([NPEOnpeo])\s*[\]］)）]\s*[:：]?\s*(.*)$/);
        if (!m) continue;
        var it = m[2].replace(/^["“「]|["”」]$/g, "").trim(), kind = m[1].toUpperCase();
        if (!it || IKEN_EMPTY.test(it)) continue;
        it = ikenMask(ikenLine(it, 160));
        var ki = kind + ":" + ikenKey(it);
        if (seenI[ki] || items.length >= 20) continue;
        seenI[ki] = 1; items.push({ k: kind, t: it });
      }
    }
    /* Sentences の行を文にする。[A]／[B] の印がある行は、1文。
       印のない行は、（1）印がどこにも無い結果（AI が印をつけ忘れた）なら、これまでどおり「伝わる文」として数える。
       （2）頭に番号か「・」がついた行も、文の一覧の1行なので「伝わる文」として数える。
       （3）印のある結果の中の、番号も印もない行（AI のひとこと・長い文の折り返し）は、新しい文には数えない。
            言葉は捨てずに、前の文のつづきとして残す（前の文が無ければ、読みとばす）。v9 より前は、この行にも 0.5 が足されていた。 */
    var anyMark = srows.some(function (x) { return !!x.m; });
    srows.forEach(function (x) {
      var mark = x.m;
      if (!mark) {
        if (!anyMark || x.listed) mark = "B";
        else {
          if (sents.length) { var lastS = sents[sents.length - 1]; lastS.t = ikenMask(ikenLine(lastS.t + " " + x.t, 240)); }
          return;
        }
      }
      var txt = ikenMask(ikenLine(x.t, 240));
      var ks = ikenKey(txt.replace(/[\[［]\s*カ\s*[:：][^\]］]*[\]］]/g, ""));
      if (!ks) return;
      if (seenS[ks]) { if (mark === "A") sents[seenS[ks] - 1].m = "A"; return; }   // 同じ文は1回ぶん。[A] でも届いていたら、そちらを残す
      if (sents.length < 30) { sents.push({ m: mark, t: txt }); seenS[ks] = sents.length; }
    });
    if (!sents.length) return null;
    /* 書き出されたものが、自分の文の中にあるかを見る（英語の語が半分以上かさなること）。見あたらないものは数えない。 */
    var bag = {}; sents.forEach(function (s) { ikenWords(s.t).forEach(function (w) { bag[w] = 1; }); });
    var mine = function (t) { var ws = ikenWords(t); if (!ws.length) return true; var hit = 0; ws.forEach(function (w) { if (bag[w]) hit++; }); return hit * 2 >= ws.length; };
    var digits = sents.map(function (s) { return s.t; }).join(" ");
    items = items.filter(function (x) {
      if (!mine(x.t)) return false;
      if (x.k === "N") { if (!IKEN_NUM.test(x.t)) return false; var d = x.t.match(/\d+/g); if (d && !d.every(function (n) { return digits.indexOf(n) >= 0; })) return false; }
      return true;
    });
    IKEN_PARTS.forEach(function (p) { if (parts[p.id] && !mine(parts[p.id])) delete parts[p.id]; });
    var inp = input || ikenInput(fallbackInput), g = 0, a = 0, w = 0;
    sents.forEach(function (s) {
      if (inp === "voice") s.m = "B";                                   // 声は、どの文も 0.5 まで
      if (s.m === "A") { g += 1; a++; } else g += 0.5;
      w += ikenWords(s.t.replace(/[\[［]\s*カ\s*[:：]([^\]］]*)[\]］]/g, " $1 ")).length;
    });
    var known = tid && tid !== "free" ? ikenTopic(tid, "") : null;
    if (!claim && parts.op) claim = parts.op.slice(0, 120);
    return { input: inp, tid: known ? known.id : "free", topic: known ? known.ja : topic, claim: claim, sum: sum,
      sents: sents, parts: parts, items: items,
      g: g, a: a, s: IKEN_PARTS.filter(function (p) { return !!parts[p.id]; }).length, k: items.length, n: sents.length, w: w };
  }
  function ikenParse(raw, opt) {
    opt = opt || {};
    var t = String(raw || "").replace(/\r/g, "").replace(/\*\*|`/g, ""), re = /^[ \t=#>]*OPINION\s*RESULT[ \t=:：]*$/gim, at = [], m;
    while ((m = re.exec(t))) at.push(m.index);
    if (!at.length) at = [0];
    for (var i = at.length - 1; i >= 0; i--) {
      var e = ikenParseOne(t.slice(at[i]), opt.input);
      if (e) {
        if (!e.topic && opt.topic) { e.topic = ikenLine(opt.topic.ja || opt.topic.en, 80); if (opt.topic.id && opt.topic.id !== "free") e.tid = opt.topic.id; }
        return e;
      }
    }
    return null;
  }
  /* 貼られた文の最後のまとまりが「AI の結果ではあるが、言えた文が1つも書かれていない」ものか。
     送った文のひな形（(my sentence) のまま）や、結果のまとまりが無い文は、ちがう（false）。
     画面で、貼りなおしを求める案内と分けるためだけに使う。記録は作らない。 */
  function ikenNoSentence(raw) {
    var t = String(raw || "").replace(/\r/g, "").replace(/\*\*|`/g, ""), re = /^[ \t=#>]*OPINION\s*RESULT[ \t=:：]*$/gim, at = -1, m;
    while ((m = re.exec(t))) at = m.index;
    if (at < 0) return false;
    var b = t.slice(at);
    if (/[(（]\s*my sentence\s*[)）]/i.test(b)) return false;
    return /^[ \t#>]*Sentences\s*[:：]?\s*$/im.test(b) && !ikenParseOne(b, "");
  }
  /* マイページと一覧に出す主張の1行。AI の日本語の要約 → なければ英語の1文 → なければ主張の文 → なければ最初の文。 */
  function ikenSummary(e) { return (e && (e.sum || e.claim || (e.parts && e.parts.op) || (e.sents && e.sents[0] && e.sents[0].t))) || ""; }
  function ikenNum(x) { return (Math.round(Number(x || 0) * 10) / 10).toString(); }
  function ikenBrief(e) { return "文法 " + ikenNum(e.g) + "・構造 " + e.s + "・主張 " + e.k; }
  /* 次の一歩（足せるものを1つだけ言う。足りなさの一覧は出さない）。 */
  function ikenNext(e) {
    for (var i = 0; i < IKEN_PARTS.length; i++) if (!e.parts[IKEN_PARTS[i].id]) return "次は「" + IKEN_PARTS[i].ja + "」の1文を足すと、構造がもう1つ光ります。";
    var has = {}; e.items.forEach(function (x) { has[x.k] = 1; });
    var order = ["N", "E", "P", "O"];
    for (var j = 0; j < order.length; j++) if (!has[order[j]]) return "次は「" + IKEN_MARKS[order[j]] + "」を1つ入れると、主張がもう1つ足されます。";
    return "4つの部分も、4種類の具体的なものも入りました。次は、ちがうお題か、もう一方の入れ方で。";
  }

  /* ===== 実力診断モード（分岐一覧の右の列）=====
   * 先生の依頼（2026-12-27）：「ウォーミングアップの右側にも第三段階と同じだけど、今何が足りないかのアドバイスをしてくれる実力診断モードを置いて」
   *   「実力診断モードの得点が、回数とともに上がっていくのが記録されるようにしたい」「全然スコアが上がらないんだったら、ウォーミングアップから順番に訓練しよう」。
   * 測り方は第三段階と同じ（ikenPrompt・ikenParse）。ここで足すのは、いま足りないものの見立てと、左の列のどの分岐で練習できるか。
   * 点は引かない。見立ては、まだ入っていないものを言って、練習できる分岐を指すだけ。
   *
   * ■ 仮のもの（先生の返事で変える所）
   *   ・見立ての順（左の列の上から）：文の数 → 文の形（打つときだけ）→ 構造（主張・理由・具体例・しめ）→ 主張の具体（数字か体験 → 反対側への一言）。
   *   ・「文の数が少ない」は 2文まで。「形」は、正しい形の文が半分に届かないとき。
   *   ・指す分岐：文の数・形 → 訓練（第1〜第5分岐。たずねる・打ち消すは第6分岐）／主張・具体例 → 第8分岐／理由 → 第7分岐／しめ・反対側への一言 → 第9分岐／数字・体験 → 実践 第二段階。
   *   ・棒は、文法・構造・主張の3つを横に積む（合計の数字は出さない）。長さのめもりは、これまでの回でいちばん長い棒（少ないうちは 10）。 */
  var IKEN_DIAG_MARK = "［診断］";
  var IKEN_TRAIN = ["s1", "s2", "s3", "s4", "s5"];
  function ikenMissing(e) {
    var has = {}; (e.items || []).forEach(function (x) { has[x.k] = 1; });
    return { parts: IKEN_PARTS.filter(function (p) { return !e.parts[p.id]; }), marks: ["N", "E", "P", "O"].filter(function (k) { return !has[k]; }), has: has };
  }
  /* 見立て。main ＝ いちばん先に足すもの（無ければ null）、rows ＝ 3つの数それぞれの1行、stage ＝ 左の列で指す分岐の id。 */
  function ikenAdvice(e) {
    var miss = ikenMissing(e), type = e.input !== "voice", main = null, rows = [];
    var partTo = { op: "s8", re: "s7", ex: "s8", cl: "s9" };
    var partHow = { op: "I think that 〜 のように、自分の立場を1文で言う", re: "because 〜 で、そう思うわけを1文足す",
      ex: "For example, 〜 で、理由をささえる例を1文足す", cl: "For these reasons, 〜 や That is why 〜 で、最後にもう一度主張を言う" };
    if (e.n <= 2) main = { what: "文の数", text: "言えた文が " + e.n + " 文です。まず、1文を形にする速さをつけると、文が増えます。", stage: "s1", range: "訓練（第1〜第5分岐）" };
    else if (type && e.a * 2 < e.n) main = { what: "文の形", text: e.n + " 文のうち、正しい形の文が " + e.a + " 文です。主語・動詞の形・右側の順に形を決める練習で、形のそろった文が増えます。", stage: "s2", range: "訓練（第2〜第5分岐）。たずねる・打ち消す文は第6分岐" };
    else if (miss.parts.length) { var p = miss.parts[0]; main = { what: "「" + p.ja + "」の1文", text: "「" + p.ja + "」がまだ入っていません。" + partHow[p.id] + "と、構造が1つ足されます。", stage: partTo[p.id], range: "" }; }
    else if (!miss.has.N && !miss.has.E) main = { what: "数字か、自分の体験", text: "数字も自分の体験も、まだ入っていません。「何人」「何時間」や「わたしは〜した」を1つ入れると、主張が具体的になります。", stage: "t2", range: "" };
    else if (!miss.has.O) main = { what: "反対側への一言", text: "反対側への一言が、まだ入っていません。Some people say 〜, but 〜 を1文足すと、主張が強くなります。", stage: "s9", range: "" };
    rows.push({ k: "g", name: "文法", text: type
      ? (e.a >= e.n ? e.n + " 文とも、正しい形で言えています。" : e.n + " 文のうち、正しい形 " + e.a + " 文・伝わる " + (e.n - e.a) + " 文。形は、訓練（第1〜第5分岐）と第6分岐で練習できます。")
      : e.n + " 文。声では形までは見ません。「打つ」で診断すると、形も分かります。" });
    rows.push({ k: "s", name: "構造", text: miss.parts.length
      ? "まだ入っていないのは、" + miss.parts.map(function (p) { return p.ja; }).join("・") + "。第7〜第9分岐で練習できます。"
      : "主張・理由・具体例・しめ の4つとも入っています。" });
    rows.push({ k: "k", name: "主張", text: miss.marks.length
      ? "まだ入っていないのは、" + miss.marks.map(function (k) { return IKEN_MARKS[k]; }).join("・") + "。数字と体験は実践 第二段階、反対側への一言は第9分岐で練習できます。"
      : "数字・固有の名前・自分の体験・反対側への一言 の4種類とも入っています。" });
    return { main: main, rows: rows,
      none: main ? "" : "この測り方では、足りないものは見あたりません。次は、文を増やすか、ちがうお題か、もう一方の入れ方で。" };
  }
  /* 見立てが指す分岐（訓練の帯を指すときは、まだクリアしていない最初の分岐）。 */
  function ikenAdviceStage(adv, prog) {
    if (!adv || !adv.main) return "";
    var id = adv.main.stage;
    if (IKEN_TRAIN.indexOf(id) >= 0 && prog) {
      for (var i = IKEN_TRAIN.indexOf(id); i < IKEN_TRAIN.length; i++) if (!isClear(prog, IKEN_TRAIN[i])) return IKEN_TRAIN[i];
      return id === "s1" ? "jissen" : "s6";   // 訓練をぜんぶクリアしていたら、次の帯の入口
    }
    return id;
  }
  /* 右の列の棒。回数の順（古い → 新しい）。keep 回より多ければ、新しいほうから keep 回。合計の数字は作らない（長さだけ）。
     v8（先生の「ぜんぶ直す」2026-12-27）：構造は棒に積まず、4つのランプ（主張・理由・具体例・しめ）で別に見せる。
       構造はいちばん多くて 4 なので、たくさん話した回ほど、棒の中で構造ののびが見えなくなっていたため。
       棒に積むのは、文法（g）と主張（k）の2つ。lamps は、その回に入っていた部分（on）。
       部分の記録が無い回（数だけ残っている回）は、数のぶんだけ前からつける。 */
  function ikenLamps(e) {
    var parts = e && e.parts ? e.parts : {}, has = IKEN_PARTS.filter(function (p) { return !!parts[p.id]; }).length, s = e ? Number(e.s) || 0 : 0;
    return IKEN_PARTS.map(function (p, i) { return { id: p.id, ja: p.ja, on: has ? !!parts[p.id] : i < s }; });
  }
  function ikenBars(list, keep) {
    var all = (list || []).slice().sort(function (a, b) { return a.t - b.t; }), top = 10, rows;
    all.forEach(function (e) { top = Math.max(top, e.g + e.k); });
    rows = all.map(function (e, i) {
      var pc = function (v) { return Math.round(v / top * 1000) / 10; };
      return { no: i + 1, e: e, g: pc(e.g), k: pc(e.k), lamps: ikenLamps(e) };
    });
    var cut = keep > 0 && rows.length > keep ? rows.length - keep : 0;
    return { rows: rows.slice(cut), hidden: cut, total: rows.length, top: top };
  }

  /* 端末の記録（置き場所は画面側。ここは形をそろえるだけ）。こわれていたら、空の一覧にする。 */
  function ikenRead(text) {
    var o = null, out = { list: [], lastTry: 0 };
    try { o = typeof text === "string" ? JSON.parse(text) : text; } catch (e) { o = null; }
    if (!o || typeof o !== "object" || !Array.isArray(o.list)) return out;
    out.lastTry = Number(o.lastTry) > 0 ? Number(o.lastTry) : 0;
    o.list.forEach(function (r) {
      if (!r || typeof r !== "object" || !(Number(r.t) > 0)) return;
      var parts = {}, src = r.parts && typeof r.parts === "object" ? r.parts : {};
      IKEN_PARTS.forEach(function (p) { if (src[p.id]) parts[p.id] = ikenLine(src[p.id], 200); });
      var items = (Array.isArray(r.items) ? r.items : []).filter(function (x) { return x && IKEN_MARKS[x.k] && x.t; }).slice(0, 20).map(function (x) { return { k: x.k, t: ikenLine(x.t, 160) }; });
      var sents = (Array.isArray(r.sents) ? r.sents : []).filter(function (x) { return x && x.t; }).slice(0, 30).map(function (x) { return { m: x.m === "A" ? "A" : "B", t: ikenLine(x.t, 240) }; });
      var num = function (v, max) { v = Number(v); return v > 0 && isFinite(v) ? Math.min(max, v) : 0; };
      out.list.push({ t: Number(r.t), sig: String(r.sig || ""), sent: r.sent ? 1 : 0, site: ikenLine(r.site, 12), mode: r.mode === "d" ? "d" : "", input: ikenInput(r.input), tid: ikenLine(r.tid, 16), topic: ikenLine(r.topic, 80),
        claim: ikenLine(r.claim, 120), sum: ikenLine(r.sum, 60), sents: sents, parts: parts, items: items,
        g: num(r.g, 30), a: Math.floor(num(r.a, 30)), s: Math.floor(num(r.s, 4)), k: Math.floor(num(r.k, 20)), n: Math.floor(num(r.n, 30)), w: Math.floor(num(r.w, 2000)) });
    });
    if (out.list.length > IKEN_KEEP) out.list = out.list.slice(out.list.length - IKEN_KEEP);
    return out;
  }
  /* 1回ぶんを足す。同じものを2回貼っても1回ぶん（"dup"）。
     site は、記録したときのモード（ふだんは ""、実証モードはその名前）。実証モードで作った記録を、生徒用の受け側へ送らないために持つ。
     mode は、どこで記録したか（"" ＝ 実践 第三段階、"d" ＝ 実力診断モード）。数え方は同じ。 */
  function ikenSig(e) { return JSON.stringify([e.input, e.tid, e.topic, e.sents.map(function (s) { return s.t; })]); }
  function ikenFind(store, e) { var sig = ikenSig(e); for (var i = 0; i < store.list.length; i++) if (store.list[i].sig === sig) return store.list[i]; return null; }
  function ikenAdd(store, e, now, site, mode) {
    var sig = ikenSig(e);
    if (ikenFind(store, e)) return "dup";
    e.t = now || Date.now(); e.sig = sig; e.sent = 0; e.site = ikenLine(site, 12); e.mode = mode === "d" ? "d" : "";
    store.list.push(e);
    if (store.list.length > IKEN_KEEP) store.list = store.list.slice(store.list.length - IKEN_KEEP);
    return "ok";
  }
  /* 同じ入れ方の、1つ前の記録（前の自分）。 */
  function ikenPrev(store, e) {
    for (var i = store.list.length - 1; i >= 0; i--) { var r = store.list[i]; if (r !== e && r.t !== e.t && r.input === e.input) return r; }
    return null;
  }
  /* 先生のシートへ送る1行ぶん（kind:"iken" の rows の1つ）。
     実力診断モードの回は、お題の頭に印（IKEN_DIAG_MARK）をつける。受け側（jigaku-41）を変えずに、シートで見分けられるようにするため（仮）。 */
  function ikenRow(e) {
    return { t: e.t, input: e.input, topic: (e.mode === "d" ? IKEN_DIAG_MARK : "") + e.topic, sum: ikenSummary(e), claim: e.claim, g: e.g, s: e.s, k: e.k, n: e.n, w: e.w,
      parts: IKEN_PARTS.filter(function (p) { return !!e.parts[p.id]; }).map(function (p) { return p.ja; }).join("・"),
      items: e.items.map(function (x) { return "[" + IKEN_MARKS[x.k] + "] " + x.t; }),
      lines: e.sents.map(function (s) { return (e.input === "voice" ? "" : "[" + s.m + "] ") + s.t; }) };
  }

  return { FRAMES: FRAMES, ROUTES: ROUTES, BANDS: BANDS, STAGES: STAGES, QUIZ: QUIZ, JISSEN: JISSEN, JISSEN_PER_DAN: JISSEN_PER_DAN, NEXT: NEXT,
    order: order, makeRound: makeRound, current: current, pick: pick, lastLeft: lastLeft, next: next, summary: summary,
    byId: byId, stage: stage, readProg: readProg, isOpen: isOpen, isClear: isClear, setClear: setClear, nextStage: nextStage,
    jissenSet: jissenSet, routeOf: routeOf, norm: norm, judge: judge, formCheck: formCheck, stackOrder: stackOrder,
    expand: expand, initials: initials, makeLesson: makeLesson, lessonStep: lessonStep, drillExact: drillExact, lessonHint: lessonHint,
    lessonTry: lessonTry, lessonOwn: lessonOwn, lessonNext: lessonNext, lessonRows: lessonRows, paragraphs: paragraphs, lessonSummary: lessonSummary,
    PARTS1: PARTS1, PARTS2: PARTS2, SLOTS2: SLOTS2, sentenceOf: sentenceOf, partsAnswers: partsAnswers, partsRoute: partsRoute, partsNear: partsNear, partsMixed: partsMixed, PARTS1_BE: PARTS1_BE, PARTS1_VB: PARTS1_VB,
    makeBuild1: makeBuild1, build1Step: build1Step, build1Put: build1Put, build1Take: build1Take, build1Clear: build1Clear, build1Check: build1Check,
    build1See: build1See, build1Type: build1Type, loose: loose, build1Next: build1Next, build1Summary: build1Summary,
    makeBuild2: makeBuild2, build2Step: build2Step, build2Put: build2Put, build2Take: build2Take, build2Clear: build2Clear, build2Check: build2Check,
    build2See: build2See, build2Type: build2Type, build2Next: build2Next, build2Summary: build2Summary,
    IKEN_AI_URL: IKEN_AI_URL, IKEN_TOPICS: IKEN_TOPICS, IKEN_TOPICS_OLD: IKEN_TOPICS_OLD, IKEN_PARTS: IKEN_PARTS, IKEN_MARKS: IKEN_MARKS, IKEN_INPUT: IKEN_INPUT,
    ikenTopic: ikenTopic, ikenPrompt: ikenPrompt, ikenParse: ikenParse, ikenNoSentence: ikenNoSentence, ikenSummary: ikenSummary, ikenNum: ikenNum, ikenBrief: ikenBrief, ikenNext: ikenNext,
    ikenRead: ikenRead, ikenFind: ikenFind, ikenAdd: ikenAdd, ikenPrev: ikenPrev, ikenRow: ikenRow, realOpen: realOpen, setFull: setFull,
    IKEN_DIAG_MARK: IKEN_DIAG_MARK, ikenMissing: ikenMissing, ikenAdvice: ikenAdvice, ikenAdviceStage: ikenAdviceStage, ikenBars: ikenBars, ikenLamps: ikenLamps };
});
