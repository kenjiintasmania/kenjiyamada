/* kaiwa/hyogen.js ─ AI会話の4つのページの上のほうに出す「表現集」（自学・予習用。2026-12-11 先生の依頼。2026-12-16 ページの上へ移動）
 *
 *   ウォーミングアップ   … お題ごとの表現（kaiwa.js の WARM と同じ表現に、日本語の意味を付ける）
 *   世界交流             … はじめて会う相手との会話で使える表現（もとの名前はグアテマラ交流。国の名前は今回の相手に合わせる）
 *   ディベート例文音読   … ディベートの用語と、場面ごとの言い方
 *   ディベート実践       … ミニディベートの流れ（教科書の順）・その流れにそった助言・よくあるテーマ
 *   場面で会話           … こまったときの表現と、場面カードごとの表現（bamen_data.js から。えらんだレベルの場面だけ出す）
 *
 * 各ページの <div id="k_ref"> に描く。送信も記録もしない（読むだけ・聞くだけ）。
 * 🔊 はブラウザ内蔵の読み上げ（音の道場と同じ仕組み）。使えない端末ではボタンを出さない。
 * 「英語をかくす」＝日本語を見て言えるかを自分でためす。おすと1つずつ出る。
 * 表現は先生のプリント「自由英会話～フリートークのテクニック～」（mogi/print/docx/jiyu_eikaiwa.xls）を土台にしている。
 */
