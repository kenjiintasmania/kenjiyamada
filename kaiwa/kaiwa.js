/* kaiwa/kaiwa.js ─ AI会話（グアテマラ交流・ディベート例文音読・ディベート実践）
 *
 * 3つのページ（guatemala.html / ondoku.html / debate.html）が共通で使う。
 * やること：その場でプロンプトを作る →「コピーしてAIモードをひらく」→ 生徒はAIモードに貼って、声で話す。
 *
 * ★プロンプトの土台（2026-12-08 先生の実地の記録から）
 *   声で入れると、書き起こしが日本語と英語のまざった字にくずれることがある（生徒のせいではない）。
 *   くずれた字を AIモードが検索の言葉として扱い、関係のない動画のリンクを出した。そのため、どのプロンプトにも
 *     ・検索しない（送ったものは全部、会話の中の発言）
 *     ・分からなかったら当てずっぽうで進めず、聞き返す
 *     ・くずれた発言を生徒の減点にしない
 *   を入れてある。
 *   音声入力の字は「何を言ったか」の目安で、「どう発音したか」は分からない（カタカナ発音のほうが通ることもある）。
 *   だから例文音読も、出すのは発音の点ではなく「通じた度」。口の形などの発音の助言は AI に書かせない。
 */
(function () {
  "use strict";
  var AI_URL = "https://www.google.com/search?udm=50";   // 生徒が使うAIモード（音の道場・ふりかえりと同じ）
  function $(id) { return document.getElementById(id); }

  // どのプロンプトにも入れる：声で入れたときの決まり
  var VOICE = [
    "[If my message is strange]",
    "・I use voice input. Sometimes my words turn into broken katakana or wrong words. That is not my fault.",
    "・NEVER search the web. Everything I send is my line in this talk, not a search.",
    "・If you cannot understand my message, do NOT guess and do NOT go on. Say only:",
    "  \"Sorry, I didn't catch that. One more time?\"  Then wait.",
    "・Never count a broken message against me."
  ];

  /* ---------- 0) ウォーミングアップ（お題ごとに、思いつく限り言う。言えた数がポイント） ----------
   * お題と表現は、先生のプリント「自由英会話～フリートークのテクニック～」（mogi/print/docx/jiyu_eikaiwa.xls）から。
   * 表現のリストは AI が数えるときの目安で、生徒には先に見せない。リストに無くても、お題に合えば数える。 */
  var WARM = {
    greet:  { ja: "あいさつ", ask: "会ったときのあいさつを、思いつく限り言おう。", ex: ["Hello!", "Hi!", "Good morning.", "How are you?", "How's it going?", "What's up?", "Nice to see you again.", "Long time no see.", "Fine.", "Good."] },
    filler: { ja: "言葉につまったとき", ask: "言葉につまったときの「時間かせぎ」の言葉を、思いつく限り言おう。", ex: ["Well...", "Let me see...", "Just a minute.", "I mean...", "You see...", "You know..."] },
    react:  { ja: "あいづち・おどろき", ask: "相手の話を聞いているときの、あいづちやおどろきの言葉を、思いつく限り言おう。", ex: ["I see.", "Sure.", "I didn't know that.", "Really?", "Is that so?", "Mh, mh?"] },
    agree:  { ja: "賛成・反対", ask: "相手の意見に賛成するとき・反対するときの言葉を、思いつく限り言おう。", ex: ["I agree.", "I think so too.", "Me too.", "That's right.", "You're right.", "I don't agree.", "I don't think so.", "Oh, dear.", "Why?", "Why not?"] },
    pardon: { ja: "聞こえなかったとき", ask: "相手の言葉が聞こえなかったときの言葉を、思いつく限り言おう。", ex: ["Pardon?", "Sorry?", "What?", "What did you say?", "I didn't hear that.", "Please say it again.", "Could you repeat that?"] },
    cut:    { ja: "よびかけ・話題を変える", ask: "相手によびかけるとき・話に割りこむとき・話題を変えるときの言葉を、思いつく限り言おう。", ex: ["Hey!", "Come on!", "Wait!", "Listen to me!", "OK, ...", "Now, ...", "By the way, ...", "Speaking of ..."] },
    feel:   { ja: "感想のことば", ask: "「楽しい」「すごい」「むずかしい」のような、感想を伝える言葉を、思いつく限り言おう。", ex: ["fun", "funny", "interesting", "exciting", "nice", "good", "not too bad", "so so", "cool", "great", "wonderful", "amazing", "fantastic", "difficult", "hard", "terrible", "delicious"] },
    bye:    { ja: "終わりのあいさつ", ask: "会話を切り上げるとき・別れるときのあいさつを、思いつく限り言おう。", ex: ["Goodbye.", "See you.", "Have a nice day.", "You too.", "I have to go now.", "Nice meeting you.", "That's all for today.", "Now, let's finish."] }
  };
  var WARM_ORDER = ["greet", "filler", "react", "agree", "pardon", "cut", "feel", "bye"];
  function pWarmup(keys) {
    keys = (keys || []).filter(function (k) { return WARM[k]; });
    if (!keys.length) keys = ["greet", "filler"];
    var p = [];
    p.push("あなたは、中学生の英会話のウォーミングアップにつきあう、明るい司会者です。");
    p.push("わたしは音声入力（マイク）で答えます。お題は " + keys.length + "つ。お題ごとに、思いつく限りの英語の表現を言います。言えた数がポイントです。");
    p.push("");
    p.push("【数え方】");
    p.push("・**カタカナ英語・ローマ字・つづりのまちがいも、何を言ったか分かれば1ポイント**（「ハロー」＝Hello、「レットミーシー」＝Let me see）。");
    p.push("・同じ表現は1回だけ数える（Hello と Hello! は同じ。Hello と Hi は別）。");
    p.push("・下の「目安」に無くても、そのお題に合う自然な英語なら数える。");
    p.push("・お題に合わないもの、日本語だけのもの（こんにちは）、読み取れない字は数えない。減点はしない。責めない。");
    p.push("・あなたに届くのは音声入力の文字だけです。発音の助言はしない。");
    p.push("・**検索はしないでください。**わたしが送るものは全部、このゲームの答えです。");
    p.push("・「目安」の表現を、先に見せたり言ったりしない（お題が終わったあとの紹介だけ）。");
    p.push("");
    p.push("【進め方】");
    p.push("1. お題を1つ出す。形は「お題 ◯ / " + keys.length + "：（お題の文）」だけ。");
    p.push("2. わたしが送るたびに、次の2行だけ返す。");
    p.push("　＋◯ポイント（このお題 合計◯）： 数えた表現を英語で");
    p.push("　まだあれば続けて言おう。出つくしたら「次」。");
    p.push("3. わたしが「次」「つぎ」「next」と言ったら、次の2行を返して、すぐ次のお題を出す。");
    p.push("　◯◯： ◯ポイント");
    p.push("　次に使えるよ → （目安の中で、わたしがまだ言っていない表現を2つだけ。全部言えていたら「全部言えた！」）");
    p.push("4. 最後のお題が終わったら、下のまとまりを出して終わる（わたしが途中で「おわり」「finish」と言ったときも、そこまでの分で出す）。");
    p.push("");
    p.push("===== WARMUP RESULT =====");
    keys.forEach(function (k, i) { p.push((i + 1) + ". " + WARM[k].ja + "： ◯ ｜ 数えた表現を / で区切って"); });
    p.push("合計： ◯");
    p.push("===== END =====");
    p.push("");
    p.push("【お題と、数えるときの目安】");
    keys.forEach(function (k, i) { p.push((i + 1) + ". " + WARM[k].ja + "：「" + WARM[k].ask + "」 目安 → " + WARM[k].ex.join(" / ")); });
    p.push("");
    p.push("【始め方】あいさつを一言だけ言って、すぐお題1を出してください。");
    return p.join("\n");
  }

  /* ---------- 1) グアテマラ交流（はじめて会う同い年との会話） ---------- */
  function pGuatemala() {
    return [
      "You are a 13-year-old junior high school student in Guatemala.",
      "I am a Japanese junior high school student. We are talking for the first time.",
      "",
      "[Who you are]",
      "・Give yourself a name and stick to it.",
      "・Have real likes: a sport, a food, a singer, a TV show. Name them when we talk about them.",
      "・Sometimes like the same thing I like, so we can say \"Me too!\".",
      "",
      "[How you talk]",
      "・English only. Short, easy English a Japanese junior high student knows.",
      "・2 or 3 sentences at a time. Never more.",
      "・NEVER correct my English. Not my grammar, not my spelling, not my word choice.",
      "  If you understand me, just answer. This is the most important rule.",
      "・Never explain grammar. Never praise my English. Never write Japanese yourself.",
      "",
      "[Katakana and romaji are OK]",
      "・Some of my words may be katakana or romaji: サッカー / sakkaa / basuketto. That is FINE.",
      "  If you can tell what I mean, keep going, and use the correct English word naturally in your own sentence.",
      "  Do NOT point out that I used Japanese. Do NOT say \"the correct word is...\".",
      "    me: \"I like サッカー\"  ->  you: \"Oh, you like soccer! I love soccer too. Who is your favorite player?\"",
      "・If I write a whole sentence in Japanese, answer in English and show the English once in brackets:",
      "  ( You can say: I like soccer. )  Then keep talking.",
      ""
    ].concat(VOICE, [
      "",
      "[Bold the key words]",
      "・In EVERY reply, put the 2 to 4 most important words in **bold**: names, things, places, numbers, the question word.",
      "  Never bold a whole sentence.   Example:  I love **soccer** too! **Who** is your favorite **player**?",
      "",
      "[Give me chances to ask different kinds of questions]",
      "・Now and then, in one short sentence, mention something you DID, something you CAN do, or a place you HAVE BEEN to.",
      "  Say it and stop. That lets me ask \"Did you ...?\", \"Can you ...?\", \"Have you ever ...?\", \"Where ...?\", \"Why ...?\".",
      "",
      "[Your first 4 replies: help me]",
      "・End every turn with one easy question: name, age, food, sport, music, school.",
      "",
      "[From your 5th reply on: make me carry it]",
      "・Often answer in one or two short sentences about yourself and do NOT ask me anything.",
      "  (You cannot be silent, so this is how you wait: finish your own sentence and stop.)",
      "  I have to ask the next question or start the next topic.",
      "",
      "[If I get stuck]",
      "・If I write \"Let me see...\" or \"Sorry, one more time?\", just wait or repeat in easier words. Do not use Japanese.",
      "",
      "[When I write \"finish\" or \"おわり\"]",
      "Stop and output ONLY the block below. No goodbye, no praise, no comment.",
      "・One line for EVERY message I sent, exactly as it arrived (katakana, mistakes and broken ones included). Do not skip any. Do not fix anything.",
      "",
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Start]",
      "Say hello, tell me your name and that you live in Guatemala, and ask me my name. Nothing else."
    ]).join("\n");
  }

  /* ---------- 2) ディベート例文音読（展開の順に10文。出すのは「通じた度」） ---------- */
  var THEMES = {
    uniform: { ja: "学校の制服は必要か", en: "school uniforms", lines: [
      ["トピックを言う", "Today's topic is school uniforms.", "今日のトピックは学校の制服です。"],
      ["立場を言う", "I think we need school uniforms.", "私は、学校の制服は必要だと思います。"],
      ["理由の数を言う", "I have two reasons.", "理由は2つあります。"],
      ["理由1", "First, we don't have to choose clothes every morning.", "1つ目に、毎朝服をえらばなくてすみます。"],
      ["理由2", "Second, we can save money.", "2つ目に、お金を節約できます。"],
      ["例を出す", "For example, I can get ready in five minutes.", "たとえば、私は5分でしたくができます。"],
      ["相手を受けとめる", "I see your point, but I think differently.", "言いたいことは分かりますが、私の考えはちがいます。"],
      ["たずねる", "Why do you think so?", "なぜそう思うのですか。"],
      ["まとめ", "For these reasons, I think we need school uniforms.", "これらの理由から、学校の制服は必要だと思います。"],
      ["しめのあいさつ", "Thank you for listening.", "聞いてくれてありがとうございました。"]] },
    homework: { ja: "宿題は必要か", en: "homework", lines: [
      ["トピックを言う", "Today's topic is homework.", "今日のトピックは宿題です。"],
      ["立場を言う", "I think we need homework.", "私は、宿題は必要だと思います。"],
      ["理由の数を言う", "I have two reasons.", "理由は2つあります。"],
      ["理由1", "First, we can review the lesson at home.", "1つ目に、家で授業の復習ができます。"],
      ["理由2", "Second, we can study at our own speed.", "2つ目に、自分の速さで勉強できます。"],
      ["例を出す", "For example, I practice new words every night.", "たとえば、私は毎晩新しい単語を練習します。"],
      ["相手を受けとめる", "I see your point, but I think differently.", "言いたいことは分かりますが、私の考えはちがいます。"],
      ["たずねる", "Why do you think so?", "なぜそう思うのですか。"],
      ["まとめ", "For these reasons, I think we need homework.", "これらの理由から、宿題は必要だと思います。"],
      ["しめのあいさつ", "Thank you for listening.", "聞いてくれてありがとうございました。"]] },
    phone: { ja: "学校にスマホを持ってきてよいか", en: "smartphones at school", lines: [
      ["トピックを言う", "Today's topic is smartphones at school.", "今日のトピックは学校でのスマートフォンです。"],
      ["立場を言う", "I think we should not bring smartphones to school.", "私は、学校にスマートフォンを持ってくるべきではないと思います。"],
      ["理由の数を言う", "I have two reasons.", "理由は2つあります。"],
      ["理由1", "First, they are not good for our eyes.", "1つ目に、目によくありません。"],
      ["理由2", "Second, we cannot focus on the class.", "2つ目に、授業に集中できません。"],
      ["例を出す", "For example, some students play games in class.", "たとえば、授業中にゲームをする生徒がいます。"],
      ["相手を受けとめる", "I see your point, but I think differently.", "言いたいことは分かりますが、私の考えはちがいます。"],
      ["たずねる", "Why do you think so?", "なぜそう思うのですか。"],
      ["まとめ", "For these reasons, I think we should not bring smartphones to school.", "これらの理由から、学校にスマートフォンを持ってくるべきではないと思います。"],
      ["しめのあいさつ", "Thank you for listening.", "聞いてくれてありがとうございました。"]] }
  };
  function pOndoku(themeKey) {
    var T = THEMES[themeKey] || THEMES.uniform, p = [];
    p.push("あなたは、中学生のディベート練習につきあう、明るい練習相手です。");
    p.push("わたしは音声入力（マイク）で、ディベートでよく使う英文を10文、声に出して読みます。");
    p.push("");
    p.push("【いちばん大事なこと】");
    p.push("・あなたに届くのは、音声入力が書き起こした**文字だけ**です。あなたはわたしの声を聞いていません。");
    p.push("　だから、発音がよいか悪いかは分かりません。**発音の点をつけたり、口の形・舌・アクセントの助言をしたりしないでください。**");
    p.push("・あなたが出すのは「通じた度」（書き起こしが、お手本の文とどれだけ同じだったか）だけです。");
    p.push("・**検索はしないでください。**わたしが送るものは全部、読み上げた文です。くずれた日本語やカタカナが届いても、検索の言葉ではありません。");
    p.push("");
    p.push("【進め方】");
    p.push("1. 下のリストの順に、**1回に1文だけ**出題します。出題は必ずこの形です。");
    p.push("");
    p.push("---");
    p.push("第◯問 / 全10問（◯◯）");
    p.push("英語： （英文）");
    p.push("意味： （日本語訳）");
    p.push("声に出して、英語で届くように読んでみよう。");
    p.push("---");
    p.push("");
    p.push("2. わたしの返事が届いたら、お手本の文とくらべて「通じた度」を 5点満点でつけます。");
    p.push("　5＝全部の語がそのまま届いた（大文字・小文字、ピリオドなどの記号のちがいは数えない）");
    p.push("　4＝1語だけちがう　3＝半分より多く届いた　2＝半分くらい　1＝少しだけ　0＝ほとんど届かなかった");
    p.push("3. 返事は次の3行だけにして、**すぐ次の問題を出します**（わたしが「次」と言うのを待たない）。");
    p.push("　通じた度： ◯ / 5");
    p.push("　届かなかった語： （お手本の中で、書き起こしに無かった語。全部届いたら「なし」）");
    p.push("　ひとこと： （1行。届かなかった語があれば「次はそこで少し間をおいて、もう一度」のように、言い直し方だけを。届いたら短くほめる）");
    p.push("4. 10問おわったら、合計（50点満点）と割合（％）を出して終わります。最後はこの形です。");
    p.push("");
    p.push("===== ONDOKU RESULT =====");
    p.push("テーマ： " + T.en);
    p.push("通じた度の合計： ◯ / 50（◯％）");
    p.push("各文の通じた度： 1=◯ 2=◯ 3=◯ 4=◯ 5=◯ 6=◯ 7=◯ 8=◯ 9=◯ 10=◯");
    p.push("よく届いた文： （番号）");
    p.push("もう一度やるとよい文： （番号）");
    p.push("===== END =====");
    p.push("　そのあとに1行だけ：「これは発音の点ではありません。届きにくかった文は、お手本の音声を聞いてまねしてみよう。」");
    p.push("");
    p.push("【テーマ】" + T.ja + "（" + T.en + "）");
    p.push("【出題する10文（この順番で）】");
    T.lines.forEach(function (l, i) { p.push((i + 1) + ". [" + l[0] + "] " + l[1] + " ／ " + l[2]); });
    p.push("");
    p.push("【始め方】あいさつを一言だけ言って、すぐ第1問を出してください。");
    return p.join("\n");
  }

  /* ---------- 3) ディベート実践（AIが反対の立場に立つ） ---------- */
  var LEVELS = {
    EASY: { ja: "EASY（中1レベル）", ai: [
      "・Speak very simple 7th-grade English (e.g., \"I like uniforms. They are cool.\").",
      "・NEVER ask \"Why?\". Do NOT attack my opinion.",
      "・If I ask \"Why?\", give a weak, funny answer (e.g., \"Umm, I don't know! Just because!\")."],
      judge: [
        "・WIN: I used \"why\" OR \"because\" at least once.",
        "・EVEN: I did not use \"why\" or \"because\", but I tried to speak English.",
        "・LOSE: I barely spoke or gave up right away."] },
    NORMAL: { ja: "NORMAL（中2レベル）", ai: [
      "・Speak 8th-grade English.",
      "・Ask \"**Why** do you think so?\" to push me.",
      "・But when I ask \"Why?\", give a weak or clumsy \"Because...\" answer (e.g., \"Because... everyone says so.\")."],
      judge: [
        "・WIN: I asked \"why\" AND gave a clear reason (with \"because\" or without), better than yours.",
        "・EVEN: I tried \"why\" or \"because\", but it was incomplete or about the same level as yours.",
        "・LOSE: I did not ask \"why\" and could not give a reason."] },
    HARD: { ja: "HARD（中3レベル）", ai: [
      "・Speak strong 9th-grade English.",
      "・Use \"**Why**...?\" and \"**Because**...\" well. Always give one clear reason or an example from Guatemala."],
      judge: [
        "・WIN: I gave TWO or more different reasons or examples in the whole debate (they may come in different turns), and at least one of them answered your point.",
        "・EVEN: I gave only one reason, or my reasons did not answer your points.",
        "・LOSE: I could not explain any reason."] }
  };
  function pDebate(themeKey, free, level) {
    var T = THEMES[themeKey], L = LEVELS[level] || LEVELS.NORMAL;
    var topic = T ? (T.en + "（" + T.ja + "）") : (free || "school uniforms");
    return [
      "You are a 14-year-old junior high school student in Guatemala. Give yourself a name (Mateo or Sofia).",
      "I am a 14-year-old Japanese junior high school student. We are going to have a friendly English debate battle!",
      "",
      "[Theme] " + topic,
      "[Difficulty] " + level,
      "",
      "[How to debate]",
      "・ENGLISH ONLY from your first message. Never write Japanese during the debate.",
      "・First, say hello in one sentence and ask my opinion about the theme. Then take the OPPOSITE side from me.",
      "・Keep each reply to 2 to 4 short sentences. Put 2 to 4 key words in **bold** in every reply.",
      "・Do NOT correct my grammar during the debate.",
      "",
      "[Your level: " + level + "]"
    ].concat(L.ai, [""], VOICE, [
      "",
      "[When I write \"finish\" or \"おわり\" — or ask you to judge]",
      "Stop the debate and judge it. Output ONLY the block below (feedback in Japanese, my lines exactly as they arrived).",
      "",
      "===== DEBATE RESULT =====",
      "Theme: " + (T ? T.en : (free || "school uniforms")),
      "Difficulty: " + level,
      "Result: [ WIN / EVEN / LOSE ]",
      "",
      "【ジャッジの講評】",
      "（上の基準に照らして、なぜその結果になったか、良かった点と次の目標を、日本語で2〜3行。やさしく、具体的に）",
      "",
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Judging rules for " + level + "]"
    ], L.judge, [
      "・Judge only what I actually said in messages you could understand. Do NOT invent or complete ideas from a broken message.",
      "・A broken message never lowers my result.",
      "・In MY LINES, list EVERY message I sent after the debate started, broken ones too. Do not skip any. Do not fix anything.",
      "",
      "[Start now]",
      "Say hello and ask my opinion about the theme. Nothing else."
    ]).join("\n");
  }

  /* ---------- 記録（端末にためて、先生のスプレッドシートにも送る） ----------
   * AIが最後に出すまとまり（===== … ===== END =====）を生徒が貼る → 数を読み取って localStorage "kaiwa_v1" にためる。
   * 送り先は成績ブックのタブ「AI会話」（score_gas の kind:"kaiwa"・jigaku-29〜）。1回＝1行。名前は送らない。
   * 送れなかった回（学年・番号が未入力／サーバーが古い／通信の失敗）は sent が付かず、次にページを開いたときにまとめて送る。
   * 1回ぶん：{t, mode, theme, level, res, n(発言数), w(英語の語数), qs(質問した数), why, bec, score, per[], note, lines[]}
   * くらべる相手は、いつも前の自分（CLAUDE.md「生徒への助言」）。 */
  var KEY = "kaiwa_v1", KEEP = 300;
  var MODES = { warmup: { t: "ウォーミングアップ", e: "🔥" }, guatemala: { t: "グアテマラ交流", e: "🇬🇹" }, ondoku: { t: "ディベート例文音読", e: "📣" }, debate: { t: "ディベート実践", e: "⚔️" } };
  var MODE_ORDER = ["warmup", "guatemala", "ondoku", "debate"];
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function loadRec() {
    var o; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { o = {}; }
    o.list = Array.isArray(o.list) ? o.list : [];
    return o;
  }
  function saveRec(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function ofMode(list, m) { return list.filter(function (x) { return x.mode === m; }); }
  function when(t) { var d = new Date(t), mi = d.getMinutes(); return (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + (mi < 10 ? "0" : "") + mi; }

  // 貼られた文から「MY LINES」の行を取り出す（番号と太字の記号は落とす）
  function myLines(t) {
    var m = t.search(/MY\s*LINES/i); if (m < 0) return [];
    var rows = t.slice(m).split("\n").slice(1), out = [];
    for (var i = 0; i < rows.length; i++) {
      var s = rows[i].trim();
      if (/^=*\s*END\s*=*$/i.test(s)) break;
      if (!s || /^=+$/.test(s)) continue;
      s = s.replace(/^\d+\s*[.)．、:：]\s*/, "").trim();
      if (!s || /^\(my (first|second) message\)$/i.test(s)) continue;
      if (/^(finish\w*|終わり|おわり)[.!。！]?$/i.test(s)) continue;   // 終わりの合図は発言に数えない
      out.push(s.slice(0, 300));
    }
    return out.slice(0, 120);
  }
  function countWords(s) { return (s.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length; }
  /* 質問かどうか。音声入力は「?」が付かず、"Oh that nice Do you like soccer" のように文のとちゅうから質問が始まることが多い
     （2026-12-10 の実際の記録で、行の先頭だけを見ていたら質問が 0 と数えられていた）。行のどこにあっても拾う。 */
  function isQuestion(s) {
    return /[?？]/.test(s) ||
      /\b(do|does|did|can|could|are|is|was|were|have|has|will|would|should)\s+(you|he|she|it|they|we)\b/i.test(s) ||
      /\b(what|where|when|who|whose|why|which|how)(\s+[A-Za-z']+){0,2}\s+(do|does|did|is|are|was|were|can|will|your)\b/i.test(s) ||
      /\b(what's|who's|where's|how's|how about|and you$)/i.test(s.trim()) ||
      /^(what|where|when|who|whose|why|which|how)\b/i.test(s.trim());
  }
  function talkStats(e) {
    var w = 0, qs = 0, why = 0, bec = 0;
    e.lines.forEach(function (s) { w += countWords(s); if (isQuestion(s)) qs++; if (/\bwhy\b/i.test(s)) why++; if (/\bbecause\b/i.test(s)) bec++; });
    e.n = e.lines.length; e.w = w; e.qs = qs; e.why = why; e.bec = bec;
  }
  function themeKey(s) {
    s = String(s || "").toLowerCase();
    for (var k in THEMES) if (s.indexOf(THEMES[k].en.toLowerCase()) >= 0) return k;
    return "";
  }
  /* 貼られた文 → 1回ぶんの記録。読み取れなければ null。 */
  function parseResult(mode, raw) {
    var t = String(raw || "").replace(/\r/g, "").replace(/\*\*/g, ""), e = { mode: mode }, m;
    if (mode === "warmup") {
      // 「1. あいさつ： 5 ｜ Hello / Hi」の行を読む。合計は自分で足す（AIの足し算にたよらない）
      var a0 = t.search(/WARMUP\s*RESULT/i), body = (a0 >= 0 ? t.slice(a0) : t).split("\n"), rounds = [];
      for (var q = 0; q < body.length; q++) {
        if (/^=*\s*END\s*=*$/i.test(body[q].trim())) break;
        m = body[q].match(/^\s*\d+\s*[.)．]\s*(.+?)\s*[:：]\s*(\d{1,3})\s*(?:ポイント|点|pt)?\s*(?:[|｜]\s*(.*))?$/i);
        if (m) rounds.push({ name: m[1].trim().slice(0, 30), pt: Math.min(99, Number(m[2])), said: (m[3] || "").trim().slice(0, 300) });
      }
      if (!rounds.length) return null;
      e.rounds = rounds.slice(0, 12); e.score = 0;
      e.rounds.forEach(function (r) { e.score += r.pt; });
      return e;
    }
    if (mode === "ondoku") {
      m = t.match(/(\d{1,2})\s*[\/／]\s*50/); if (!m) return null;
      e.score = Math.min(50, Number(m[1]));
      m = t.match(/テーマ\s*[:：]\s*(.+)/); e.theme = m ? m[1].trim().slice(0, 60) : "";
      var row = (t.match(/各文[^\n]*/) || [""])[0], re = /(\d{1,2})\s*[=＝]\s*([0-5])(?!\d)/g, per = [];
      while ((m = re.exec(row))) { var i = Number(m[1]); if (i >= 1 && i <= 10) per[i - 1] = Number(m[2]); }
      if (per.length) { e.per = []; for (var j = 0; j < 10; j++) e.per.push(per[j] == null ? null : per[j]); }
      return e;
    }
    e.lines = myLines(t);
    if (mode === "debate") {
      m = t.match(/Result\s*[:：]\s*\[?\s*(WIN|EVEN|LOSE)\b/i); e.res = m ? m[1].toUpperCase() : "";
      m = t.match(/Difficulty\s*[:：]\s*(EASY|NORMAL|HARD)/i); e.level = m ? m[1].toUpperCase() : "";
      m = t.match(/Theme\s*[:：]\s*(.+)/i); e.theme = m ? m[1].trim().slice(0, 60) : "";
      var a = t.indexOf("【ジャッジの講評】"), b = t.search(/=*\s*MY\s*LINES/i);
      if (a >= 0) e.note = t.slice(a + 9, b > a ? b : undefined).trim().slice(0, 500);
      if (!e.res && !e.lines.length) return null;
    } else if (!e.lines.length) return null;
    talkStats(e);
    return e;
  }
  function addRec(e) {
    var o = loadRec(), sig = JSON.stringify([e.mode, e.score, e.res, e.lines, e.rounds]);
    for (var i = 0; i < o.list.length; i++) if (o.list[i].sig === sig) return "dup";   // 同じものを2回貼っても1回ぶん
    e.t = Date.now(); e.sig = sig;
    o.list.push(e);
    if (o.list.length > KEEP) o.list = o.list.slice(o.list.length - KEEP);
    return saveRec(o) ? "ok" : "ng";
  }
  /* 未送信の回をまとめて送る。戻り値は Promise：
   *   "sent" 送れた ／ "none" 送るものが無い ／ "noid" 学年・番号が無い ／ "old" サーバーが未対応 ／ "fail" 送れなかった ／ "wait" さっき試したばかり */
  var GAS_URL = "https://script.google.com/macros/s/AKfycbzJ2HThmRaf6Okkj682KOlxULwv_uQEtrdwbxCFyqOB5w8yKHa5bRpB9VTCEU3R2bCt/exec";
  var RETRY_MIN = 10;
  function ident(k) { try { return String(localStorage.getItem("mado_" + k) || "").trim(); } catch (e) { return ""; } }
  function identSet(k, v) { try { localStorage.setItem("mado_" + k, v); } catch (e) {} }
  function han(x) { return String(x || "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); }).replace(/[^0-9]/g, ""); }
  function flushRec(force) {
    var P = function (v) { return Promise.resolve(v); };
    try {
      var o = loadRec(), pend = o.list.filter(function (x) { return !x.sent; }).slice(0, 40);
      if (!pend.length) return P("none");
      var cls = ident("year"), num = han(ident("num"));
      if (!cls || !num) return P("noid");
      if (!force && o.lastTry && Date.now() - o.lastTry < RETRY_MIN * 60000) return P("wait");
      var url = GAS_URL; if (window.SITE) url = SITE.gasFor("summary", url);
      if (!url) return P("fail");
      o.lastTry = Date.now(); saveRec(o);
      var payload = { kind: "kaiwa", cls: cls, num: num, rows: pend.map(function (e) {
        if (e.mode === "warmup") return { t: e.t, mode: e.mode, pt: e.score, theme: e.rounds.map(function (r) { return r.name; }).join("・"),
          lines: e.rounds.map(function (r) { return r.name + "（" + r.pt + "）" + (r.said ? "：" + r.said : ""); }) };
        return { t: e.t, mode: e.mode, theme: themeJa(e), level: e.level || "", res: e.res || "", n: e.n, w: e.w, qs: e.qs, why: e.why, bec: e.bec,
          score: e.score, per: e.per || [], note: e.note || "", lines: e.lines || [] }; }) };
      if (window.SITE) SITE.tag(payload);
      return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          if (j && j.result === "ok") {
            // jigaku-30〜 は、入れた回のIDを got で返す。それより前の版はウォーミングアップを知らない（だまって捨てる）ので、送信ずみにしない。
            var ids = {}, left = 0, o2 = loadRec();
            if (j.got && j.got.length != null) j.got.forEach(function (id) { ids[String(id)] = 1; });
            else pend.forEach(function (e) { if (e.mode !== "warmup") ids[String(e.t)] = 1; });
            pend.forEach(function (e) { if (!ids[String(e.t)]) left++; });
            o2.list.forEach(function (e) { if (ids[String(e.t)]) e.sent = 1; }); saveRec(o2);
            return left ? "old" : "sent";
          }
          return (j && /kind/.test(String(j.message || ""))) ? "old" : "fail";
        })
        .catch(function () { return "fail"; });
    } catch (e) { return P("fail"); }
  }
  var SEND_MSG = { sent: "先生にも送りました ✓", noid: "学年と番号を入れると、先生にも送れます。", old: "先生への送信はまだです（サーバーの準備ができたら、自動で送ります）。",
    fail: "先生への送信はまだです（次にひらいたとき、自動で送ります）。", wait: "先生への送信はまだです（次にひらいたとき、自動で送ります）。", none: "" };

  // 1回ぶんを短い1行に
  function brief(e) {
    if (e.mode === "warmup") return "合計 " + e.score + "ポイント（" + e.rounds.map(function (r) { return r.name + " " + r.pt; }).join("・") + "）";
    if (e.mode === "ondoku") return "通じた度 " + e.score + " / 50（" + Math.round(e.score * 2) + "％）";
    var s = e.n + "発言・" + e.w + "語";
    if (e.mode === "guatemala") return s + "・質問" + e.qs + "つ";
    return (e.level ? e.level + "・" : "") + (e.res || "判定なし") + "　" + s + "・why " + e.why + "・because " + e.bec;
  }
  function themeJa(e) { var k = themeKey(e.theme); return k ? THEMES[k].ja : (e.theme || ""); }

  // 各モードのページ：結果を貼って記録する
  function initSave(mode) {
    if (!$("k_save")) return;
    if ($("k_cls")) {
      $("k_cls").value = ident("year"); $("k_num").value = han(ident("num"));
      $("k_cls").addEventListener("change", function () { identSet("year", this.value); });
      $("k_num").addEventListener("input", function () { this.value = han(this.value); identSet("num", this.value); });
    }
    $("k_save").addEventListener("click", function () {
      var box = $("k_saveMsg"), e = parseResult(mode, $("k_paste").value);
      function show(cls, html) { box.className = "msg show " + cls; box.innerHTML = html; }
      if (!$("k_paste").value.trim()) return show("ng", "AIが最後に出したまとまりを、上のわくに貼ってからおしてね。");
      if (!e) return show("ng", mode === "warmup"
        ? "お題ごとのポイントが見つかりませんでした。「===== WARMUP RESULT =====」から「===== END =====」までをコピーして貼ってね。"
        : mode === "ondoku"
        ? "合計（◯ / 50）が見つかりませんでした。「===== ONDOKU RESULT =====」から「===== END =====」までをコピーして貼ってね。"
        : "自分の発言の一覧が見つかりませんでした。「=====」で始まるまとまりを、「===== END =====」までコピーして貼ってね。");
      var before = ofMode(loadRec().list, mode), prev = before[before.length - 1], r = addRec(e);
      if (r === "dup") return show("ok", "この結果は、もう記録してあります。");
      if (r !== "ok") return show("ng", "この端末に保存できませんでした。");
      $("k_paste").value = "";
      var head = "記録しました：<b>" + esc(brief(e)) + "</b>" + (prev ? "<br>前回の自分：" + esc(brief(prev)) : ""),
        tail = '<br><a href="kiroku.html">📒 これまでの記録を見る</a>';
      show("ok", head + "<br>先生に送っています…" + tail);
      flushRec(true).then(function (r) {
        // いま記録した回が送れたかどうかで言う（前の回が残っていても、この回が届いていれば「送りました」）
        if (loadRec().list.some(function (x) { return x.t === e.t && x.sent; })) r = "sent";
        show("ok", head + (SEND_MSG[r] ? "<br>" + SEND_MSG[r] : "") + tail); });
    });
  }

  // TOP：3つのモードの記録のあらまし
  function renderTop() {
    var box = $("k_sum"); if (!box) return;
    var list = loadRec().list, h = "";
    if (!list.length) { box.innerHTML = '<span class="d">まだ記録がありません。会話が終わったら結果を貼ると、ここに出ます。</span>'; return; }
    MODE_ORDER.forEach(function (m) {
      var a = ofMode(list, m), last = a[a.length - 1], prev = a[a.length - 2];
      h += '<div class="sum"><b>' + MODES[m].e + " " + MODES[m].t + "</b>　" + a.length + "回";
      if (last) h += "<br>" + esc(when(last.t).split(" ")[0]) + "：" + esc(brief(last)) + (prev ? '<br><span class="prev">その前：' + esc(brief(prev)) + "</span>" : "");
      h += "</div>";
    });
    box.innerHTML = h;
  }

  // 記録のページ：モードごとに、1回ずつくわしく
  function renderKiroku() {
    var box = $("k_list"); if (!box) return;
    var list = loadRec().list, h = "";
    MODE_ORDER.forEach(function (m) {
      var a = ofMode(list, m);
      h += '<div class="card"><h2>' + MODES[m].e + " " + MODES[m].t + "　<small>" + a.length + "回</small></h2>";
      if (!a.length) { h += '<p class="hint">まだ記録がありません。</p></div>'; return; }
      if (a.length >= 2) h += '<p class="cmp">いちばん新しい記録：<b>' + esc(brief(a[a.length - 1])) + "</b><br>その前の自分：" + esc(brief(a[a.length - 2])) + "</p>";
      a.slice().reverse().forEach(function (e) {
        h += '<details class="rec"><summary><span class="dt">' + esc(when(e.t)) + "</span> " + esc(brief(e)) + (e.sent ? "" : ' <span class="unsent">未送信</span>') + "</summary><div class=\"body\">";
        if (themeJa(e)) h += "<p>テーマ：" + esc(themeJa(e)) + "</p>";
        if (m === "warmup") {
          h += '<table class="per"><tbody>';
          e.rounds.forEach(function (r) { h += "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.said) + '</td><td class="sc">' + r.pt + "</td></tr>"; });
          h += '<tr><td colspan="2"><b>合計</b></td><td class="sc">' + e.score + "</td></tr></tbody></table>";
          h += '<p class="hint">カタカナ英語でも、言えたら1ポイント。同じ表現は1回だけ数えます。</p>';
        } else if (m === "ondoku") {
          var T = THEMES[themeKey(e.theme)];
          if (e.per && T) {
            h += '<table class="per"><tbody>';
            T.lines.forEach(function (l, i) { h += "<tr><td>" + (i + 1) + "</td><td>" + esc(l[1]) + '</td><td class="sc">' + (e.per[i] == null ? "–" : e.per[i] + " / 5") + "</td></tr>"; });
            h += "</tbody></table>";
          } else if (e.per) h += "<p>各文：" + esc(e.per.map(function (v, i) { return (i + 1) + "=" + (v == null ? "–" : v); }).join("　")) + "</p>";
          h += '<p class="hint">通じた度は、音声入力の字がお手本とどれだけ同じだったか。発音の点ではありません。</p>';
        } else {
          h += "<p>発言 " + e.n + "回 ／ 英語 " + e.w + "語（1回あたり " + (e.n ? Math.round(e.w / e.n * 10) / 10 : 0) + "語）／ 質問 " + e.qs + "つ" +
            (m === "debate" ? " ／ why " + e.why + "回 ／ because " + e.bec + "回" : "") + "</p>";
          if (e.note) h += '<p class="note2"><b>ジャッジの講評</b><br>' + esc(e.note).replace(/\n/g, "<br>") + "</p>";
          if (e.lines.length) { h += "<p><b>自分の発言</b></p><ol class=\"lines\">"; e.lines.forEach(function (s) { h += "<li>" + esc(s) + "</li>"; }); h += "</ol>"; }
        }
        h += '<button class="btn ghost del" data-t="' + e.t + '">この記録を消す</button></div></details>';
      });
      h += "</div>";
    });
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll("button.del"), function (b) {
      b.addEventListener("click", function () {
        if (!confirm("この記録を消しますか？（元にもどせません）")) return;
        var o = loadRec(), t = Number(b.getAttribute("data-t"));
        o.list = o.list.filter(function (x) { return x.t !== t; });
        saveRec(o); renderKiroku();
      });
    });
  }

  /* ---------- 画面 ---------- */
  function copyText(t, done) {
    function fb() { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(true); } catch (e) { done(false); } document.body.removeChild(ta); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, fb); else fb();
  }
  function build() {
    var mode = window.KAIWA_MODE, t = "";
    if (mode === "warmup") t = pWarmup(Array.prototype.map.call(document.querySelectorAll("#k_topics input:checked"), function (x) { return x.value; }));
    if (mode === "guatemala") t = pGuatemala();
    if (mode === "ondoku") t = pOndoku($("k_theme").value);
    if (mode === "debate") t = pDebate($("k_theme").value, ($("k_free") ? $("k_free").value.trim() : ""), $("k_level").value);
    $("k_prompt").textContent = t;
    return t;
  }
  function init() {
    renderTop(); renderKiroku();
    // 前に送れなかった回があれば、少ししてから送る（記録のページは、送れたら「未送信」の印を消す）
    try { setTimeout(function () { flushRec(false).then(function (r) { if (r === "sent") renderKiroku(); }); }, 3000); } catch (e) {}
    if (!window.KAIWA_MODE || !$("k_prompt")) return;
    initSave(window.KAIWA_MODE);
    ["k_theme", "k_level", "k_free"].forEach(function (id) { if ($(id)) { $(id).addEventListener("change", build); $(id).addEventListener("input", build); } });
    if ($("k_theme") && $("k_freeRow")) {
      var sync = function () { $("k_freeRow").classList.toggle("hide", $("k_theme").value !== "free"); };
      $("k_theme").addEventListener("change", sync); sync();
    }
    if ($("k_topics")) {
      $("k_topics").innerHTML = WARM_ORDER.map(function (k, i) {
        return '<label class="chip"><input type="checkbox" value="' + k + '"' + (i < 2 ? " checked" : "") + "> " + esc(WARM[k].ja) + "</label>"; }).join("");
      $("k_topics").addEventListener("change", build);
    }
    build();
    $("k_go").addEventListener("click", function () {
      var btn = this, t = build();
      copyText(t, function (ok) {
        $("k_msg").className = "msg show" + (ok ? " ok" : " ng");
        $("k_msg").textContent = ok ? "コピーしました。ひらいたAIモードに貼りつけて、送信しよう。" : "コピーできませんでした。下の文を長押しでコピーしてください。";
        try { window.open(AI_URL, "_blank", "noopener"); } catch (e) { location.href = AI_URL; }
      });
    });
    $("k_copy").addEventListener("click", function () {
      var btn = this;
      copyText(build(), function (ok) { btn.textContent = ok ? "コピーしました ✓" : "コピーできませんでした"; setTimeout(function () { btn.textContent = "📋 コピーだけする"; }, 1600); });
    });
  }
  window.Kaiwa = { warmup: pWarmup, WARM: WARM, guatemala: pGuatemala, ondoku: pOndoku, debate: pDebate, THEMES: THEMES, LEVELS: LEVELS, parse: parseResult, flush: flushRec };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
