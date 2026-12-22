/* kaiwa/bamen_data.js ─ AI会話「場面で会話」の場面カード（2026-12-22 先生の依頼）
 *
 * ここはデータだけ。プロンプトの組み立て・記録の読み取りは kaiwa.js（pBamen / parseResult）、表現集は hyogen.js。
 * カードを足す・直すときは、このファイルだけを直して `node tools/check_kaiwa_scenes.mjs` を通す。
 *
 * ■ レベル（4段。学年と英検の級を1本のはしごにした）
 *   L1＝中1・英検5級めやす ／ L2＝中2・4級めやす ／ L3＝中3・3級めやす ／ L4＝準2級めやす
 *   英検の公式の目安は 5級＝中学初級、4級＝中学中級、3級＝中学卒業、準2級＝高校中級 程度（eiken.or.jp）。
 *   学年ごとの文法と、教科書の単元との対応は確かめていない（リポジトリに単元表が無い）。
 *   そのため、レベルのちがいは「文法の一覧」ではなく「AIの話し方」と「ミッションの重さ」で付けてある。
 *
 * ■ 場面の種類（KINDS）
 *   学習指導要領（平成29年告示）解説 外国語編の「言語の使用場面の例」から：
 *     家庭での生活・学校での学習や活動・地域の行事 ／ 自己紹介・買物・食事・道案内・旅行・電話での対応
 *   「手紙や電子メールのやり取り」は声の会話に合わないので、かわりに「ビデオ通話で近況」を入れた。
 *
 * ■ 言語の働き（f）… 同じ解説の「言語の働きの例」の5つ
 *   en＝コミュニケーションを円滑にする ／ ki＝気持ちを伝える ／ jo＝事実・情報を伝える ／ ka＝考えや意図を伝える ／ un＝相手の行動を促す
 *
 * ■ カード1枚
 *   id     記録に残る名前（変えない。変えると、前の記録とつながらなくなる）
 *   lv     レベル ／ kind 場面の種類 ／ f 言語の働き
 *   ja     生徒に見せる題
 *   ai     AIの役（英語。"You are ..." の続き）
 *   me     生徒の役（英語。"I am ..." の続き）
 *   scene  AIに伝える場面の説明（英語）
 *   twist  とちゅうで起きること（英語。L3・L4。AIが持ち出す。生徒の画面には中身を出さない）
 *   ms     ミッション 2〜3個。[日本語（生徒に見せる）, 英語（AIに伝える）]
 *   first  AIの最初の一言
 *   ph     使える表現。[英語, 日本語]。表現集と「やり方」に出す
 *
 * ミッションは、どんな言い方でも通じれば ○（カタカナ英語で届いても ○）。勝ち負けは付けない。
 */