(function () {
  "use strict";
  var mode = window.KAIWA_MODE, box = document.getElementById("k_ref");
  if (!mode || !box) return;
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- ウォーミングアップ：表現は kaiwa.js の WARM から。ここには意味だけ ---------- */
  var WARM_JA = {
    "Hello!": "こんにちは", "Hi!": "やあ", "Good morning.": "おはよう", "How are you?": "元気？", "How's it going?": "調子はどう？",
    "What's up?": "最近どう？", "Nice to see you again.": "また会えてうれしい", "Long time no see.": "ひさしぶり", "Fine.": "元気だよ", "Good.": "いいよ",
    "Well...": "ええと…", "Let me see...": "ええと、そうだなあ…", "Just a minute.": "ちょっと待って", "I mean...": "つまり…", "You see...": "ほら…", "You know...": "ほら、あの…",
    "I see.": "なるほど", "Sure.": "もちろん", "I didn't know that.": "それは知らなかった", "Really?": "本当？", "Is that so?": "そうなの？", "Uh-huh.": "うんうん（それで？）",
    "I agree.": "賛成です", "I think so too.": "わたしもそう思う", "Me too.": "わたしも", "That's right.": "そのとおり", "You're right.": "きみの言うとおり",
    "I don't agree.": "賛成じゃない", "I don't think so.": "そうは思わない", "I disagree.": "反対です", "Oh, dear.": "あらら", "Why?": "なぜ？", "Why not?": "なぜだめなの？",
    "Pardon?": "もう一度言って？", "Sorry?": "ごめん、何て？", "What?": "何て？", "What did you say?": "何て言ったの？", "I didn't hear that.": "聞こえなかった",
    "Please say it again.": "もう一度言ってください", "Could you repeat that?": "もう一度言ってもらえますか",
    "Hey!": "ねえ！", "Come on!": "ねえ、ほら！", "Wait!": "待って！", "Listen to me!": "聞いて！", "OK, ...": "じゃあ、…", "Now, ...": "さて、…",
    "By the way, ...": "ところで、…", "Speaking of ...": "〜といえば",
    "fun": "楽しい", "funny": "おもしろい（笑える）", "interesting": "おもしろい（興味がわく）", "exciting": "わくわくする", "nice": "いい", "good": "よい",
    "not too bad": "悪くない", "so-so": "まあまあ", "cool": "かっこいい", "great": "すごい", "wonderful": "すばらしい", "amazing": "おどろくほどすごい",
    "fantastic": "最高", "difficult": "むずかしい", "hard": "たいへん", "terrible": "ひどい", "delicious": "とてもおいしい",
    "Goodbye.": "さようなら", "See you.": "またね", "Have a nice day.": "よい一日を", "You too.": "あなたもね", "I have to go now.": "もう行かなくちゃ",
    "Nice meeting you.": "会えてよかった", "That's all for today.": "今日はここまで", "Now, let's finish.": "さあ、終わりにしよう"
  };
  function warmGroups() {
    var W = (window.Kaiwa && window.Kaiwa.WARM) || {}, out = [];
    for (var k in W) out.push({ t: W[k].ja, items: W[k].ex.map(function (x) { return [x, WARM_JA[x] || ""]; }) });
    return out;
  }

  /* ---------- 世界交流（もとの名前はグアテマラ交流） ----------
   * 「相手の国のことを聞く」の国の名前は、今回の相手（kaiwa.js の Kaiwa.aite()）に合わせる。相手がかわったら、そのまとまりだけ描き直す。 */
  function kuniItems() {
    var P = null; try { P = window.Kaiwa && window.Kaiwa.aite ? window.Kaiwa.aite() : null; } catch (e) { P = null; }
    var en = P ? P.en : "your country", ja = P ? P.ja : "あなたの国";
    return [
      ["What language do you speak?", "何語を話すの？"], ["What time is it in " + en + " now?", ja + "は今、何時？"],
      ["What food is popular in " + en + "?", ja + "ではどんな食べ物が人気？"], ["What sports are popular in " + en + "?", ja + "ではどんなスポーツが人気？"],
      ["What do you eat for breakfast?", "朝ごはんに何を食べるの？"], ["What do you do after school?", "放課後は何をするの？"],
      ["What is your school like?", "あなたの学校はどんな学校？"], ["Please tell me about your town.", "あなたの町のことを教えて"]];
  }
  function kuniGroup() { return { id: "kuni", t: "相手の国のことを聞く", note: "国の名前は、今回の相手の国に合わせてあります。", items: kuniItems() }; }
  var G_GUATEMALA = [
    { t: "はじめのあいさつ・自己紹介", items: [
      ["Hello!", "こんにちは"], ["Nice to meet you.", "はじめまして"], ["Nice to meet you too.", "こちらこそ、はじめまして"],
      ["My name is ～.", "わたしの名前は〜です"], ["Please call me ～.", "〜とよんでください"], ["I live in Japan.", "日本に住んでいます"],
      ["I'm thirteen years old.", "13さいです"], ["I'm a junior high school student.", "中学生です"]] },
    { t: "話題を出す（好きなもの）", note: "food のところを sport / music / movie / TV show にかえると、話題がふえます。", items: [
      ["What food do you like?", "どんな食べ物が好き？"], ["What sport do you like?", "どんなスポーツが好き？"],
      ["What kind of music do you like?", "どんな音楽が好き？"], ["Who is your favorite singer?", "好きな歌手はだれ？"],
      ["What is your favorite TV show?", "好きなテレビ番組は何？"], ["Do you like movies?", "映画は好き？"],
      ["I like ～.", "〜が好きです"], ["My favorite food is ～.", "いちばん好きな食べ物は〜です"], ["I'm a big fan of ～.", "〜の大ファンです"]] },
    { t: "相手にも聞く", items: [
      ["How about you?", "あなたはどう？"], ["And you?", "あなたは？"], ["What do you think?", "どう思う？"]] },
    { t: "いろいろな質問をする", note: "相手が「〜したよ」「〜できるよ」「〜に行ったことがあるよ」と言ったら、質問するチャンスです。", items: [
      ["What did you do last weekend?", "先週末は何をした？"], ["Did you watch TV yesterday?", "昨日テレビを見た？"],
      ["Can you play the guitar?", "ギターはひける？"], ["Can you speak Japanese?", "日本語は話せる？"],
      ["Have you ever been to Japan?", "日本に来たことはある？"], ["Have you ever eaten sushi?", "すしを食べたことはある？"],
      ["Where do you live?", "どこに住んでいるの？"], ["When do you play soccer?", "いつサッカーをするの？"],
      ["How do you go to school?", "どうやって学校に行くの？"], ["Why do you like it?", "どうしてそれが好きなの？"]] },
    kuniGroup(),
    { t: "日本のことを話す", items: [
      ["In Japan, we wear school uniforms.", "日本では、制服を着ます"], ["We clean our classroom every day.", "毎日、教室をそうじします"],
      ["We eat school lunch in the classroom.", "教室で給食を食べます"], ["I'm on the soccer team.", "サッカー部に入っています"],
      ["I'm in the brass band.", "吹奏楽部に入っています"], ["Japan has four seasons.", "日本には四季があります"],
      ["Sushi is a popular Japanese food.", "すしは人気のある日本の食べ物です"], ["Do you know any Japanese anime?", "日本のアニメを何か知ってる？"]] },
    { t: "あいづち・気持ちを伝える", items: [
      ["Really?", "本当？"], ["I see.", "なるほど"], ["Me too!", "わたしも！"], ["That's nice!", "いいね！"], ["Sounds fun!", "楽しそう！"],
      ["Wow, that's cool!", "わあ、かっこいい！"], ["I didn't know that.", "それは知らなかった"], ["Is that so?", "そうなの？"]] },
    { t: "話をつなぐ・話題を変える", items: [
      ["Tell me more.", "もっと教えて"], ["For example?", "たとえば？"], ["What else?", "ほかには？"], ["I have a question.", "質問があります"],
      ["By the way, ...", "ところで、…"], ["Speaking of sports, ...", "スポーツといえば、…"]] },
    { t: "こまったとき", note: "分からないまま進めなくて大丈夫。聞き返すのも会話のうちです。", items: [
      ["Let me see...", "ええと…"], ["Sorry, one more time?", "ごめん、もう一度？"], ["Pardon?", "もう一度言って？"], ["More slowly, please.", "もっとゆっくりお願い"],
      ["I don't understand.", "分かりません"], ["What does it mean?", "それはどういう意味？"], ["How do you say it in English?", "英語では何と言うの？"]] },
    { t: "終わるとき", items: [
      ["I have to go now.", "もう行かなくちゃ"], ["It was nice talking with you.", "話せて楽しかった"], ["Thank you for talking with me.", "話してくれてありがとう"],
      ["See you again.", "また会おうね"], ["Have a nice day.", "よい一日を"], ["Goodbye.", "さようなら"]] },
    { t: "話題を用意しておこう", kind: "memo", items: ["好きな食べ物", "好きなスポーツ・選手", "好きな音楽（歌手・曲）", "好きなテレビ番組", "好きな映画"],
      note: "それぞれ、自分の答えを1つ英語で言えるようにしておくと、話がつづきます。" }
  ];

  /* ---------- ディベート例文音読：用語と、場面ごとの言い方 ---------- */
  var G_ONDOKU = [
    { t: "ディベートのことば", items: [
      ["debate", "ディベート（1つのテーマで、2つの立場に分かれて意見を言い合う）"], ["topic", "テーマ・論題"], ["opinion", "意見"],
      ["reason", "理由"], ["example", "例"], ["agree", "賛成する"], ["disagree", "反対する"],
      ["for", "賛成の立場で"], ["against", "反対の立場で"], ["the affirmative side", "肯定側（賛成の立場のチーム）"], ["the negative side", "否定側（反対の立場のチーム）"],
      ["point", "言いたいこと・論点"], ["good point", "よい点"], ["bad point", "悪い点"], ["advantage", "利点（メリット）"], ["disadvantage", "不利な点（デメリット）"],
      ["question", "質問"], ["answer", "答え"], ["rebuttal", "反論（言い返すこと）"], ["summary", "まとめ"], ["conclusion", "結論"],
      ["fact", "事実"], ["compare", "くらべる"], ["judge", "ジャッジ（勝ち負けを決める人）"], ["win", "勝ち"], ["even", "引き分け（draw とも言う）"], ["lose", "負け"]] },
    { t: "トピックと立場を言う", items: [
      ["Today's topic is ～.", "今日のトピックは〜です"], ["I think ～.", "わたしは〜だと思います"], ["I don't think ～.", "わたしは〜だとは思いません"],
      ["In my opinion, ～.", "わたしの意見では、〜"], ["I am for school uniforms.", "わたしは制服に賛成です"], ["I am against school uniforms.", "わたしは制服に反対です"]] },
    { t: "理由を言う", items: [
      ["I have two reasons.", "理由は2つあります"], ["First, ～.", "1つ目に、〜"], ["Second, ～.", "2つ目に、〜"],
      ["Because ～.", "なぜなら〜だからです"], ["One reason is that ～.", "理由の1つは〜です"], ["That is why I think so.", "だから、そう思うのです"]] },
    { t: "例を出す", items: [
      ["For example, ～.", "たとえば、〜"], ["In my case, ～.", "わたしの場合は、〜"], ["Look at this example.", "この例を見てください"]] },
    { t: "相手を受けとめて、言い返す", items: [
      ["I see your point, but I think differently.", "言いたいことは分かりますが、わたしの考えはちがいます"],
      ["That may be true, but ～.", "それは本当かもしれませんが、〜"], ["You said ～, but ～.", "あなたは〜と言いましたが、〜"],
      ["I understand, but ～.", "分かります。でも、〜"]] },
    { t: "たずねる", items: [
      ["Why do you think so?", "なぜそう思うのですか"], ["What do you mean?", "どういう意味ですか"], ["Can you give me an example?", "例をあげてくれますか"],
      ["Is that really true?", "それは本当にそうですか"], ["How about ～?", "〜についてはどうですか"]] },
    { t: "賛成する・反対する", items: [
      ["I agree with you.", "あなたに賛成です"], ["I think so too.", "わたしもそう思います"], ["That's a good point.", "それはいい指摘です"],
      ["I don't agree.", "賛成ではありません"], ["I don't think so.", "そうは思いません"], ["I disagree with you.", "あなたに反対です"]] },
    { t: "くらべる", items: [
      ["A is better than B.", "AはBよりよい"], ["A is more useful than B.", "AはBより役に立つ"], ["A is as important as B.", "AはBと同じくらい大切だ"],
      ["A is the most important.", "Aがいちばん大切だ"]] },
    { t: "まとめる・しめる", items: [
      ["For these reasons, I think ～.", "これらの理由から、〜だと思います"], ["In conclusion, ～.", "結論として、〜"], ["So, ～.", "だから、〜"],
      ["That's all.", "以上です"], ["Thank you for listening.", "聞いてくれてありがとうございました"]] }
  ];

  /* ---------- ディベート実践：ミニディベートの流れ・助言・テーマ ---------- */
  // 流れは、教科書（NEW HORIZON）のミニディベートの順（2026-12-11 先生の指定）。助言もこの順にならべる。
  var FLOW = [
    { n: "賛成側の主張", d: "賛成側が、立場と理由を言う。" },
    { n: "反対側の主張", d: "反対側が、立場と理由を言う。" },
    { n: "作戦タイム", d: "相手への質問と、聞かれそうなことへの答えを用意する。" },
    { n: "反対側から質疑 → 賛成側が応答", d: "反対側が質問して、賛成側が答える。" },
    { n: "賛成側から質疑 → 反対側が応答", d: "賛成側が質問して、反対側が答える。" },
    { n: "ジャッジ", d: "聞いていた人が、どちらに納得できたかを決める。" }
  ];
  // 助言：FLOW と同じ順・同じ数。tips＝その場面でやること（t：ひとこと、d：説明、ex：使う英語）
  var ADVICE = [
    { tips: [
      { t: "立場を先に、理由はあとに", d: "まず「賛成です」をはっきり言う。理由はそのあと。", ex: [["I think we need school uniforms.", "制服は必要だと思います"]] },
      { t: "理由の数を先に言う", d: "聞く人が数えながら聞けるので、伝わりやすい。", ex: [["I have two reasons. First, ... Second, ...", "理由は2つあります。1つ目に… 2つ目に…"]] },
      { t: "例は、自分のことでいい", d: "調べたことがなくても、自分の体験が例になる。", ex: [["For example, I can get ready in five minutes.", "たとえば、わたしは5分でしたくができます"]] },
      { t: "短い文でいい", d: "1つの文で言うことは1つ。長い文を作ろうとして止まるより、短い文を2つ。", ex: [["Uniforms are easy. I don't have to choose clothes.", "制服は楽です。服をえらばなくていいです"]] },
      { t: "最後に、もう一度立場を言う", d: "しめの一文があると、主張が終わったことが伝わる。", ex: [["For these reasons, I think we need school uniforms.", "これらの理由から、制服は必要だと思います"]] }] },
    { tips: [
      { t: "型は賛成側と同じ", d: "立場 → 理由の数 → 理由 → 例 → まとめ。立場の文だけが反対になる。", ex: [["I don't think we need school uniforms.", "制服が必要だとは思いません"], ["I have two reasons.", "理由は2つあります"]] },
      { t: "ここでは自分たちの理由を言う", d: "相手の主張への質問は、あとの質疑の時間にとっておく。", ex: [["First, we can't wear what we like.", "1つ目に、好きな服を着られません"], ["Second, uniforms are hot in summer.", "2つ目に、制服は夏に暑いです"]] },
      { t: "相手の主張は、メモしながら聞く", d: "賛成側も反対側も同じ。相手の理由を、単語だけでいいので書いておく（例：money / every morning）。作戦タイムと質疑で使う。", ex: [] }] },
    { tips: [
      { t: "質問するところを1つえらぶ", d: "メモした相手の理由の中から、「本当にそうかな」と思うものを1つ。", ex: [] },
      { t: "質問を英語にしておく", d: "相手の言葉をくり返してから聞く形にすると、作りやすい。", ex: [["You said \"we can save money\". Why do you think so?", "「お金を節約できる」と言いました。なぜそう思うのですか"], ["Is that true for everyone?", "それは、みんなに当てはまりますか"], ["Can you give me an example?", "例をあげてくれますか"]] },
      { t: "聞かれそうな質問に、答えを用意する", d: "自分たちの理由の弱いところを考えて、言い返す文を1つ作っておく。", ex: [["That may be true, but ...", "それは本当かもしれませんが…"]] },
      { t: "だれが何を言うかを決める", d: "チームのときは、質問する人と答える人を先に決めておく。", ex: [] }] },
    { tips: [
      { t: "【質問する側】相手の言葉をくり返してから聞く", d: "何について聞いているのかが、相手にもジャッジにも伝わる。", ex: [["You said \"uniforms are cheap\". Why do you think so?", "「制服は安い」と言いました。なぜそう思うのですか"]] },
      { t: "【質問する側】「いつもそうとは限らない」をさがす", d: "相手の理由に当てはまらない人や場合を1つ出して、聞く。", ex: [["Is that true for everyone?", "それは、みんなに当てはまりますか"], ["How about students with big families?", "家族が多い生徒はどうですか"]] },
      { t: "【質問する側】1回に聞くことは1つ", d: "短い質問のほうが、相手は答えにくい。", ex: [["Why?", "なぜですか"], ["For example?", "たとえば？"]] },
      { t: "【答える側】まず短く答えて、それから理由", d: "だまらない。Yes か No、または Because から始める。", ex: [["Because we wear them for three years.", "3年間着るからです"]] },
      { t: "【答える側】受けとめてから答える", d: "いきなり No と言わない。「分かる。でも」の順で言う。", ex: [["That may be true, but uniforms are still cheaper.", "それは本当かもしれませんが、それでも制服のほうが安いです"], ["I see your point, but I think differently.", "言いたいことは分かりますが、わたしの考えはちがいます"]] },
      { t: "【答える側】つまったら、時間かせぎ", d: "ひとこと言ってから考える。", ex: [["Well...", "ええと…"], ["Let me see...", "ええと、そうだなあ…"]] },
      { t: "【答える側】聞き取れなかったら、聞き返す", d: "分からないまま答えない。聞き返しても負けにはならない。", ex: [["Sorry, one more time?", "ごめん、もう一度？"], ["What do you mean?", "どういう意味ですか"]] }] },
    { tips: [
      { t: "やることは、1つ前と同じ", d: "質問する側と答える側が入れかわるだけ。上の【質問する側】【答える側】の助言を、そのまま使う。", ex: [] },
      { t: "くらべて答える", d: "2つをくらべると、答えの理由がはっきりする。", ex: [["The city is more convenient than the countryside.", "都会は田舎より便利です"]] }] },
    { tips: [
      { t: "ジャッジが見るところ", d: "声が大きいか。英語がスムーズか。理由が多いか、納得できるか。質問がいいところをついているか。質問に言い返せているか。", ex: [] },
      { t: "ジャッジをする側のとき", d: "自分の意見がどちらかではなく、「言えていたか」で決める。両方の理由をメモしながら聞くと、決めやすい。", ex: [] }] }
  ];
  // key があるものは「テーマ」のえらぶ欄にあるテーマ。無いものは「自分で決める」に入れる。
  var THEME_SETS = [
    { t: "グアテマラ交流で話すテーマ", items: [
      { key: "uniform", en: "School uniforms: yes or no?", ja: "制服は、ありか、なしか", a: "あり", b: "なし",
        pro: [["We don't have to choose clothes every morning.", "毎朝、服をえらばなくてすむ"], ["We can save money.", "お金を節約できる"]],
        con: [["We can't wear what we like.", "好きな服を着られない"], ["Uniforms are hot in summer.", "制服は夏に暑い"]] },
      { key: "city", en: "Which is better, the city or the countryside?", ja: "都会と田舎、どちらがいいか", a: "都会", b: "田舎",
        pro: [["There are many shops and hospitals.", "店や病院がたくさんある"], ["Trains and buses come often.", "電車やバスがよく来る"]],
        con: [["The air is clean and it is quiet.", "空気がきれいで、静か"], ["We can enjoy nature every day.", "毎日、自然を楽しめる"]] },
      { key: "aihw", en: "Using AI for homework: OK or not?", ja: "AIで宿題をするのは、ありか、なしか", a: "あり", b: "なし",
        pro: [["AI can explain things again and again.", "AIは何度でも説明してくれる"], ["We can check our answers quickly.", "答えをすぐに確かめられる"]],
        con: [["We stop thinking by ourselves.", "自分で考えなくなる"], ["AI sometimes gives wrong answers.", "AIはまちがった答えを出すことがある"]] }] },
    { t: "世界のこと", items: [
      { en: "Should all students in the world learn English?", ja: "世界中の生徒が英語を学ぶべきか", a: "学ぶべき", b: "そうは思わない",
        pro: [["We can talk with people in other countries.", "ほかの国の人と話せる"], ["We can get more information on the internet.", "インターネットで、より多くの情報が手に入る"]],
        con: [["Our own language is more important.", "自分の国の言葉のほうが大切"], ["We can use translation apps.", "ほんやくアプリが使える"]] },
      { en: "Are foreign tourists good for our town?", ja: "外国からの観光客がふえるのは、町にとってよいことか", a: "よい", b: "よくない",
        pro: [["Shops and hotels can get more money.", "店やホテルの売り上げがふえる"], ["We can meet people from many countries.", "いろいろな国の人に会える"]],
        con: [["Famous places get too crowded.", "有名な場所がこみすぎる"], ["There is more trash.", "ごみがふえる"]] },
      { en: "Should we stop using plastic bottles?", ja: "ペットボトルを使うのをやめるべきか" },
      { en: "Is it better to study abroad or in your own country?", ja: "外国で学ぶのと自分の国で学ぶのと、どちらがいいか" }] },
    { t: "学校のこと", items: [
      { key: "homework", en: "Do we need homework?", ja: "宿題は必要か" },
      { key: "phone", en: "Smartphones at school: yes or no?", ja: "学校にスマホを持ってきてよいか" },
      { en: "Which is better, school lunch or a boxed lunch?", ja: "給食と弁当、どちらがいいか" },
      { en: "Do we need club activities?", ja: "部活動は必要か" },
      { en: "Should summer vacation be longer?", ja: "夏休みはもっと長いほうがいいか" },
      { en: "Which is better, tablets or paper notebooks?", ja: "タブレットと紙のノート、どちらがいいか" }] },
    { t: "くらしのこと", items: [
      { en: "Which is better, dogs or cats?", ja: "犬とねこ、どちらがいいか" },
      { en: "Which is better, summer or winter?", ja: "夏と冬、どちらがいいか" },
      { en: "Which is better, books or movies?", ja: "本と映画、どちらがいいか" },
      { en: "Which is better for breakfast, rice or bread?", ja: "朝ごはんは、ごはんとパン、どちらがいいか" },
      { en: "Are video games good for us?", ja: "ゲームは、わたしたちのためになるか" },
      { en: "Do junior high school students need smartphones?", ja: "中学生にスマホは必要か" }] }
  ];

  /* ---------- 場面で会話：表現は bamen_data.js（window.KAIWA_SCENES）から。レベルの印（lv）を付けて、えらんだレベルだけ見せる ---------- */
  function bamenGroups() {
    var S = window.KAIWA_SCENES, out = [];
    if (!S) return out;
    out.push({ t: "こまったとき（どの場面でも）", note: "分からないまま進めなくて大丈夫。聞き返すのも会話のうちです。", items: S.HELP });
    S.CARDS.forEach(function (c) { out.push({ t: S.KINDS[c.kind] + "：" + c.ja, lv: c.lv, items: c.ph }); });
    return out;
  }

  var PAGES = {
    bamen: { h: "📖 表現集：場面ごとの言い方", lead: "予習に使えます。下の「やり方」でえらんだレベルの場面が出ます。🔊で音を聞いて、声に出してみよう。ここに無い言い方でも、通じれば大丈夫です。", groups: bamenGroups },
    warmup: { h: "📖 表現集：お題ごとの言い方", lead: "予習に使えます。まず読んで、🔊で音を聞いて、声に出してみよう。ウォーミングアップ本番は、ここをとじて、何も見ずに言えるかをためします。", groups: warmGroups },
    guatemala: { h: "📖 表現集：はじめて会う相手との会話", lead: "予習に使えます。場面ごとに、そのまま使える言い方をならべました。🔊で音を聞いて、声に出してみよう。", groups: function () { return G_GUATEMALA; } },
    ondoku: { h: "📖 ディベートの用語", lead: "ディベートで出てくることばと、場面ごとの言い方です。音読する10文は、この言い方でできています。", groups: function () { return G_ONDOKU; } },
    debate: { h: "📖 ミニディベートの流れ・助言・テーマ", lead: "予習に使えます。授業のミニディベートの流れと、場面ごとの助言です。自分の番でやることを1つ決めてから始めると、言うことが出てきやすくなります。", groups: null }
  };

  /* ---------- 読み上げ ---------- */
  var TTS = ("speechSynthesis" in window) && (typeof window.SpeechSynthesisUtterance !== "undefined"), voice = null;
  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      voice = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    } catch (e) { voice = null; }
  }
  if (TTS) { pickVoice(); try { window.speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (e) {} }
  function sayText(en) { return String(en).replace(/\.\.\./g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim(); }
  function speak(t) {
    if (!TTS || !t) return;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(t);
      u.lang = "en-US"; u.rate = 0.9; if (voice) u.voice = voice;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- 描く ---------- */
  // 1行：🔊・英語・日本語。「～」の入った型は、読み上げても意味が通らないので 🔊 を出さない
  /* K7・K6 の場面だけ、日本語を ルビつきで出す（表 bamen_ruby76.js に無い文と、ほかのレベル・ほかのページは今までどおり）。2026-12-28 */
  function kidJa(lv) { return (window.Ruby && window.BAMEN_RUBY76 && /^K[67]$/.test(lv || "")) ? window.Ruby.table(window.BAMEN_RUBY76) : esc; }
  function row(en, ja, jf) {
    var can = TTS && en.indexOf("～") < 0 && !/\bA\b.*\bB\b/.test(en);
    return '<li class="hr">' + (can ? '<button type="button" class="say" data-say="' + esc(sayText(en)) + '" aria-label="英語を聞く">🔊</button>' : '<span class="say none"></span>') +
      '<span class="en" lang="en">' + esc(en) + '</span><span class="ja">' + (jf || esc)(ja) + "</span></li>";
  }
  function rows(items, jf) { return '<ul class="hl">' + items.map(function (x) { return row(x[0], x[1], jf); }).join("") + "</ul>"; }
  function group(g) {
    var body, jf = kidJa(g.lv);
    if (g.kind === "memo") body = '<ul class="memo">' + g.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    else body = rows(g.items, jf);
    return '<details class="rg"' + (g.id ? ' data-g="' + esc(g.id) + '"' : "") + (g.lv ? ' data-lv="' + esc(g.lv) + '"' : "") + '><summary>' + jf(g.t) + ' <span class="cnt">' + g.items.length + "</span></summary>" +
      (g.note ? '<p class="rn">' + esc(g.note) + "</p>" : "") + body + "</details>";
  }
  function flowHtml() {
    return '<details class="rg"><summary>ミニディベートの流れ <span class="cnt">' + FLOW.length + '</span></summary>' +
      '<p class="rn">授業のミニディベートは、この順で進みます。AIとの練習は、この中の「主張」と「質疑・応答」を、1対1でくり返す形です。</p><ol class="flow steps">' +
      FLOW.map(function (f) { return '<li><div class="ft"><b>' + esc(f.n) + '</b></div><div class="fd">' + esc(f.d) + "</div></li>"; }).join("") + "</ol></details>";
  }
  function tipsHtml() {
    var n = 0, h = "";
    ADVICE.forEach(function (a, i) {
      h += '<h4 class="ts">' + (i + 1) + ". " + esc(FLOW[i].n) + '</h4><ul class="tips">';
      a.tips.forEach(function (f) { n++; h += '<li><div class="ft"><b>' + esc(f.t) + '</b></div><div class="fd">' + esc(f.d) + "</div>" + (f.ex.length ? rows(f.ex) : "") + "</li>"; });
      h += "</ul>";
    });
    return '<details class="rg"><summary>流れにそった助言 <span class="cnt">' + n + "</span></summary>" +
      '<p class="rn">上の流れの順に、その場面でやることと、使える英語をならべました。</p>' + h + "</details>";
  }
  function side(label, list) {
    return '<div class="sd"><div class="sl">' + esc(label) + "の理由の例</div>" + rows(list) + "</div>";
  }
  function themesHtml() {
    var canPick = !!($("k_theme") && $("k_free")), n = 0, h = "";
    THEME_SETS.forEach(function (s) {
      h += '<h4 class="ts">' + esc(s.t) + '</h4><ul class="th">';
      s.items.forEach(function (x) {
        n++;
        h += '<li><div class="tt"><span class="te" lang="en">' + esc(x.en) + '</span><span class="tj">' + esc(x.ja) + "</span>" +
          (canPick ? '<button type="button" class="pick" data-key="' + esc(x.key || "") + '" data-en="' + esc(x.en) + '">このテーマでやる</button>' : "") + "</div>" +
          (x.pro ? '<div class="sides">' + side(x.a, x.pro) + side(x.b, x.con) + "</div>" : "") + "</li>";
      });
      h += "</ul>";
    });
    return '<details class="rg"><summary>よくあるテーマ <span class="cnt">' + n + '</span></summary>' +
      '<p class="rn">どのテーマも、どちらの立場でも言えるように、理由を2つずつ考えておこう。「このテーマでやる」をおすと、下の「やり方」のテーマの欄に入ります。</p>' + h + "</details>";
  }

  var P = PAGES[mode]; if (!P) return;
  var inner = P.groups ? P.groups().map(group).join("") : flowHtml() + tipsHtml() + themesHtml();
  box.className = "card ref";
  box.innerHTML = "<h2>" + esc(P.h) + '</h2><p class="lead">' + esc(P.lead) + "</p>" +
    '<div class="row rt"><button type="button" class="btn ghost" id="k_refFirst" aria-expanded="false">最初の1つを ひらく</button>' +
    '<button type="button" class="btn ghost" id="k_refAll" aria-expanded="false">ぜんぶ ひらく</button>' +
    '<button type="button" class="btn ghost" id="k_refQuiz" aria-pressed="false">英語をかくす</button></div>' +
    '<p class="hint quizhint hide" id="k_refQuizHint">日本語を見て、英語で言ってみよう。行をおすと、英語が出ます。</p>' + inner +
    (TTS ? "" : '<p class="hint">この端末では、読み上げ（🔊）は使えません。</p>');

  // ぜんぶ ひらく／とじる
  var allBtn = $("k_refAll"), firstBtn = $("k_refFirst");
  function groupsEl() { return Array.prototype.filter.call(box.querySelectorAll("details.rg"), function (g) { return !g.hidden; }); }
  function syncAll() {
    var gs = groupsEl(), open = 0; for (var i = 0; i < gs.length; i++) if (gs[i].open) open++;
    var all = gs.length > 0 && open === gs.length;
    allBtn.textContent = all ? "ぜんぶ とじる" : "ぜんぶ ひらく"; allBtn.setAttribute("aria-expanded", all ? "true" : "false");
    var f = gs.length > 0 && gs[0].open;
    firstBtn.textContent = f ? "最初の1つを とじる" : "最初の1つを ひらく"; firstBtn.setAttribute("aria-expanded", f ? "true" : "false");
  }
  // 最初の1つを ひらく／とじる（2026-12-16 先生の依頼。ボタンを3つならべる）
  firstBtn.addEventListener("click", function () { var gs = groupsEl(); if (gs.length) gs[0].open = !gs[0].open; syncAll(); });
  allBtn.addEventListener("click", function () {
    var gs = groupsEl(), want = allBtn.getAttribute("aria-expanded") !== "true";
    for (var i = 0; i < gs.length; i++) gs[i].open = want;
    syncAll();
  });
  box.addEventListener("toggle", syncAll, true);

  // 英語をかくす（日本語を見て言えるかためす）。行をおすと、その行だけ出る
  var quizBtn = $("k_refQuiz");
  quizBtn.addEventListener("click", function () {
    var on = !box.classList.contains("quiz");
    box.classList.toggle("quiz", on);
    quizBtn.setAttribute("aria-pressed", on ? "true" : "false");
    quizBtn.textContent = on ? "英語を出す" : "英語をかくす";
    $("k_refQuizHint").classList.toggle("hide", !on);
    var shown = box.querySelectorAll("li.hr.shown"); for (var i = 0; i < shown.length; i++) shown[i].classList.remove("shown");
  });

  box.addEventListener("click", function (ev) {
    var t = ev.target, say = t.closest ? t.closest("button.say") : null, pick = t.closest ? t.closest("button.pick") : null, li;
    if (say) { speak(say.getAttribute("data-say")); if (box.classList.contains("quiz")) { li = say.closest("li.hr"); if (li) li.classList.add("shown"); } return; }
    if (pick) {
      var sel = $("k_theme"), key = pick.getAttribute("data-key");
      if (key && sel.querySelector('option[value="' + key + '"]')) sel.value = key;
      else { sel.value = "free"; $("k_free").value = pick.getAttribute("data-en"); }
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      try { sel.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { sel.scrollIntoView(); }
      if ($("k_msg")) { $("k_msg").className = "msg show ok"; $("k_msg").textContent = "テーマを入れました。むずかしさをえらんで、下のボタンをおそう。"; }
      return;
    }
    if (box.classList.contains("quiz")) { li = t.closest ? t.closest("li.hr") : null; if (li) li.classList.toggle("shown"); }
  });

  // 世界交流：相手の国がかわったら、「相手の国のことを聞く」のまとまりだけ描き直す（ひらいていたら、ひらいたまま）
  if (mode === "guatemala") document.addEventListener("kaiwa:aite", function () {
    var old = box.querySelector('details.rg[data-g="kuni"]'); if (!old) return;
    var tmp = document.createElement("div"); tmp.innerHTML = group(kuniGroup());
    var neu = tmp.firstChild; if (!neu) return;
    neu.open = old.open; old.parentNode.replaceChild(neu, old);
  });

  // 場面で会話：えらんだレベルの場面の表現だけを見せる（レベルの印の無いまとまりは、いつも見せる）
  if (mode === "bamen" && $("k_level")) {
    var lvSync = function () {
      var lv = $("k_level").value, gs = box.querySelectorAll("details.rg[data-lv]");
      for (var i = 0; i < gs.length; i++) { var on = gs[i].getAttribute("data-lv") === lv; gs[i].hidden = !on; if (!on) gs[i].open = false; }
      syncAll();
    };
    $("k_level").addEventListener("change", lvSync);
    document.addEventListener("DOMContentLoaded", lvSync);   // レベルの欄は kaiwa.js が読みこみの最後にうめるので、そのあとに合わせる
    lvSync();
  }

  // 上の「すぐに始める」＝表現集を読まずに、下の「やり方」へとぶ（表現集がページの上に来たので）
  var jump = $("k_jumpStart"), start = $("k_start");
  if (jump && start) jump.addEventListener("click", function () { try { start.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) { start.scrollIntoView(); } });

  // #k_ref を付けて開いたとき、最初のまとまりをひらいておく
  function openFirst() { if (location.hash === "#k_ref") { var g = box.querySelector("details.rg"); if (g && !box.querySelector("details.rg[open]")) g.open = true; syncAll(); } }
  window.addEventListener("hashchange", openFirst); openFirst();

  window.KaiwaRef = { WARM_JA: WARM_JA, guatemala: G_GUATEMALA, ondoku: G_ONDOKU, flow: FLOW, advice: ADVICE, themes: THEME_SETS };
})();
