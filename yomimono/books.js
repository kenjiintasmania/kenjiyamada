/* yomimono/books.js ─ 読み物の本だなの本（物語と、感想を見るための言葉）
 * ------------------------------------------------------------------
 * ここにあるのは本の中身だけ。開く順と感想の見かたは yomimono/core.js、画面は yomimono/index.html。
 *
 * ■ 先生が決めたこと（2026-12-27）
 *   ・楽しむための読み物。英検や入試の採点用ではない。語と文法のむずかしさは英検の級に合わせる。面白さ重視。
 *   ・だれもが知っている話（著作権の切れた昔話や作品）を土台にした書きおろしの三部構成。
 *       1冊目＝設定だけがちがう（話の流れは原作どおり）
 *       2冊目＝大事なイベントが、まったくちがう流れになる
 *       3冊目＝クライマックスや結末が、まったくちがう
 *   ・7級の「柿太郎」の筋は、先生の言葉のとおり（オオカミ・オランウータン・ニワトリ／まずいあわだんごと看病／
 *     鬼の正体は島に流れついた船乗りで、本を読んでいた柿太郎だけが言葉を分かる／ひみつの友だち）。
 *   ・島の人は「その国の人」としてではなく、名前のある一人の船乗り（イワン）として書く。
 *
 * ■ 1冊の形
 *   id      "級-巻"（級は 7・6・5・4・3・p2＝準2級・p2p＝準2級プラス・2・p1＝準1級・1）
 *   title   英語の題／titleJa 日本語の題
 *   words   物語の言葉（級をこえる語を、絵文字と日本語つきで本の頭に出す）[英語, 絵文字, 日本語]
 *   paras   段落ごとの [英語, 日本語訳]。訳は、日本語で感想を言えたあとに英語の下に出る
 *   keysJa  日本語の感想を見る言葉＝この巻で原作とちがう所の言葉（かなは、ひらがなでもカタカナでも合う）
 *   keysEn  英語の感想を見る言葉（同上。2語以上のものは、そのならびで合わせる）
 *   askJa／askEn  感想に上の言葉が無かったときの、聞き返しの問い（責めない。問いを1つ出すだけ）
 *   ★鬼・退治・島・だんご のような原作にもある言葉は、keys に入れない（原作のあらすじだけの感想は、聞き返しになる）。
 *
 * ■ 仮のもの（先生が読んでから変える所）
 *   ・柿太郎3冊の英文・訳・長さ、物語の言葉のえらび方、keys の一覧、聞き返しの問い。
 *   ・リポジトリに英検の級ごとの語の一覧は無いので、7級の語と文法は書き手の見立て
 *     （文は現在形だけ。be・can・一般動詞の短い文。級をこえる語は「物語の言葉」に出す）。
 *   ・まだ書いていない本は、ここに置かない（本だなでは「準備中」と出る）。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.YOMI_BOOKS = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  return [
    /* ================= 7級：柿太郎（土台は「桃太郎」） ================= */
    {
      id: "7-1", grade: "7", vol: 1,
      title: "Kakitaro 1: A Boy from a Kaki",
      titleJa: "柿太郎 1　柿から生まれた男の子",
      words: [
        ["kaki", "🟠", "柿（かき）"], ["ogre", "👹", "鬼（おに）"], ["island", "🏝️", "島"], ["voice", "📣", "声"],
        ["awa dango", "🍡", "あわだんご（粟のだんご）"], ["wolf", "🐺", "オオカミ"], ["afraid of ～", "😨", "～がこわい"],
        ["orangutan", "🦧", "オランウータン"], ["slow", "🐢", "おそい"], ["chicken", "🐔", "ニワトリ"], ["fly", "🪽", "飛ぶ"]
      ],
      paras: [
        ["An old woman is at the river. A big kaki comes. \"Wow! It's very big!\"",
         "おばあさんが川にいます。大きな柿が流れてきます。「わあ！ とても大きい！」"],
        ["She cuts the kaki at home. A boy is in it! \"Hello! I am Kakitaro.\"",
         "おばあさんは家で柿を切ります。中に男の子がいます！ 「こんにちは！ ぼくは柿太郎です。」"],
        ["Kakitaro is not strong. He can't run fast. But he likes books. He reads every day.",
         "柿太郎は強くありません。速く走ることもできません。でも、本が好きです。毎日、本を読みます。"],
        ["One day, people say, \"A red ogre is on the island. He has a big voice. Please help us!\"",
         "ある日、村の人たちが言います。「島に赤鬼がいる。声が大きいんだ。助けておくれ！」"],
        ["\"OK. I can go,\" says Kakitaro. The old woman makes awa dango for him.",
         "「わかりました。ぼくが行きます」と柿太郎は言います。おばあさんは、柿太郎にあわだんごを作ります。"],
        ["A wolf comes. He is big and cool. But he is afraid of cats.",
         "オオカミが来ます。大きくて、かっこいいオオカミです。でも、ネコがこわいのです。"],
        ["An orangutan comes. He is strong. But he is very, very slow.",
         "オランウータンが来ます。力持ちです。でも、とても、とても、おそいのです。"],
        ["A chicken comes. She is a bird. But she can't fly!",
         "ニワトリが来ます。鳥です。でも、飛べません！"],
        ["\"What is in your bag?\" they ask. \"Awa dango,\" says Kakitaro. \"Dango! One, please!\"",
         "「そのふくろには、何が入っているの？」と3びきは聞きます。「あわだんごだよ」と柿太郎は言います。「だんご！ 1つください！」"],
        ["Kakitaro gives dango to the three. Is it good?",
         "柿太郎は、3びきにだんごをあげます。さて、おいしいのでしょうか？"]
      ],
      keysJa: ["柿", "かき", "カキ", "狼", "オオカミ", "ウルフ", "オランウータン", "鶏", "ニワトリ", "チキン", "鳥なのに", "飛べ", "とべ", "飛ば", "とばな",
        "猫", "ネコ", "おそい", "遅い", "のろのろ", "ゆっくり", "あわだんご", "粟", "あわ団子", "きびだんごじゃ", "きび団子じゃ", "きびだんごでは",
        "強くな", "つよくな", "弱い", "よわい", "本が好き", "本がすき", "本好き", "本を読", "読書", "犬じゃ", "犬では", "猿じゃ", "猿では", "サルじゃ", "キジじゃ", "雉じゃ", "桃じゃ", "桃では", "ももじゃ"],
      keysEn: ["kaki", "kakitaro", "persimmon", "wolf", "wolves", "orangutan", "chicken", "cat", "slow", "fly", "bird", "book", "read", "strong", "awa", "bag", "afraid", "run", "fast", "cool"],
      askJa: "どの場面のこと？ もとの昔話とちがう所を、1つ入れてみよう。（何から生まれた？ だれが出てきた？）",
      askEn: "話に出てきた人・動物・物を、1つ入れてみよう。もとの昔話とちがったのは、だれ？ 何？"
    },
    {
      id: "7-2", grade: "7", vol: 2,
      title: "Kakitaro 2: The Awa Dango",
      titleJa: "柿太郎 2　あわだんご",
      words: [
        ["Yuck!", "🤢", "おえっ！（まずいときの声）"], ["mud", "🟤", "どろ"], ["sweet", "🍬", "あまい"], ["stomach", "🫃", "おなか"],
        ["hurt", "💥", "いたむ"], ["sick", "🤒", "具合がわるい"], ["angry", "😠", "おこっている"], ["tea", "🍵", "お茶"],
        ["kind", "😊", "やさしい"], ["nothing", "🤐", "何も～ない"]
      ],
      paras: [
        ["The wolf eats a dango. \"Yuck!\" The orangutan eats a dango. \"Yuck!\" The chicken eats a dango. \"Yuck! Is this mud?\"",
         "オオカミがだんごを食べます。「おえっ！」 オランウータンがだんごを食べます。「おえっ！」 ニワトリがだんごを食べます。「おえっ！ これ、どろ？」"],
        ["The awa dango is not sweet. It is very, very bad.",
         "あわだんごは、あまくありません。とても、とても、まずいのです。"],
        ["\"My stomach hurts!\" says the wolf. \"My stomach hurts too!\" says the orangutan. The three are sick.",
         "「おなかがいたい！」とオオカミが言います。「ぼくもおなかがいたい！」とオランウータンが言います。3びきとも、具合がわるくなりました。"],
        ["They are angry. \"Kakitaro! Your dango is bad!\"",
         "3びきは、おこっています。「柿太郎！ おまえのだんごは、ひどいぞ！」"],
        ["\"I am sorry,\" says Kakitaro. He gets water for them. He makes hot tea. He is with them all night.",
         "「ごめんなさい」と柿太郎は言います。柿太郎は3びきに水をくんできます。あたたかいお茶を入れます。一晩じゅう、そばにいます。"],
        ["Morning comes. The three are fine now.",
         "朝になります。3びきは、もう元気です。"],
        ["\"Kakitaro, you are kind,\" says the wolf. \"Thank you for your help,\" says the orangutan. \"We like you. We go with you!\" says the chicken.",
         "「柿太郎、きみはやさしいな」とオオカミが言います。「助けてくれてありがとう」とオランウータンが言います。「あなたが好きよ。いっしょに行くわ！」とニワトリが言います。"],
        ["Kakitaro thinks, \"But it is my dango...\" He says nothing. He just smiles. Three dango are in his bag now.",
         "柿太郎は思います。「でも、あれはぼくのだんごなんだけど……。」 柿太郎は何も言いません。ただ、にこにこしています。ふくろには、だんごがあと3つ入っています。"]
      ],
      keysJa: ["まずい", "まずかっ", "まずく", "まずさ", "激まず", "不味", "おいしくな", "美味しくな", "あまくな", "甘くな", "どろ", "泥", "おえっ",
        "おなか", "お腹", "腹", "はらいた", "ぐあい", "具合", "病気", "おこっ", "おこる", "おこり", "怒", "キレ", "ぶちぎれ",
        "看病", "かんびょう", "介抱", "かいほう", "世話", "せわ", "お茶", "おちゃ", "水を", "一晩", "ひとばん", "やさし", "優し", "親切",
        "助け", "たすけ", "感謝", "お礼", "おれい", "気づ", "きづ", "気付", "原因", "せいなのに", "せいで", "自分のだんご", "言わな", "いわな", "だまっ", "黙っ", "にこにこ"],
      keysEn: ["yuck", "mud", "sweet", "bad", "stomach", "tummy", "hurt", "sick", "angry", "sorry", "water", "tea", "night", "morning", "fine", "kind",
        "help", "thank", "thanks", "smile", "nothing", "taste", "tasty", "delicious", "yummy", "care", "nurse", "funny reason", "his dango", "my dango"],
      askJa: "だんごを食べたあと、どうなった？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "だんごを食べたあと、どうなった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "7-3", grade: "7", vol: 3,
      title: "Kakitaro 3: To the Island",
      titleJa: "柿太郎 3　島へ",
      words: [
        ["boat", "🛶", "小さな船"], ["row", "🚣", "こぐ"], ["hide", "🙈", "かくれる"], ["fight", "⚔️", "たたかう"],
        ["Russian", "💬", "ロシア語"], ["hungry", "😋", "おなかがすいた"], ["sailor", "⚓", "船乗り"], ["ship", "🚢", "大きな船"],
        ["broken", "💔", "こわれた"], ["sake", "🍶", "お酒"], ["gold", "🪙", "金（きん）"], ["cursed", "🕯️", "呪（のろ）われている"], ["secret", "🤫", "ひみつ"], ["teach", "🧑‍🏫", "教える"]
      ],
      paras: [
        ["The four get on a small boat. The orangutan rows the boat. He is strong. But he is slow. They get to the island at night.",
         "柿太郎と3びきは、小さな船に乗ります。オランウータンが船をこぎます。力持ちです。でも、おそいのです。島に着くころには、夜になっています。"],
        ["\"WAAAH!\" A big voice! A big man comes. His face is red.",
         "「うおおお！」 大きな声です！ 大きな男が来ます。顔がまっ赤です。"],
        ["The wolf hides. The orangutan runs, but he is slow. The chicken can't fly away.",
         "オオカミはかくれます。オランウータンはにげますが、おそいのです。ニワトリは、飛んでにげることができません。"],
        ["\"Privet! Privet!\" says the man. Kakitaro can't fight. But he reads many books. \"Wait,\" he says. \"I know this word. It is Russian. 'Privet' is 'hello'.\"",
         "「プリヴェット！ プリヴェット！」と男は言います。柿太郎はたたかえません。でも、本をたくさん読んでいます。「待って」と柿太郎は言います。「この言葉、知ってる。ロシア語だ。『プリヴェット』は『こんにちは』だよ。」"],
        ["\"Ne boysya! Ya goloden!\" says the man. \"He says, 'Don't be afraid. I am hungry,'\" says Kakitaro.",
         "「ニェ・ボイシャ！ ヤー・ガローデン！」と男は言います。「『こわがらないで。おなかがすいた』って言ってるよ」と柿太郎は言います。"],
        ["The man is not an ogre. His name is Ivan. He is a sailor from Russia. His ship is broken, and he can't go home. He drinks sake, and his face is red. His voice is big. That's all.",
         "この男は、鬼ではありません。名前はイワン。ロシアから来た船乗りです。船がこわれて、国に帰れないのです。お酒を飲むと、顔が赤くなります。声が大きいのです。それだけのことでした。"],
        ["Kakitaro has three awa dango. He gives them to Ivan. \"Good! Very good!\" Ivan eats them all. His stomach is fine. He is very strong.",
         "柿太郎は、あわだんごを3つ持っています。それをイワンにあげます。「うまい！ とてもうまい！」 イワンはぜんぶ食べます。おなかは平気です。イワンは、とてもじょうぶなのです。"],
        ["\"Spasibo! Thank you!\" Ivan gives gold to Kakitaro.",
         "「スパシーバ！ ありがとう！」 イワンは柿太郎に金をくれます。"],
        ["Kakitaro goes home. \"The ogre is not there now,\" he says. \"But don't go to the island. It is cursed!\" Now Ivan is safe. Ivan is Kakitaro's secret.",
         "柿太郎は村に帰ります。「鬼は、もういません」と柿太郎は言います。「でも、あの島には行かないで。呪われているんです！」 これで、イワンは安全です。イワンのことは、柿太郎のひみつです。"],
        ["Every month, Kakitaro takes food to Ivan. Ivan teaches him Russian and gold work. They are good friends. The end.",
         "毎月、柿太郎はイワンに食べ物をとどけます。イワンは柿太郎に、ロシア語と金細工を教えます。2人は、よい友だちです。おしまい。"]
      ],
      keysJa: ["ロシア", "イワン", "イヴァン", "船乗り", "ふなのり", "船員", "せんいん", "水夫", "外国", "難破", "なんぱ", "遭難", "そうなん", "漂流", "ひょうりゅう",
        "船がこわれ", "船が壊れ", "こわれた船", "壊れた船", "帰れな", "かえれな", "はらぺこ", "腹ぺこ", "おなかがす", "お腹がす", "おなかがへ", "お腹がへ", "腹がへ", "腹が減", "空腹", "食べ物", "たべもの",
        "金を", "金細工", "きんざいく", "ゴールド", "宝", "ひみつ", "秘密", "ないしょ", "内緒", "友だち", "友達", "ともだち", "なかよ", "仲良", "仲よ",
        "鬼じゃな", "鬼ではな", "鬼じゃなく", "おにじゃな", "おにではな", "人間", "人だっ", "ただの人", "正体", "言葉", "ことば", "外国語", "通訳", "プリヴェット", "プリベット", "スパシーバ", "スパシーボ",
        "酒", "さけをの", "顔が赤", "赤い顔", "赤くな", "本を読", "読んでい", "読書", "勉強", "物知り", "ものしり", "たたかえな", "戦えな", "たたかわな", "戦わな", "戦わず", "たたかわず",
        "うそ", "嘘", "ウソ", "呪", "のろわれ", "のろい", "男の人", "大男", "おおおとこ", "こわがらな", "怖がらな", "安全", "とどけ", "届け", "教え", "おしえ", "こぐ", "こいで", "漕", "かくれ", "隠れ", "こわさな", "壊さな", "平気", "じょうぶ", "丈夫", "交換", "誤解", "かんちがい", "勘違い", "思いこみ", "思い込み"],
      keysEn: ["russian", "russia", "ivan", "sailor", "ship", "broken", "hungry", "privet", "spasibo", "hello", "word", "language", "gold", "secret", "friend",
        "sake", "row", "hide", "food", "teach", "teacher", "month", "safe", "fight", "book", "read", "know", "human", "person", "drink", "lie", "kind", "help", "thank", "thanks",
        "man", "face", "curse", "cursed", "afraid",
        "not an ogre", "isn't an ogre", "is not ogre", "no ogre", "not ogre", "not bad", "not scary", "good man", "nice man", "kind man"],
      askJa: "島にいたのは、どんな人だった？ 柿太郎はどうした？ この巻で分かったことを、1つ入れてみよう。",
      askEn: "島にいたのは、どんな人だった？ この巻に出てきた言葉を、1つ入れてみよう。"
    }
  ];
});