(function () {
  "use strict";
  var LEVELS = {
    L1: { ja: "L1（中1・英検5級めやす）", hint: "AIが短い文でリードします。つまったら、2つからえらべるように聞いてくれます。", ai: [
      "・Use very short, easy sentences that a first-year junior high school student in Japan knows.",
      "・1 or 2 sentences at a time.",
      "・Lead the talk. Ask one easy question at a time.",
      "・If I stop or cannot answer, offer two choices (for example: \"**Small** or **large**?\")."] },
    L2: { ja: "L2（中2・英検4級めやす）", hint: "AIは質問もしますが、ときどき待ちます。自分からも質問しよう。", ai: [
      "・Use easy sentences that a second-year junior high school student in Japan knows.",
      "・2 sentences at a time.",
      "・Ask simple questions with what, when, where, how.",
      "・Sometimes just answer and stop, so that I have to ask the next question."] },
    L3: { ja: "L3（中3・英検3級めやす）", hint: "とちゅうで、こまったことが1つ起きます。どうするかを英語で伝えよう。", ai: [
      "・Use natural but simple English that a third-year junior high school student in Japan knows.",
      "・2 or 3 sentences at a time.",
      "・Do not lead me. Let me explain what I want.",
      "・If my answer is very short, ask \"Why?\" or \"Tell me more.\" once."] },
    L4: { ja: "L4（英検準2級めやす）", hint: "AIは意見と理由を聞いてきます。理由を2つ言えるように用意しよう。", ai: [
      "・Use natural English at about EIKEN Grade Pre-2 level.",
      "・2 or 3 sentences at a time.",
      "・Ask for my opinion and my reasons.",
      "・Once in the talk, politely give a different view or point out a problem, and let me answer it."] }
  };
  var LEVEL_ORDER = ["L1", "L2", "L3", "L4"];

  var KINDS = {
    jiko: "自己紹介", katei: "家庭", gakko: "学校", chiiki: "地域の行事", kaimono: "買物",
    shokuji: "食事", michi: "道案内", ryoko: "旅行", denwa: "電話", video: "ビデオ通話で近況"
  };
  var KIND_ORDER = ["jiko", "katei", "gakko", "chiiki", "kaimono", "shokuji", "michi", "ryoko", "denwa", "video"];
  var FUNCS = { en: "コミュニケーションを円滑にする", ki: "気持ちを伝える", jo: "事実・情報を伝える", ka: "考えや意図を伝える", un: "相手の行動を促す" };

  var CARDS = [
    /* ================= L1 ================= */
    { id: "L1-jiko", lv: "L1", kind: "jiko", f: ["en", "jo", "un"], ja: "新しいALTにはじめて会う",
      ai: "a new ALT (assistant language teacher) at my junior high school in Japan. Today is your first day",
      me: "a student who meets you in the hallway",
      scene: "We meet for the first time. Give yourself a name and a home country, and stick to them.",
      ms: [["自分の名前を言う", "tell you my name"], ["好きなものを1つ言う", "say one thing I like"], ["先生に質問を1つする", "ask you one question"]],
      first: "Hello! I'm the new ALT. Nice to meet you. What's your name?",
      ph: [["My name is ～.", "わたしの名前は〜です"], ["Nice to meet you.", "はじめまして"], ["I like music.", "音楽が好きです"],
        ["Where are you from?", "どこの出身ですか"], ["Do you like Japanese food?", "日本の食べ物は好きですか"]] },
    { id: "L1-gakko", lv: "L1", kind: "gakko", f: ["jo", "ka", "un"], ja: "留学生に好きな教科を教える",
      ai: "an exchange student who came to my class this week",
      me: "your classmate",
      scene: "We are talking in the classroom during the break. You want to know about subjects at this school.",
      ms: [["好きな教科を言う", "say a subject I like"], ["相手の好きな教科をたずねる", "ask you what subject you like"], ["教科について一言そえる（It's fun. など）", "say one more thing about a subject (for example, \"It's fun.\")"]],
      first: "Hi! I'm new here. What subject do you like?",
      ph: [["I like P.E.", "体育が好きです"], ["What subject do you like?", "何の教科が好き？"], ["It's fun.", "楽しいよ"],
        ["Math is difficult.", "数学はむずかしい"], ["Me too.", "わたしも"]] },
    { id: "L1-kaimono", lv: "L1", kind: "kaimono", f: ["un", "jo", "ki"], ja: "文房具店でペンを買う",
      ai: "a clerk at a stationery shop",
      me: "a customer",
      scene: "You sell pens in many colors. Use easy prices like 2 dollars. Ask me what color I want.",
      ms: [["ほしい物を言う", "say what I want to buy"], ["色を言う", "say the color I want"], ["ねだんをたずねる", "ask the price"]],
      first: "Hello! May I help you?",
      ph: [["I want a pen.", "ペンがほしいです"], ["Do you have a blue pen?", "青いペンはありますか"], ["How much is it?", "いくらですか"],
        ["I'll take it.", "それをください"], ["Thank you.", "ありがとう"]] },
    { id: "L1-shokuji", lv: "L1", kind: "shokuji", f: ["un", "jo", "ki"], ja: "ハンバーガー店で注文する",
      ai: "a clerk at a hamburger shop",
      me: "a customer",
      scene: "Take my order. Ask \"Anything to drink?\" and then ask what size.",
      ms: [["食べ物を1つ注文する", "order one food"], ["飲み物の大きさを言う", "say the size of a drink"], ["お礼を言う", "say thank you"]],
      first: "Hello! Can I help you?",
      ph: [["Can I have a hamburger?", "ハンバーガーを1つください"], ["Orange juice, please.", "オレンジジュースをお願いします"], ["Small, please.", "小さいのをお願いします"],
        ["How much is it?", "いくらですか"], ["Thank you.", "ありがとう"]] },
    { id: "L1-michi", lv: "L1", kind: "michi", f: ["jo", "un", "ki"], ja: "学校の中で保健室の場所を教える",
      ai: "a new exchange student at my school. You are lost in the school building",
      me: "a student of this school",
      scene: "You are looking for the nurse's office. You do not know this school, so accept any directions I give.",
      ms: [["保健室が何階にあるかを言う", "tell you which floor the nurse's office is on"], ["行き方を1つ言う（Go straight. など）", "give you one direction (for example, \"Go straight.\")"], ["お礼を言われたら返事をする", "answer when you say thank you"]],
      first: "Excuse me. Where is the nurse's office?",
      ph: [["It's on the first floor.", "1階にあります"], ["Go straight.", "まっすぐ行って"], ["Turn left.", "左にまがって"],
        ["It's next to the teachers' room.", "職員室のとなりです"], ["You're welcome.", "どういたしまして"]] },
    { id: "L1-denwa", lv: "L1", kind: "denwa", f: ["un", "jo", "en"], ja: "友だちを電話で遊びにさそう",
      ai: "my friend, an exchange student in my class. You are answering the phone at home",
      me: "your friend, calling you",
      scene: "You are free this weekend. Say yes when I invite you, and ask what time or where.",
      ms: [["自分がだれかを言う", "say who is calling"], ["遊びにさそう", "invite you to do something together"], ["時間か場所を言う", "tell you a time or a place"]],
      first: "Hello?",
      ph: [["Hello. This is ～.", "もしもし。〜です"], ["Are you free on Sunday?", "日曜日はひま？"], ["Let's play soccer.", "サッカーをしよう"],
        ["How about two o'clock?", "2時はどう？"], ["See you then.", "じゃあ、そのときに"]] },

    /* ================= L2 ================= */
    { id: "L2-katei", lv: "L2", kind: "katei", f: ["ka", "un", "jo"], ja: "家の手伝いの分担を決める",
      ai: "an exchange student who is staying with my family for a month",
      me: "a member of your host family, the same age as you",
      scene: "We have to help at home this weekend: washing the dishes, cleaning the bath, and taking out the trash. We decide who does what.",
      ms: [["自分がやる手伝いを1つ言う", "say one chore I will do"], ["相手に手伝いを1つたのむ", "ask you to do one chore"], ["いつやるかを決める", "decide when we will do it"]],
      first: "We have to help at home this weekend. What will you do?",
      ph: [["I'll wash the dishes.", "わたしが皿をあらうよ"], ["Can you clean the bath?", "おふろをそうじしてくれる？"], ["Let's do it on Saturday morning.", "土曜日の朝にやろう"],
        ["I have to practice soccer on Sunday.", "日曜日はサッカーの練習をしなければならない"], ["Thank you for your help.", "手伝ってくれてありがとう"]] },
    { id: "L2-chiiki", lv: "L2", kind: "chiiki", f: ["jo", "un", "ki"], ja: "祭りの日時と行き方を伝える",
      ai: "an exchange student in my class. You heard that there is a festival in my town",
      me: "your classmate, who lives in this town",
      scene: "You want to go to the festival. You do not know this town, so accept any day, place and way to get there that I say.",
      ms: [["祭りがいつあるかを言う", "tell you when the festival is"], ["どこであるか、または行き方を言う", "tell you where it is or how to get there"], ["いっしょに行こうとさそう", "invite you to go together"]],
      first: "I heard there is a festival in this town. When is it?",
      ph: [["It's on Saturday night.", "土曜日の夜だよ"], ["It's at the shrine near the station.", "駅の近くの神社であるよ"], ["We can go there by bike.", "自転車で行けるよ"],
        ["You can eat yakisoba there.", "そこで焼きそばが食べられるよ"], ["Let's go together.", "いっしょに行こう"]] },
    { id: "L2-kaimono", lv: "L2", kind: "kaimono", f: ["un", "jo", "ka"], ja: "服の店でサイズを変えてもらう",
      ai: "a clerk at a clothes shop",
      me: "a customer",
      scene: "The first one you show me is the wrong size for me. You have other sizes. At the end, ask if I will buy it.",
      ms: [["ほしい服を言う", "say what clothes I am looking for"], ["ちがうサイズをたのむ", "ask for a different size"], ["買うかどうかを言う", "say if I will buy it or not"]],
      first: "Hello! Are you looking for something?",
      ph: [["I'm looking for a T-shirt.", "Tシャツをさがしています"], ["This is too big.", "これは大きすぎます"], ["Do you have a smaller one?", "もっと小さいのはありますか"],
        ["Can I try it on?", "着てみてもいいですか"], ["I'll take this one.", "これにします"]] },
    { id: "L2-michi", lv: "L2", kind: "michi", f: ["jo", "un", "en"], ja: "駅までの道を教える",
      ai: "a tourist from abroad, on a street in my town",
      me: "a student who lives in this town",
      scene: "You want to walk to the station. You do not know this town, so accept any directions I give. Ask how long it takes.",
      ms: [["行き方を2つ以上言う", "give you two or more directions"], ["目印を1つ言う", "tell you one landmark"], ["どのくらいかかるかを言う", "tell you how long it takes"]],
      first: "Excuse me. How can I get to the station?",
      ph: [["Go straight for two blocks.", "2ブロックまっすぐ行ってください"], ["Turn right at the bank.", "銀行で右にまがってください"], ["You'll see it on your left.", "左に見えます"],
        ["It's near the post office.", "郵便局の近くです"], ["It takes about ten minutes.", "10分くらいかかります"]] },
    { id: "L2-ryoko", lv: "L2", kind: "ryoko", f: ["un", "jo", "ki"], ja: "ホテルで朝食の時間をたずねる",
      ai: "a front desk clerk at a hotel",
      me: "a guest, traveling with my family",
      scene: "Decide the breakfast time and place yourself and answer my questions. Do not tell me everything at once. Wait for my questions.",
      ms: [["朝食の時間をたずねる", "ask what time breakfast is"], ["朝食の場所をたずねる", "ask where breakfast is"], ["もう1つ質問をする（Wi-Fi、チェックアウトの時間 など）", "ask one more question (Wi-Fi, check-out time, and so on)"]],
      first: "Good evening. How can I help you?",
      ph: [["What time is breakfast?", "朝食は何時ですか"], ["Where can I have breakfast?", "朝食はどこで食べられますか"], ["Do you have Wi-Fi?", "Wi-Fiはありますか"],
        ["What time is check-out?", "チェックアウトは何時ですか"], ["Thank you very much.", "どうもありがとうございます"]] },
    { id: "L2-video", lv: "L2", kind: "video", f: ["ka", "jo", "un"], ja: "冬休みの予定を話す",
      ai: "a friend of mine, the same age, who lives in another country. We are on a video call",
      me: "your friend in Japan",
      scene: "Winter vacation starts soon. Have your own plan, and tell me about it when I ask.",
      ms: [["冬休みにすることを1つ言う", "tell you one thing I am going to do in winter vacation"], ["理由か、くわしいことを1つ足す", "add a reason or one more detail"], ["相手の予定をたずねる", "ask about your plans"]],
      first: "Hi! Winter vacation is coming. What are you going to do?",
      ph: [["I'm going to visit my grandparents.", "祖父母の家に行くつもりです"], ["I will eat osechi.", "おせちを食べます"], ["Because I like skiing.", "スキーが好きだからです"],
        ["How about you?", "あなたはどう？"], ["Sounds fun!", "楽しそう！"]] },

    /* ================= L3 ================= */
    { id: "L3-jiko", lv: "L3", kind: "jiko", f: ["jo", "ka", "un"], ja: "ホームステイ先の家族にあいさつする",
      ai: "a host parent in another country. I have just arrived at your house for a two-week homestay",
      me: "a Japanese student who will stay with your family",
      scene: "Welcome me warmly. Ask about me and what I want to do during my stay.",
      twist: "Tell me that your family eats dinner together at seven every night, and ask me if I can help set the table tonight.",
      ms: [["自己紹介をする（名前と、自分のことを1つ）", "introduce myself (my name and one thing about me)"], ["滞在中にしたいことを言う", "say what I want to do during my stay"], ["家の決まりについて質問を1つする", "ask one question about your house rules (meals, bath, Wi-Fi, and so on)"]],
      first: "Welcome! Please come in. You must be tired. How was your trip?",
      ph: [["Thank you for having me.", "むかえてくださってありがとうございます"], ["I'm interested in cooking.", "料理に興味があります"], ["I want to try many things here.", "ここでたくさんのことをやってみたいです"],
        ["What time should I get up?", "何時に起きればいいですか"], ["Sure. I'll help you.", "もちろんです。手伝います"]] },
    { id: "L3-gakko", lv: "L3", kind: "gakko", f: ["ka", "un", "en"], ja: "文化祭の出し物を相談して決める",
      ai: "an exchange student in my class. You and I are on the school festival committee",
      me: "your classmate on the committee",
      scene: "We have to decide what our class will do at the school festival. Listen to my idea first.",
      twist: "After I give an idea, tell me that we have very little money and only two weeks to prepare, and ask what we should do.",
      ms: [["出し物の案を1つ出す", "suggest one idea for our class"], ["その理由を言う", "give a reason for my idea"], ["お金や時間の問題に、答えか別の案を出す", "answer the problem of money or time with a solution or another idea"]],
      first: "We need to decide our class event for the school festival. Do you have any ideas?",
      ph: [["How about a haunted house?", "おばけやしきはどう？"], ["I think it will be fun for everyone.", "みんなが楽しめると思う"], ["We can use cardboard boxes.", "だんボール箱を使えるよ"],
        ["Then, how about a quiz show?", "それなら、クイズ大会はどう？"], ["Let's ask our classmates.", "クラスのみんなに聞いてみよう"]] },
    { id: "L3-shokuji", lv: "L3", kind: "shokuji", f: ["ki", "jo", "un"], ja: "注文とちがう料理が来たと伝える",
      ai: "a server at a restaurant",
      me: "a customer",
      scene: "You have just brought me a dish, but it is NOT what I ordered. You do not know that yet. I decide what the two dishes are.",
      twist: "When I tell you the dish is wrong, apologize. Then say the kitchen is very busy and a new dish will take about fifteen minutes. Ask what I would like to do.",
      ms: [["ちがう料理が来たと伝える", "tell you that this is not what I ordered"], ["自分が注文したものを言う", "say what I ordered"], ["どうするかをえらんで伝える（待つ／そのまま食べる など）", "choose what to do and tell you (wait, or eat this one, and so on)"]],
      first: "Here you are. Enjoy your meal!",
      ph: [["Excuse me.", "すみません"], ["This is not my order.", "これは注文したものとちがいます"], ["I ordered spaghetti, not pizza.", "ピザではなく、スパゲッティを注文しました"],
        ["I'll wait.", "待ちます"], ["That's OK. I'll have this one.", "だいじょうぶです。これを食べます"]] },
    { id: "L3-ryoko", lv: "L3", kind: "ryoko", f: ["jo", "un", "ka"], ja: "駅で忘れ物をしたと伝える",
      ai: "a staff member at the lost and found office of a station",
      me: "a traveler who left something on a train",
      scene: "Ask me what I lost, what it looks like, and when and where I lost it.",
      twist: "After I describe it, say that something like it was found, but it is at another station and will arrive here tomorrow morning. Ask what I want to do.",
      ms: [["何を、いつ・どこでなくしたかを言う", "say what I lost, and when or where"], ["どんな物かを説明する（色・大きさ・中身）", "describe it (color, size, or what is inside)"], ["知らせを聞いて、どうしたいかを伝える", "tell you what I want to do after I hear your news"]],
      first: "Hello. This is the lost and found office. How can I help you?",
      ph: [["I left my bag on the train.", "電車にかばんを忘れました"], ["It's a small black bag.", "小さい黒いかばんです"], ["My wallet is in it.", "中にさいふが入っています"],
        ["I took the ten o'clock train.", "10時の電車に乗りました"], ["I'll come again tomorrow.", "明日また来ます"]] },
    { id: "L3-denwa", lv: "L3", kind: "denwa", f: ["ka", "ki", "un"], ja: "予定を変えたいと電話する",
      ai: "my friend. We planned to go to a movie together this Saturday. You are answering the phone",
      me: "your friend, calling you",
      scene: "You were looking forward to the movie. Ask why when I say I cannot go.",
      twist: "You are busy on Sunday. If I suggest Sunday, say you cannot go that day and ask for another idea. If I suggest another day, ask what time.",
      ms: [["予定を変えたいと伝える", "tell you I want to change our plan"], ["理由を言う", "give the reason"], ["別の日時を提案して、決める", "suggest another day or time and agree on one"]],
      first: "Hello?",
      ph: [["I'm sorry, but I can't go on Saturday.", "ごめん、土曜日は行けないんだ"], ["I have to go to my club's game.", "部活の試合に行かなければならないんだ"], ["Can we change the day?", "日を変えられる？"],
        ["How about next Friday after school?", "次の金曜日の放課後はどう？"], ["Thank you for understanding.", "分かってくれてありがとう"]] },
    { id: "L3-chiiki", lv: "L3", kind: "chiiki", f: ["ka", "jo", "un"], ja: "町のおすすめの場所を理由つきで紹介する",
      ai: "a tourist from abroad visiting my town. You have a free afternoon",
      me: "a student who lives in this town",
      scene: "You do not know this town, so accept any place I recommend. Ask why I recommend it.",
      twist: "After my first recommendation, say that it is going to rain this afternoon and ask if there is a place you can enjoy on a rainy day.",
      ms: [["おすすめの場所を1つ言う", "recommend one place in my town"], ["その理由を言う", "give a reason for it"], ["雨でも楽しめる場所か、別の案を出す", "suggest a place for a rainy day or another idea"]],
      first: "Hi! I have a free afternoon in your town. Where should I go?",
      ph: [["I recommend the castle.", "お城をおすすめします"], ["You can see the whole city from there.", "そこから町全体が見えます"], ["It's famous for its garden.", "庭で有名です"],
        ["If it rains, you should go to the museum.", "雨なら、博物館に行くといいですよ"], ["I have been there many times.", "わたしは何度も行ったことがあります"]] },

    /* ================= L4 ================= */
    { id: "L4-katei", lv: "L4", kind: "katei", f: ["jo", "en", "ka"], ja: "留守番中に来た人に用件を聞いて伝える",
      ai: "a friend of my father from abroad. You are calling my house, but my father is out",
      me: "the child at home alone, answering the phone",
      scene: "You want to talk to my father. You have a message for him: decide the message yourself (for example, a change of the time of a meeting tomorrow) and tell it to me when I ask.",
      twist: "You are leaving this town tomorrow morning, so you need an answer tonight. Ask me how you can reach him tonight.",
      ms: [["父がいないことと、いつ帰るかを伝える", "tell you that my father is out and when he will be back"], ["伝言を聞いて、くり返して確かめる", "take your message and repeat it back to check"], ["今夜どうするかを提案する（かけ直してもらう など）", "suggest what to do tonight (for example, he will call you back)"]],
      first: "Hello. I'm a friend of your father. Is he at home?",
      ph: [["I'm sorry, he is out now.", "すみません、今、外出しています"], ["He will be back around six.", "6時ごろ帰ります"], ["Can I take a message?", "伝言をうかがいましょうか"],
        ["Let me check. The meeting starts at ten, right?", "確かめさせてください。会議は10時に始まるのですね"], ["I'll ask him to call you back tonight.", "今夜、折り返し電話するように伝えます"]] },
    { id: "L4-gakko", lv: "L4", kind: "gakko", f: ["ka", "jo", "en"], ja: "学校の決まりについて意見を言う",
      ai: "an exchange student in my class. In your country, students do not clean their school",
      me: "your classmate",
      scene: "You are surprised that students clean their classrooms in Japan. You think cleaning staff should do it. This is a friendly talk, not a debate. There is no winner.",
      twist: "After I give my opinion, say that students could use that time for studying or club activities, and ask what I think about that.",
      ms: [["そうじの決まりを説明する", "explain the cleaning rule at my school"], ["自分の意見と理由を2つ言う", "give my opinion and two reasons"], ["相手の意見に、賛成か反対かを理由つきで返す", "say whether I agree or disagree with your view, with a reason"]],
      first: "In my country, students don't clean the school. Why do you clean your classroom here?",
      ph: [["In Japan, students clean their classrooms every day.", "日本では、生徒が毎日教室をそうじします"], ["I think it is a good rule because we learn to take care of our school.", "学校を大切にすることを学べるので、よい決まりだと思います"],
        ["Also, we can work together.", "それに、いっしょに作業ができます"], ["I see your point, but I think differently.", "言いたいことは分かりますが、わたしの考えはちがいます"], ["What do you think about it?", "あなたはどう思いますか"]] },
    { id: "L4-kaimono", lv: "L4", kind: "kaimono", f: ["jo", "ka", "un"], ja: "予算の中でプレゼントを相談して選ぶ",
      ai: "a clerk at a gift shop",
      me: "a customer looking for a birthday present for a friend",
      scene: "Ask who the present is for, what that person likes, and my budget. Then recommend things.",
      twist: "The first thing you recommend is a little over my budget. When I say so, show me two cheaper things that are different from each other, and ask which I prefer and why.",
      ms: [["だれへの、どんなプレゼントをさがしているかを説明する", "explain who the present is for and what I am looking for"], ["予算を伝える", "tell you my budget"], ["2つをくらべて、えらんだ理由を言う", "compare the two things and say why I choose one"]],
      first: "Hello! Are you looking for a gift?",
      ph: [["I'm looking for a birthday present for my friend.", "友だちへの誕生日プレゼントをさがしています"], ["She likes cute things.", "かのじょはかわいい物が好きです"], ["My budget is twenty dollars.", "予算は20ドルです"],
        ["Do you have anything cheaper?", "もっと安いものはありますか"], ["I'll take this one because it is more useful.", "こちらのほうが役に立つので、これにします"]] },
    { id: "L4-michi", lv: "L4", kind: "michi", f: ["un", "ka", "jo"], ja: "電車が止まったときに別の行き方を相談する",
      ai: "a station staff member",
      me: "a traveler who has to get to the airport",
      scene: "The trains have stopped because of an accident. Ask where I am going and by what time.",
      twist: "Give me these facts only when I ask: a bus leaves in ten minutes, takes about one hour, and costs more than the train. A taxi is faster but expensive. The trains may start again in about an hour, but you are not sure. Then ask what I will do.",
      ms: [["行きたい場所と、何時までに着きたいかを伝える", "tell you where I am going and by what time I have to be there"], ["別の行き方について質問を2つする（時間・料金 など）", "ask two questions about other ways to get there (time, price, and so on)"], ["どれにするかを理由つきで決める", "decide which way to take and give a reason"]],
      first: "I'm sorry. The trains have stopped because of an accident. Where are you going?",
      ph: [["I need to get to the airport by three.", "3時までに空港に着かなければなりません"], ["Is there another way to get there?", "ほかの行き方はありますか"], ["How long does the bus take?", "バスだとどのくらいかかりますか"],
        ["How much is it?", "いくらですか"], ["I'll take the bus because I can't wait.", "待てないので、バスにします"]] },
    { id: "L4-ryoko", lv: "L4", kind: "ryoko", f: ["jo", "un", "ka"], ja: "予約がまちがっていたときに交渉する",
      ai: "a front desk clerk at a hotel",
      me: "a guest. I reserved a twin room for two nights",
      scene: "Your computer shows my reservation as a single room for one night. Do NOT ask for my name. Ask me to explain my reservation.",
      twist: "The hotel is almost full. Offer two choices: a single room with an extra bed for both nights, or a twin room tonight and a different room tomorrow. If I ask, you can give a small discount. Ask which I prefer.",
      ms: [["自分の予約の内容を説明する", "explain my reservation"], ["何がちがうかを伝えて、どうしてほしいかを言う", "tell you what is wrong and what I want you to do"], ["出された案をえらぶか、別の案をたのむ（理由つき）", "choose one of your offers or ask for something else, with a reason"]],
      first: "Good evening. Welcome to our hotel. Do you have a reservation?",
      ph: [["I have a reservation for two nights.", "2泊の予約をしています"], ["I booked a twin room.", "ツインの部屋を予約しました"], ["I think there is a mistake.", "まちがいがあると思います"],
        ["Could you check it again?", "もう一度確かめていただけますか"], ["Could you give us a discount?", "割引していただけますか"]] },
    { id: "L4-video", lv: "L4", kind: "video", f: ["ka", "ki", "un"], ja: "将来やりたいことと理由を話す",
      ai: "a friend of mine, the same age, who lives in another country. We are on a video call",
      me: "your friend in Japan",
      scene: "We talk about our future. Have your own dream, and tell me about it when I ask.",
      twist: "After I give my reasons, say that it sounds like hard work, and ask how I will prepare for it from now.",
      ms: [["将来やりたいことを言う", "tell you what I want to do in the future"], ["理由を2つ言う", "give two reasons"], ["相手に質問して、返ってきた答えに感想か意見を返す", "ask you a question and respond to your answer with a comment or an opinion"]],
      first: "Hi! Today I want to ask you something. What do you want to do in the future?",
      ph: [["I want to be a nurse in the future.", "将来、看護師になりたいです"], ["I have two reasons.", "理由は2つあります"], ["First, I like helping people.", "1つ目に、人を助けることが好きです"],
        ["Second, I respect my aunt. She is a nurse.", "2つ目に、おばを尊敬しています。おばは看護師です"], ["What about you?", "あなたはどうですか"]] }
  ];

  /* 「自分で決める」のときのミッション（場面は生徒が書く） */
  var FREE_MS = [["したいこと・用件を伝える", "tell you what I want or why I am here"], ["質問を1つする", "ask you one question"], ["お礼かあいさつで終える", "end the talk with thanks or a goodbye"]];

  /* どの場面でも使える、こまったときの表現（表現集の最初に出す） */
  var HELP = [["Let me see...", "ええと…"], ["Sorry, one more time?", "ごめんなさい、もう一度？"], ["More slowly, please.", "もっとゆっくりお願いします"],
    ["What does it mean?", "それはどういう意味ですか"], ["I don't understand.", "分かりません"], ["Just a minute.", "ちょっと待ってください"]];

  var out = { LEVELS: LEVELS, LEVEL_ORDER: LEVEL_ORDER, KINDS: KINDS, KIND_ORDER: KIND_ORDER, FUNCS: FUNCS, CARDS: CARDS, FREE_MS: FREE_MS, HELP: HELP };
  if (typeof window !== "undefined") window.KAIWA_SCENES = out;
  if (typeof module !== "undefined" && module.exports) module.exports = out;
})();
