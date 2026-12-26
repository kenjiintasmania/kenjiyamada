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

  /* 分岐のならび。前のものをクリアすると次が開く。 */
  var STAGES = [
    { id: "s1", no: "第1分岐", name: "＝ か V か", lead: "言いたいことを見て、枠をえらぶ", ask: "これを英語で言うなら、どっちの枠？" },
    { id: "s2", no: "第2分岐", name: "主語を入れる", lead: "前半は ＝、後半は V。主語を入れ分ける", ask: "（　）に入る主語は？" },
    { id: "s3", no: "第3分岐", name: "動詞の形をえらぶ", lead: "前半は ＝、後半は V。助動詞・時制を使い分ける", ask: "（　）に入る形は？" },
    { id: "s4", no: "第4分岐", name: "右側に置くもの", lead: "補語・目的語を使い分ける", ask: "（　）に入るのは？" },
    { id: "s5", no: "第5分岐", name: "足すもの", lead: "動詞の前や文末に、副詞・場所・時間を足す", ask: "足したあとの文は、どれ？" },
    { id: "jissen", no: "実践", name: "メモから英語で打つ", lead: "日本語のメモや短文を見て、英語で打つ", ask: "" }
  ];

  /* 第2〜第5分岐の問題。half＝前半（eq）か後半（v）／jp＝言いたいこと／frame＝英文のわく（（　）が入る所）／
     add＝足す語（第5分岐）／c＝選択肢（1つ目が合っているもの。出すときにならべかえる）／
     genre・shape・ex＝合ったときに出す ジャンル／文法構造／例文。 */
  var QUIZ = {
    s2: [
      { id: "2e1", half: "eq", jp: "サッカー、楽しい！", frame: "（　）is fun.", c: ["It", "I", "She"],
        genre: "感想・ようすをいいたいとき", shape: "It ＝ 形容詞（感想を言うものを左に置く）", ex: ["It is fun."] },
      { id: "2e2", half: "eq", jp: "わたし、おなかすいた", frame: "（　）am hungry.", c: ["I", "It", "You"],
        genre: "感想・ようすをいいたいとき", shape: "I ＝ 形容詞（am が決まると、主語は I）", ex: ["I am hungry."] },
      { id: "2e3", half: "eq", jp: "母は看護師", frame: "（　）is a nurse.", c: ["My mother", "I", "They"],
        genre: "正体・現状をいいたいとき", shape: "人 ＝ 名詞（正体を言う人を左に置く）", ex: ["My mother is a nurse."] },
      { id: "2e4", half: "eq", jp: "机の上に本がある", frame: "（　）is a book on the desk.", c: ["There", "I", "They"],
        genre: "いる場所・あるものをいいたいとき", shape: "There ＝ もの ＋ 場所（「〜がある」は There から）", ex: ["There is a book on the desk."] },
      { id: "2e5", half: "eq", jp: "わたしたち、いま歩いてるところ", frame: "（　）are walking now.", c: ["We", "I", "She"],
        genre: "している最中をいいたいとき", shape: "している人 ＝ 〜ing", ex: ["We are walking now."] },
      { id: "2e6", half: "eq", jp: "この歌は、みんなに愛されてる", frame: "（　）is loved by everyone.", c: ["This song", "Everyone", "I"],
        genre: "される側をいいたいとき", shape: "される側 ＝ 過去分詞（する人は by のあと）", ex: ["This song is loved by everyone."] },
      { id: "2v1", half: "v", jp: "わたしは毎日サッカーをする", frame: "（　）play soccer every day.", c: ["I", "She", "My brother"],
        genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["I play soccer every day."] },
      { id: "2v2", half: "v", jp: "姉は毎日ピアノをひく", frame: "（　）plays the piano every day.", c: ["My sister", "I", "They"],
        genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["My sister plays the piano every day."] },
      { id: "2v3", half: "v", jp: "わたしたちは歩いて学校に行く", frame: "（　）walk to school.", c: ["We", "He", "My friend"],
        genre: "自分や複数の普段をいいたいとき", shape: "I / you / we / they ＋ 原形", ex: ["We walk to school."] },
      { id: "2v4", half: "v", jp: "かれは東京に住んでいる", frame: "（　）lives in Tokyo.", c: ["He", "I", "They"],
        genre: "他人ひとりの普段をいいたいとき", shape: "he / she / it ＋ 原形に s", ex: ["He lives in Tokyo."] },
      { id: "2v5", half: "v", jp: "きのう、雨がふった", frame: "（　）rained yesterday.", c: ["It", "I", "We"],
        genre: "過去の出来事をいいたいとき", shape: "It ＋ 過去形（天気は It から）", ex: ["It rained yesterday."] },
      { id: "2v6", half: "v", jp: "窓を開けてください", frame: "（　）open the window, please.", c: ["（置かない）", "I", "She"],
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
        c: ["He is always kind.", "He always kind.", "Always kind he is."],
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
        c: ["She is sometimes late for school.", "She sometimes late for school.", "Sometimes late she is for school."],
        genre: "「ときどき」を足したいとき", shape: "主語 ＝ 副詞 ＋ 形容詞（sometimes は ＝ のすぐあと）", ex: ["She is sometimes late for school."] },
      { id: "5e6", half: "eq", jp: "この寺は、500年前に京都で建てられた", frame: "This temple was built.", add: "in Kyoto ／ 500 years ago",
        c: ["This temple was built in Kyoto 500 years ago.", "This temple was 500 years ago in Kyoto built.", "This temple in Kyoto 500 years ago was built."],
        genre: "「どこで・いつ」を足したいとき", shape: "主語 ＝ 過去分詞 ＋ 場所 ＋ 時間（場所 → 時間の順）", ex: ["This temple was built in Kyoto 500 years ago."] },
      { id: "5v1", half: "v", jp: "わたしは、いつもサッカーをする", frame: "I play soccer.", add: "always",
        c: ["I always play soccer.", "I play always soccer.", "Always play I soccer."],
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
    var p = { c: {}, j: { plain: 0, hint: 0, own: 0 } }, o = null;
    try { o = typeof text === "string" ? JSON.parse(text) : text; } catch (e) { o = null; }
    if (o && typeof o === "object") {
      CHAIN.forEach(function (id) { if (id !== "jissen" && o.c && o.c[id]) p.c[id] = 1; });
      ["plain", "hint", "own"].forEach(function (k) {
        var n = o.j && Number(o.j[k]); if (n > 0 && isFinite(n)) p.j[k] = Math.floor(n);
      });
    }
    return p;
  }
  function isOpen(prog, id) {
    var k = CHAIN.indexOf(id);
    if (k < 0) return false;
    return k === 0 || !!(prog && prog.c && prog.c[CHAIN[k - 1]]);
  }
  function isClear(prog, id) { return !!(prog && prog.c && prog.c[id]); }
  /* クリアを書く。返り値：{ first＝はじめてのクリアか, opened＝これで開いた分岐の id（なければ ""） }。 */
  function setClear(prog, id) {
    var k = CHAIN.indexOf(id);
    if (k < 0 || id === "jissen") return { first: false, opened: "" };
    var first = !prog.c[id]; prog.c[id] = 1;
    return { first: first, opened: first && k + 1 < CHAIN.length ? CHAIN[k + 1] : "" };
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

  return { FRAMES: FRAMES, ROUTES: ROUTES, STAGES: STAGES, QUIZ: QUIZ, JISSEN: JISSEN, JISSEN_PER_DAN: JISSEN_PER_DAN,
    order: order, makeRound: makeRound, current: current, pick: pick, lastLeft: lastLeft, next: next, summary: summary,
    byId: byId, stage: stage, readProg: readProg, isOpen: isOpen, isClear: isClear, setClear: setClear, nextStage: nextStage,
    jissenSet: jissenSet, routeOf: routeOf, norm: norm, judge: judge, formCheck: formCheck, stackOrder: stackOrder };
});
