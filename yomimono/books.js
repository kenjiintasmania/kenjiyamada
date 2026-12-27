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
 *   mimi    「耳から読む」の2択（2026-12-28）。[流す場面の文, 正しい文, はずれの文] のならび。
 *           ・流す場面の文を順につなぐと、その本の英語の本文ぜんぶになる（本文を直したら、ここも直す。試験が見ている）。
 *           ・正しい文とはずれの文は、短く、1か所だけちがう形にする（聞こえた瞬間に押せるように）。語と文法は、その級まで。
 *           ・はずれの文：1冊目は原作どおりの語（Momotaro・peach・dog など）。2冊目・3冊目は、同じ巻の別の場面の語と入れかえる。
 *           ・mimi の無い本は、耳の入口が出ない（いまは7級の3冊だけ。ほかは準備中）。
 *   ★鬼・退治・島・だんご のような原作にもある言葉は、keys に入れない（原作のあらすじだけの感想は、聞き返しになる）。
 *
 * ■ 段ごとの話（土台はどれも著作権の切れた作品。話は書きおろし）
 *   7級 柿太郎（桃太郎）／6級 浦島次郎（浦島太郎）／5級 カラスの恩返し（鶴の恩返し）／4級 走れメロン（太宰治「走れメロス」）
 *   3級 注文の多いカフェ（宮沢賢治「注文の多い料理店」）／準2級 羅生門デパート（芥川龍之介「羅生門」）
 *   準2級プラス 猫月記（中島敦「山月記」）／2級 こわがりグモの糸（芥川龍之介「蜘蛛の糸」）
 *   準1級「原作保存局」＝24冊の登場人物をたずねて回る係員の話（1冊で完結）
 *   1級「結末なおします」＝物語の結末を直す人の話（1冊で完結。白紙のページで終わり、画面の最後の言葉につながる）
 *
 * ■ 仮のもの（先生が読んでから変える所）
 *   ・どの本も、英文・訳・長さ、物語の言葉のえらび方、keys の一覧、聞き返しの問い。
 *   ・6級から上の話のえらび方と筋（7級の柿太郎の筋だけが先生の言葉。ほかは書き手が考えた）。
 *   ・リポジトリに英検の級ごとの語の一覧は無いので、語と文法は書き手の見立て。
 *       7級・6級＝現在形だけ（be・can・進行形・want to）／5級＝現在形の地の文に、会話で少しだけ過去形
 *       4級＝過去形の地の文（will・have to・比較・if/when）／3級＝現在完了・受け身・関係代名詞
 *       準2級から上＝過去完了・分詞・仮定の文など。級をこえる語は「物語の言葉」に出す。
 *   ・2冊目と3冊目の keys には、原作のあらすじだけで書ける言葉を入れていない（例：浦島の「箱を開けた」、
 *     メロスの「走った・間に合った」、蜘蛛の糸の「糸が切れた・落ちた」）。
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
      mimi: [
        ["An old woman is at the river. A big kaki comes. \"Wow! It's very big!\"",
         "A big kaki comes.", "A big peach comes."],
        ["She cuts the kaki at home. A boy is in it! \"Hello! I am Kakitaro.\"",
         "The boy is Kakitaro.", "The boy is Momotaro."],
        ["Kakitaro is not strong. He can't run fast.",
         "Kakitaro is not strong.", "Kakitaro is very strong."],
        ["But he likes books. He reads every day.",
         "He reads every day.", "He runs every day."],
        ["One day, people say, \"A red ogre is on the island. He has a big voice. Please help us!\"",
         "A red ogre is on the island.", "A blue ogre is on the island."],
        ["\"OK. I can go,\" says Kakitaro. The old woman makes awa dango for him.",
         "The old woman makes awa dango.", "The old woman makes kibi dango."],
        ["A wolf comes. He is big and cool.",
         "A wolf comes.", "A dog comes."],
        ["But he is afraid of cats.",
         "He is afraid of cats.", "He is afraid of ogres."],
        ["An orangutan comes. He is strong.",
         "An orangutan comes.", "A monkey comes."],
        ["But he is very, very slow.",
         "He is very slow.", "He is very fast."],
        ["A chicken comes. She is a bird. But she can't fly!",
         "She can't fly.", "She can fly."],
        ["\"What is in your bag?\" they ask. \"Awa dango,\" says Kakitaro. \"Dango! One, please!\"",
         "Awa dango is in his bag.", "A kaki is in his bag."],
        ["Kakitaro gives dango to the three. Is it good?",
         "Kakitaro gives dango to the three.", "Kakitaro gives dango to the ogre."]
      ],
      keysJa: ["柿", "かき", "カキ", "狼", "オオカミ", "ウルフ", "オランウータン", "鶏", "ニワトリ", "チキン", "鳥なのに", "飛べ", "とべ", "飛ば", "とばな", "猫", "ネコ", "のろのろ", "あわだんご", "粟", "あわ団子",
        "きびだんごじゃ", "きび団子じゃ", "きびだんごでは", "強くな", "つよくな", "弱い", "よわい", "本が好き", "本がすき", "本好き", "犬じゃ", "犬では", "猿じゃ", "猿では", "サルじゃ", "キジじゃ", "雉じゃ", "桃じゃ", "桃では",
        "ももじゃ", "足がおそ", "あしがおそ", "足が遅", "歩くのがおそ", "あるくのがおそ", "歩くのが遅", "動きがおそ", "うごきがおそ", "とてもおそ", "すごくおそ", "ゆっくり歩", "ゆっくりある", "柿太郎は本", "かきたろうは本", "本をまいにち",
        "本を毎日", "本が好きな"],
      keysEn: ["kaki", "kakitaro", "persimmon", "wolf", "wolves", "orangutan", "chicken", "cat", "slow", "fly", "bird", "awa", "likes books", "like books",
        "reads books", "read books", "reads every day", "not strong", "isn't strong", "is not strong", "afraid of cats", "afraid of a cat",
        "afraid of the cat", "can't fly", "cannot fly", "can't run", "cannot run", "not fast", "very slow"],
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
      mimi: [
        ["The wolf eats a dango. \"Yuck!\" The orangutan eats a dango. \"Yuck!\"",
         "The wolf says, \"Yuck!\"", "The wolf says, \"Thank you!\""],
        ["The chicken eats a dango. \"Yuck! Is this mud?\"",
         "The chicken says, \"Is this mud?\"", "The chicken says, \"Is this tea?\""],
        ["The awa dango is not sweet. It is very, very bad.",
         "The dango is not sweet.", "The dango is not hot."],
        ["\"My stomach hurts!\" says the wolf. \"My stomach hurts too!\" says the orangutan. The three are sick.",
         "The three are sick.", "The three are fine."],
        ["They are angry. \"Kakitaro! Your dango is bad!\"",
         "They are angry.", "They are kind."],
        ["\"I am sorry,\" says Kakitaro. He gets water for them.",
         "Kakitaro says, \"I am sorry.\"", "Kakitaro says, \"I am angry.\""],
        ["He makes hot tea. He is with them all night.",
         "He makes hot tea.", "He makes hot dango."],
        ["Morning comes. The three are fine now.",
         "Morning comes.", "Night comes."],
        ["\"Kakitaro, you are kind,\" says the wolf. \"Thank you for your help,\" says the orangutan.",
         "The wolf says, \"You are kind.\"", "The wolf says, \"You are bad.\""],
        ["\"We like you. We go with you!\" says the chicken.",
         "The chicken says, \"We go with you!\"", "The chicken says, \"We eat with you!\""],
        ["Kakitaro thinks, \"But it is my dango...\" He says nothing. He just smiles.",
         "He just smiles.", "He just eats."],
        ["Three dango are in his bag now.",
         "Three dango are in his bag.", "Three dango are in his stomach."]
      ],
      keysJa: ["まずい", "まずかっ", "まずく", "まずさ", "激まず", "不味", "おいしくな", "美味しくな", "あまくな", "甘くな", "泥", "おえっ", "おなか", "お腹", "腹", "はらいた", "ぐあい", "具合", "病気", "おこっ", "おこる",
        "おこり", "怒", "ぶちぎれ", "看病", "かんびょう", "介抱", "かいほう", "世話", "せわ", "お茶", "おちゃ", "水を", "一晩", "ひとばん", "感謝", "お礼", "おれい", "気づ", "きづ", "気付", "原因", "せいなのに",
        "せいで", "自分のだんご", "言わな", "いわな", "だまっ", "黙っ", "にこにこ", "どろだんご", "泥だんご", "どろみたい", "どろのよう", "どろのあじ", "キレた", "ブチギレ", "ブチ切れ", "ぶち切れ", "助けてくれてありがとう",
        "たすけてくれてありがとう", "助けてくれたお返し", "たすけてくれたおかえし", "おかえし", "お返し"],
      keysEn: ["yuck", "mud", "stomach", "tummy", "hurt", "sick", "angry", "sorry", "tea", "care", "nurse", "funny reason", "his dango", "my dango", "not sweet",
        "not delicious", "not yummy", "not tasty", "not good", "tastes bad", "taste bad", "is bad", "very bad", "so bad", "bad dango", "tastes like mud",
        "like mud", "took care", "take care", "takes care", "thank him", "thanks him", "thank kakitaro", "say thank you to kakitaro", "all night",
        "gives water", "gives them water", "helped them", "helps them", "help them", "helps the animals", "helped the animals"],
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
      mimi: [
        ["The four get on a small boat. The orangutan rows the boat.",
         "The orangutan rows the boat.", "The chicken rows the boat."],
        ["He is strong. But he is slow. They get to the island at night.",
         "They get to the island at night.", "They get to the ship at night."],
        ["\"WAAAH!\" A big voice! A big man comes. His face is red.",
         "His face is red.", "His face is gold."],
        ["The wolf hides. The orangutan runs, but he is slow. The chicken can't fly away.",
         "The wolf hides.", "The wolf fights."],
        ["\"Privet! Privet!\" says the man. Kakitaro can't fight. But he reads many books.",
         "Kakitaro can't fight.", "Kakitaro can't row."],
        ["\"Wait,\" he says. \"I know this word. It is Russian. 'Privet' is 'hello'.\"",
         "'Privet' is 'hello'.", "'Privet' is 'thank you'."],
        ["\"Ne boysya! Ya goloden!\" says the man. \"He says, 'Don't be afraid. I am hungry,'\" says Kakitaro.",
         "The man is hungry.", "The man is slow."],
        ["The man is not an ogre. His name is Ivan.",
         "His name is Ivan.", "His name is Privet."],
        ["He is a sailor from Russia. His ship is broken, and he can't go home.",
         "He is a sailor from Russia.", "He is an ogre from Russia."],
        ["He drinks sake, and his face is red. His voice is big. That's all.",
         "His voice is big.", "His boat is big."],
        ["Kakitaro has three awa dango. He gives them to Ivan.",
         "He gives them to Ivan.", "He gives them to the wolf."],
        ["\"Good! Very good!\" Ivan eats them all. His stomach is fine. He is very strong.",
         "Ivan eats them all.", "Ivan hides them all."],
        ["\"Spasibo! Thank you!\" Ivan gives gold to Kakitaro.",
         "Ivan gives gold to Kakitaro.", "Ivan gives sake to Kakitaro."],
        ["Kakitaro goes home. \"The ogre is not there now,\" he says.",
         "Kakitaro goes home.", "Ivan goes home."],
        ["\"But don't go to the island. It is cursed!\"",
         "Kakitaro says, \"It is cursed!\"", "Kakitaro says, \"It is broken!\""],
        ["Now Ivan is safe. Ivan is Kakitaro's secret.",
         "Now Ivan is safe.", "Now Ivan is hungry."],
        ["Every month, Kakitaro takes food to Ivan.",
         "Kakitaro takes food to Ivan.", "Kakitaro takes books to Ivan."],
        ["Ivan teaches him Russian and gold work. They are good friends. The end.",
         "They are good friends.", "They are good sailors."]
      ],
      keysJa: ["ロシア", "イワン", "イヴァン", "船乗り", "ふなのり", "船員", "せんいん", "水夫", "外国", "難破", "なんぱ", "遭難", "そうなん", "漂流", "ひょうりゅう", "船がこわれ", "船が壊れ", "こわれた船", "壊れた船", "帰れな",
        "かえれな", "はらぺこ", "腹ぺこ", "おなかがす", "お腹がす", "おなかがへ", "お腹がへ", "腹がへ", "腹が減", "空腹", "金細工", "きんざいく", "ゴールド", "ひみつ", "秘密", "ないしょ", "内緒", "鬼じゃな", "鬼ではな",
        "鬼じゃなく", "おにじゃな", "おにではな", "人間", "人だっ", "ただの人", "正体", "外国語", "通訳", "プリヴェット", "プリベット", "スパシーバ", "スパシーボ", "酒", "さけをの", "顔が赤", "赤い顔", "赤くな", "物知り",
        "ものしり", "たたかえな", "戦えな", "たたかわな", "戦わな", "戦わず", "たたかわず", "うそを", "うそだ", "うそじゃ", "うそつ", "うそが", "うそは", "うそで", "嘘", "呪", "のろわれ", "のろい", "男の人", "大男", "おおおとこ", "こわがらな", "怖がらな", "安全", "とどけ",
        "届け", "こぐ", "こいで", "漕", "かくれ", "隠れ", "こわさな", "壊さな", "平気", "交換", "誤解", "かんちがい", "勘違い", "思いこみ", "思い込み", "鬼と友", "鬼と仲", "鬼となかよ", "おにと友", "おにとなかよ",
        "おにとともだち", "鬼とともだち", "ひみつの友", "秘密の友", "ひみつのとも", "友だちになってよかった", "言葉が分か", "言葉がわか", "ことばがわか", "言葉がつうじ", "言葉が通じ", "ことばがつうじ", "言葉を知", "ことばをし", "勉強してい",
        "本を読んでいたから", "本を読んでいたので", "本をたくさん読", "柿太郎は本", "かきたろうは本", "本で言葉", "本でおぼえ", "本で覚え", "本のおかげ", "本が好きな", "言葉を教", "ことばをおしえ"],
      keysEn: ["russian", "russia", "ivan", "sailor", "ship", "broken", "hungry", "privet", "spasibo", "language", "gold", "secret", "sake", "row", "hide", "teach",
        "teacher", "month", "safe", "human", "drink", "lie", "curse", "cursed", "not an ogre", "isn't an ogre", "is not ogre", "no ogre", "not ogre",
        "not bad", "not scary", "good man", "nice man", "kind man", "secret friend", "new friend", "become friends", "became friends", "are friends",
        "good friends", "is a man", "just a man", "a big man", "not fight", "don't fight", "doesn't fight", "didn't fight", "can't fight", "no fight",
        "reads books", "read books", "reads many books", "likes books", "from books", "red face", "knows russian", "know russian", "knows the word",
        "knows this word", "many books", "reading books"],
      askJa: "島にいたのは、どんな人だった？ 柿太郎はどうした？ この巻で分かったことを、1つ入れてみよう。",
      askEn: "島にいたのは、どんな人だった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 6級：浦島次郎（土台は「浦島太郎」） ================= */
    {
      id: "6-1", grade: "6", vol: 1,
      title: "Urashima Jiro 1: A Slow Ride",
      titleJa: "浦島次郎 1　のろのろ竜宮行き",
      words: [
        ["fisherman", "🎣", "漁師（りょうし）"], ["village", "🏘️", "村"], ["yadokari", "🦀", "ヤドカリ（英語では hermit crab）"],
        ["poke", "👉", "つつく"], ["stick", "🥢", "ぼう"], ["shell", "🐚", "貝がら"], ["hide", "🙈", "かくれる"],
        ["huge", "🐘", "とても大きい"], ["palace", "🏯", "宮殿（きゅうでん）"], ["inside", "📦", "中（に）"], ["dark", "🌑", "暗い"],
        ["sea floor", "🌊", "海の底"], ["princess", "👸", "おひめさま"], ["jellyfish", "🪼", "クラゲ"], ["float", "🎈", "うかぶ"],
        ["clap", "👏", "手をたたく"]
      ],
      paras: [
        ["Jiro is a young fisherman. He lives in a small village by the sea. He loves the sea, but he can't swim well.",
         "次郎は若い漁師です。海のそばの小さな村に住んでいます。海は大好きですが、泳ぐのは苦手です。"],
        ["One day, three children are playing on the beach. They are poking a small yadokari with sticks. \"Stop it!\" says Jiro. \"He is very small. Be kind to him.\" The children run away. The yadokari comes out of his shell and walks back to the sea.",
         "ある日、3人の子どもが浜辺で遊んでいます。小さなヤドカリを、ぼうでつついています。「やめなさい！」と次郎は言います。「とても小さいんだよ。やさしくしてあげて。」子どもたちは走っていきます。ヤドカリは貝がらから出てきて、海へ歩いて帰ります。"],
        ["The next day, Jiro is fishing. A huge yadokari comes out of the sea. He is very big, like a car! \"Thank you, Jiro,\" he says. \"That small yadokari is my son. Please come to the Shell Palace under the sea.\"",
         "次の日、次郎がつりをしていると、とても大きなヤドカリが海から出てきます。車みたいに大きい！「ありがとう、次郎さん」とヤドカリは言います。「あの小さなヤドカリは、わたしの息子です。どうぞ、海の底の貝がら宮殿に来てください。」"],
        ["\"Can I ride on your back?\" asks Jiro. \"No, you can't. My house is on my back. Please come in.\" So Jiro goes into the big shell. It is dark inside. It smells like fish.",
         "「背中に乗ってもいい？」と次郎は聞きます。「だめです。背中には、わたしの家がのっていますから。どうぞ中へ。」そこで次郎は、大きな貝がらの中に入ります。中は暗くて、魚のにおいがします。"],
        ["The yadokari can't swim. He walks on the sea floor, and he is very slow. A small fish swims by. \"Oh no!\" The yadokari hides in his shell and stops. Ten minutes later, he starts walking again. \"Are we there yet?\" asks Jiro. \"Not yet.\" Three days later, the yadokari says, \"We are here.\"",
         "ヤドカリは泳げません。海の底を歩きます。しかも、とてもおそいのです。小さな魚がそばを泳いでいきます。「ひゃあ！」ヤドカリは貝がらにかくれて、止まってしまいます。10分たって、やっとまた歩きはじめます。「もう着いた？」と次郎。「まだです。」3日後、ヤドカリは言います。「着きましたよ。」"],
        ["The Shell Palace is white and pink. It is very beautiful. Princess Oto comes out. \"Welcome, Jiro!\" The jellyfish dance for him. They don't move much. They just float. But Jiro claps his hands. \"This is a great place,\" he thinks.",
         "貝がら宮殿は白とピンクで、とてもきれいです。オト姫が出てきます。「ようこそ、次郎さん！」クラゲたちが、次郎のためにおどります。あまり動きません。ただ、うかんでいるだけです。それでも次郎は手をたたきます。「ここは、すばらしい所だなあ」と次郎は思います。"]
      ],
      keysJa: ["ヤドカリ", "宿借", "貝がら", "貝殻", "かいがら", "貝の中", "殻の中", "からの中", "中に入", "中にはい", "家がのっ", "家が乗っ", "背中に家", "暗い", "まっくら", "真っ暗", "魚のにおい", "海の底を歩", "底を歩", "歩いて行",
        "歩いてい", "歩くのがおそ", "歩くのが遅", "歩きで", "泳がずに", "おそい", "遅い", "のろのろ", "ゆっくり", "3日", "三日", "みっか", "かくれ", "隠れ", "こわがり", "怖がり", "びびり", "ビビ", "クラゲ", "海月",
        "うかぶ", "うかん", "浮か", "浮い", "泳げな", "およげな", "泳ぐのが苦手", "泳ぎが苦手", "亀じゃ", "亀では", "かめじゃ", "かめでは", "車みたい", "車くらい", "息子", "むすこ", "次郎", "じろう", "太郎じゃ", "太郎では",
        "ピンク", "オト姫"],
      keysEn: ["yadokari", "shell", "hermit", "crab", "slow", "slowly", "walk", "dark", "inside", "hide", "jellyfish", "float", "three days", "3 days", "swim", "car", "jiro",
        "small fish", "son", "pink", "smell", "ten minutes", "10 minutes", "not a turtle", "no turtle", "shell house", "house on his back"],
      askJa: "次郎を海の底へ連れていったのは、だれ？ どうやって行った？ もとの昔話とちがう所を、1つ入れてみよう。",
      askEn: "話に出てきた生き物や物を、1つ入れてみよう。もとの昔話とちがったのは、だれ？ 何？"
    },
    {
      id: "6-2", grade: "6", vol: 2,
      title: "Urashima Jiro 2: The Hook School",
      titleJa: "浦島次郎 2　つりばり学校",
      words: [
        ["seaweed", "🌿", "海そう"], ["job", "💼", "仕事"], ["catch", "🎣", "つかまえる、とる"], ["quiet", "🤫", "しずか"],
        ["tuna", "🐟", "マグロ"], ["uncle", "👨", "おじさん"], ["cry", "😭", "泣く"], ["angry", "😠", "おこっている"],
        ["afraid of ～", "😨", "～がこわい"], ["behind", "↩️", "～のうしろに"], ["hook", "🪝", "つりばり"], ["net", "🥅", "あみ"],
        ["surprised", "😲", "おどろいた"], ["teach", "🧑‍🏫", "教える"], ["student", "🎒", "生徒"]
      ],
      paras: [
        ["It is dinner time at the Shell Palace. Jiro sees seaweed salad, seaweed soup, and seaweed cake on the table. \"No fish?\" he asks. Princess Oto smiles. \"Jiro, we are fish.\"",
         "貝がら宮殿は、夕ごはんの時間です。テーブルには、海そうサラダ、海そうスープ、海そうケーキがならんでいます。「魚は無いの？」と次郎は聞きます。オト姫はにっこりします。「次郎さん、わたしたちが魚ですよ。」"],
        ["\"What is your job, Jiro?\" asks a big tuna. \"I am a fisherman. I catch fish every day.\" Now the room is very quiet. The jellyfish stop dancing.",
         "「次郎さん、お仕事は何ですか」と大きなマグロが聞きます。「漁師です。毎日、魚をとっています。」部屋が、しーんとします。クラゲたちは、おどるのをやめます。"],
        ["\"You catch fish?\" says the tuna. He is crying. \"My uncle is not at home these days. Do you know him?\" Jiro looks down. \"I am sorry,\" he says. The big fish are angry. The small fish are afraid of Jiro. They hide behind the princess.",
         "「魚を、とる……？」とマグロは言います。泣いています。「このごろ、おじさんが家に帰ってこないんです。おじさんを知りませんか。」次郎は下を向きます。「ごめんなさい」と言います。大きな魚たちは、おこっています。小さな魚たちは次郎がこわくて、姫のうしろにかくれます。"],
        ["Jiro thinks and thinks. Then he takes a hook out of his pocket. \"Look at this. This is a hook. It looks like food, but it is not food. Don't eat it! And this is a net. Don't swim into it. Swim under it.\"",
         "次郎は、考えに考えます。それから、ポケットからつりばりを出します。「これを見て。これはつりばり。食べ物みたいに見えるけど、食べ物じゃない。食べちゃだめだ！ それから、これはあみ。中に泳いで入っちゃだめ。下をくぐるんだ。」"],
        ["The fish are surprised. \"Really? We don't know that!\" \"Please teach us more,\" says the princess. So Jiro starts a school in the palace. Its name is the Hook School.",
         "魚たちは、びっくりします。「本当？ 知らなかった！」「もっと教えてください」と姫が言います。こうして次郎は、宮殿で学校をはじめます。名前は「つりばり学校」です。"],
        ["Every morning, Jiro shows a picture to his students. \"Is this food?\" he asks. \"No! It is a hook!\" they say. \"Good!\" The tuna is the best student in the class. Jiro is a fisherman, but now he is a teacher for fish. He likes his new job very much.",
         "毎朝、次郎は生徒たちに絵を見せます。「これは食べ物かな？」「ちがいます！ つりばりです！」「よくできました！」マグロは、クラスでいちばんの生徒です。次郎は漁師なのに、いまは魚の先生です。この新しい仕事が、とても気に入っています。"]
      ],
      keysJa: ["つりばり", "釣り針", "釣針", "釣りばり", "はりを", "はりが", "はりで", "はりは", "針", "網", "あみを", "あみに", "学校", "がっこう", "先生", "せんせい", "授業", "じゅぎょう", "教え", "おしえ", "生徒", "せいと", "マグロ", "鮪", "おじさん",
        "叔父", "伯父", "泣い", "泣く", "泣き", "おこっ", "おこる", "怒", "海そう", "海藻", "海草", "かいそう", "ワカメ", "サラダ", "スープ", "ケーキ", "しずか", "静か", "気まず", "漁師だと", "漁師なのに", "漁師とば",
        "魚をと", "魚を取", "魚を捕", "魚をつ", "魚を釣", "食べ物じゃ", "食べものじゃ", "たべものじゃ", "えさじゃ", "エサじゃ", "にげ方", "逃げ方", "にげかた", "こわがっ", "怖がっ", "こわがら", "怖がら", "あやま", "謝",
        "ごめん", "新しい仕事", "クラス", "しーんと", "漁師だとばれ", "りょうしだとばれ", "正体がばれ"],
      keysEn: ["hook", "school", "teacher", "teach", "student", "tuna", "uncle", "seaweed", "salad", "soup", "cake", "net", "job", "quiet", "angry", "cry", "sorry",
        "picture", "class", "lesson", "catch", "afraid", "pocket", "we are fish", "not food", "isn't food"],
      askJa: "次郎が漁師だと分かったあと、どうなった？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "次郎は、魚たちに何をした？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "6-3", grade: "6", vol: 3,
      title: "Urashima Jiro 3: The Box on the Shelf",
      titleJa: "浦島次郎 3　たなの上の玉手箱",
      words: [
        ["promise", "🤝", "約束（する）"], ["same", "🟰", "同じ"], ["late", "⏰", "おくれて"], ["shelf", "🗄️", "たな"],
        ["vegetable", "🥬", "野菜"], ["still", "📌", "まだ、いまも"], ["smoke", "💨", "けむり"], ["close", "😌", "とじる"],
        ["mirror", "🪞", "かがみ"], ["hurt", "💥", "いたむ"], ["young", "🌱", "若い"], ["again", "🔁", "もう一度"],
        ["letter", "✉️", "手紙"], ["keep a promise", "🤝", "約束を守る"], ["wait", "⏳", "待つ"]
      ],
      paras: [
        ["One day, Jiro says, \"Princess, I want to see my mother. I want to go home.\" The princess is sad, but she gives him a small box. \"This is for you. But please don't open it. Can you promise?\" \"I promise,\" says Jiro.",
         "ある日、次郎は言います。「姫、母に会いたいんです。家に帰りたい。」姫は悲しみますが、小さな箱をわたします。「これをさしあげます。でも、どうか開けないでください。約束できますか。」「約束します」と次郎は言います。"],
        ["The big yadokari takes Jiro home. It takes three days again. In the village, everything is the same. \"Jiro! You are late for dinner!\" says his mother. \"One month late!\"",
         "大きなヤドカリが、次郎を家まで送ります。また3日かかります。村は、何もかも前と同じです。「次郎！ 夕ごはんにおくれるなんて！」とお母さんが言います。「ひと月もおくれて！」"],
        ["Jiro puts the box on a shelf. His friends come to his house. \"What is in the box? Open it!\" \"No,\" says Jiro. \"I can't. It is a promise.\"",
         "次郎は、箱をたなの上に置きます。友だちが家に来ます。「箱の中は何だ？ 開けろよ！」「だめだ」と次郎は言います。「開けられない。約束なんだ。」"],
        ["Jiro doesn't open the box. One year, ten years, fifty years. The fish near the village are smart now, and nobody can catch them. So Jiro grows vegetables. Now he is an old man. His hair is white, and his legs hurt. But the box is still on the shelf.",
         "次郎は、箱を開けません。1年、10年、50年。村の近くの魚は、すっかりかしこくなって、だれにもつかまりません。そこで次郎は、野菜を育ててくらします。いまでは、次郎もおじいさんです。かみは白く、足もいたみます。それでも箱は、まだたなの上にあります。"],
        ["One evening, Jiro looks at the box. \"I am eighty years old now,\" he says. \"I am sorry, Princess. I want to see inside.\" He opens the box. White smoke comes out. Jiro closes his eyes.",
         "ある夕方、次郎は箱を見つめます。「わたしも、もう80歳だ」と言います。「姫、ごめんなさい。中を見てみたいのです。」次郎は箱を開けます。白いけむりが出てきます。次郎は目をとじます。"],
        ["Then he opens his eyes and looks in the mirror. \"What?\" His hair is black. His legs don't hurt. He is young again! He finds a small letter in the box. \"Thank you for keeping your promise. Your young days are in this box. Please come back. Oto\"",
         "それから目を開けて、かがみを見ます。「えっ？」かみが黒い。足もいたくない。次郎は、若者にもどっています！ 箱の中には、小さな手紙が入っています。「約束を守ってくれて、ありがとう。この箱には、あなたの若い日々が入っています。どうか、もどってきてください。オト」"],
        ["Jiro runs to the beach. The big yadokari is waiting there. \"You are late, teacher,\" he says. \"Fifty years late. Your students are waiting.\" Jiro laughs and goes into the shell. It is dark. It is slow. But Jiro is very happy.",
         "次郎は浜辺へ走ります。あの大きなヤドカリが待っています。「おそいですよ、先生」とヤドカリは言います。「50年のちこくです。生徒たちが待っています。」次郎は笑って、貝がらの中に入ります。暗い。おそい。でも次郎は、とても幸せです。"]
      ],
      keysJa: ["開けな", "あけな", "開けず", "あけず", "開けませ", "約束を守", "約束をまも", "守っ", "まもっ", "守り", "守る", "若返", "わかがえ", "若くな", "わかくな", "若者", "わかもの", "若い日", "若さ", "50年", "五十年",
        "何十年", "80歳", "八十", "80さい", "棚", "手紙", "てがみ", "かみが黒", "髪が黒", "黒い髪", "かがみ", "鏡", "先生", "せんせい", "生徒", "せいと", "ちこく", "遅刻", "おくれ", "遅れ", "前と同じ", "何も変わ",
        "なにも変わ", "変わっていな", "かわっていな", "ひと月", "1か月", "一か月", "1ヶ月", "若者にもど", "若いころにもど", "若い頃に戻", "元にもど", "逆", "ぎゃく", "野菜", "やさい", "かしこく", "賢く", "つかまらな", "捕まらな",
        "おじいさんになってから", "おじいさんになっても", "年をとってから", "歳をとってから", "待ってい", "まってい", "たなの上", "たなのうえ", "たなにお", "たなにの", "たなに置"],
      keysEn: ["shelf", "fifty", "eighty", "letter", "mirror", "teacher", "student", "late", "wait", "vegetable", "smart", "not open", "doesn't open",
        "didn't open", "does not open", "did not open", "never opens", "never opened", "come back", "young again", "kept his promise", "kept the promise",
        "keeps his promise", "keeps the promise", "black hair", "hair is black", "hair was black", "becomes young", "became young", "is young again"],
      askJa: "次郎は、もらった箱をどうした？ 開けたとき、何が起きた？ もとの昔話とちがう所を、1つ入れてみよう。",
      askEn: "次郎は箱をどうした？ さいごに何が起きた？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 5級：カラスの恩返し（土台は「鶴の恩返し」） ================= */
    {
      id: "5-1", grade: "5", vol: 1,
      title: "The Crow's Thank-You 1: The Black Cloth",
      titleJa: "カラスの恩返し 1　まっ黒な布",
      words: [
        ["crow", "🐦‍⬛", "カラス"], ["trap", "🪤", "わな"], ["knock", "🚪", "ノックする"], ["wife", "👵", "おくさん（おばあさん）"],
        ["kimono", "👘", "着物"], ["strange", "🤔", "ふしぎな、変わった"], ["shiny", "✨", "ぴかぴか光る"], ["coin", "🪙", "お金（コイン）"],
        ["glasses", "👓", "めがね"], ["surprised", "😲", "おどろいた"], ["Caw!", "📣", "カア！（カラスの鳴き声）"],
        ["have a cold", "🤧", "かぜをひいている"], ["cloth", "🧵", "布（ぬの）"], ["rich", "💰", "お金持ちの"]
      ],
      paras: [
        ["It is a cold winter day. An old man is walking home in the snow. Then he hears a sound. \"Caw! Caw!\" A black crow is in a trap. \"Poor bird,\" says the old man. He opens the trap, and the crow flies away.",
         "寒い冬の日です。おじいさんが、雪の中を家へ歩いています。そのとき、声が聞こえます。「カア！ カア！」黒いカラスが、わなにかかっています。「かわいそうに」とおじいさんは言います。わなを開けてやると、カラスは飛んでいきます。"],
        ["That night, someone knocks on the door. The old man and his wife open it. A girl is standing in the snow. She has black hair and a black kimono. \"I can't find my way,\" she says. \"Can I stay here tonight?\" \"Of course. Come in. What is your name?\" \"My name is Kuro.\"",
         "その夜、だれかが戸をたたきます。おじいさんとおばあさんが開けてみると、雪の中にむすめが立っています。黒いかみに、黒い着物です。「道に迷ってしまいました」とむすめは言います。「今夜、とめていただけませんか。」「もちろん。お入り。名前は？」「クロといいます。」"],
        ["Kuro lives with them after that. She is a good girl, but she is a little strange. She loves shiny things. Spoons, coins, and the old woman's glasses are always in her room. And when she is surprised, she says, \"Caw!\" \"She has a cold,\" says the old man.",
         "それからクロは、二人といっしょにくらします。いい子ですが、少し変わっています。ぴかぴか光る物が大好きなのです。スプーンも、お金も、おばあさんのめがねも、いつもクロの部屋にあります。それに、おどろくと「カア！」と言います。「かぜをひいているんだな」とおじいさんは言います。"],
        ["One day, Kuro says, \"You are very kind to me, but you don't have much money. I want to help you. I can make cloth. But please don't look into my room.\"",
         "ある日、クロは言います。「お二人はとても親切にしてくださいますが、お金があまりありません。お役に立ちたいのです。わたしは布を織れます。でも、どうか部屋の中を見ないでください。」"],
        ["Clack, clack, clack. Kuro works in her room for three days. Then she comes out with the cloth. It is black. It is very, very black. \"It's ... nice,\" says the old woman. \"Do you have any other colors?\" \"No,\" says Kuro.",
         "とんとん、からり。クロは3日のあいだ、部屋で仕事をします。それから、布を持って出てきます。黒い布です。まっ黒な、まっ黒な布です。「ええと……すてきね」とおばあさんは言います。「ほかの色は、ある？」「ありません」とクロは言います。"],
        ["The old man takes the cloth to the town. A rich man sees it. \"Wow! This black is beautiful! It is like the night sky.\" He buys it for a lot of money. The old man and his wife are very happy. \"Thank you, Kuro!\" Kuro smiles. \"Caw,\" she says.",
         "おじいさんは、布を町へ持っていきます。お金持ちの男が、それを見ます。「おお！ なんと美しい黒だ！ まるで夜空のようだ。」男は、たくさんのお金で布を買います。おじいさんとおばあさんは大よろこびです。「ありがとう、クロ！」クロはにっこりします。「カア」と言います。"]
      ],
      keysJa: ["カラス", "烏", "鴉", "クロという", "クロって", "クロは", "クロが", "クロの", "クロちゃん", "黒い", "くろい", "黒の", "まっ黒", "真っ黒", "まっくろ", "黒しか", "黒だけ", "黒一色", "光る物", "光るもの", "ひかるもの",
        "ぴかぴか", "キラキラ", "スプーン", "めがね", "メガネ", "眼鏡", "コイン", "カアと", "かあと言", "カアって", "鳴き声", "鳴い", "風邪", "かぜをひ", "夜空", "よぞら", "鶴じゃ", "鶴では", "つるじゃ", "つるでは",
        "ほかの色", "他の色", "色がな", "気づかな", "きづかな", "気付かな", "ばればれ", "バレバレ"],
      keysEn: ["crow", "black", "kuro", "shiny", "spoon", "coin", "glasses", "caw", "night sky", "color", "not a crane", "no crane"],
      askJa: "おじいさんが助けたのは、何だった？ むすめは、どんな子？ もとの昔話とちがう所を、1つ入れてみよう。",
      askEn: "話に出てきた生き物や物を、1つ入れてみよう。もとの昔話とちがったのは、だれ？ 何？"
    },
    {
      id: "5-2", grade: "5", vol: 2,
      title: "The Crow's Thank-You 2: The Man Who Doesn't Look",
      titleJa: "カラスの恩返し 2　のぞかないおじいさん",
      words: [
        ["popular", "🌟", "人気がある"], ["thin", "🦴", "やせた"], ["feather", "🪶", "羽"], ["tired", "😩", "つかれた"],
        ["rest", "🛌", "休む"], ["promise", "🤝", "約束"], ["dirty", "🧹", "よごれた"], ["pillow", "🛏️", "まくら"],
        ["loud", "🔊", "（音や声が）大きい"], ["cotton", "☁️", "わた"], ["ear", "👂", "耳"], ["wait", "⏳", "待つ"],
        ["shout", "🗯️", "さけぶ"], ["right now", "⚡", "いますぐ"], ["cover", "🙈", "おおう、かくす"]
      ],
      paras: [
        ["Kuro's black cloth is very popular in the town. \"More, please!\" say the people. So Kuro makes cloth every week. But she is getting thin. She uses her own feathers for the cloth, and she is very tired.",
         "クロの黒い布は、町で大人気です。「もっとください！」とみんなが言います。そこでクロは、毎週、布を織ります。でも、だんだんやせていきます。布には自分の羽を使っているので、とてもつかれているのです。"],
        ["\"I want to stop,\" she thinks. \"But I can't tell them about my secret. Please look into my room, Grandpa. When you see me, I can stop. Then I can rest.\"",
         "「もうやめたい」とクロは思います。「でも、ひみつを自分からは言えない。おじいさん、どうか部屋をのぞいて。見てくれたら、やめられる。そうしたら休める。」"],
        ["That night, she opens her door a little. Clack, clack. The old man walks by. \"Oh, the door is open,\" he says. He does not look. He closes the door. \"A promise is a promise.\"",
         "その夜、クロは戸を少しだけ開けておきます。とんとん、からり。おじいさんが通りかかります。「おや、戸が開いている」と言います。でも、のぞきません。戸をしめます。「約束は約束だ。」"],
        ["The next day, she puts black feathers in the kitchen, on the table, and in the old man's shoes. \"This house is dirty,\" says the old woman. She cleans the house. \"Kuro, do you want a new pillow?\"",
         "次の日、クロは黒い羽を、台所にも、テーブルの上にも、おじいさんのくつの中にも置きます。「この家は、よごれているねえ」とおばあさんは言います。そして、家をそうじします。「クロ、新しいまくらがほしいのかい？」"],
        ["Then Kuro sings in her room. \"Caw, caw, caw!\" It is very loud. \"She is a good singer,\" says the old man. \"Yes,\" says the old woman. She puts cotton in her ears.",
         "こんどはクロは、部屋で歌います。「カア、カア、カア！」とても大きな声です。「あの子は歌がうまいなあ」とおじいさんは言います。「そうですね」とおばあさんは言って、耳にわたをつめます。"],
        ["Kuro can't wait any more. She opens the door and shouts, \"Why don't you look? Please look into my room! Right now!\" The old man covers his eyes with his hands. \"No, no! It is a promise!\" Kuro sits down on the floor. \"Oh, Grandpa ...\"",
         "クロは、もう待てません。戸を開けて、さけびます。「どうして見ないんですか？ 部屋をのぞいてください！ いますぐ！」おじいさんは、両手で目をおおいます。「だめだ、だめだ！ 約束じゃないか！」クロは、ゆかにすわりこみます。「ああ、おじいさん……」"]
      ],
      keysJa: ["のぞかなかっ", "覗かなかっ", "のぞかないおじい", "のぞきませんでした", "のぞかず", "のぞいてくれな", "見てくれな", "見なかっ", "見ませんでした", "見ずに", "見ようとしな", "正直", "しょうじき", "まじめ", "真面目", "律儀", "りちぎ",
        "約束は約束", "戸をしめ", "戸を閉", "ドアをしめ", "ドアを閉", "しめてしま", "閉めてしま", "黒い羽", "まくら", "枕", "掃除", "よごれ", "汚れ", "歌", "うたっ", "うたう", "綿", "耳に", "耳を", "耳せん", "耳栓",
        "目をおお", "目を覆", "目をかく", "目を隠", "目をとじ", "目を閉じ", "手で目", "見てほし", "みてほし", "のぞいてほし", "覗いてほし", "見てくださいと", "のぞいてくださいと", "見てよ", "見てもらいた", "気づいてほし", "きづいてほし", "気付いてほし", "気づいてもらえな",
        "気づかな", "きづかな", "気付かな", "にぶい", "鈍", "天然", "休みた", "やすみた", "やめたい", "辞めたい", "やめたかっ", "辞めたかっ", "やめたが", "辞めたが", "逆", "ぎゃく", "叫", "おこっ", "怒", "いますぐ", "今すぐ", "すわりこ", "座りこ", "座り込", "あきれ",
        "呆れ", "人気", "にんき", "約束を守りつづけ", "約束をまもりつづけ", "約束を守り続け", "おじいさんが約束を守", "おじいさんは約束を守", "おじいさんがやくそくをまも", "おじいさんはやくそくをまも", "守りすぎ", "まもりすぎ", "わたを", "わたで",
        "さけん", "さけぶ", "そうじを", "そうじし", "羽を落と", "羽をおと", "羽をばらま", "羽をまい", "羽が落ち", "羽がおち", "羽のまくら", "羽まくら", "のぞかないの", "ぜんぜんのぞかな", "全然のぞかな", "のぞかないから",
        "ちっとものぞかな", "一度ものぞかな", "いちどものぞかな"],
      keysEn: ["pillow", "clean", "dirty", "sing", "singer", "song", "loud", "cotton", "ear", "close", "honest", "shoes", "kitchen", "shout", "angry", "rest",
        "popular", "cover", "please look", "not look", "doesn't look", "does not look", "didn't look", "did not look", "never looks", "never looked",
        "a promise is a promise", "wants him to look", "wanted him to look", "want him to look", "wants the old man to look", "wanted the old man to look", "wants grandpa to look", "wanted grandpa to look", "look into her room", "look into the room", "feathers on the table", "feathers in the kitchen", "feathers in his shoes", "puts feathers", "put feathers", "puts black feathers", "put black feathers", "black feather", "black feathers", "feather pillow", "kept his promise",
        "keeps his promise", "keeps the promise", "kept the promise", "always keeps", "she opens the door", "kuro opens", "she opened the door", "kuro opened"],
      askJa: "おじいさんは、部屋をのぞいた？ クロは、どうしてほしかった？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "おじいさんは部屋を見た？ クロは何をした？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "5-3", grade: "5", vol: 3,
      title: "The Crow's Thank-You 3: The Blackest Shop",
      titleJa: "カラスの恩返し 3　まっ黒屋",
      words: [
        ["listen", "👂", "聞く"], ["goodbye", "👋", "さようなら"], ["laugh", "😄", "笑う"], ["knew", "💡", "知っていた（know の過去形）"],
        ["secret", "🤫", "ひみつ"], ["kept", "🔒", "守った、そのままにした（keep の過去形）"], ["crow or girl", "🐦‍⬛", "カラスでも、むすめでも"],
        ["idea", "💡", "考え、思いつき"], ["dye", "🎨", "（布を）そめる"], ["check", "🔍", "たしかめる"], ["gray", "🩶", "灰色"],
        ["real", "💯", "本物の"], ["round", "⚪", "まるい"], ["far", "🗺️", "遠い"]
      ],
      paras: [
        ["\"Grandpa, Grandma, please listen,\" says Kuro. \"I am not a girl. I am the crow from that winter day. I make the cloth with my feathers.\" She closes her eyes. \"You know my secret now. So it is time to say goodbye.\"",
         "「おじいさん、おばあさん、聞いてください」とクロは言います。「わたしは、人間のむすめではありません。あの冬の日のカラスです。布は、自分の羽で織っています。」クロは目をとじます。「ひみつを知られたからには、お別れのときです。」"],
        ["The old man and the old woman look at each other. Then they laugh. \"We know,\" says the old man. \"What?\" says Kuro. \"We knew it from the first week. You say 'Caw.' You take my spoons. And look at these black feathers. We are old, but we have eyes.\"",
         "おじいさんとおばあさんは、顔を見合わせます。それから、笑いだします。「知っているよ」とおじいさん。「えっ？」とクロ。「最初の週から知っていたさ。おまえは『カア』と言う。わしのスプーンを持っていく。それに、この黒い羽をごらん。わしらは年よりだが、目はついているんだよ。」"],
        ["\"Then why didn't you say anything?\" asks Kuro. \"It was your secret,\" says the old woman. \"So we kept it, too. And we like you very much. Crow or girl, you are our Kuro.\"",
         "「では、どうして何も言わなかったのですか」とクロは聞きます。「おまえのひみつだったからね」とおばあさんは言います。「だから、わたしたちもだまっていたのさ。それに、おまえのことが大好きなんだよ。カラスでも、むすめでも、おまえはうちのクロだ。」"],
        ["Kuro cries. \"Can I stay here?\" \"Of course. But please stop using your feathers. You are too thin.\" \"Then how can we get money?\" asks Kuro.",
         "クロは泣きます。「ここにいても、いいのですか。」「もちろんだとも。でも、もう羽を使うのはおやめ。やせすぎだよ。」「でも、それでは、お金はどうするのですか」とクロは聞きます。"],
        ["The old woman has an idea. \"Kuro, you know black very well. Please teach us.\" So the three start a small shop. They dye white cloth black, and Kuro checks the color. \"No. More black.\" \"No. This is gray.\" \"Yes! This is real black!\"",
         "おばあさんが、いいことを思いつきます。「クロ、おまえは黒のことをよく知っている。わたしたちに教えておくれ。」こうして3人は、小さな店をはじめます。白い布を黒くそめて、クロが色をたしかめます。「だめです。もっと黒く。」「だめ。これは灰色です。」「はい！ これこそ本物の黒です！」"],
        ["The shop is very popular. People come from far towns. Kuro does not use her feathers now, so she is round and happy. Some nights, she flies in the dark sky, and nobody can see her. In the morning, she comes back to the shop and says, \"Good morning!\" And sometimes she says, \"Caw!\"",
         "店は大はんじょうです。遠い町からも、お客が来ます。クロは、もう羽を使わないので、まるまるとして幸せです。夜になると、ときどき暗い空を飛びますが、だれにも見えません。朝には店にもどってきて、「おはようございます！」と言います。そして、ときどき「カア！」とも言います。"]
      ],
      keysJa: ["気づいてい", "きづいてい", "気付いてい", "気づいてた", "自分から", "自分で言", "自分で話", "打ち明", "うちあけ", "告白", "こくはく", "帰らな", "かえらな", "去らな", "飛んでいかな", "いなくならな", "別れな", "わかれな",
        "いっしょにくら", "一緒にくら", "一緒に暮", "いっしょに暮", "いっしょに住", "一緒に住", "ここにい", "家族", "かぞく", "うちのクロ", "うちの子", "店", "商売", "しょうばい", "染め", "そめ", "黒屋", "灰色", "はいいろ",
        "グレー", "本物の黒", "もっと黒", "羽を使わな", "羽をつかわな", "太っ", "ふとっ", "まるまる", "丸く", "幸せ", "しあわせ", "ハッピーエンド", "目はついて", "だまってい", "黙ってい", "ひみつを守", "秘密を守", "正体を知ってい",
        "正体をしってい", "正体を知ってた", "カラスだと知ってい", "カラスだと知ってた", "カラスだとしってい", "カラスだとわかってい", "カラスだと分かってい", "二人は知ってい", "ふたりは知ってい", "二人とも知ってい", "ふたりともしってい",
        "おじいさんは知ってい", "おばあさんは知ってい", "おじいさんたちは知ってい", "もう知ってい", "もうしってい", "とっくに知ってい", "最初から知ってい", "さいしょから知ってい", "さいしょからしってい", "はじめから知ってい", "初めから知ってい", "家にのこ",
        "いえにのこ", "のこること", "残ること", "出ていかな", "でていかな", "みんなで笑", "みんなでわら", "3人で笑", "三人で笑", "笑ってゆる", "わらってゆる", "染め方を教", "そめかたをおしえ"],
      keysEn: ["shop", "store", "dye", "gray", "grey", "family", "secret", "teach", "real black", "more black", "round", "first week", "we have eyes", "our kuro",
        "crow or girl", "not leave", "doesn't leave", "didn't leave", "does not leave", "did not leave", "happy ending", "they knew", "already knew",
        "knew it", "knew she", "they know", "already know", "knew from the first", "knew from the start", "they laugh", "they laughed", "laughed together",
        "old man laughed", "old woman laughed", "she stays", "she stayed", "kuro stays", "kuro stayed", "stays with them", "stayed with them",
        "stay with them", "tells them", "told them", "tells the truth", "told the truth", "tell the truth"],
      askJa: "クロがひみつを話したとき、二人はどうした？ さいごは、どうなった？ もとの昔話とちがう所を、1つ入れてみよう。",
      askEn: "二人は何と言った？ さいごに3人は何をはじめた？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 4級：走れメロン（土台は太宰治「走れメロス」） ================= */
    {
      id: "4-1", grade: "4", vol: 1,
      title: "Run, Meron! 1: The Slowest Runner",
      titleJa: "走れメロン 1　村でいちばん足のおそい男",
      words: [
        ["honest", "🙂", "正直な"], ["problem", "⚠️", "こまった所、問題"], ["get lost", "🧭", "道に迷う"], ["wedding", "💒", "結婚式"],
        ["believe", "🤝", "信じる"], ["lie", "🤥", "うそ"], ["liar", "🤥", "うそつき"], ["jail", "🔒", "ろうや"],
        ["castle", "🏰", "城"], ["soldier", "💂", "兵士"], ["catch", "✋", "つかまえる（過去形は caught）"], ["get married", "💍", "結婚する"],
        ["in my place", "🔁", "わたしの代わりに"], ["point", "👉", "指さす"], ["cold smile", "🥶", "冷たい笑い"]
      ],
      paras: [
        ["Meron was a young farmer. He grew melons in a small village. He was kind and honest, but he had two problems. He was the slowest runner in the village, and he often got lost, even in his own field.",
         "メロンは若い農夫でした。小さな村でメロンを育てていました。親切で正直な男でしたが、こまった所が2つありました。村でいちばん足がおそいこと。そして、自分の畑の中でさえ、よく道に迷うことです。"],
        ["One day, Meron went to the big town to buy a present for his sister's wedding. The town was very quiet. \"Why is everyone so sad?\" he asked an old man. \"King Dio doesn't believe anyone,\" said the old man. \"He thinks everyone tells lies. Yesterday he put ten people in jail.\"",
         "ある日、メロンは、妹の結婚式のおくり物を買いに、大きな町へ行きました。町は、ひっそりとしていました。「どうしてみんな、こんなに悲しそうなのですか」とメロンは老人にたずねました。「ディオ王は、だれのことも信じないのだ」と老人は言いました。「人はみな、うそをつくと思っている。きのうも、10人をろうやに入れた。」"],
        ["Meron got angry. \"That is wrong! I will tell him.\" He walked to the castle. He got lost twice on the way, but finally he found it. The soldiers caught him at the gate.",
         "メロンは腹を立てました。「それはまちがっている！ わたしが王に言ってやる。」メロンは城へ歩いていきました。とちゅうで2回、道に迷いましたが、やっと城を見つけました。そして門のところで、兵士につかまりました。"],
        ["\"People are liars,\" said the king. \"You will go to jail, too.\" \"I am not a liar,\" said Meron. \"But please give me three days. My sister is going to get married. After the wedding, I will come back.\" The king laughed. \"You will never come back.\"",
         "「人間は、うそつきだ」と王は言いました。「おまえも、ろうやに入るのだ。」「わたしは、うそつきではありません」とメロンは言いました。「ただ、3日だけ待ってください。妹が結婚するのです。式が終わったら、かならずもどってきます。」王は笑いました。「もどってくるものか。」"],
        ["\"Then keep my friend Seri here,\" said Meron. \"If I am late, he will stay in jail in my place.\" Seri came to the castle. He knew Meron very well. \"Three days?\" he said. \"Meron, you are slow, and you always get lost. Please leave now. Right now.\"",
         "「では、友人のセリをここに置いていきます」とメロンは言いました。「もしわたしがおくれたら、セリがわたしの代わりにろうやに入ります。」セリが城に呼ばれました。セリは、メロンのことをよく知っています。「3日だって？」とセリは言いました。「メロン、きみは足がおそいし、いつも道に迷う。いますぐ出発してくれ。いますぐだ。」"],
        ["\"Don't worry. I will run,\" said Meron. He ran out of the castle. A minute later, he came back. \"Sorry. Which way is my village?\" Seri pointed to the east. The king smiled a cold smile. \"This will be fun,\" he said.",
         "「心配するな。走るから」とメロンは言いました。そして城を走って出ていきました。1分後、もどってきました。「すまない。村は、どっちだったかな。」セリは東を指さしました。王は、冷たく笑いました。「これは楽しみだ」と王は言いました。"]
      ],
      keysJa: ["メロン", "足がおそ", "足が遅", "足のおそ", "足の遅", "おそい", "遅い", "のろい", "鈍足", "方向おんち", "方向音痴", "道に迷", "道にまよ", "迷子", "まいご", "農夫", "農家", "のうか", "農民", "畑", "はたけ",
        "ディオ王", "ディオは", "ディオが", "ディオの", "ディオを", "ディオと", "ディオも", "ろうや", "牢屋", "牢", "刑務所", "けいむしょ", "道を聞", "道をき", "どっち", "指さ", "ゆびさ", "今すぐ", "いますぐ", "2回", "二回", "1分", "一分", "メロスじゃな", "メロスではな", "羊飼いじゃな", "羊飼いではな",
        "セリという", "友だちのセリ", "セリが", "セリは", "セリを", "セリと", "セリの"],
      keysEn: ["meron", "melon", "slow", "slowest", "lost", "farmer", "field", "jail", "seri", "dio", "which way", "twice", "right now", "east"],
      askJa: "メロンは、どんな人だった？ もとの話の主人公とちがう所を、1つ入れてみよう。",
      askEn: "メロンはどんな人？ この巻に出てきた人や言葉を、1つ入れてみよう。"
    },
    {
      id: "4-2", grade: "4", vol: 2,
      title: "Run, Meron! 2: Too Easy",
      titleJa: "走れメロン 2　うまくいきすぎる帰り道",
      words: [
        ["wonderful", "🌟", "すばらしい"], ["bridge", "🌉", "橋"], ["across", "↔️", "向こう側へ"], ["free", "🆓", "ただの、無料の"],
        ["robber", "🦹", "どろぼう、山賊"], ["guide", "🧭", "案内人"], ["map", "🗺️", "地図"], ["cart", "🛒", "荷車（にぐるま）"],
        ["dream", "💭", "夢"], ["arrive", "📍", "着く"], ["already", "⏱️", "もう"], ["card game", "🃏", "カードの遊び（トランプ）"],
        ["win", "🏆", "勝つ"], ["special", "⭐", "特別な"], ["nothing", "🈳", "何も～ない"]
      ],
      paras: [
        ["The wedding was wonderful. Meron's sister looked happy, and Meron ate too much melon. The next morning, he started to run back to the town. \"I am slow, so I have to leave early,\" he said.",
         "結婚式は、すばらしいものでした。妹は幸せそうでしたし、メロンはメロンを食べすぎました。次の朝、メロンは町へ向かって走りだしました。「わたしは足がおそい。だから早く出なくては」と言いました。"],
        ["Soon he came to a big river. There was no bridge because of the rain. \"Oh no,\" said Meron. Then a man in a boat called to him. \"Are you going across? Get in! It's free today.\"",
         "やがて、大きな川に出ました。雨のせいで、橋が流されていました。「ああ、どうしよう」とメロンは言いました。そのとき、舟に乗った男が声をかけました。「向こうへわたるのかい？ 乗りな！ きょうは、ただだよ。」"],
        ["In the mountains, three big men jumped out of the trees. \"Robbers!\" thought Meron. But the biggest man said, \"You look lost. Where are you going?\" \"To the castle.\" \"It's that way. Here, take this map. And take some bread, too.\" They were not robbers. They were mountain guides.",
         "山の中では、3人の大男が木のかげから飛びだしてきました。「山賊だ！」とメロンは思いました。ところが、いちばん大きな男が言いました。「道に迷った顔だな。どこへ行くんだ？」「城です。」「それなら、あっちだ。ほら、この地図を持っていけ。パンもやろう。」3人は山賊ではありませんでした。山の案内人だったのです。"],
        ["After that, a farmer gave him a ride on his cart. A girl gave him cold water. An old woman gave him new shoes. \"Everyone is so kind,\" thought Meron. \"Is this a dream?\"",
         "そのあとも、農夫が荷車に乗せてくれました。女の子が冷たい水をくれました。おばあさんが新しいくつをくれました。「みんな、なんて親切なんだ」とメロンは思いました。「これは夢だろうか。」"],
        ["Meron arrived at the castle on the evening of the second day. He was one day early! \"Seri! I'm back!\" he shouted. Seri was playing a card game with the soldiers. \"Already? Wait a minute. I'm winning.\"",
         "メロンは、2日目の夕方に城に着きました。1日早く着いてしまったのです！「セリ！ もどったぞ！」とメロンはさけびました。セリは、兵士たちとトランプをしていました。「もう？ ちょっと待ってくれ。いま勝っているんだ。」"],
        ["King Dio was not happy. \"You are too early,\" he said. \"The trip was easy, so you came back. Anyone can keep an easy promise. This shows nothing.\" Meron thought about it. \"Maybe you are right,\" he said. \"People helped me all the way. I didn't do anything special.\" Then he had an idea.",
         "ディオ王は、ふきげんでした。「早すぎる」と王は言いました。「道が楽だったから、もどってきただけだ。楽な約束なら、だれでも守れる。これでは何のあかしにもならん。」メロンは考えました。「そうかもしれません」と言いました。「ずっと人に助けてもらいました。わたしは、特別なことを何もしていません。」そのとき、メロンに、ある考えがうかびました。"]
      ],
      keysJa: ["早く着", "はやく着", "はやくつ", "早すぎ", "はやすぎ", "1日早", "一日早", "1日前", "一日前", "前の日", "2日目", "二日目", "かんたん", "簡単", "楽な", "楽だっ", "楽に", "楽すぎ", "親切", "しんせつ", "助けてもら",
        "たすけてもら", "助けてくれ", "たすけてくれ", "手伝", "舟", "船に", "船で", "ボート", "無料", "ただで", "山賊じゃ", "山賊では", "さんぞくじゃ", "さんぞくでは", "盗賊じゃ", "盗賊では", "ガイド", "案内", "あんない",
        "地図", "ちず", "パン", "荷車", "にぐるま", "馬車", "乗せて", "のせて", "くつをくれ", "靴をくれ", "新しいくつ", "新しい靴", "トランプ", "カード", "ゲーム", "勝って", "夢か", "夢みたい", "夢だろう", "ゆめか",
        "うまくいき", "うまく行き", "順調", "じゅんちょう", "苦労しな", "くろうしな", "何もしていな", "なにもしていな", "特別", "ふきげん", "不機嫌", "つまらな", "食べすぎ", "たべすぎ", "あかしにならな", "証明にならな", "らくに帰",
        "らくにもど", "らくにつ", "らくすぎ"],
      keysEn: ["early", "boat", "free", "map", "bread", "guide", "cart", "shoes", "card", "game", "dream", "special", "win", "winning", "not robbers", "no robbers",
        "weren't robbers", "were not robbers", "one day early", "too early", "ate too much", "kind robbers", "robbers were kind", "robbers helped",
        "helped him", "too easy", "easy promise", "easy trip", "was easy for him", "it was easy"],
      askJa: "帰り道で、メロンに何が起きた？ 城には、いつ着いた？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "帰り道はどうだった？ メロンはいつ着いた？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "4-3", grade: "4", vol: 3,
      title: "Run, Meron! 3: Run, King!",
      titleJa: "走れメロン 3　走れ、王様",
      words: [
        ["forever", "♾️", "ずっと、永遠に"], ["crown", "👑", "王冠（おうかん）"], ["alone", "🧍", "ひとりで"],
        ["harder", "🪨", "もっとたいへん（hard の比較級）"], ["full", "🈵", "いっぱいの"], ["swim", "🏊", "泳ぐ（過去形は swam）"],
        ["break", "💥", "こわれる（過去形は broke）"], ["remember", "💡", "思い出す"], ["dirty", "🟤", "よごれた"], ["worried", "😟", "心配して"],
        ["feel", "💓", "感じる"], ["let ～ go", "🕊️", "～を行かせる、はなしてやる"], ["race", "🏃", "競走、レース"], ["last", "🔚", "さいご、びり"]
      ],
      paras: [
        ["\"King Dio, I have an idea,\" said Meron. \"This time, you run. Go to my village and come back in three days. Seri and I will wait in your jail. If you don't come back, we will stay there forever.\"",
         "「ディオ王、考えがあります」とメロンは言いました。「こんどは、王様が走ってください。わたしの村まで行って、3日でもどってくるのです。セリとわたしは、ろうやで待ちます。もし王様がもどらなければ、わたしたちは、ずっとろうやにいます。」"],
        ["\"Why should I come back?\" asked the king. \"I am the king. I can leave you there.\" \"Yes, you can,\" said Meron. \"But we believe you will come back.\" Nobody said such a thing to the king before. He was surprised, and a little angry. \"Fine. I will show you,\" he said.",
         "「なぜ、わたしがもどらねばならんのだ」と王はたずねました。「わたしは王だ。おまえたちを、そのままにしておくこともできるのだぞ。」「はい、できます」とメロンは言いました。「でも、わたしたちは、王様がもどってくると信じています。」王にそんなことを言った者は、いままで一人もいませんでした。王はおどろき、少し腹を立てました。「よかろう。見せてやる」と王は言いました。"],
        ["The king took off his crown and left the castle alone. The trip was much harder for him. The man with the boat didn't know his face. \"Sorry, the boat is full,\" he said. So the king had to swim across the river. In the mountains, he got lost. It began to rain, and his shoes broke.",
         "王は王冠をぬぎ、ひとりで城を出ました。王にとって、旅はずっとたいへんなものでした。舟の男は、王の顔を知りませんでした。「悪いね、舟はいっぱいだ」と男は言いました。そこで王は、川を泳いでわたらなければなりませんでした。山では、道に迷いました。雨がふりだし、くつがこわれました。"],
        ["On the third day, the king sat down by the road. He was tired and hungry. \"Why am I running?\" he thought. \"I can stop here. Kings don't have to keep promises.\" Then he remembered the two men in his jail. \"They are waiting for me. Nobody waited for me before.\" He stood up and began to run.",
         "3日目、王は道ばたにすわりこみました。つかれて、腹もへっていました。「なぜ、わたしは走っているのだ」と王は思いました。「ここでやめてもよい。王は、約束など守らなくてよいのだ。」そのとき、ろうやにいる二人のことを思い出しました。「あの二人は、わたしを待っている。わたしを待ってくれた者など、いままでいなかった。」王は立ち上がり、走りだしました。"],
        ["The sun was going down when a dirty man ran into the castle. The soldiers didn't know him. \"Stop!\" \"I am your king! Let me in!\" He ran to the jail. Meron and Seri were playing cards. \"Oh, welcome back,\" said Seri. \"Weren't you worried?\" asked the king. \"No,\" said Meron. \"We believed you.\"",
         "日がしずもうとするころ、どろだらけの男が城にかけこんできました。兵士たちには、だれだか分かりません。「止まれ！」「わたしは、おまえたちの王だ！ 通せ！」男は、ろうやへ走りました。メロンとセリは、トランプをしていました。「ああ、お帰りなさい」とセリが言いました。「心配では、なかったのか」と王はたずねました。「いいえ」とメロンは言いました。「信じていましたから。」"],
        ["The king began to cry. \"Running for someone is hard,\" he said. \"But it feels good when someone believes you. I didn't know that.\" The next day, he opened the jail and let everyone go home.",
         "王は泣きだしました。「だれかのために走るのは、つらいものだな」と王は言いました。「だが、人に信じてもらうというのは、いいものだ。わたしは、それを知らなかった。」次の日、王はろうやを開け、みんなを家に帰しました。"],
        ["Now the town has a race every spring. Its name is \"Run, King!\" King Dio runs with the people of the town. Meron runs, too. He is always last, because he always gets lost.",
         "いま、この町では、毎年春に競走があります。その名も「走れ、王様！」。ディオ王は、町の人たちといっしょに走ります。メロンも走ります。メロンはいつも、びりです。かならず道に迷うからです。"]
      ],
      keysJa: ["王様が走", "王さまが走", "王が走", "おうさまが走", "王様は走", "王さまは走", "王は走", "おうさまは走", "王様も走", "王さまも走", "王も走", "王様を走", "王に走", "王様に走", "走るのは王", "王様の番", "王の番", "交代", "こうたい", "入れかわ", "入れ替", "いれかわ", "立場が逆", "逆", "ぎゃく", "王冠",
        "おうかん", "かんむり", "冠", "王様が泳", "王さまが泳", "王が泳", "王様は泳", "王は泳", "王も泳", "どろだらけ", "泥だらけ", "どろどろ", "よごれ", "汚れ", "汚い", "王様を待", "王さまを待", "王を待", "二人が待",
        "二人は待", "ふたりが待", "信じてもら", "信じてくれ", "王様を信じ", "王さまを信じ", "王を信じ", "しんじてもら", "しんじてくれ", "ろうやで待", "牢で待", "トランプ", "カード", "王様が泣", "王さまが泣", "王が泣", "王様は泣",
        "王は泣", "王も泣", "レース", "大会", "競走", "きょうそう", "マラソン", "毎年", "春に", "最下位", "さいかい", "帰し", "釈放", "解放", "かいほう", "出してあげ", "王様も迷", "王も迷", "舟に乗れな", "舟がいっぱい",
        "乗せてもらえな", "くつがこわれ", "靴が壊れ", "靴がこわれ", "いつもびり", "びりになっ", "びりでも", "最後にゴール", "びりのメロン", "びりだけど"],
      keysEn: ["king ran", "king runs", "king run", "dio ran", "dio runs", "dio had to run", "dio came back", "dio swam", "dio cried", "the king had to", "king came back", "king swam", "king cried", "king was", "crown", "dirty", "race",
        "always last", "card", "spring", "boat", "full", "run king", "believed him", "believed the king", "believe the king", "believe him",
        "let everyone go", "king's turn"],
      askJa: "こんど走ったのは、だれ？ さいごは、どうなった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "こんどはだれが走った？ さいごに何があった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 3級：注文の多いカフェ（土台は宮沢賢治「注文の多い料理店」） ================= */
    {
      id: "3-1", grade: "3", vol: 1,
      title: "The Cafe of Many Orders 1: No Signal",
      titleJa: "注文の多いカフェ 1　圏外の山おく",
      words: [
        ["film", "🎥", "（動画を）とる"], ["waterfall", "🏞️", "滝（たき）"], ["signal", "📶", "電波"], ["battery", "🔋", "電池"],
        ["percent", "％", "パーセント"], ["guide", "🧭", "案内人"], ["wildcat", "🐱", "山猫（やまねこ）"], ["sign", "🪧", "看板（かんばん）"],
        ["hidden", "🙈", "かくれた"], ["follower", "👥", "フォロワー（動画を見てくれる人）"], ["patient", "🧘", "がまん強い"], ["hall", "🚪", "ろうか"],
        ["comb", "🪮", "くし（でとかす）"], ["mud", "🟤", "どろ"], ["polite", "🙇", "ていねいな"],
        ["digital detox", "📵", "スマホなどからはなれて休むこと"], ["jar", "🫙", "つぼ、びん"], ["skin", "✋", "はだ"]
      ],
      paras: [
        ["Two young men from the city were walking in the mountains. Their names were Sho and Riku. They made videos for the Internet, and they had come to film a \"secret waterfall.\" But they had not found it yet.",
         "都会から来た二人の若者が、山の中を歩いていました。名前はショウとリク。ネットに動画を出している二人で、「ひみつの滝」をとりに来たのでした。けれども、滝はまだ見つかっていません。"],
        ["\"My phone has no signal,\" said Sho. \"My battery is at two percent,\" said Riku. Their guide had already gone home because they talked too much. The wind was cold, and they were very hungry. \"I want to eat something hot,\" said Riku.",
         "「スマホが圏外だ」とショウが言いました。「ぼくのは電池が2パーセント」とリクが言いました。案内人は、二人があまりにおしゃべりなので、もう帰ってしまっていました。風は冷たく、二人は腹ぺこでした。「何か、あたたかい物が食べたいなあ」とリクが言いました。"],
        ["Just then, they saw a beautiful white building among the trees. A sign said, \"WILDCAT CAFE. Everyone is welcome.\" \"A cafe in a place like this?\" said Sho. \"It must be a hidden cafe that nobody knows! Our followers will love it.\"",
         "ちょうどそのとき、木々のあいだに、白くて美しい建物が見えました。看板には「カフェ山猫軒　どなたもどうぞお入りください」とあります。「こんな所にカフェ？」とショウが言いました。「だれも知らない、かくれ家カフェにちがいない！ フォロワーがよろこぶぞ。」"],
        ["Inside, there was a glass door. Something was written on it in gold letters: \"This is a cafe of many orders. Please be patient.\" \"It is so popular that they get many orders,\" said Riku. \"We are lucky to get in.\"",
         "中に入ると、ガラスの戸がありました。そこに、金の文字でこう書かれています。「当店は注文の多いカフェですから、どうかそこはご承知ください。」「人気がありすぎて、注文がたくさん入るんだな」とリクが言いました。「入れて、ラッキーだ。」"],
        ["They walked down a long hall and found another door. \"Please comb your hair and brush the mud off your shoes.\" A comb and a brush had been left on a table. \"What a polite cafe,\" said Sho. They did as they were told.",
         "長いろうかを歩いていくと、また戸がありました。「かみをきちんととかして、はきものの、どろを落としてください。」台の上に、くしとブラシが置いてあります。「なんて、ていねいなカフェだろう」とショウが言いました。二人は、言われたとおりにしました。"],
        ["The next door said, \"Please leave your phones, cameras, and bags here.\" \"No phones? Then we can't film anything,\" said Riku. \"It's a digital detox cafe,\" said Sho. \"I have heard of them. They are very popular now.\" They put everything into a black box.",
         "次の戸には、こうありました。「スマホ、カメラ、かばんは、ここに置いてください。」「スマホなし？ それじゃ、何もとれないよ」とリクが言いました。「デジタルデトックスのカフェなんだよ」とショウが言いました。「聞いたことがある。いま、すごく人気なんだ。」二人は、持ち物をぜんぶ黒い箱に入れました。"],
        ["On the fourth door, they read, \"Please take off your hats, coats, and shoes.\" Behind it, there was a jar of cream. \"Please put this cream on your face, hands, and feet.\" \"This is for our dry skin,\" said Sho. \"They think of everything.\" The cream smelled a little like milk. They put it on happily. They had not noticed anything strange yet.",
         "4つ目の戸には、「ぼうしと上着とくつを、おぬぎください」と書いてありました。その先には、クリームのつぼがありました。「このクリームを、顔や手足にすっかりぬってください。」「はだがかわくからだね」とショウが言いました。「気がきくなあ。」クリームは、少し牛乳のにおいがしました。二人は、よろこんでぬりました。おかしいとは、まだ少しも思っていませんでした。"]
      ],
      keysJa: ["スマホ", "携帯", "けいたい", "電波", "圏外", "けんがい", "電池", "バッテリー", "充電", "パーセント", "動画", "配信", "ユーチューバー", "YouTuber", "インフルエンサー", "フォロワー", "カフェ", "デジタルデトックス",
        "デトックス", "滝", "カメラ", "撮影", "さつえい", "動画をと", "撮りに", "かくれ家", "隠れ家", "おしゃべり", "ネット", "SNS", "現代", "今の時代", "いまの時代", "猟師じゃ", "猟師では", "鉄砲じゃ", "鉄砲では",
        "犬がいな", "犬が出てこな", "レストランじゃ", "料理店じゃ", "ラッキー", "前向き", "ポジティブ", "ショウとリク", "リクとショウ", "ショウくん", "リクくん", "ショウさん", "リクさん", "リクが", "リクは", "どうがを", "どうがさつえい"],
      keysEn: ["phone", "smartphone", "signal", "battery", "video", "film", "follower", "internet", "cafe", "detox", "digital", "camera", "sho", "riku",
        "waterfall", "guide", "percent", "online", "youtuber", "lucky", "black box", "talked too much"],
      askJa: "山に来たのは、どんな二人だった？ 何を持っていた？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "どんな二人だった？ 何を置いていった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "3-2", grade: "3", vol: 2,
      title: "The Cafe of Many Orders 2: The Best Spa",
      titleJa: "注文の多いカフェ 2　最高のスパ",
      words: [
        ["perfume", "🧴", "香水"], ["vinegar", "🍶", "酢（す）"], ["natural", "🌿", "自然の"], ["bowl", "🥣", "はち、ボウル"],
        ["lastly", "🔚", "さいごに"], ["rub", "🤲", "すりこむ"], ["shake", "🫨", "ふるえる"], ["spa", "♨️", "スパ（はだや体の手入れをする所）"],
        ["scrub", "🧽", "こすって、はだをきれいにすること"], ["cost", "💴", "（お金が）かかる"], ["smooth", "✨", "すべすべの"], ["keyhole", "🔑", "かぎ穴"],
        ["towel", "🧣", "タオル"], ["organic", "🌱", "農薬などを使わない"], ["customer", "🧑", "客"], ["warm", "🔥", "あたためる"]
      ],
      paras: [
        ["There was a small bottle in front of the next door. \"Please put this perfume on your head.\" It smelled like vinegar. \"It's a natural hair tonic,\" said Riku. \"My sister uses something like this.\" They used all of it.",
         "次の戸の前には、小さなびんがありました。「この香水を、頭によくふりかけてください。」酢のようなにおいがしました。「自然派のヘアトニックだよ」とリクが言いました。「姉が、こういうのを使ってる。」二人は、ぜんぶ使ってしまいました。"],
        ["Then they came to the last door. A large bowl of salt had been placed beside it. \"You have been very patient with our many orders. Lastly, please rub this salt all over your body.\"",
         "それから二人は、さいごの戸の前に来ました。そばに、塩を山もりにした大きなはちが置いてあります。「いろいろ注文が多いのに、よくがまんしてくださいましたね。さいごに、体じゅうに、この塩をよくもみこんでください。」"],
        ["Sho looked at the salt. Riku looked at Sho. At last, they understood. \"Cream, vinegar, and salt ...,\" said Sho slowly. \"Riku, this is not a cafe.\" \"No,\" said Riku. His voice was shaking. \"This is ... a spa!\"",
         "ショウは塩を見ました。リクはショウを見ました。二人は、とうとう気づいたのです。「クリームに、酢に、塩……」とショウはゆっくり言いました。「リク、ここはカフェじゃない。」「ああ」とリクは言いました。声がふるえていました。「ここは……スパだ！」"],
        ["\"A salt scrub costs ten thousand yen in Tokyo!\" shouted Sho. \"And here it is free!\" They rubbed the salt on their arms and legs. \"My skin has never been so smooth!\" Behind the door, two yellow eyes were watching them through the keyhole. The wildcat had never seen guests like these.",
         "「塩スクラブなんて、東京なら1万円はするぞ！」とショウがさけびました。「それが、ここではただなんだ！」二人は、うでにも足にも塩をすりこみました。「はだが、こんなにすべすべになったのは初めてだ！」戸の向こうでは、黄色い2つの目が、かぎ穴から二人を見ていました。こんな客は、山猫も見たことがありませんでした。"],
        ["Then the guests began to give orders. \"Excuse me! Is anyone there? The cream is too cold. Could you warm it?\" \"Do you have any towels? Soft ones, please.\" \"This room needs some music.\" \"Is this salt organic?\"",
         "すると、こんどは客のほうが注文をはじめました。「すみませーん！ だれかいますか。クリームが冷たすぎます。あたためてもらえますか。」「タオルはありますか。やわらかいのをお願いします。」「この部屋、音楽がほしいなあ。」「この塩、オーガニックですか。」"],
        ["The wildcat ran to the kitchen and back again. He warmed the cream. He brought towels. He sang a song behind the door because there was no music player. He was hungry and tired. \"Who is the customer here?\" he thought. \"I am the one who gives the orders!\" But the orders did not stop. \"Excuse me! One more thing!\"",
         "山猫は、台所へ走っては、またもどってきました。クリームをあたためました。タオルを運びました。音楽をかける機械が無いので、戸のかげで歌まで歌いました。腹はへるし、くたくたです。「いったい、どっちが客なんだ」と山猫は思いました。「注文を出すのは、こっちのはずだぞ！」それでも、注文は止まりません。「すみませーん！ もう1つ、いいですか！」"]
      ],
      keysJa: ["スパ", "エステ", "温泉", "おんせん", "スクラブ", "マッサージ", "大よろこび", "大喜び", "おおよろこび", "こわがらな", "怖がらな", "こわがるどころ", "怖がるどころ", "気づかな", "きづかな", "気付かな", "勘違い", "かんちがい",
        "思いこ", "思い込", "1万円", "一万円", "無料", "ただで", "タオル", "音楽", "おんがく", "歌っ", "歌を", "歌ま", "オーガニック", "あたため", "温め", "客が注文", "客のほうが注文", "客の方が注文", "二人が注文", "逆に注文",
        "注文する側", "注文をつけ", "注文しはじめ", "注文し始め", "注文を出しはじめ", "山猫が走", "山猫がつかれ", "山猫が疲", "山猫がかわいそう", "山猫がこき", "山猫が働", "ねこがつかれ", "猫が疲", "働かさ", "こき使", "かぎ穴", "鍵穴",
        "すべすべ", "つるつる", "肌", "逆", "ぎゃく", "立場", "どっちが客", "もう1つ", "もうひとつ", "おはだ", "はだがつる", "はだがすべ", "はだがきれい", "はだにい"],
      keysEn: ["spa", "scrub", "towel", "music", "song", "sing", "sang", "organic", "warm", "smooth", "free", "yen", "tokyo", "keyhole", "not afraid", "not scared",
        "weren't afraid", "were not afraid", "weren't scared", "were not scared", "gave orders", "give orders", "their orders", "one more thing",
        "hair tonic", "they were excited", "smooth skin", "skin was smooth", "good for the skin", "good for skin"],
      askJa: "さいごの戸の前で、二人はどう思った？ そのあと、だれが注文をはじめた？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "二人は、ここを何だと思った？ 山猫は何をした？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "3-3", grade: "3", vol: 3,
      title: "The Cafe of Many Orders 3: Five Stars",
      titleJa: "注文の多いカフェ 3　星5つ",
      words: [
        ["throw open", "💥", "いきおいよく開ける（過去形は threw）"], ["enough", "✋", "もうたくさんだ"], ["owner", "🧑‍🍳", "店の主人"],
        ["costume", "🎭", "着ぐるみ、衣装"], ["joke", "😆", "冗談（じょうだん）"], ["menu", "📋", "メニュー"], ["rice ball", "🍙", "おにぎり"],
        ["fried chicken", "🍗", "からあげ"], ["convenience store", "🏪", "コンビニ"], ["worth", "💎", "それだけのねうちがある"],
        ["for example", "👉", "たとえば"], ["million", "🔢", "100万"], ["run", "🏪", "（店を）やる、経営する"], ["normal", "🙂", "ふつうの、もとの"],
        ["shiny", "✨", "つやつやの"], ["ever since", "📅", "それからずっと"]
      ],
      paras: [
        ["At last, the wildcat could not wait any longer. He threw open the door. He was as big as a bear, and he was holding a knife and a fork. \"Enough!\" he shouted. \"No more orders! I am going to eat you!\"",
         "とうとう山猫は、がまんできなくなりました。戸を、いきおいよく開けました。クマほどもある大きな体で、手にはナイフとフォークを持っています。「もうたくさんだ！」と山猫はどなりました。「注文は、おしまいだ！ おまえたちを食ってやる！」"],
        ["The two men looked at him. Then they clapped their hands. \"Wow! The owner is wearing a cat costume!\" said Sho. \"This is the best show I have ever seen.\" \"Could we take a picture with you later?\" asked Riku.",
         "二人は山猫を見ました。それから、手をたたきました。「わあ！ 店の主人が、ねこの着ぐるみを着てる！」とショウが言いました。「こんなすごいショーは、初めて見た。」「あとで、いっしょに写真をとってもらえますか」とリクがたずねました。"],
        ["\"It is not a costume! I am a wildcat! I have been waiting all day to eat you with salt and cream!\" \"Ha ha! 'Eat you.' That's a good joke,\" said Riku. \"By the way, we are really hungry. What is on the menu?\" The wildcat opened his mouth, but no words came out. He had never been asked that question. There was no menu. The menu had always been the guests.",
         "「着ぐるみではない！ わたしは山猫だ！ おまえたちを塩とクリームで食べようと、一日じゅう待っていたのだ！」「ははは！『食べる』だって。うまい冗談だなあ」とリクが言いました。「ところで、本当におなかがすいたんです。メニューは何がありますか。」山猫は口を開けましたが、言葉が出てきません。そんなことを聞かれたのは、初めてでした。メニューなど、ありません。メニューはいつも、客のほうだったのです。"],
        ["The wildcat sat down on the floor. He was so tired that he could not be angry any more. \"I have had nothing to eat since last week,\" he said in a small voice. \"Then let's eat together,\" said Sho. The two men got their bags from the black box. In them, there were rice balls and fried chicken which they had bought at a convenience store.",
         "山猫は、ゆかにすわりこみました。くたびれすぎて、もう、おこる元気もありません。「先週から、何も食べていないのだ」と山猫は小さな声で言いました。「じゃあ、いっしょに食べましょう」とショウが言いました。二人は、黒い箱からかばんを出してきました。中には、コンビニで買ったおにぎりと、からあげが入っていました。"],
        ["The wildcat ate one rice ball, and then another. \"This is good,\" he said. \"And it is much easier than cooking guests.\" \"Five stars,\" said Sho. Before they left, the two men put twenty thousand yen on the table. \"This is for the spa. It was worth it.\" The wildcat looked at the money for a long time. \"What is this paper for?\" \"You can buy food with it,\" said Riku. \"Fish, for example.\" The wildcat's eyes became very large.",
         "山猫は、おにぎりを1つ食べ、もう1つ食べました。「うまい」と山猫は言いました。「それに、客を料理するより、ずっと楽だ。」「星5つです」とショウが言いました。帰る前に、二人はテーブルに2万円を置きました。「スパの代金です。それだけのねうちは、ありました。」山猫は、そのお金を長いあいだ見つめていました。「この紙は、何に使うのだ。」「食べ物が買えるんですよ」とリクが言いました。「たとえば、魚とか。」山猫の目が、まんまるになりました。"],
        ["A month later, a video called \"The Secret Spa That Is Run by a Cat\" was watched by two million people. Now guests come to the mountain every day. The sign has been changed: \"WILDCAT SPA & CAFE. We take many orders.\" The wildcat is busy, but he has never been hungry since then.",
         "ひと月後、「ねこがやっている、ひみつのスパ」という動画が、200万人に見られました。いまでは、山に毎日、客がやって来ます。看板は、こう書きかえられました。「スパ＆カフェ山猫軒　ご注文、たくさん承ります。」山猫はいそがしくなりましたが、あれから一度も、腹をすかせたことがありません。"],
        ["And the two men? People say that the faces of guests who visit a wildcat's house never go back to normal. That is true. Sho's and Riku's skin has been smooth and shiny ever since.",
         "では、あの二人は？ 山猫の家に行った客の顔は、二度ともとにはもどらない、と言われています。それは本当です。ショウとリクのはだは、あれからずっと、すべすべのつやつやのままです。"]
      ],
      keysJa: ["着ぐるみ", "きぐるみ", "コスプレ", "衣装", "ショー", "冗談", "じょうだん", "ジョーク", "信じな", "本気にしな", "メニュー", "おにぎり", "からあげ", "唐揚げ", "から揚げ", "コンビニ", "いっしょに食べ", "一緒に食べ",
        "分けてあげ", "わけてあげ", "分け合", "ごはんをあげ", "お金", "2万円", "二万円", "払っ", "はらっ", "代金", "魚を買", "買える", "動画", "200万", "二百万", "再生", "バズっ", "バズり", "バズる", "有名にな", "人気にな", "繁盛",
        "はんじょう", "本物のスパ", "本当のスパ", "ほんとうのスパ", "スパを開", "スパにな", "スパをはじめ", "スパを始め", "店をはじめ", "店を始め", "営業", "看板", "かんばん", "注文を受け", "注文をうけ", "承り", "星5", "星五",
        "星いつつ", "レビュー", "評価", "すべすべ", "つるつる", "つやつや", "ぴかぴか", "犬は出てこな", "犬が出てこな", "犬が来な", "助けは来な", "あきらめ", "諦め", "降参", "友だち", "友達", "仲良", "なかよ", "食べられな",
        "たべられな", "食べなかっ", "食べずに", "腹をすかせ", "おなかがすかな", "腹がへらな", "いそがし", "忙し", "写真", "楽だ", "平和", "ハッピーエンド", "ビジネス", "商売", "働"],
      keysEn: ["costume", "joke", "menu", "rice ball", "rice balls", "chicken", "convenience store", "money", "yen", "pay", "paid", "video", "million", "sign",
        "spa", "smooth", "shiny", "picture", "photo", "fish", "buy", "bought", "busy", "five stars", "star", "review", "give up", "gave up", "not eat",
        "didn't eat", "did not eat", "wasn't eaten", "were not eaten", "weren't eaten", "never hungry", "business", "friends with", "became friends",
        "become friends", "a show", "the show"],
      askJa: "山猫が出てきたとき、二人はどうした？ さいごに、店はどうなった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "二人は山猫を見て何と言った？ さいごに店はどうなった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 準2級：羅生門デパート（土台は芥川龍之介「羅生門」） ================= */
    {
      id: "p2-1", grade: "p2", vol: 1,
      title: "Rashomon Department Store 1: Under the Rain",
      titleJa: "羅生門デパート 1　雨やどり",
      words: [
        ["entrance", "🚪", "入口"], ["pigeon", "🕊️", "ハト"], ["pride", "🏅", "ほこり、じまん"], ["shutter", "🏚️", "シャッター"],
        ["be fired", "📄", "くびになる"], ["to be exact", "🎯", "正しく言えば"], ["pimple", "🔴", "にきび"], ["cheek", "😊", "ほお"],
        ["decision", "⚖️", "決めること、決心"], ["dishonest", "🕶️", "不正直な、よくない"], ["make up one's mind", "🤔", "決心する"],
        ["courage", "💪", "勇気"], ["dust", "🌫️", "ほこり"], ["faint", "🕯️", "かすかな"], ["hold one's breath", "🤐", "息をころす"],
        ["flashlight", "🔦", "懐中電灯（かいちゅうでんとう）"], ["mannequin", "🧍", "マネキン"], ["price tag", "🏷️", "値札（ねふだ）"],
        ["crouch", "🧎", "しゃがむ"], ["wig", "💇", "かつら"]
      ],
      paras: [
        ["It was a rainy evening. A young man was sitting under the entrance roof of the Rashomon Department Store, waiting for the rain to stop. Nobody else was there. The only other living thing was a pigeon, which was sitting on the broken sign above his head.",
         "ある雨の夕暮れのことです。一人の若い男が、羅生門デパートの入口の屋根の下にすわって、雨のやむのを待っていました。ほかには、だれもいません。生き物といえば、頭の上のこわれた看板に、ハトが1羽とまっているだけでした。"],
        ["The store had been closed for three years. Once it had been the pride of the town, but the shops in the street had pulled down their shutters one after another, and people had stopped coming. Now nobody came near the building except cats and, some people said, a ghost or two.",
         "このデパートは、3年前から閉まったままでした。かつては町のじまんでしたが、通りの店が次々にシャッターを下ろし、人が来なくなったのです。いまでは、この建物に近づくのは、ねこと、うわさでは幽霊が1人か2人、というくらいのものでした。"],
        ["The young man had been fired four days before. The company he had worked for since he left school was in trouble, and he had been told not to come any more. So, to be exact, he was not \"waiting for the rain to stop.\" Even if it stopped, he had nowhere to go. He had 312 yen in his pocket and a large pimple on his right cheek, which he kept touching.",
         "若い男は、4日前に会社をくびになっていました。学校を出てからずっとつとめてきた会社がかたむいて、もう来なくていいと言われたのです。ですから、正しく言えば、「雨のやむのを待っていた」のではありません。雨がやんでも、行く所が無いのでした。ポケットには312円。右のほおには大きなにきびがあって、男はそれを、しきりにさわっていました。"],
        ["He had always been bad at making decisions. At lunch, he could never choose between curry and noodles. Now he had a bigger choice to make. If he wanted to eat tomorrow, he would probably have to do something dishonest. If he did not, he would go hungry. He had been thinking about this for hours, going round and round, but he could not make up his mind. He did not have the courage to say, \"I will.\"",
         "男は、昔から、物事を決めるのが苦手でした。昼ごはんのときも、カレーにするか、めんにするか、どうしても選べません。いま、男の前には、もっと大きな選択がありました。あした食べていくには、おそらく、何かよくないことをしなければなりません。それがいやなら、腹をすかせるしかありません。男は何時間も、同じことをぐるぐると考えていましたが、どうしても決心がつきません。「やる」と言いきる勇気が、出なかったのです。"],
        ["The wind grew colder. He decided at least to find a dry place to sleep. Fortunately, the side door of the store was not locked. Inside, it was dark and smelled of dust. He was about to lie down beside the stopped escalator when he noticed a faint light moving on the second floor. Someone was up there.",
         "風が冷たくなってきました。男は、せめて、ぬれずにねむれる所をさがすことにしました。運よく、デパートの横の戸には、かぎがかかっていませんでした。中は暗く、ほこりのにおいがします。止まったエスカレーターのそばに横になろうとしたとき、2階で、かすかな明かりが動いているのに気づきました。だれかが、上にいるのです。"],
        ["He climbed the escalator one step at a time, holding his breath. The second floor had once sold women's clothes. In the weak light of a flashlight, he saw dozens of mannequins lying on the floor. Some had lost their arms. Some were wearing nothing but a price tag.",
         "男は息をころして、エスカレーターを一段ずつ上りました。2階は、もとは婦人服の売り場でした。懐中電灯の弱い光の中に、何十体ものマネキンが、ゆかに転がっているのが見えました。うでの取れたものもあります。値札のほかは、何も身につけていないものもあります。"],
        ["Among them, a small old woman with white hair was crouching. As he watched, she took hold of a mannequin's head and began to pull off its wig. The young man forgot to touch his pimple.",
         "そのマネキンのあいだに、白いかみの小さな老婆が、しゃがんでいました。見ていると、老婆はマネキンの頭をつかんで、そのかつらを引きはがしはじめました。男は、にきびをさわるのも忘れていました。"]
      ],
      keysJa: ["デパート", "百貨店", "シャッター", "商店街", "会社", "くびにな", "首にな", "解雇", "リストラ", "312円", "エスカレーター", "マネキン", "懐中電灯", "かいちゅうでんとう", "鳩", "カレー", "めんにする", "麺",
        "昼ごはん", "昼食", "ランチ", "優柔不断", "ゆうじゅうふだん", "決められな", "きめられな", "選べな", "えらべな", "決めるのが苦手", "現代", "今の時代", "いまの時代", "値札", "ねふだ", "死体じゃな", "死体ではな", "門じゃな",
        "門ではな", "下人じゃな", "下人ではな", "サラリーマン", "会社員", "無職", "婦人服", "売り場", "幽霊", "ゆうれい", "閉店", "3年前", "ハトが", "ハトの", "ハトを", "ハトにお", "ハトにび", "ハトだけ"],
      keysEn: ["department store", "store", "shutter", "company", "fired", "yen", "escalator", "mannequin", "flashlight", "pigeon", "curry", "noodles", "lunch",
        "price tag", "dust", "modern", "ghost", "second floor", "not a gate"],
      askJa: "男が雨やどりをしていたのは、どこ？ 2階には、何があった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "男はどこにいた？ 2階で何を見た？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "p2-2", grade: "p2", vol: 2,
      title: "Rashomon Department Store 2: The Old Woman's Logic",
      titleJa: "羅生門デパート 2　老婆の理屈",
      words: [
        ["anger", "😠", "いかり"], ["abandoned", "🏚️", "すてられた"], ["clearly", "🔍", "明らかに"], ["scream", "😱", "悲鳴をあげる"],
        ["steal", "🫳", "ぬすむ"], ["owner", "🧑‍💼", "持ち主"], ["counter", "🧢", "売り場（のカウンター）"], ["pay", "💴", "給料"],
        ["liar", "🤥", "うそつき"], ["complain", "🗯️", "文句を言う"], ["silence", "🤫", "だまっていること"], ["blame", "👉", "責める、うらむ"],
        ["jacket", "🧥", "上着"], ["wool", "🐑", "ウール（羊の毛）"], ["logic", "🧩", "理屈（りくつ）"], ["earn", "🪙", "かせぐ、働いて手に入れる"]
      ],
      paras: [
        ["A strange feeling rose in the young man. It was not fear any more. It was anger. He did not know why the old woman was taking the wigs, but taking things from an abandoned store at night was clearly wrong. A few minutes before, he himself had been thinking about doing something dishonest. He had completely forgotten that.",
         "若い男の中に、ふしぎな気持ちがわいてきました。それは、もう、おそれではありません。いかりでした。老婆がなぜかつらを取っているのかは分かりませんが、夜、すてられた店から物を持ちだすのは、明らかに悪いことです。ほんの数分前まで、自分もよくないことをしようかと考えていたのに、男はそれを、すっかり忘れていました。"],
        ["He jumped out and shouted, \"What are you doing?\" He expected her to scream or run away. But the old woman did not even turn around. \"Hold this,\" she said, and handed him the flashlight. He was so surprised that he took it. \"Higher. I can't see.\"",
         "男は飛びだして、どなりました。「何をしている！」老婆は悲鳴をあげるか、にげだすだろうと男は思っていました。ところが老婆は、ふり向きもしません。「これを持っておくれ」と言って、懐中電灯をわたしてきました。男は、おどろきのあまり、受け取ってしまいました。「もっと高く。見えないよ。」"],
        ["\"I asked you what you are doing!\" \"I am taking wigs,\" she said. \"I wash them, comb them, and sell them. Old people buy them, and so do young people who make videos.\" \"That is stealing!\" \"Is it? Who am I stealing from? The owner ran away three years ago without paying anybody. I worked at the hat counter of this store for forty years, and I never got my last pay.\"",
         "「何をしているのかと聞いているんだ！」「かつらを取っているのさ」と老婆は言いました。「洗って、とかして、売るんだよ。年よりも買うし、動画をとる若い人も買っていく。」「それは、どろぼうだ！」「そうかね。だれから、ぬすんでいるんだい。持ち主は3年前、だれにも金をはらわずに、にげたよ。わたしは、この店の帽子売り場で40年働いた。それなのに、さいごの給料を、もらっていないんだ。」"],
        ["She pointed at the mannequin at her feet. \"And this one. For ten years, she stood by the front door with a sign that said 'FINAL SALE.' It was never final. The sale went on for ten years. She was a liar, so she can't complain. I do this because I have to eat. She lied because the store had to eat. Neither of us is bad. We just had no choice.\"",
         "老婆は、足もとのマネキンを指さしました。「それに、これだ。これは10年のあいだ、『最終セール』の札をさげて、正面の入口に立っていた。最終だったことなんか、一度もない。セールは10年つづいたのさ。うそつきだったんだから、文句は言えまいよ。わたしがこうするのは、食べていくためだ。これがうそをついたのも、店が食べていくためだ。どっちも悪くない。しかたがなかっただけさ。」"],
        ["The young man listened in silence, touching his pimple. Something was growing inside him. It was courage, but it was not the kind of courage he had wanted outside in the rain. \"I see,\" he said. \"Then you won't blame me if I ...\"",
         "若い男は、にきびをさわりながら、だまって聞いていました。男の中に、何かが育っていきます。それは勇気でした。ただし、さっき雨の中でほしかったのとは、ちがう種類の勇気です。「なるほど」と男は言いました。「では、おれが何をしても、うらむなよ。たとえば……」"],
        ["\"If you take my coat?\" said the old woman. \"I was just going to say the same thing to you.\" Before he could move, she had pulled his jacket off his shoulders. He had never seen such quick hands. \"I dressed customers for forty years,\" she said. \"Hmm. Good wool. It will sell.\" \"Give it back! That's stealing!\" \"You came into a building that isn't yours to get out of the rain. You had no choice. I understand. So you can understand me, too.\"",
         "「わたしのコートをはぎ取っても、かい？」と老婆は言いました。「ちょうど同じことを、おまえさんに言おうと思っていたところだよ。」男が動くより早く、老婆は男の上着を、肩からするりとぬがせていました。こんなに早い手は、見たことがありません。「40年、お客に服を着せてきたからね」と老婆は言いました。「ふむ。いいウールだ。これは売れる。」「返せ！ どろぼうだ！」「おまえさんは、雨をよけるために、自分のものでもない建物に入ってきた。しかたがなかったんだろう。分かるよ。だから、おまえさんも、わたしのことが分かるはずだ。」"],
        ["He opened his mouth and closed it again. He could not find anything wrong with her logic. It was the logic he had been about to use himself. The old woman put the jacket over her arm. \"If you want it back, earn it. Carry that box of wigs downstairs. And stop touching that pimple. It will only get worse.\"",
         "男は口を開け、また、とじました。老婆の理屈に、まちがいは見つかりません。それは、自分が使おうとしていた理屈だったのです。老婆は上着をうでにかけました。「返してほしければ、働いて取りもどすんだね。そのかつらの箱を、下まで運んでおくれ。それから、にきびをさわるのは、おやめ。ひどくなるだけだよ。」"],
        ["The young man, who had not been able to decide anything for four days, picked up the box. Nobody had asked him to decide. That, he noticed, made everything much easier.",
         "4日のあいだ何ひとつ決められなかった若い男は、箱を持ち上げました。決めろとは、だれにも言われていません。そのほうがずっと楽だ、と男は気づきました。"]
      ],
      keysJa: ["上着", "うわぎ", "ジャケット", "ウール", "男が取られ", "男のほうが取られ", "男の方が取られ", "逆に取られ", "逆にうばわれ", "逆に奪われ", "先に言", "先に取", "先をこ", "先を越", "老婆のほうが", "老婆の方が", "おばあさんのほうが",
        "おばあさんの方が", "老婆がうば", "老婆が奪", "老婆にうば", "老婆に奪", "おばあさんにうば", "懐中電灯を持", "持たされ", "こわがらな", "怖がらな", "おどろかな", "驚かな", "ふり向かな", "振り向かな", "動じな", "帽子売り場",
        "ぼうし売り場", "40年", "四十年", "給料", "きゅうりょう", "店員", "持ち主", "オーナー", "最終セール", "セール", "うそつき", "嘘つき", "箱を運", "箱を持", "運ばさ", "働かさ", "手伝わ", "手が早", "早わざ", "早業",
        "同じ理屈", "自分の理屈", "自分が使おうと", "言い返せな", "言いかえせな", "反論でき", "逆", "ぎゃく", "マネキン", "動画", "楽だ", "決めなくて", "さわるのは", "一枚上手", "うわて"],
      keysEn: ["jacket", "flashlight", "hat counter", "counter", "forty years", "40 years", "pay", "owner", "sale", "final sale", "liar", "box", "carry", "quick hands", "wool",
        "earn", "mannequin", "took his", "wasn't afraid", "was not afraid", "not surprised", "same logic", "his own logic", "her logic", "video", "easier"],
      askJa: "男がどなったとき、老婆はどうした？ 取られたのは、だれの何？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "老婆は男に何をした？ 何を取った？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "p2-3", grade: "p2", vol: 3,
      title: "Rashomon Department Store 3: Where He Went",
      titleJa: "羅生門デパート 3　男の行方",
      words: [
        ["instead", "🔁", "その代わりに"], ["information desk", "ℹ️", "案内所"], ["gentle", "🤲", "やさしい、そっと"],
        ["market", "🛍️", "市（いち）"], ["hurry", "⏩", "せかす、急がせる"], ["unable", "🚫", "～できない"], ["carefully", "👂", "ていねいに"],
        ["weakness", "🩹", "弱点"], ["remain", "📌", "残る"], ["thief", "🦹", "どろぼう（複数は thieves）"], ["excuse", "🙊", "言いわけ"],
        ["ashamed", "😳", "はずかしく思って"], ["hang", "🪧", "かかっている"], ["for sale", "🏷️", "売り物の"],
        ["go up", "⬆️", "上がる（過去分詞は gone up）"], ["except", "➖", "～をのぞいて"]
      ],
      paras: [
        ["By the time the rain stopped, the young man had carried eleven boxes down the stopped escalator. He did not get his jacket back that night. Instead, he got a bowl of hot noodles, which the old woman made on a small gas stove behind the old information desk. It was the best meal he had had in four days. He slept among the boxes.",
         "雨がやむころには、若い男は、止まったエスカレーターで箱を11個、下まで運びおえていました。その夜、上着は返してもらえませんでした。その代わりにもらったのは、一ぱいの熱いめんです。老婆が、もとの案内所のうらで、小さなガスこんろを使って作ってくれたのでした。4日ぶりの、いちばんうまい食事でした。男は、箱のあいだでねむりました。"],
        ["In the morning, he was surprised to find that he was still there, and even more surprised to find that he was combing a wig. \"Not like that,\" said the old woman, whose name was Ume. \"You are pulling. Be gentle. Hair remembers.\"",
         "朝になって、男は、自分がまだそこにいることにおどろき、自分がかつらをとかしていることに、もっとおどろきました。「そうじゃないよ」と老婆は言いました。老婆の名前は、ウメといいました。「引っぱっているじゃないか。そっと、おやり。かみの毛は、おぼえているんだからね。」"],
        ["At first, he stayed because of the jacket. Then he stayed because of the noodles. But before long, he noticed something strange. He was good at this work. The customers who came to Ume's small table at the Sunday market could never decide which wig to buy, and neither could he. So he never hurried them. \"The brown one is nice,\" he would say, \"but the gray one is also nice. Shall we try both again?\" He would spend an hour with one customer, happily unable to choose, and the customer would go home feeling that nobody had ever listened to her so carefully. His weakness had turned into his job.",
         "はじめは、上着のために残りました。次は、めんのために残りました。ところが、そのうちに男は、ふしぎなことに気づきました。この仕事が、うまいのです。日曜の市に出すウメの小さな台には、どのかつらを買うか決められない客がやって来ます。そして男のほうも、決められません。だから男は、けっして客をせかしませんでした。「茶色のも、すてきです」と男は言います。「でも、灰色のも、すてきです。もう一度、両方ためしてみましょうか。」男は、選べないまま、一人の客に楽しく1時間つきあいます。すると客は、こんなにていねいに話を聞いてもらったのは初めてだ、という気持ちで帰っていくのです。男の弱点は、そのまま男の仕事になりました。"],
        ["One problem remained. \"Ume-san,\" he said one day, \"we should talk to the owner. If we keep doing this in secret, we are just two thieves with good excuses.\" Ume looked at him for a long time. \"You have become difficult,\" she said. But she did not say no.",
         "問題が、1つ残っていました。「ウメさん」と、ある日、男は言いました。「持ち主に話をしましょう。このままこっそりつづけたら、ぼくらは、うまい言いわけを持った二人のどろぼうでしかありません。」ウメは長いあいだ、男を見ていました。「あんたも、めんどうな人になったねえ」とウメは言いました。けれども、だめだとは言いませんでした。"],
        ["It took him three weeks to find the owner, an old man who was living quietly in another town. He had almost forgotten the building, and he was ashamed to remember it. When he heard about Ume's forty years and her last pay, he said nothing for a while. Then he said, \"Use the first floor. Pay me when you can.\"",
         "持ち主を見つけるのに、3週間かかりました。持ち主は、よその町でひっそりとくらす老人でした。あの建物のことは、ほとんど忘れていましたし、思い出すのを、はじてもいました。ウメの40年と、さいごの給料の話を聞くと、老人はしばらく、だまっていました。それから言いました。「1階を使いなさい。お金は、はらえるようになってからでいい。」"],
        ["That was two years ago. Today a small sign hangs over the side door: \"RASHOMON WIGS.\" The FINAL SALE mannequin stands in the window. She wears a different wig every week and a new sign: \"NOT FOR SALE. SHE WORKS HERE.\" People who come for wigs stop for coffee next door, where a shutter has gone up for the first time in years. After that, another shutter went up, and then another.",
         "それが、2年前のことです。いま、横の戸の上には、小さな看板がかかっています。「羅生門かつら店」。あの「最終セール」のマネキンは、ショーウインドーに立っています。毎週ちがうかつらをかぶり、新しい札をさげています。「売り物ではありません。ここの店員です。」かつらを見に来た人は、となりでコーヒーを飲んでいきます。となりの店は、何年かぶりにシャッターを上げたのです。そのあと、もう1つ、また1つと、シャッターが上がっていきました。"],
        ["The young man still touches his right cheek sometimes when he is thinking, but the pimple is gone. In the famous old story, a man runs out of a gate into the black night, and nobody knows where he went. This story ends differently. Where did the young man go? Everybody knows. He is at the shop from ten to seven every day except Wednesday.",
         "若い男は、いまも考えごとをするとき、ときどき右のほおに手をやります。けれども、にきびは、もうありません。あの有名な昔の小説では、男は門から黒い夜の中へかけだしていき、その行方は、だれも知りません。この話の終わりは、ちがいます。若い男は、どこへ行ったのか。それは、だれもが知っています。水曜をのぞく毎日、10時から7時まで、店にいます。"]
      ],
      keysJa: ["かつら屋", "かつら店", "かつらの店", "かつらを売", "店を開", "店をひら", "店をはじめ", "店を始め", "店にい", "開店", "働きはじめ", "働き始め", "働くことに", "店で働", "いっしょに働", "一緒に働", "就職", "接客", "お客",
        "日曜の市", "日曜市", "優柔不断が", "決められないのが", "決められないこと", "選べないのが", "選べないこと", "弱点", "短所", "長所", "強み", "向いてい", "才能", "ていねいに聞", "話を聞いて", "せかさな", "急がせな", "1時間",
        "持ち主に", "持ち主を", "持ち主が", "オーナー", "許可", "きょか", "許し", "借り", "1階", "一階", "はらえるように", "看板", "かんばん", "シャッターが開", "シャッターが上", "シャッターを上", "商店街", "にぎわ", "復活",
        "活気", "コーヒー", "だれもが知", "誰もが知", "みんな知", "みんなが知", "行方はみんな", "行方が分か", "行方がわか", "行き先", "居場所", "いばしょ", "水曜", "10時", "定休日", "にきびが消", "にきびがなお", "にきびが治",
        "にきびはもう", "にきびがなくな", "熱いめん", "めんを", "麺", "2年", "二年", "どろぼうにならな", "泥棒にならな", "盗人にならな", "悪人にならな", "にげなかっ", "逃げなかっ", "消えなかっ", "売り物では", "店員", "ハッピーエンド",
        "まっとう", "言いわけ", "言い訳", "ウメさん", "ウメという", "ウメばあ"],
      keysEn: ["wig shop", "shop", "sign", "customer", "owner", "first floor", "market", "noodles", "ume", "wednesday", "everybody knows", "everyone knows",
        "shutter", "coffee", "weakness", "listen", "listened", "two years", "2 years", "ten to seven", "got a job", "new job", "his job", "not for sale", "works here",
        "pimple is gone", "pay me", "gentle", "excuse", "rashomon wigs", "sell wigs", "sold wigs", "selling wigs", "good at"],
      askJa: "男は、そのあと何をするようになった？ さいごに、男はどこにいる？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "男は何をするようになった？ さいごに男はどこにいる？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 準2級プラス：猫月記（土台は中島敦「山月記」） ================= */
    {
      id: "p2p-1", grade: "p2p", vol: 1,
      title: "The Cat in the Moonlight 1: A Fearful Beast",
      titleJa: "猫月記 1　おそろしい獣",
      words: [
        ["examination", "📝", "試験"], ["position", "🪑", "職、地位"], ["proud", "🦚", "ほこり高い"], ["quit", "🚪", "やめる（過去形も quit）"],
        ["poet", "🖋️", "詩人"], ["announce", "📣", "宣言する"], ["fame", "🌟", "名声"], ["savings", "🐷", "ちょ金"],
        ["look down on ～", "👇", "～を見下す"], ["pride", "🏅", "自尊心、プライド"], ["bush", "🌳", "しげみ"], ["warn", "⚠️", "注意する、警告する"],
        ["stripe", "🦓", "しま"], ["claw", "🐾", "つめ"], ["ashamed", "😳", "はずかしく思って"], ["beast", "🐅", "獣（けもの）"],
        ["stick out", "📏", "つきだす"], ["dawn", "🌅", "夜明け"], ["chase", "🏃", "追いかける"], ["butterfly", "🦋", "ちょう"],
        ["terrible", "😱", "おそろしい"], ["purr", "😽", "（ねこが）のどをゴロゴロ鳴らす"]
      ],
      paras: [
        ["Richo was the brightest student his town had ever produced. He passed the most difficult examination at a young age and got a good position at the city office. Everyone expected great things of him. But Richo was proud, and he could not stand taking orders from people he considered fools.",
         "リチョウは、町はじまって以来の秀才でした。若くして、いちばんむずかしい試験に通り、市役所でよい職につきました。だれもが、彼の将来に期待しました。けれどもリチョウは、ほこり高い男でした。自分がおろかだと思っている人たちから指図されるのが、がまんならなかったのです。"],
        ["After only a year, he quit. \"I will be a poet,\" he announced, \"and my name will be remembered for a hundred years.\" He shut himself in his small apartment and wrote day and night. However, he never showed his poems to anyone. He did not take lessons from a teacher, he did not join other young poets, and he did not post a single line on the Internet.",
         "たった1年で、彼は役所をやめました。「わたしは詩人になる」と彼は宣言しました。「そして、百年のちまで名を残す。」彼は小さなアパートに閉じこもり、昼も夜も書きつづけました。ところが、自分の詩を、だれにも見せませんでした。師につくこともせず、ほかの若い詩人たちとまじわることもせず、ネットには、ただの一行も出しませんでした。"],
        ["Fame did not come. His savings ran out. In the end, to pay his rent, he had to go back to the city office, where his former classmates, whom he had looked down on, were now his bosses. It is not hard to imagine how deeply this hurt his pride.",
         "名声は、やって来ませんでした。ちょ金は底をつきました。とうとう彼は、家賃のために、市役所にもどるしかなくなりました。そこでは、かつて見下していた同級生たちが、いまや上司になっていました。それが彼の自尊心をどれほど深く傷つけたかは、想像にかたくありません。"],
        ["One night, on a business trip to a small town by a river, he suddenly jumped out of his hotel bed, shouted something that nobody could understand, and ran into the darkness. He never came back. People searched the hills and fields, but nothing was found.",
         "ある夜、川ぞいの小さな町へ出張したとき、彼はとつぜんホテルのベッドから飛び起き、だれにも分からないことをさけんで、闇の中へかけだしていきました。そして、二度ともどりませんでした。人々は野山をさがしましたが、何の手がかりもありませんでした。"],
        ["A year later, his old friend En, who was now a high school teacher, was walking through a park in that town early in the morning to catch the first train. The moon was still in the sky. Suddenly, something jumped out of the bushes at him. En had been warned about bears in this area, and his heart nearly stopped.",
         "1年後、彼の旧友のエンは、高校の教師になっていました。エンは始発の電車に乗ろうと、朝早く、その町の公園を歩いていました。空には、まだ月が残っていました。とつぜん、しげみから何かが飛びかかってきました。このあたりにはクマが出ると注意されていたので、エンは心臓が止まりそうになりました。"],
        ["But the thing was small. It was round. It was a cat, a rather fat one with orange stripes. It reached for En's leg with its claws, then quickly turned and hid in the bushes again. From the bushes came a human voice. \"That was close. That was close.\"",
         "ところが、それは小さいものでした。まるいものでした。ねこでした。オレンジ色のしまの、かなり太ったねこです。ねこはエンの足につめをのばしかけ、さっと身をひるがえして、またしげみにかくれました。しげみの中から、人間の声がしました。「あぶないところだった。あぶないところだった。」"],
        ["En knew that voice. \"Is that you, Richo?\" For a while there was no answer, only the sound of someone quietly crying. Then the low voice said, \"Yes. I am Richo. Please do not look at me. I am ashamed of what I have become.\" \"What have you become?\" asked En kindly. \"A fearful beast,\" said the voice. En looked at the orange tail which was sticking out of the bush. \"... I see,\" he said. He was too good a friend to say anything else.",
         "エンは、その声を知っていました。「その声は、リチョウ、きみではないか。」しばらく返事はなく、しのび泣く声だけが聞こえました。やがて、低い声が言いました。「いかにも、わたしはリチョウだ。どうか、わたしを見ないでくれ。こんな姿になったことが、はずかしいのだ。」「どんな姿になったんだい」とエンはやさしくたずねました。「おそろしい獣だ」と声は言いました。エンは、しげみからつきだしているオレンジ色のしっぽを見ました。「……そうか」とエンは言いました。よい友だったので、それ以上は何も言えなかったのです。"],
        ["Richo told his story. That night, a voice had called him from outside. As he ran after it, he noticed that he was running on four legs. When he looked into the river at dawn, a cat looked back at him. \"For a few hours a day, I still have a human mind. The rest of the time, I chase butterflies, and I enjoy it. That is the most terrible part. Old ladies call me 'Mikan' and give me dried fish. And I purr, En. I purr.\"",
         "リチョウは、身の上を語りました。あの夜、外からだれかの声に呼ばれた。声を追って走るうちに、自分が四本足で走っていることに気づいた。夜明けに川をのぞくと、ねこがこちらを見返していた。「一日のうち数時間は、まだ人間の心がある。それ以外のときは、ちょうを追いかけている。しかも、それが楽しいのだ。それが、いちばんおそろしい。おばあさんたちはわたしを『ミカン』と呼んで、にぼしをくれる。そしてわたしは、のどを鳴らすのだ、エン。ゴロゴロと、鳴らしてしまうのだ。」"]
      ],
      keysJa: ["猫", "ネコ", "ねこに", "ねこだ", "ねこが", "ねこの", "ねこは", "虎じゃ", "虎では", "トラじゃ", "トラでは", "太っ", "ふとっ", "まるい", "丸い", "オレンジ", "茶トラ", "しっぽ", "尻尾", "ミカン", "ちょうちょ",
        "ちょうを追", "蝶", "ゴロゴロ", "のどを鳴", "喉を鳴", "にぼし", "煮干し", "市役所", "公務員", "アパート", "ネット", "投稿", "出張", "ホテル", "公園", "電車", "始発", "高校の先生", "高校の教師", "現代", "熊",
        "かわいい", "可愛", "こわくな", "怖くな", "おそろしくな", "恐ろしくな", "小さい", "小さな", "おばあさんたち", "クマの", "クマみたい"],
      keysEn: ["cat", "fat", "orange", "stripe", "butterfly", "purr", "mikan", "dried fish", "city office", "apartment", "internet", "online", "post", "hotel",
        "park", "train", "teacher", "bear", "cute", "tail", "round", "not a tiger", "no tiger", "isn't a tiger"],
      askJa: "リチョウは、何になっていた？ どんな見た目だった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "リチョウは何になった？ どんな様子だった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "p2p-2", grade: "p2p", vol: 2,
      title: "The Cat in the Moonlight 2: Two Million Views",
      titleJa: "猫月記 2　200万回再生",
      words: [
        ["request", "🙏", "たのみ"], ["by heart", "💗", "暗記して"], ["cannot bear to ～", "😣", "～するのはたえられない"],
        ["record", "⏺️", "録画する、録音する"], ["recite", "🗣️", "暗唱する"], ["elegant", "🕊️", "上品な"], ["judge", "⚖️", "評価する、判断する"],
        ["overnight", "🌙", "一夜にして"], ["comment", "💬", "コメント、感想"], ["clear one's throat", "😤", "せきばらいをする"],
        ["paw", "🐾", "（動物の）足"], ["genius", "🧠", "天才"], ["squeeze", "🤗", "ぎゅっとする"], ["tummy", "🫃", "おなか"],
        ["fur", "🧶", "毛"], ["soul", "🔥", "たましい"], ["praise", "👏", "ほめる"], ["whisker", "😼", "ひげ"],
        ["scratch", "💢", "ひっかく"], ["complain", "🗯️", "文句を言う"]
      ],
      paras: [
        ["\"I have one request,\" said Richo. \"I wrote hundreds of poems, and I still remember about thirty of them by heart. I cannot bear to disappear without leaving even one of them behind. Would you write them down?\" En took out his smartphone. \"I will record you instead. It is quicker.\"",
         "「1つ、たのみがある」とリチョウは言いました。「わたしは何百もの詩を書いた。そのうち三十ほどは、いまも暗記している。その1つさえ残さずに消えていくのは、たえられないのだ。書きとめてくれないか。」エンはスマホを取りだしました。「それなら録画しよう。そのほうが早い。」"],
        ["So the cat sat on a park bench in the moonlight and recited his poems, one after another, in a deep, serious voice. They were fine poems, elegant and clever. And yet En felt that something was missing, although he could not say what it was.",
         "こうして、ねこは月明かりの公園のベンチにすわり、深く重々しい声で、自分の詩を次々に暗唱しました。上品で、才気のある、りっぱな詩でした。それでもエンは、何かが欠けていると感じました。それが何なのかは、言えませんでしたが。"],
        ["\"Shall I keep these on my phone?\" asked En. The cat was silent for a moment. \"No,\" he said. \"Post them. All my life, I was too afraid to show my work. Now that I am a beast, I have nothing to lose. Let the world judge them at last.\"",
         "「これは、ぼくのスマホにしまっておこうか」とエンはたずねました。ねこは、少しのあいだ、だまっていました。「いや」とねこは言いました。「ネットに出してくれ。わたしは一生、自分の作品を人に見せるのがこわかった。獣となったいま、失うものは何もない。ついに、世の評価を受けさせてやろう。」"],
        ["En posted the video on his way to the station. By the time he reached his school, it had been watched ten thousand times. By the evening, the number was two hundred thousand, and by the end of the week, two million. Richo had become famous overnight, exactly as he had always dreamed.",
         "エンは、駅へ向かうとちゅうで動画を投稿しました。学校に着くころには、1万回見られていました。夕方には20万回、その週の終わりには200万回になりました。リチョウは、ずっと夢見ていたとおり、一夜にして有名になったのです。"],
        ["The following weekend, En came back to the park with the comments. \"Read them to me,\" said Richo, sitting up straight. En cleared his throat. \"'So cute!' 'Look at his little paws!' 'Whoever did the voice is a genius.' 'I want to squeeze him.' 'Fat cats are the best cats.'\" \"... And the poems?\" \"'What is he saying? Never mind, look at that tummy.'\"",
         "次の週末、エンは、動画についたコメントを持って公園にもどってきました。「読んでくれ」と、リチョウは背すじをのばして言いました。エンは、せきばらいをしました。「『かわいすぎる！』『ちっちゃい前足を見て！』『声をあてた人、天才』『ぎゅっとしたい』『太ったねここそ最高』」「……それで、詩は？」「『何て言ってるの？ まあいいや、あのおなかを見て』」"],
        ["Richo's fur stood on end. \"Paws? Tummy? I gave them my soul, and they are praising my whiskers!\" He jumped off the bench, walked in a circle, and scratched a tree angrily. In the old days, nobody had read his poems because he hid them. Now two million people had heard them, and still nobody had listened. He did not know which was worse.",
         "リチョウの毛が、さか立ちました。「前足？ おなか？ わたしはたましいをさしだしたのに、やつらは、ひげをほめているのか！」彼はベンチから飛びおり、ぐるぐる歩きまわり、腹立ちまぎれに木をひっかきました。昔は、彼がかくしていたので、だれも詩を読みませんでした。いまは200万人が耳にしたのに、やはり、だれも聞いていないのです。どちらがつらいのか、彼には分かりませんでした。"],
        ["\"There is one more,\" said En. \"It is from someone called 'haru_14.' It says, 'The third line of the second poem is a little weak. But I really like the ending. I read it three times.'\" The cat stopped. \"Weak?\" he said in a dangerous voice. \"My third line? Who does this person think they are?\" He complained for ten minutes. Then he was quiet for a long time. \"... En,\" he said at last, without turning around. \"Read that one again.\"",
         "「もう1つ、ある」とエンは言いました。「『haru_14』という人からだ。『2つ目の詩の3行目が、少し弱いと思います。でも、終わり方がすごく好きです。3回読みました』」ねこは足を止めました。「弱い、だと？」と、あぶない声で言いました。「わたしの3行目が？ いったい何さまのつもりだ。」彼は10分のあいだ、文句を言いつづけました。それから、長いあいだ、だまっていました。「……エン」と、ふり向かないまま、やっと言いました。「いまのを、もう一度読んでくれ。」"]
      ],
      keysJa: ["録画", "録音", "撮影", "動画", "投稿", "アップ", "ネットにの", "ネットに出", "ネットにあげ", "公開", "200万", "二百万", "20万", "再生", "バズっ", "バズり", "バズる", "有名にな", "人気にな", "人気者", "コメント", "かわいい", "可愛",
        "かわいすぎ", "前足", "肉球", "おなか", "お腹", "ひげ", "声をあて", "声優", "天才", "詩を聞いてな", "詩を聞いていな", "詩は聞いて", "詩を読んでな", "詩はだれも", "詩は誰も", "聞いてもらえな", "見た目", "外見", "中身",
        "内容を見", "ほめられ", "褒められ", "おこっ", "怒っ", "腹を立て", "木をひっか", "つめとぎ", "爪とぎ", "3行目", "三行目", "行目が弱", "haru", "指摘", "批評", "ひひょう", "感想をもら", "感想が来", "もう一度読",
        "もう一回読", "もう1回読", "終わり方が好き", "結末が好き", "スマホ", "ベンチ", "失うもの", "見せる決心", "見せることに", "世に出", "夢がかな", "皮肉", "ひにく", "文句", "どちらがつら", "ハルという", "ハル14", "ハルさん",
        "ハルから", "ハルに"],
      keysEn: ["record", "recorded", "video", "post", "posted", "views", "million", "comment", "cute", "paws", "paw", "tummy", "whiskers", "whisker", "genius",
        "third line", "weak", "haru", "read it again", "read that one again", "scratch", "scratched", "tree", "bench", "smartphone", "phone",
        "nobody listened", "popular", "squeeze", "nothing to lose", "complain", "complained", "became famous", "famous cat", "is famous now", "got famous"],
      askJa: "リチョウの詩は、どうなった？ 見た人たちは、何と言った？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "詩はどうなった？ 人々は何と言った？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "p2p-3", grade: "p2p", vol: 3,
      title: "The Cat in the Moonlight 3: How Was That?",
      titleJa: "猫月記 3　「どうだった？」",
      words: [
        ["stranger", "🧑", "知らない人"], ["admit", "🙇", "みとめる"], ["talent", "💎", "才能"], ["protect", "🛡️", "守る"],
        ["coward", "🐥", "おくびょう者"], ["arrogant", "🦚", "ごうまんな"], ["shyness", "🙈", "はじらい、内気"], ["match", "🧩", "～に合う"],
        ["fix", "🔧", "直す"], ["murmur", "💭", "つぶやく"], ["reply", "↩️", "返事"], ["compose", "🖋️", "（文や詩を）作る"],
        ["tremble", "🫨", "ふるえる"], ["satisfied", "😌", "満足して"], ["vanish", "💨", "消える"], ["aloud", "🔊", "声に出して"]
      ],
      paras: [
        ["En read the comment again, and then again. By the time the moon was high, the cat had heard it eleven times. \"The third line,\" he said slowly, \"was written in one night. I knew it was weak when I wrote it. I thought nobody would notice.\" \"Someone noticed,\" said En. \"Yes,\" said Richo. It was the first time in his life that a stranger had really read him. It hurt, and it felt good, and he could not tell which feeling was stronger.",
         "エンは、そのコメントをもう一度読み、さらにもう一度読みました。月が高くのぼるころには、ねこはそれを11回聞いていました。「あの3行目は」と、ねこはゆっくり言いました。「一晩で書いたものだ。書いたときから、弱いと分かっていた。だれも気づくまいと思っていた。」「気づいた人がいたね」とエンは言いました。「ああ」とリチョウは言いました。知らないだれかに本当に読まれたのは、生まれて初めてのことでした。いたくもあり、うれしくもあり、どちらの気持ちが強いのか、自分でも分かりませんでした。"],
        ["\"En, I will tell you why I became a beast,\" he said. \"I wanted to be a great poet, but I never went to a teacher, and I never worked with friends who wrote. I told myself that I was too good for them. That was a lie. I was afraid. If I showed my poems and they were not good enough, I would have to admit that I had no talent. So I protected my pride by hiding. My pride was a coward, and my shyness was arrogant. Everyone keeps a wild animal inside. Mine was that pride. I fed it for years, and at last it changed my body to match my heart.\"",
         "「エン、わたしがなぜ獣になったのか、話そう」と彼は言いました。「わたしは大詩人になりたかった。それなのに、師につこうともせず、詩を書く友と切磋琢磨しようともしなかった。あの連中とは格がちがうのだ、と自分に言い聞かせていた。それは、うそだった。わたしは、こわかったのだ。詩を見せて、もしそれが足りないものだったら、自分に才能が無いとみとめなければならない。だから、かくれることで自尊心を守った。わたしの自尊心はおくびょうで、わたしのはじらいは、ごうまんだった。人はだれでも、心の中に猛獣を飼っている。わたしの場合は、その自尊心だった。何年も、えさをやりつづけた。そしてついに、それが体を、心にふさわしい形に変えてしまったのだ。」"],
        ["En looked at the round orange cat. He thought that the animal inside his friend must have been smaller than Richo believed, but he did not say so. \"Then let's do now what you did not do then,\" he said. \"Fix the third line.\" \"Now? Here?\" \"Why not?\"",
         "エンは、まるいオレンジ色のねこを見ました。この友の中にいた獣は、本人が思っていたより小さかったらしい、と思いましたが、口には出しませんでした。「それなら、あのときしなかったことを、いま、しよう」とエンは言いました。「3行目を直すんだ。」「いま？ ここで？」「いけないかい。」"],
        ["So the cat walked up and down the bench, murmuring. An hour later, he recited the new line. It was simpler than the old one, and it was better. Even En could tell. Then En typed a reply to haru_14 for him: \"You were right. Here is the new third line. How is it?\" It was the hardest sentence that Richo had ever composed.",
         "そこで、ねこはベンチの上を行ったり来たりしながら、ぶつぶつとつぶやきました。1時間後、新しい3行目を暗唱しました。前のものより、かざりが少なく、そして、よくなっていました。エンにさえ分かるほどでした。それからエンは、リチョウに代わって、haru_14 への返事を打ちました。「あなたの言うとおりでした。これが新しい3行目です。どうでしょうか。」それは、リチョウがこれまでに作った中で、いちばんむずかしい一文でした。"],
        ["The answer came the next morning. \"Much better! But now the fourth line feels a little long. (Sorry!!)\" Richo's whiskers trembled. Then, to En's surprise, he laughed. It was a strange laugh, half human and half purr. \"This person will never be satisfied,\" he said. \"Good. Neither will I.\"",
         "返事は、次の朝に来ました。「ずっとよくなりました！ でも、こんどは4行目が少し長く感じます。（ごめんなさい！！）」リチョウのひげが、ふるえました。それから、エンがおどろいたことに、彼は笑ったのです。半分は人間の、半分はゴロゴロという、ふしぎな笑い声でした。「この人は、いつまでも満足しないだろうな」と彼は言いました。「けっこう。わたしもだ。」"],
        ["Richo did not say goodbye to his friend, and he did not vanish into the hills. Every Sunday, En comes to the park with his phone. The cat recites a new poem, and at the end, he does what he could never do as a man. He looks up and asks, \"How was that?\" Sometimes people say it is wonderful. Sometimes they say the second line is weak. It still hurts, though a little less each time.",
         "リチョウは、友に別れを告げませんでしたし、山の中へ消えてもいきませんでした。日曜になるたび、エンはスマホを持って公園にやって来ます。ねこは新しい詩を暗唱し、終わると、人間だったころにはどうしてもできなかったことをします。顔を上げて、たずねるのです。「どうだった？」すばらしい、と言われることもあります。2行目が弱い、と言われることもあります。いまも、いたみます。ただ、そのたびに、少しずついたみは小さくなっています。"],
        ["He has not turned back into a human. But the old ladies who feed him say that Mikan's tail seems to be getting shorter, and that he sometimes stands on two legs when he thinks nobody is watching. And on nights when the moon is bright, people who live near the park no longer hear a lonely cry. They hear a low voice reading something aloud, stopping, and trying it again with a different word.",
         "彼は、人間にもどってはいません。けれども、えさをやっているおばあさんたちは言います。ミカンのしっぽが、だんだん短くなっているようだ。それに、だれも見ていないと思うと、ときどき二本足で立っている、と。そして、月の明るい夜、公園の近くに住む人々は、もう、さびしいさけび声を聞くことはありません。聞こえてくるのは、低い声です。何かを読み上げ、止まり、言葉を1つ変えて、もう一度ためしている声なのです。"]
      ],
      keysJa: ["書き直", "書きなお", "直した", "直す", "直し", "なおした", "推敲", "すいこう", "手直し", "詩がよくなっ", "詩が良くなっ", "返信", "返事を打", "返事が来", "4行目", "四行目", "新しい3行目", "新しい三行目", "満足しな",
        "毎週", "日曜", "どうだった", "どうでしたか", "どうでしょう", "感想を聞", "感想をたず", "感想を求", "意見を聞", "意見をもら", "意見を求", "人に見せるように", "見せるようにな", "見せられるように", "聞いてもら", "読んでもら",
        "批評を受け", "指摘を受け", "受け入れ", "うけいれ", "素直", "すなお", "成長", "前向き", "希望", "消えな", "消えずに", "いなくならな", "去らな", "別れな", "別れを告げな", "人間に戻り", "人間にもどり", "戻りかけ",
        "もどりかけ", "しっぽが短", "尻尾が短", "二本足", "2本足", "ほえな", "吠えな", "吠えるかわり", "ほえるかわり", "吠える代わり", "さけび声ではな", "読み上げ", "読む声", "言葉を変え", "練習", "haru", "一緒に直",
        "いっしょに直", "友と直", "小さかった", "知らない人", "いたみが小さく", "痛みが小さく", "こわくなくな", "怖くなくな", "勇気", "一歩", "やり直", "やりなお", "ハルという", "ハル14", "ハルさん", "ハルから", "ハルに"],
      keysEn: ["rewrite", "rewrote", "fix", "fixed", "new line", "fourth line", "reply", "much better", "sunday", "how was that", "how is it", "feedback", "tail",
        "shorter", "two legs", "aloud", "not disappear", "didn't disappear", "did not disappear", "not vanish", "didn't vanish", "did not vanish",
        "satisfied", "haru", "improve", "improved", "advice", "every sunday", "asks people", "try again", "tries again", "less each time", "found courage",
        "courage to ask", "had the courage"],
      askJa: "リチョウは、3行目をどうした？ さいごは、月に向かってほえた？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "リチョウは詩をどうした？ さいごは、どうなった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 2級：こわがりグモの糸（土台は芥川龍之介「蜘蛛の糸」） ================= */
    {
      id: "2-1", grade: "2", vol: 1,
      title: "The Spider Who Was Afraid of Heights 1: A Thread from Above",
      titleJa: "こわがりグモの糸 1　上から来た糸",
      words: [
        ["keeper", "🧑‍🌾", "番人、主（あるじ）"], ["lotus", "🪷", "ハス"], ["pearl", "⚪", "真珠（しんじゅ）"], ["endlessly", "♾️", "たえまなく"],
        ["directly", "⬇️", "まっすぐ、ちょうど"], ["thief", "🦹", "どろぼう"], ["pity", "💧", "かわいそうなこと"], ["spin", "🕸️", "（糸を）つむぐ、はく"],
        ["thread", "🧵", "糸"], ["edge", "📐", "ふち"], ["be afraid of heights", "😵", "高い所がこわい"],
        ["be aware of ～", "💡", "～を知っている"], ["manage", "👌", "何とかやっていく"], ["sigh", "😮‍💨", "ため息をつく"],
        ["tremble", "🫨", "ふるえる"], ["nervous", "😬", "びくびくした"], ["countless", "🔢", "数えきれない"], ["whisper", "🤫", "ささやく"]
      ],
      paras: [
        ["One morning, the Keeper of the Garden was walking alone by the lotus pond in Paradise. The flowers were as white as pearls, and a sweet smell rose endlessly from their golden centers. It was, as usual, a perfect morning. In Paradise, every morning was perfect, which was one of the few problems with the place.",
         "ある朝のこと、園の主（あるじ）は、極楽のハス池のふちを、ひとりで歩いていました。花は真珠のように白く、金色のまん中からは、よいにおいが、たえまなく立ちのぼっています。いつものとおり、申し分のない朝でした。極楽では、どの朝も申し分がありません。それが、この場所の数少ないこまった点の1つでした。"],
        ["The Keeper stopped and looked down between the lotus leaves. Directly below the pond lay the bottom of Hell, and through the clear water he could see everything there, as if he were looking through a window. Hell was dark, cold, and terribly crowded, and nothing ever happened there. Among the crowd, he noticed a man called Kandata.",
         "主は足を止め、ハスの葉のあいだから下をのぞきました。池のちょうど真下は、地獄の底にあたっています。すんだ水をとおして、そこの様子が、まるで窓からのぞくように、すっかり見えるのでした。地獄は暗く、寒く、ひどくこみあっていて、しかも、何ひとつ起こらない所でした。そのむれの中に、主は、カンダタという男を見つけました。"],
        ["Kandata had been a famous thief who had done all kinds of bad things. But he had done one good thing in his life. Once, while walking through a forest, he had seen a small spider crossing the path. He lifted his foot to step on it. Then he thought, \"No. Small as it is, it has a life, too. It would be a pity to take it for no reason,\" and he let it go.",
         "カンダタは、ありとあらゆる悪事をはたらいた、名高いどろぼうでした。けれども一生のうちに、たった1つ、よいことをしていました。あるとき、森の中を歩いていて、小さなクモが道を横切るのを見たのです。カンダタは、ふみつけようと足を上げました。それから、こう考えました。「いや。小さくても、これにも命がある。わけもなくうばうのは、かわいそうだ。」そして、クモを行かせてやったのでした。"],
        ["The Keeper remembered this and decided to give him a chance. Fortunately, a spider of Paradise was sitting on a lotus leaf nearby, spinning a beautiful silver thread. \"Would you lower your thread to the bottom of Hell?\" asked the Keeper. The spider looked over the edge of the leaf. Then she looked away very quickly. \"All the way down there?\" she said. \"Sir, I must tell you something. I am afraid of heights.\"",
         "主はそれを思い出し、この男に一度だけ機会をあたえることにしました。さいわい、すぐそばのハスの葉の上で、極楽のクモが、美しい銀色の糸をつむいでいました。「おまえの糸を、地獄の底まで下ろしてはくれまいか」と主はたずねました。クモは葉のふちから下をのぞき、それから、大急ぎで目をそらしました。「あんな下まで、ですか」とクモは言いました。「主さま、申し上げておかねばなりません。わたくし、高い所がこわいのです。」"],
        ["\"You are a spider,\" said the Keeper. \"I am aware of that, sir. I have always worked near the ground. Low flowers. Short grass. I have managed so far.\" The Keeper waited. He was very good at waiting. At last, the spider sighed, closed all eight of her eyes, and began to let out her thread. Because she was shaking, the thread shook, too, all the way down.",
         "「おまえは、クモではないか」と主は言いました。「それは存じております。わたくし、これまでずっと、地面の近くで仕事をしてまいりました。低い花。短い草。それで何とかやってこられたのです。」主は待ちました。主は、待つことにかけては名人でした。とうとうクモは、ため息をつき、8つの目をぜんぶつぶって、糸を下ろしはじめました。クモがふるえているので、糸も、ずっと下までふるえていました。"],
        ["At the bottom of Hell, Kandata happened to look up. Through the silent darkness, a silver thread was coming down toward him, trembling like a nervous finger. He clapped his hands with joy. If he climbed it, he could surely escape from Hell. He might even get into Paradise.",
         "地獄の底で、カンダタは、ふと上を見上げました。ひっそりとした闇の中を、銀色の糸が、びくびくした指のようにふるえながら、自分のほうへ下りてきます。カンダタは手を打ってよろこびました。これをのぼっていけば、きっと地獄からぬけだせる。うまくいけば、極楽にだって入れるかもしれない。"],
        ["He grabbed the thread with both hands and began to climb. He had been a thief, so he was used to this sort of thing. But Hell and Paradise are tens of thousands of miles apart. After a long time, he grew tired and stopped to rest, hanging in the middle of the air. He looked down, and he laughed aloud. The darkness was already far below him. Then he saw them. Far down the thread, countless people were climbing after him like a line of ants.",
         "カンダタは両手で糸をつかみ、のぼりはじめました。もともと、どろぼうですから、こういうことにはなれています。けれども、地獄と極楽のあいだは、何万里もはなれています。長いことのぼって、とうとうくたびれ、宙にぶら下がったまま、一休みしました。下を見て、カンダタは声をあげて笑いました。あの闇は、もう、はるか下です。そのとき、見えたのです。糸のずっと下のほうを、数えきれない人々が、アリの行列のように、あとからのぼってくるのが。"],
        ["Up above, the spider opened one eye, saw them, and closed it again. \"Sir,\" she whispered, \"there are rather a lot of them.\"",
         "上では、クモが目を1つだけ開け、それを見て、また、つぶりました。「主さま」とクモはささやきました。「かなり、おおぜい、おります。」"]
      ],
      keysJa: ["高所恐怖症", "高い所がこわ", "高いところがこわ", "高い所が怖", "高いところが怖", "高い所が苦手", "高いところが苦手", "こわがり", "怖がり", "クモがこわが", "クモが怖が", "くもがこわが", "蜘蛛が怖が", "クモがふるえ", "クモが震え",
        "クモなのに", "くもなのに", "蜘蛛なのに", "目をつぶ", "目を閉じ", "目をとじ", "8つの目", "八つの目", "目を1つ", "片目", "ふるえ", "震え", "びくびく", "園の主", "主さま", "あるじ", "番人", "お釈迦様じゃ", "お釈迦様では",
        "おしゃかさまじゃ", "低い花", "低い所", "低いところ", "地面の近く", "短い草", "待つのが", "待つこと", "ため息", "しぶしぶ", "いやいや", "嫌々", "申し分", "完璧", "かんぺき", "何も起こらな", "何ひとつ起こらな", "退屈",
        "たいくつ", "おおぜいおります", "かなりおおぜい", "丁寧", "ていねいな言葉", "敬語", "けいご", "弱点"],
      keysEn: ["afraid of heights", "heights", "shake", "shaking", "shook", "tremble", "trembling", "nervous", "keeper", "eight eyes", "8 eyes", "sigh", "sighed",
        "near the ground", "one eye", "good at waiting", "rather a lot", "low flowers", "short grass", "sir", "the spider was afraid", "the spider is afraid"],
      askJa: "糸を下ろしたクモは、どんなクモだった？ 糸はどんな様子だった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "クモはどんなクモだった？ 糸はどうなっていた？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "2-2", grade: "2", vol: 2,
      title: "The Spider Who Was Afraid of Heights 2: Everybody Up",
      titleJa: "こわがりグモの糸 2　みんな、のぼれ",
      words: [
        ["stare", "👀", "じっと見る"], ["grab", "✊", "つかむ"], ["weight", "⚖️", "重さ"], ["frightened", "😨", "おびえた"],
        ["rope", "🪢", "ロープ"], ["freeze", "🧊", "こおりつく（過去形は froze）"], ["swing", "↔️", "ゆらす"], ["fellow", "🧑", "やつ、人"],
        ["strength", "💪", "強さ、力"], ["gang", "👥", "一味、仲間"], ["cheat", "🃏", "いかさまをする"], ["shoulder", "🫱", "肩"],
        ["snap", "💥", "ぷつりと切れる"], ["stretch", "📏", "のびる"], ["direction", "🧭", "方向"]
      ],
      paras: [
        ["Kandata stared at the climbers below him. There were hundreds of them, perhaps thousands, and more were grabbing the thread every second. A thread that could hardly carry one man could never carry so many. If it broke, he would fall back into the darkness with all of them. He opened his mouth to shout.",
         "カンダタは、下からのぼってくる人々を、じっと見つめました。何百人、いや、何千人もいるかもしれません。しかも、一秒ごとに、糸をつかむ者がふえていきます。一人をささえるのがやっとの糸が、こんな人数をささえられるはずがありません。もし切れたら、自分も、みんなといっしょに、もとの闇へまっさかさまです。カンダタは、どなろうとして口を開けました。"],
        ["But at that moment, the thread shook. It was not shaking from the weight below. It was shaking from above. Kandata looked up. He knew that kind of shaking very well. A rope that trembles is held by someone who is frightened.",
         "ところが、そのとき、糸がゆれました。下の重みでゆれたのではありません。上から、ふるえているのです。カンダタは上を見上げました。そういうふるえ方を、カンダタはよく知っていました。ふるえるロープは、おびえている者がにぎっているのです。"],
        ["He remembered his first job as a boy, on a high roof in the middle of the night. His hands had trembled so badly that he could not move. An old thief above him had held the rope and said, \"I've got you, boy. One hand at a time.\" Nobody else had ever been kind to him, before or after. He had forgotten that night for thirty years.",
         "カンダタは、少年のころの初仕事を思い出しました。真夜中の、高い屋根の上でした。手がひどくふるえて、動けなくなったのです。上にいた年よりのどろぼうが、ロープをにぎって言いました。「おれがつかんでるぞ、ぼうず。片手ずつだ。」あとにも先にも、カンダタに親切にしてくれた者は、ほかにいませんでした。その夜のことを、カンダタは30年のあいだ忘れていました。"],
        ["\"Hey!\" he shouted down the thread. \"All of you! Listen to me!\" The climbers froze. They expected to be told to get off. \"You are climbing like fools! Don't swing! One hand at a time! Keep some space between you! And you, the big one, stop kicking the fellow under you!\"",
         "「おい！」とカンダタは、糸の下へ向かってどなりました。「おまえら、みんなだ！ よく聞け！」のぼっていた人々は、こおりつきました。下りろと言われる、と思ったのです。「なんて下手なのぼり方だ！ ゆらすな！ 片手ずつだ！ あいだを空けろ！ それから、そこのでかいの、下のやつをけるんじゃない！」"],
        ["Nobody moved. Then a thin voice came from below. \"Aren't you going to tell us that it's yours?\" \"It's a thread,\" said Kandata. \"It was too thin for me alone from the start. If it can carry even one of us, it is not holding because of its strength. So weight is not the problem. The problem is that you climb badly. Now move!\"",
         "だれも動きません。やがて、下のほうから細い声がしました。「この糸はおれのものだ、とは、言わないのかい。」「ただの糸だ」とカンダタは言いました。「はじめから、おれ一人にだって細すぎた。それが一人でもささえられるなら、強さで持っているんじゃない。だったら、重さは問題じゃない。問題は、おまえらののぼり方が下手なことだ。さあ、動け！」"],
        ["He had led a gang for twenty years, and he knew how to get frightened people up a wall. He made them sing so that their hands would move together. Left hand, right hand. The strong carried the weak. A liar, a man who had cheated at cards, and a woman who had sold bad medicine passed an old man up from shoulder to shoulder.",
         "カンダタは20年のあいだ一味をひきいてきたので、おびえた人間に壁をのぼらせるやり方を知っていました。手の動きがそろうように、みんなに歌を歌わせました。左手、右手。力のある者が、弱い者をせおいました。うそつきと、トランプでいかさまをした男と、にせの薬を売った女とが、一人の老人を、肩から肩へと上へ送りました。"],
        ["And the thread, which in another story snaps just above one man's hands, did not break. It did not even stretch. Up in Paradise, the spider felt the weight on her thread change. It was not lighter. It was much heavier. But it had stopped pulling in a thousand directions. Now it pulled in one.",
         "そして糸は、別の物語では一人の男の手のすぐ上でぷつりと切れるあの糸は、切れませんでした。のびさえしませんでした。極楽では、クモが、糸にかかる重みが変わったのを感じました。軽くなったのではありません。ずっと重くなったのです。けれども、千の方向へばらばらに引くのをやめていました。いまは、1つの方向に引いています。"],
        ["\"Sir,\" she said, opening two of her eyes, \"they are coming up. All of them. In a line. I think they are ... singing.\" The Keeper of the Garden looked down through the water for a long time. \"Well,\" he said. \"That has never happened before.\"",
         "「主さま」とクモは、目を2つ開けて言いました。「のぼってまいります。全員です。一列になって。どうやら……歌っております。」園の主は、長いあいだ、水をとおして下を見ていました。「ほう」と主は言いました。「こんなことは、初めてだ。」"]
      ],
      keysJa: ["みんなで登", "みんなでのぼ", "みんなを登", "みんなをのぼ", "全員で", "全員を", "全員が", "いっしょに登", "いっしょにのぼ", "一緒に登", "一緒にのぼ", "助け合", "たすけあ", "協力", "きょうりょく", "力を合わせ", "下りろと言わな",
        "降りろと言わな", "おりろと言わな", "下りろとは言わ", "降りろとは言わ", "さけばな", "叫ばな", "独り占めしな", "ひとりじめしな", "自分のものだと言わな", "おれのものだと言わな", "俺のものだと言わな", "糸が切れな", "糸は切れな", "切れなか",
        "きれなか", "のぼり方", "登り方", "のぼりかた", "片手ずつ", "指示", "指揮", "リーダー", "親分", "親方", "ボス", "一味", "20年", "二十年", "屋根", "初仕事", "年よりのどろぼう", "年寄りの泥棒", "昔を思い出",
        "少年のころ", "子どものころ", "ロープ", "歌", "うたわせ", "うたっ", "一列", "せおっ", "背負", "おぶっ", "肩から肩", "重さは問題", "重さじゃな", "重さではな", "逆", "ぎゃく", "見直し", "みなおし", "かっこいい",
        "1つの方向", "一つの方向", "初めてだ", "おびえ", "ふるえ方", "親切にされ"],
      keysEn: ["leader", "gang", "song", "sing", "sang", "singing", "one hand at a time", "did not break", "didn't break", "not break", "never broke", "old man",
        "old thief", "roof", "rope", "first job", "climb badly", "everybody up", "not shout", "didn't shout", "did not shout", "didn't tell", "did not tell",
        "twenty years", "20 years", "one direction", "never happened", "helped them", "helped the others", "help each other", "helped each other", "the strong",
        "frightened", "climb together", "climbed together", "sing together", "sang together", "all of them climbed", "all of them came up",
        "all of them are coming"],
      askJa: "下からのぼってくる人々を見て、カンダタは何と言った？ 糸はどうなった？ この巻で起きたことを、1つ入れてみよう。",
      askEn: "カンダタは人々に何と言った？ 糸はどうなった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },
    {
      id: "2-3", grade: "2", vol: 3,
      title: "The Spider Who Was Afraid of Heights 3: Noon in Paradise",
      titleJa: "こわがりグモの糸 3　極楽の昼",
      words: [
        ["breathless", "😮‍💨", "息を切らして"], ["resident", "🏡", "住人"], ["tread", "👣", "ふむ（過去形は trod）"],
        ["from a distance", "🔭", "遠くから"], ["gentleman", "🎩", "紳士（しんし）"], ["deserve", "🏅", "～にふさわしい、～を受けるねうちがある"],
        ["expression", "😐", "表情"], ["repeat", "🔁", "くり返す"], ["argument", "🗯️", "言い争い"], ["announce", "📣", "宣言する"],
        ["permission", "✅", "許可"], ["staircase", "🪜", "階段"], ["handrail", "🤚", "手すり"], ["restful", "😌", "心が休まる"],
        ["sway", "🎐", "ゆらす、ゆれる"], ["petal", "🌸", "花びら"]
      ],
      paras: [
        ["The first hand that appeared over the edge of the lotus pond was Kandata's. He pulled himself up, wet and breathless. Then he turned at once and reached down for the next person. One by one, they climbed out among the white flowers. There were three thousand four hundred and twelve of them. The spider counted. It kept her from looking down.",
         "ハス池のふちに、さいしょにあらわれた手は、カンダタの手でした。カンダタは、ぬれて、息を切らしながら、体を引き上げました。それから、すぐにふり返り、次の者に手をさしのべました。人々は一人、また一人と、白い花のあいだにはい上がってきました。ぜんぶで、3412人。クモが数えたのです。数えていれば、下を見なくてすみましたから。"],
        ["Paradise had never had so many visitors. They trod on the grass. They talked loudly. They washed their feet in the lotus pond. The old residents of Paradise watched from a distance, and they were not pleased. A group of them came to the Keeper. \"These people are thieves and liars,\" said their leader, a gentleman who had been good all his life and had never let anyone forget it. \"They have done nothing to deserve this place. This garden is ours. Send them back.\"",
         "極楽に、こんなにおおぜいの客が来たことはありません。客たちは、しばふをふみました。大声で話しました。ハス池で足を洗いました。もとからの極楽の住人たちは、遠くからそれをながめ、おもしろくない顔をしていました。その一団が、園の主のところへやって来ました。「あの者たちは、どろぼうや、うそつきです」と、先頭の紳士が言いました。一生のあいだ善人で、しかもそれを、だれにも忘れさせたことのない人でした。「この場所にふさわしいことを、何ひとつしておりません。この園は、わたしたちのものです。送り返してください。」"],
        ["The Keeper looked at him with an expression that was hard to read. \"'This garden is ours,'\" he repeated. \"'Send them back.' How interesting. I lowered that thread to learn whether a man in Hell would say such words. He did not. I had not expected to hear them up here.\" The gentleman turned red, and then white. Nobody spoke. And for just a moment, though nobody noticed it, the ground under the old residents' feet felt a little thin.",
         "主は、読みとりにくい表情で、紳士を見ました。「『この園は、わたしたちのものです』」と主はくり返しました。「『送り返してください』。おもしろいことだ。地獄の男がそういう言葉を口にするかどうかを知りたくて、わたしはあの糸を下ろした。男は、言わなかった。それを、この上で聞くことになろうとは、思っていなかったよ。」紳士の顔は赤くなり、それから白くなりました。だれも、口をききません。そして、ほんの一瞬、だれも気づきませんでしたが、もとからの住人たちの足もとの地面が、少しうすくなったように感じられました。"],
        ["In the end, nobody was sent anywhere. But Paradise changed. It became noisy. There were arguments, and songs, and a market by the pond on Thursdays. The mornings were no longer perfect, and most people agreed that this was an improvement.",
         "けっきょく、だれも、どこへも送られませんでした。けれども、極楽は変わりました。にぎやかになったのです。言い争いがあり、歌があり、木曜には池のほとりに市が立ちました。朝は、もう申し分のないものではなくなりました。そして、たいていの人が、前よりよくなったとみとめました。"],
        ["The spider, who had spun for six hours with her eyes shut, announced that she would never do it again. So Kandata's old gang, who had spent their lives getting into buildings without permission, built a staircase instead. It is a wide stone staircase that winds down through the clouds, and it has a handrail. \"Nobody needs to hang from anything,\" said Kandata. \"And nobody needs to be chosen.\"",
         "クモは、目をつぶったまま6時間も糸をつむぎつづけたので、もう二度とやりません、と宣言しました。そこで、カンダタの昔の一味が、代わりに階段を作りました。一生、人の建物に許可なく出入りしてきた連中です。雲の中をぐるぐると下りていく、はばの広い石の階段で、手すりもついています。「もう、だれも、何かにぶら下がらなくていい」とカンダタは言いました。「それに、だれも、選ばれるのを待たなくていい。」"],
        ["The strangest change came last. With everyone gone, Hell was empty, and for the first time, it was perfectly quiet. Some of the old residents of Paradise, tired of the noise, began to go down the stairs in the evenings to enjoy the peace. The gentleman goes most often. He says he finds it restful. So people go up, and people go down, and it is becoming rather difficult to say which place is which.",
         "いちばんふしぎな変化は、さいごにやって来ました。みんながいなくなって、地獄は空っぽになり、初めて、しんと静かになったのです。にぎやかさにつかれた、もとからの極楽の住人たちの中には、夕方になると階段を下りて、その静けさを楽しみに行く者が出てきました。いちばんよく通っているのは、あの紳士です。心が休まるのだそうです。こうして、のぼる人がいて、下りる人がいて、どちらがどちらなのか、だんだん言いにくくなってきています。"],
        ["The Keeper of the Garden still walks by the lotus pond every morning. The spider has moved to a low flower near the bottom step, where she feels much safer. As for the lotus flowers, they have never cared about any of this. They go on swaying their pearl-white petals, and their sweet smell rises without end. It will soon be noon in Paradise.",
         "園の主は、いまも毎朝、ハス池のふちを歩きます。クモは、階段のいちばん下の段に近い、低い花に引っこしました。そこなら、ずっと安心していられるのです。ハスの花はといえば、こんなことには、はじめから少しも、とんちゃくしていません。真珠のように白い花びらをゆらしつづけ、よいにおいを、たえまなく立ちのぼらせています。極楽は、もうすぐ昼になります。"]
      ],
      keysJa: ["全員が極楽", "みんな極楽", "みんなが極楽", "みんなで極楽", "極楽に着", "極楽にたどり", "極楽に来", "のぼりき", "登りき", "到着", "3412", "三千四百", "住人", "もとからい", "元からい", "文句を言", "送り返", "おくりかえ",
        "追い返", "おいかえ", "紳士", "しんし", "わたしたちの園", "わたしたちのもの", "私たちのもの", "自分たちのもの", "同じ言葉", "同じセリフ", "同じ台詞", "同じことを言", "極楽の人が言", "極楽の住人が言", "試され", "テスト", "赤くな",
        "地面がうす", "地面が薄", "にぎやか", "賑やか", "うるさ", "言い争い", "市が立", "市場", "木曜", "階段", "かいだん", "手すり", "石段", "選ばれ", "空っぽ", "からっぽ", "静か", "しずか", "地獄に下り", "地獄におり",
        "地獄へ下り", "地獄へ行く", "地獄に行く", "地獄に通", "心が休ま", "どちらがどちら", "どっちがどっち", "どちらが極楽", "どっちが極楽", "区別", "逆転", "逆", "ぎゃく", "落ちな", "落ちずに", "糸が切れな", "糸は切れな", "切れなか",
        "助かっ", "救われ", "引っこし", "引っ越", "ひっこし", "低い花", "皮肉", "ひにく", "風刺", "ふうし", "悲しまな", "悲しそうではな", "二度とやりませ", "6時間", "手をさしのべ", "手を差し伸べ"],
      keysEn: ["staircase", "stairs", "stair", "market", "thursday", "noisy", "noise", "empty", "gentleman", "this garden is ours", "ours", "residents", "resident",
        "send them back", "arrived", "counted", "three thousand", "3000", "3 000", "handrail", "chosen", "restful", "which place is which", "did not fall", "didn't fall",
        "not fall", "nobody fell", "test", "tested", "visitors", "low flower", "complain", "complained", "deserve", "improvement", "six hours", "6 hours",
        "reached down", "go down the stairs", "goes down the stairs", "went down the stairs", "goes down to enjoy"],
      askJa: "のぼってきた人々を見て、極楽の住人は何と言った？ さいごに、極楽と地獄はどうなった？ もとの話とちがう所を、1つ入れてみよう。",
      askEn: "極楽の住人は何と言った？ さいごに極楽と地獄はどうなった？ この巻に出てきた言葉を、1つ入れてみよう。"
    },

    /* ================= 準1級：1冊で完結（8段ぜんぶを読破すると開く） ================= */
    {
      id: "p1-1", grade: "p1", vol: 1,
      title: "The Office of Original Stories",
      titleJa: "原作保存局",
      words: [
        ["pheasant", "🐦", "キジ"], ["file a complaint", "📝", "苦情を申し立てる"], ["accompany", "🚶", "ついて行く、おともをする"],
        ["ogre", "👹", "鬼"], ["queue", "🧍‍♂️", "（順番を待つ）列"], ["corridor", "🚪", "ろうか"], ["bandit", "🦹", "山賊"],
        ["tamper with ～", "🛠️", "～を勝手にいじる"], ["alter", "✏️", "変える"], ["reverse", "🔄", "逆にする"], ["regulation", "📏", "規則"],
        ["interpretation", "🔍", "解釈"], ["inspect", "🧐", "検査する"], ["restore", "↩️", "もとにもどす"], ["sternly", "😠", "きびしい口調で"],
        ["recite", "🗣️", "声をそろえて言う、暗唱する"], ["scold", "💢", "しかる"], ["precise", "🎯", "正確な、細かい"], ["applaud", "👏", "拍手する"],
        ["absurdly", "🙃", "ばかげたことに"], ["visible effort", "😖", "見て分かるほどの努力"], ["occur to ～", "💡", "（考えが）～にうかぶ"],
        ["erase", "🧽", "消す"], ["drawer", "🗄️", "引き出し"], ["clerk", "🧑‍💼", "事務員、係員"]
      ],
      paras: [
        ["Ms. Hara had worked at the Office of Original Stories for twenty-two years. In all that time, she had never once been late, never lost a file, and never laughed at her desk. The Office existed to make sure that stories stayed exactly as they had always been. Peaches produced boys. Cranes flew away. Threads snapped. Ms. Hara regarded this as important work, and she was extremely good at it.",
         "ハラさんは、原作保存局に22年つとめてきました。そのあいだ、ただの一度も遅刻せず、書類を1枚もなくさず、机で笑ったこともありません。保存局は、物語が昔のままの形でありつづけるように見はるための役所です。桃からは男の子が生まれる。鶴は飛び去る。糸は切れる。ハラさんは、これを大切な仕事だと考えていましたし、その仕事が、たいへん得意でもありました。"],
        ["On Monday morning, a pheasant was waiting outside her door. \"I wish to file a complaint,\" it said. \"I have accompanied the Peach Boy to the Island of Ogres for nine hundred years. This spring, I was replaced, without notice, by a chicken. A chicken, madam. It cannot even fly.\" Behind the pheasant, a queue stretched down the corridor: a turtle, a crane with a suitcase, three bandits who had been turned into mountain guides against their will, and a tiger who said nothing but looked deeply hurt.",
         "月曜の朝、ハラさんの部屋の前で、キジが待っていました。「苦情を申し立てたい」とキジは言いました。「わたしは九百年のあいだ、桃太郎のおともをして鬼ヶ島へ行ってまいりました。それがこの春、何の知らせもなく、ニワトリと取りかえられたのです。ニワトリですぞ。飛ぶことさえできぬというのに。」キジのうしろには、ろうかのずっと先まで列ができていました。亀。スーツケースをさげた鶴。本人の気持ちにおかまいなく山の案内人にされてしまった、3人の山賊。そして、何も言わないけれど、ひどく傷ついた顔の虎。"],
        ["Ms. Hara took down every complaint in her neat handwriting. The case was clear. Someone had been tampering with the stories, altering settings, reversing events, and replacing endings. The regulations of the Office left no room for interpretation. Each altered story was to be inspected, stamped RESTORE, and returned to its original condition. She sharpened her pencil, packed her stamp, and set out.",
         "ハラさんは、苦情を1つ残らず、きちょうめんな字で書きとめました。事は明らかでした。何者かが物語を勝手にいじっているのです。設定を変え、出来事を逆にし、結末を取りかえている。保存局の規則に、解釈の余地はありません。変えられた物語は、1つずつ検査し、「復元」のスタンプをおして、もとの状態にもどすこと。ハラさんは、えんぴつをけずり、スタンプをかばんに入れて、出かけました。"],
        ["She began with the island. She expected to find ogres. Instead, she found a huge red-faced sailor who was teaching a boy to sing in a foreign language, while a wolf, an orangutan and a chicken argued about whose turn it was to row. Nobody was being defeated. \"Is everything in order here?\" she asked sternly. \"Better than that,\" said the boy. \"It's fun.\" She wrote this down. There was no box on her form for \"fun.\"",
         "さいしょに行ったのは、あの島です。鬼がいるものと思っていました。ところが、そこにいたのは、赤い顔をした大男の船乗りでした。船乗りは男の子に外国語の歌を教えていて、そのわきでは、オオカミとオランウータンとニワトリが、こぐのはだれの番かで言い争っています。退治されている者は、一人もいません。「ここは、万事とどこおりなく進んでいますか」と、ハラさんはきびしい口調でたずねました。「それより、もっといいよ」と男の子は言いました。「楽しいんだ。」ハラさんは、それを書きとめました。用紙には、「楽しい」と書きこむらんがありませんでした。"],
        ["It was the same everywhere. Under the sea, a class of fish recited, \"It is not food. It is a hook!\" and bowed to their teacher, who seemed to be twenty and eighty at the same time. In a snowy village, a crow was scolding two old people about the precise difference between black and very dark gray. A king came second to last in a race and was applauded. A wildcat handed her a towel and a price list.",
         "どこへ行っても、同じでした。海の底では、魚のクラスが「食べ物ではありません。つりばりです！」と声をそろえ、先生におじぎをしていました。その先生は、20歳にも80歳にも見えました。雪の村では、カラスが二人の年よりに、黒と、ごくこい灰色との細かなちがいについて、お説教をしていました。ある王様は、競走でびりから2番目になって、拍手をあびていました。山猫は、ハラさんにタオルと料金表を手わたしました。"],
        ["On the ground floor of a dead department store, a young man spent forty minutes helping her fail to choose a wig, and she left feeling, absurdly, that she had been listened to. In a park, an orange cat read her a poem and then asked, with visible effort, \"How was that?\" She said that the second line was weak. He thanked her. It seemed to cost him a great deal.",
         "つぶれたデパートの1階では、若い男が40分もつきあってくれたのに、ハラさんは、けっきょく、かつらを選べませんでした。それなのに、ばかげたことに、話をよく聞いてもらったという気持ちで店を出たのです。公園では、オレンジ色のねこが詩を読んで聞かせ、それから、見て分かるほどの努力をして、たずねました。「どうだった？」2行目が弱い、とハラさんは言いました。ねこは礼を言いました。それには、ずいぶん骨が折れたようでした。"],
        ["By the time she reached the long stone staircase through the clouds, Ms. Hara's form was covered with notes, and not one of them was the word RESTORE. Beside the bottom step, a spider was sitting on a very low flower. \"You are from the Office,\" said the spider. \"You have come to put everything back.\" \"That is the regulation.\" \"I see. Then I shall have to lower a thread again, and someone will have to fall.\" The spider looked at her with all eight eyes. \"I did not enjoy it the first time.\"",
         "雲の中の長い石段に着くころには、ハラさんの用紙は書きこみでいっぱいでした。けれども、「復元」の文字は、どこにもありません。いちばん下の段のそばで、クモが、とても低い花の上にすわっていました。「保存局の方ですね」とクモは言いました。「何もかも、もとにもどしにいらしたのでしょう。」「それが規則です。」「そうですか。では、わたくしはまた糸を下ろさねばなりませんし、だれかが落ちねばなりません。」クモは、8つの目をぜんぶ使って、ハラさんを見ました。「一度目も、楽しくはございませんでした。」"],
        ["Ms. Hara sat down on the bottom step, which she had never done in a public place. She thought of the pheasant, the turtle, the crane, and the silent tiger, whose complaints were entirely reasonable. Then she thought of something that had never occurred to her in twenty-two years. The originals had not been harmed. They were still on the shelf, exactly where they had always been. Nobody had erased a single line. Somebody had simply told the story again, differently, and the old one had gone on existing beside the new one.",
         "ハラさんは、いちばん下の段に腰を下ろしました。人前でそんなことをしたのは、初めてでした。キジのこと、亀のこと、鶴のこと、だまっていた虎のことを考えました。あの苦情は、どれも、まったくもっともです。それから、22年のあいだ一度も思いうかばなかったことを、考えました。原作は、傷つけられていないのです。いまも棚の、昔からの場所に、そのままあります。だれも、一行だって消してはいません。だれかが、同じ物語を、ちがうふうに、もう一度語っただけなのです。そして古いほうは、新しいほうのとなりで、ずっとありつづけていました。"],
        ["A story that is retold is not being destroyed. It is being answered. And only stories that are still alive get answers. She took out her stamp and looked at it for a while. Then she turned it over, and with a small knife, she carefully cut a new word into the other side.",
         "語り直される物語は、こわされているのではありません。返事をもらっているのです。そして、返事をもらえるのは、まだ生きている物語だけです。ハラさんはスタンプを取りだし、しばらく見つめていました。それから、うら返して、小さなナイフで、反対の面に新しい言葉を、ていねいにほりました。"],
        ["Back at the Office, she invited the pheasant in. \"Your complaint is accepted,\" she said. \"You have not been replaced. You are the original, and the original is not for changing. It is for coming back to. People will read about the chicken, and laugh, and then they will want to meet you again. That is how it has always worked.\" The pheasant thought about this and lifted its head a little. \"May I at least say that the chicken cannot fly?\" \"You may say it as often as you like. It is true.\"",
         "保存局にもどると、ハラさんはキジを部屋に通しました。「苦情は、受けつけました」とハラさんは言いました。「あなたは、取りかえられてはいません。あなたは原作です。原作は、変えるためのものではありません。もどってくるための場所です。人々はニワトリの話を読んで、笑って、そのあと、もう一度あなたに会いたくなる。昔から、ずっとそうやって回ってきたのです。」キジはしばらく考え、少しだけ頭を上げました。「せめて、ニワトリは飛べない、と言ってもよろしいか。」「お好きなだけ、どうぞ。事実ですから。」"],
        ["That night, alone in the Office, she opened the drawer where the staff files were kept and found her own. It was very thin. It said: \"Hara. Clerk. Never late. Never laughs. Ending: unchanged.\" She read it twice. Then she picked up her stamp, breathed on it, and brought it down on her own file. The new word was RETOLD. The next morning, for the first time in twenty-two years, Ms. Hara was late. She had taken a different road, just to see what would happen.",
         "その夜、だれもいない保存局で、ハラさんは職員の書類が入った引き出しを開け、自分の書類を見つけました。とても、うすいものでした。こう書いてあります。「ハラ。係員。遅刻なし。笑わない。結末：変更なし。」ハラさんは、それを2回読みました。それからスタンプを取り、息をはきかけて、自分の書類の上におしました。新しい言葉は、「語り直しずみ」でした。次の朝、ハラさんは、22年で初めて遅刻しました。いつもとちがう道を通ってみたのです。どうなるか、ためしてみたくて。"]
      ],
      keysJa: ["ハラさん", "原作保存局", "保存局", "役所", "雉", "苦情", "くじょう", "クレーム", "ニワトリ", "鶏", "スタンプ", "はんこ", "ハンコ", "判子", "もとにもど", "元にもど", "元に戻", "もとに戻", "復元", "原作",
        "オリジナル", "語り直", "語りなお", "書きかえ", "書き換え", "作り直", "作りなお", "返事", "生きている", "生きてい", "棚", "遅刻", "ちこく", "笑わな", "規則", "きそく", "決まり", "ルール", "書類", "ファイル", "用紙",
        "結末", "石段", "階段", "蜘蛛", "こわがりのクモ", "クモが", "クモに", "柿太郎", "カラス", "山猫", "王様", "猫", "ねこ", "かつら", "魚", "つりばり", "船乗り", "虎", "亀", "鶴", "山賊", "ちがう道", "違う道",
        "別の道", "今までの本", "これまでの本", "今までの話", "これまでの話", "ほかの本", "他の本", "登場人物", "キャラ", "全部の本", "24冊", "読んできた", "出てきて", "再会", "なつかし", "懐かし", "飛べな", "22年", "変わっ",
        "変え", "消して", "消されて", "傷つけ", "となり", "まじめ", "真面目", "キジが", "キジの", "キジは", "キジに", "キジも"],
      keysEn: ["hara", "office", "pheasant", "complaint", "complain", "chicken", "stamp", "restore", "original", "retold", "retell", "file", "regulation", "rule",
        "shelf", "answered", "alive", "spider", "staircase", "turtle", "crane", "tiger", "wig", "cat", "crow", "king", "wildcat", "sailor", "fish", "form",
        "pencil", "clerk", "different road", "changed", "change", "ending", "replaced", "poem", "thread", "characters", "other books", "twenty two years", "22 years",
        "was late", "is late", "never laughs", "never laughed"],
      askJa: "ハラさんは、どんな仕事をしていた？ だれに会った？ さいごに、どうした？ 話に出てきたことを、1つ入れてみよう。",
      askEn: "ハラさんはどんな人？ だれに会った？ この本に出てきた人や言葉を、1つ入れてみよう。"
    },

    /* ================= 1級：1冊で完結（準1級を読破すると開く） ================= */
    {
      id: "1-1", grade: "1", vol: 1,
      title: "Endings Mended",
      titleJa: "結末なおします",
      words: [
        ["mend", "🪡", "直す、つくろう"], ["dilapidated", "🏚️", "おんぼろの"], ["locksmith", "🔑", "かぎ屋"],
        ["brass plate", "🪧", "真ちゅうの札"], ["proprietor", "🧑‍💼", "店主"], ["clientele", "👥", "客すじ"], ["verdict", "⚖️", "判決"],
        ["indignant", "😤", "ふんがいした"], ["meticulous", "🔬", "きちょうめんな"], ["inflexible", "📏", "曲げられない"],
        ["come apart at the seams", "🧵", "ぬい目からほどける、ぼろが出る"], ["grievance", "🗯️", "言い分、不満"], ["stamina", "🏃", "ねばり、持久力"],
        ["trade", "🛠️", "商売、職"], ["persimmon", "🟠", "柿"], ["unperturbed", "😌", "平然とした"],
        ["be obliged to ～", "⛓️", "～せざるをえない"], ["exasperated", "😫", "もどかしくて、いらだった"], ["drizzle", "🌧️", "霧雨（が降る）"],
        ["threshold", "🚪", "しきい、入口"], ["relinquish", "🤲", "手ばなす"], ["scrutinize", "🔎", "じっと調べる"],
        ["plausible", "🤔", "筋の通った"], ["conspicuous", "💡", "はっきり目につく"], ["futile", "🕳️", "むだな"],
        ["resilient", "🌱", "しぶとい、立ち直る力がある"], ["tentative", "🫣", "ためらいがちな"], ["shield", "🛡️", "かくす、かばう"]
      ],
      paras: [
        ["In a dilapidated alley behind the station, wedged between a locksmith and a shop that sold nothing but buttons, there was a door with a small brass plate: ENDINGS MENDED. No further explanation was offered, and the proprietor, a woman named Sayo, felt that none was required. The people who needed her found her. They always arrived in the same way: reluctantly, and carrying a story they could no longer bear to finish.",
         "駅のうらの、おんぼろな路地に、かぎ屋と、ボタンしか売っていない店とにはさまれて、1枚のドアがありました。小さな真ちゅうの札には、「結末なおします」とあります。それ以上の説明はなく、店主のサヨという女の人も、説明がいるとは思っていませんでした。サヨを必要とする人は、ちゃんとこの店を見つけるのです。そういう人は、いつも同じようにやって来ました。気が進まない様子で、もうさいごまで読むにたえなくなった物語をかかえて。"],
        ["Her clientele was varied. A retired judge wanted the grasshopper, who had sung all summer, to survive the winter; he had sentenced enough people, he said, and was tired of verdicts. A young woman about to be married could not forgive a prince who was able to recognize the love of his life only by her shoe size. A small girl arrived indignant on behalf of the wolf, who, in her considered opinion, had merely been hungry.",
         "客は、さまざまでした。引退した裁判官は、夏じゅう歌っていたキリギリスに冬をこさせてやりたい、と言いました。人を裁くのは、もうじゅうぶんやった、判決にはあきあきした、と。結婚をひかえた若い女の人は、一生の恋人をくつのサイズでしか見分けられない王子が、どうしてもゆるせませんでした。小さな女の子は、オオカミの代わりにふんがいしてやって来ました。よくよく考えたすえの意見によれば、オオカミは、おなかがすいていただけなのです。"],
        ["Sayo's method was meticulous, and she had one inflexible rule. She never altered what had happened. \"That would be lying,\" she told her customers, \"and lies come apart at the seams.\" Instead, she moved the place where the story stopped. An ending, she explained, is not a wall. It is merely the point at which the teller grew tired. Carry on a little further, and the grasshopper is discovered giving music lessons to the ants' children, who have been bored to tears by their parents. Tell it from the other side, and the wolf turns out to have a grievance of his own. She did not consider this cheating. She considered it stamina.",
         "サヨの仕事ぶりは、きちょうめんでした。そして、曲げられない決まりが1つありました。起きたことは、けっして変えないのです。「それでは、うそになります」と、サヨは客に言いました。「うそは、ぬい目からほどけてしまいますから。」その代わりに、サヨは、物語が止まる場所を動かしました。結末は壁ではありません、とサヨは説明します。語り手がつかれた地点、というだけのことです。もう少し先まで行ってみれば、キリギリスは、アリの子どもたちに音楽を教えています。子どもたちは、親にうんざりしていたのです。反対がわから語れば、オオカミにはオオカミの言い分があったことが分かります。サヨは、これを、ずるだとは考えていませんでした。ねばりだと考えていました。"],
        ["She had learned the trade from her grandmother, though her grandmother would have been astonished to hear it called a trade. Every night of Sayo's childhood, the old woman had told her the same story of the boy who was born from a peach, and every night she had changed precisely one thing. One night the dog was a wolf. One night the dumplings were dreadful. And one night, Sayo remembered with perfect clarity, what came floating down the river was not a peach at all, but a persimmon.",
         "この商売を、サヨは祖母から習いました。もっとも、商売と呼ばれていると知ったら、祖母は仰天したでしょう。サヨが子どものころ、祖母は毎晩、桃から生まれた男の子の同じ話をしてくれました。そして毎晩、きっかり1つだけ、どこかを変えたのです。ある晩は、犬がオオカミでした。ある晩は、だんごが、ひどい味でした。そしてある晩、サヨは今でもはっきり覚えていますが、川を流れてきたのは、桃ではなく、柿だったのです。"],
        ["\"That's wrong!\" the six-year-old Sayo had protested, sitting bolt upright. \"Wrong?\" Her grandmother looked mildly offended. \"It is not wrong. It is merely the first time.\" Then she had gone on, quite unperturbed, and the story, deprived of its peach, had been obliged to become a different story altogether. Sayo had lain awake for an hour afterwards, exasperated and thrilled, wondering what the persimmon boy would do next.",
         "「ちがうよ！」と、6歳のサヨは、がばっと起き上がって言いました。「ちがう？」祖母は、少し心外そうな顔をしました。「ちがってなんかいないよ。初めて、というだけさ。」そして、平然と先をつづけました。桃を取り上げられた物語は、まるごと別の物語になるしかありませんでした。そのあとサヨは、1時間も眠れませんでした。もどかしくて、わくわくして、柿の男の子は次にどうするんだろう、と考えつづけていたのです。"],
        ["On a drizzling evening in November, as she was about to lock up, a boy of about ten appeared on the threshold. He was holding a notebook against his chest as though it might attempt to escape. \"I want an ending fixed,\" he said. She held out her hand. He hesitated, and then relinquished it. Sayo opened the notebook and turned the pages, one after another. Every one of them was blank.",
         "11月の、霧雨の夕方のことです。サヨが店を閉めようとしていると、10歳くらいの男の子が、入口に立っていました。ノートを、にげだしでもするかのように、胸におしつけてかかえています。「結末を、直してほしいんです」と男の子は言いました。サヨは手をさしだしました。男の子はためらい、それから、ノートを手ばなしました。サヨはノートを開き、1ページ、また1ページとめくりました。どのページも、白紙でした。"],
        ["\"There is nothing here,\" she said. \"I know.\" \"I cannot mend what has not been made.\" \"I know that, too.\" He scrutinized his shoes. \"But I can't start. Whenever I think of a story, I can already see how it ends, and it's always bad. It's boring, or it's stupid, or it's the same as somebody else's. So I thought, if you could fix the ending first, then I could write the rest.\"",
         "「何も書いてありませんよ」とサヨは言いました。「知ってます。」「まだ作られていないものは、直せません。」「それも、知ってます。」男の子は、自分のくつを、じっと見つめました。「でも、書きはじめられないんです。お話を思いつくと、もう、どう終わるかが見えちゃって、それがいつも、だめなんです。つまらないか、ばかみたいか、だれかのと同じか。だから、先に結末を直してもらえたら、のこりが書けるかなって思って。」"],
        ["It was, Sayo had to admit, a perfectly plausible request. It was also the only job in thirty years that she had no idea how to do. And as she stood there holding the empty notebook, a rather conspicuous fact presented itself to her. She had spent her entire life at the far end of other people's stories. She had mended thousands of endings. She had never once written a first line. She had always told herself that she lacked the time. The truth, she now suspected, was that she and the boy suffered from exactly the same complaint.",
         "まったく筋の通ったたのみだ、とサヨはみとめないわけにいきませんでした。そして、30年のあいだで、どうやればいいのか見当もつかない、ただ1つの仕事でもありました。空っぽのノートを持って立っているうちに、あるはっきりした事実が、サヨの目の前にあらわれました。自分は一生、他人の物語のいちばんはしっこで過ごしてきたのです。直した結末は、何千にもなります。けれども、さいしょの1行を書いたことは、ただの一度もありません。時間がないのだ、と、いつも自分に言い聞かせてきました。ほんとうは、自分もこの子も、まったく同じ病にかかっているのではないか。サヨは今、そううたがっていました。"],
        ["She made tea, because it gave her hands something to do. Then she told him about the persimmon. \"My grandmother never invented anything,\" she said. \"She would have thought it futile to try. She simply took a story that everybody knew and changed one small thing. Then she sat back and watched what the story did about it. The story does most of the work, you see. It is extremely resilient. You only have to give it a push.\" \"What if it goes wrong?\" \"It will certainly go wrong,\" said Sayo. \"Things that have gone wrong are my speciality. Bring it back when it does.\"",
         "サヨは、お茶をいれました。手を動かしていられるからです。それから、柿の話をしました。「祖母は、何ひとつ、新しく作りだしはしませんでした」とサヨは言いました。「そんなことは、やるだけむだだと思ったでしょうね。みんなが知っている話を持ってきて、小さなことを1つ変えた。それだけです。あとは、ゆったりすわって、物語がそれをどうするか、ながめていました。たいていの仕事は、物語のほうがやってくれるんですよ。物語というのは、おそろしくしぶといものです。ひとおし、してやればいいだけ。」「もし、失敗したら？」「まちがいなく、失敗します」とサヨは言いました。「失敗したものは、わたしの専門です。そうなったら、持っていらっしゃい。」"],
        ["The boy thought for a long time. Then he took her pencil and wrote one tentative line at the top of the first page, shielding it with his arm. He did not show it to her, and she did not ask. When he left, he was carrying the notebook in one hand, loosely, like something that was no longer trying to get away.",
         "男の子は、長いあいだ考えていました。それからサヨのえんぴつを取り、さいしょのページのいちばん上に、ためらいがちに1行、うででかくしながら書きました。サヨには見せませんでしたし、サヨも、見せてとは言いませんでした。帰っていくとき、男の子はノートを片手に、ゆるく持っていました。もう、にげだそうとはしないものを持つように。"],
        ["Sayo did not lock up. She opened the bottom drawer of her desk and took out a notebook that she had bought eleven years earlier and never used. She went out into the drizzle with a piece of chalk, and beneath the brass plate that said ENDINGS MENDED, she added, in smaller and somewhat less confident letters: BEGINNINGS ATTEMPTED. Then she came back in, sat down, and wrote a first line of her own.",
         "サヨは、店を閉めませんでした。机のいちばん下の引き出しを開け、11年前に買ったきり一度も使っていないノートを取りだしました。それから、チョークを1本持って霧雨の中へ出ていき、「結末なおします」という真ちゅうの札の下に、もっと小さな、少し自信のなさそうな字で、書きたしました。「書きだし、ためしています」。そして中にもどり、腰を下ろして、自分のさいしょの1行を書きました。"],
        ["What she wrote is not recorded here. The rest of this page has been left blank. It is not a mistake.",
         "サヨが何と書いたかは、ここには記されていません。このページののこりは、白紙のままにしてあります。まちがいでは、ありません。"]
      ],
      keysJa: ["結末", "けつまつ", "エンディング", "終わり方", "直す店", "なおす店", "直し屋", "なおし屋", "直してもら", "直してほし", "店主", "白紙", "空白", "空っぽ", "何も書いて", "なにも書いて", "ノート", "少年", "男の子", "祖母",
        "おばあさん", "おばあちゃん", "柿", "桃", "一行", "1行", "書き出し", "書きだし", "書きはじめ", "書き始め", "書けな", "始められな", "はじめられな", "札", "看板", "チョーク", "キリギリス", "オオカミ", "狼", "裁判官",
        "王子", "くつのサイズ", "靴のサイズ", "1つだけ変え", "一つだけ変え", "ひとつだけ変え", "1つ変え", "一つ変え", "小さなことを", "語り手", "つかれた地点", "疲れた地点", "壁ではな", "止まる場所", "先まで", "反対がわ", "反対側",
        "言い分", "ねばり", "うそ", "嘘", "失敗", "しっぱい", "専門", "お茶", "引き出し", "11年", "十一年", "30年", "三十年", "同じ病", "同じ悩み", "同じなやみ", "自分も書", "自分で書", "わたしも書", "私も書",
        "ぼくも書", "僕も書", "書いてみ", "書く番", "続きを", "つづきを", "見せなか", "何と書いたか", "何を書いたか", "しぶとい", "ひとおし", "一押し", "初めてというだけ", "柿太郎", "サヨさん", "サヨは", "サヨが", "サヨの",
        "サヨも", "サヨに"],
      keysEn: ["ending", "endings", "mend", "mended", "mending", "fix", "fixed", "sayo", "blank", "empty", "notebook", "boy", "grandmother", "persimmon", "peach",
        "first line", "beginning", "beginnings", "write", "wrote", "written", "writing", "chalk", "brass plate", "shop", "grasshopper", "wolf", "judge",
        "prince", "shoe", "tea", "one small thing", "one thing", "changed one", "teller", "wall", "stamina", "first time", "drawer", "pencil", "lying",
        "lies", "resilient", "kakitaro", "my own", "blank page", "blank pages", "first page"],
      askJa: "サヨはどんな仕事をしていた？ 男の子は何を持ってきた？ さいごにサヨは何をした？ 話に出てきたことを、1つ入れてみよう。",
      askEn: "サヨはどんな仕事をしていた？ 男の子のノートには何が書いてあった？ この本に出てきた言葉を、1つ入れてみよう。"
    }
  ];
});
