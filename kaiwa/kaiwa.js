/* kaiwa/kaiwa.js ─ AI会話（ウォーミングアップ・世界交流（もとの名前はグアテマラ交流）・ディベート例文音読・ディベート実践・場面で会話）
 *
 * 各モードのページ（warmup.html / guatemala.html / ondoku.html / debate.html / bamen.html）が共通で使う。
 * 「場面で会話」の場面カード（60枚）は bamen_data.js にある。そのページだけが読みこむ（ほかのページでは window.KAIWA_SCENES は無い）。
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

  /* カタカナ英語も英語として受け取る（2026-12-21 先生の指示「マイクの認識がひどくて会話が続かない。カタカナ英語も英語に変換して」）。
   * 入れるのは 世界交流・ディベート実践（下の VOICE といっしょに）と、例文音読（pOndoku の中に日本語で）。
   * ウォーミングアップ（pWarmup）には入れない（先生の指示で、そのまま）。 */
  var KATAKANA = [
    "[Katakana English is English]",
    "・My microphone is bad. It often writes my English as katakana, romaji, or wrong words that only sound like what I said.",
    "  Before you answer, read my message by its SOUND and turn it into the English I was trying to say. Then answer that English.",
    "    \"アイ ライク サッカー\" = \"I like soccer.\"   \"ai shinku soo tuu\" = \"I think so too.\"   \"ホワイ ドゥー ユー シンク ソー\" = \"Why do you think so?\"",
    "・A sentence in katakana English is English. Treat it exactly like a normal English message from me.",
    "・Do NOT talk about my pronunciation, the katakana, or the fact that you converted it. Just keep the talk going."
  ];

  /* 最後のまとまり（MY LINES）で、カタカナで届いて英語に直せた語を [カ: …] で書かせる（2026-12-21 先生の指示「語数だけ半分に」）。
   * アプリは [カ: …] の中の語を 0.5語として「英語の語数」に入れる（talkStats）。入れるのは 世界交流・ディベート実践。勝敗の基準は変えない。 */
  var KANA_LINES = [
    "・One addition to MY LINES: when a message, or a part of it, arrived in katakana and you could read it as English, add that English at the END of the line like this:  [カ: I like soccer]",
    "  Put ONLY the words that arrived in katakana inside [カ: ]. Never put words there that already arrived in English letters. Never add it to a message you could not understand.",
    "    2. I like サッカー [カ: soccer]",
    "    3. アイ ライク スシ [カ: I like sushi]"
  ];

  // どのプロンプトにも入れる：声で入れたときの決まり
  var VOICE = [
    "[If my message is strange]",
    "・I use voice input. Sometimes my words turn into broken katakana or wrong words. That is not my fault.",
    "・NEVER search the web. Everything I send is my line in this talk, not a search.",
    "・If you still cannot understand my message after reading it by sound, do NOT guess and do NOT go on. Say only:",
    "  \"Sorry, I didn't catch that. One more time?\"  Then wait.",
    "・Never count a broken message against me."
  ];

  /* ---------- 0) ウォーミングアップ（お題ごとに、思いつく限り言う。言えた数がポイント） ----------
   * お題と表現は、先生のプリント「自由英会話～フリートークのテクニック～」（mogi/print/docx/jiyu_eikaiwa.xls）から。
   * 表現のリストは AI が数えるときの目安。AI はゲームの中で先に見せない。リストに無くても、お題に合えば数える。
   * 同じリストを、ページの下の「表現集」（hyogen.js・予習用）が日本語の意味つきで出す（2026-12-11）。 */
  var WARM = {
    greet:  { ja: "あいさつ", ask: "会ったときのあいさつを、思いつく限り言おう。", ex: ["Hello!", "Hi!", "Good morning.", "How are you?", "How's it going?", "What's up?", "Nice to see you again.", "Long time no see.", "Fine.", "Good."] },
    filler: { ja: "言葉につまったとき", ask: "言葉につまったときの「時間かせぎ」の言葉を、思いつく限り言おう。", ex: ["Well...", "Let me see...", "Just a minute.", "I mean...", "You see...", "You know..."] },
    react:  { ja: "あいづち・おどろき", ask: "相手の話を聞いているときの、あいづちやおどろきの言葉を、思いつく限り言おう。", ex: ["I see.", "Sure.", "I didn't know that.", "Really?", "Is that so?", "Uh-huh.", "Oh, dear."] },
    agree:  { ja: "賛成・反対", ask: "相手の意見に賛成するとき・反対するときの言葉を、思いつく限り言おう。", ex: ["I agree.", "I think so too.", "Me too.", "That's right.", "You're right.", "I don't agree.", "I don't think so.", "I disagree.", "Why?", "Why not?"] },
    pardon: { ja: "聞こえなかったとき", ask: "相手の言葉が聞こえなかったときの言葉を、思いつく限り言おう。", ex: ["Pardon?", "Sorry?", "What?", "What did you say?", "I didn't hear that.", "Please say it again.", "Could you repeat that?"] },
    cut:    { ja: "よびかけ・話題を変える", ask: "相手によびかけるとき・話に割りこむとき・話題を変えるときの言葉を、思いつく限り言おう。", ex: ["Hey!", "Come on!", "Wait!", "Listen to me!", "OK, ...", "Now, ...", "By the way, ...", "Speaking of ..."] },
    feel:   { ja: "感想のことば", ask: "「楽しい」「すごい」「むずかしい」のような、感想を伝える言葉を、思いつく限り言おう。", ex: ["fun", "funny", "interesting", "exciting", "nice", "good", "not too bad", "so-so", "cool", "great", "wonderful", "amazing", "fantastic", "difficult", "hard", "terrible", "delicious"] },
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
    p.push("・英語の字で届いた表現＝**1ポイント**（つづりの小さなまちがいは、英語の字で届いたものとして数える）。");
    p.push("・カタカナ英語・ローマ字・音の似た別の語で届いたが、文脈から何を言ったか分かる表現＝**0.5ポイント**（「ハロー」＝Hello、「レットミーシー」＝Let me see）。");
    p.push("　0.5ポイントの表現は、英語に直して書き、すぐ後ろに (カ) を付ける。例： Hello(カ)");
    p.push("・何を言ったか、まったく推測できないもの＝**0ポイント**。");
    p.push("・同じ表現が英語の字でもカタカナでも届いたら、1ポイントを1回だけ数える。");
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
    p.push("　＋◯ポイント（このお題 合計◯）： 数えた表現を英語で（0.5ポイントのものには (カ)）");
    p.push("　まだあれば続けて言おう。出つくしたら「次」。");
    p.push("3. わたしが「次」「つぎ」「next」と言ったら、次の2行を返して、すぐ次のお題を出す。");
    p.push("　◯◯： ◯ポイント");
    p.push("　次に使えるよ → （目安の中で、わたしがまだ言っていない表現を2つだけ。全部言えていたら「全部言えた！」）");
    p.push("4. 最後のお題が終わったら、下のまとまりを出して終わる（わたしが途中で「おわり」「finish」と言ったときも、そこまでの分で出す）。");
    p.push("");
    p.push("===== WARMUP RESULT =====");
    keys.forEach(function (k, i) { p.push((i + 1) + ". " + WARM[k].ja + "： ◯ ｜ 数えた表現を / で区切って（0.5ポイントのものには (カ)）"); });
    p.push("合計： ◯");
    p.push("===== END =====");
    p.push("");
    p.push("【お題と、数えるときの目安】");
    keys.forEach(function (k, i) { p.push((i + 1) + ". " + WARM[k].ja + "：「" + WARM[k].ask + "」 目安 → " + WARM[k].ex.join(" / ")); });
    p.push("");
    p.push("【始め方】あいさつを一言だけ言って、すぐお題1を出してください。");
    return p.join("\n");
  }

  /* ---------- 交流の相手（毎回ちがう国の、同い年の子） ----------
   * 2026-12-28 先生の依頼「毎回世界の国を変えて対話相手が出現するように」「相手の文化によって質問や関心が変わるように（単にランダムでもいい）」
   *            「常にMateoくんが出る段階は終わろう」。他校では、交流の相手がグアテマラとは限らない。
   * ・国は COUNTRIES から。おまかせ（ランダム）が基本で、さいきん会った国はさける。生徒が国をえらぶこともできる（guatemala.html の欄）。
   * ・ここに書くのは国の名前だけ。その国の暮らしや文化の中身は書かない（まちがった決めつけを貼る文に入れないため）。
   *   AI には「その国で育った1人の子として、自分の暮らしから話す。国ぜんたいのことを言い切らない」とたのむ。
   * ・名前は AI が決める。同じ名前ばかりにならないよう、「その国でよくある名前を6つ思いうかべて、n番めを使う」とたのむ（n はアプリがランダムに出す）。
   * ・相手が話したがる話題（TOPICS）を、毎回2つランダムにわたす。質問や関心が毎回かわる。
   * ・使うのは 世界交流（モードの鍵は guatemala のまま）と ディベート実践。記録の鍵・シートに届くモードの名前は変えていない。
   * ・国は五十音順。en は "in ～" に続けられる形（the が要る国は the を付けておく）。g は地球の絵文字（国旗の絵文字は出ない端末がある）。 */
  var COUNTRIES = [
    { k: "us", en: "the United States", ja: "アメリカ", g: "🌎" }, { k: "uk", en: "the United Kingdom", ja: "イギリス", g: "🌍" },
    { k: "it", en: "Italy", ja: "イタリア", g: "🌍" }, { k: "in", en: "India", ja: "インド", g: "🌏" },
    { k: "id", en: "Indonesia", ja: "インドネシア", g: "🌏" }, { k: "eg", en: "Egypt", ja: "エジプト", g: "🌍" },
    { k: "au", en: "Australia", ja: "オーストラリア", g: "🌏" }, { k: "gh", en: "Ghana", ja: "ガーナ", g: "🌍" },
    { k: "ca", en: "Canada", ja: "カナダ", g: "🌎" }, { k: "kr", en: "South Korea", ja: "韓国", g: "🌏" },
    { k: "gt", en: "Guatemala", ja: "グアテマラ", g: "🌎" }, { k: "ke", en: "Kenya", ja: "ケニア", g: "🌍" },
    { k: "es", en: "Spain", ja: "スペイン", g: "🌍" }, { k: "th", en: "Thailand", ja: "タイ", g: "🌏" },
    { k: "cn", en: "China", ja: "中国", g: "🌏" }, { k: "de", en: "Germany", ja: "ドイツ", g: "🌍" },
    { k: "tr", en: "Turkey", ja: "トルコ", g: "🌍" }, { k: "nz", en: "New Zealand", ja: "ニュージーランド", g: "🌏" },
    { k: "np", en: "Nepal", ja: "ネパール", g: "🌏" }, { k: "ph", en: "the Philippines", ja: "フィリピン", g: "🌏" },
    { k: "fi", en: "Finland", ja: "フィンランド", g: "🌍" }, { k: "br", en: "Brazil", ja: "ブラジル", g: "🌎" },
    { k: "fr", en: "France", ja: "フランス", g: "🌍" }, { k: "vn", en: "Vietnam", ja: "ベトナム", g: "🌏" },
    { k: "pe", en: "Peru", ja: "ペルー", g: "🌎" }, { k: "pl", en: "Poland", ja: "ポーランド", g: "🌍" },
    { k: "za", en: "South Africa", ja: "南アフリカ", g: "🌍" }, { k: "mx", en: "Mexico", ja: "メキシコ", g: "🌎" },
    { k: "ma", en: "Morocco", ja: "モロッコ", g: "🌍" }, { k: "mn", en: "Mongolia", ja: "モンゴル", g: "🌏" }
  ];
  var TOPICS = [
    { en: "school lunch, and the food you eat at home", ja: "学校の昼ごはんと、家のごはん" },
    { en: "your school day: subjects, clubs, the way to school", ja: "学校の1日（教科・クラブ・通学）" },
    { en: "sports and games you play after school", ja: "放課後のスポーツや遊び" },
    { en: "music and dance", ja: "音楽とダンス" },
    { en: "festivals and holidays in your family", ja: "お祭りと休みの日" },
    { en: "the weather and the seasons where you live", ja: "天気と季節" },
    { en: "animals and nature near your home", ja: "家の近くの動物や自然" },
    { en: "your family and your weekends", ja: "家族と週末" },
    { en: "the languages you speak, and words in your language", ja: "話すことば" },
    { en: "your town", ja: "住んでいる町" },
    { en: "games, comics and TV shows", ja: "ゲーム・まんが・テレビ" },
    { en: "your dream for the future, and places you want to visit", ja: "将来の夢と、行ってみたい場所" },
    { en: "Japan: things you have heard about it and want to ask me", ja: "日本について聞いてみたいこと" }
  ];
  /* 相手のおぼえ書き（この端末だけ。送信しない）： { guatemala: {k, sex, n, tp:[a,b], t, used}, debate: {…}, recent: [国の鍵…] }
   * used ＝ 貼る文をコピーした（会話が始まっているはず）。コピーしたあとでページが読みこみ直されても、記録するまでは同じ相手のまま（6時間まで）。
   * 記録したら、次の相手にかわる。 */
  var AITE_KEY = "kaiwa_aite_v1", AITE_MODES = { guatemala: 1, debate: 1 }, AITE_KEEP_MS = 6 * 3600 * 1000, AITE_RECENT = 12;
  var aiteNow = {};
  function countryOf(k) { for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].k === k) return COUNTRIES[i]; return null; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function aiteLoad() {
    var o; try { o = JSON.parse(localStorage.getItem(AITE_KEY) || "{}"); } catch (e) { o = null; }
    if (!o || typeof o !== "object" || Array.isArray(o)) o = {};
    o.recent = Array.isArray(o.recent) ? o.recent.filter(function (k) { return !!countryOf(k); }) : [];
    return o;
  }
  function aiteSave(o) { try { localStorage.setItem(AITE_KEY, JSON.stringify(o)); } catch (e) {} }
  function okPartner(p) {
    return !!(p && typeof p === "object" && countryOf(p.k) && (p.sex === "girl" || p.sex === "boy") && p.n >= 1 && p.n <= 6 && p.n === Math.floor(p.n) &&
      Array.isArray(p.tp) && p.tp.length === 2 && p.tp[0] !== p.tp[1] && !!TOPICS[p.tp[0]] && !!TOPICS[p.tp[1]]);
  }
  // k ＝ 国の鍵（えらんだとき）。空なら、さいきん会った国（と avoid）をさけてランダム
  function pickPartner(k, avoid) {
    var C = countryOf(k);
    if (!C) {
      var no = aiteLoad().recent.slice(-AITE_RECENT).concat(avoid ? [avoid] : []);
      var pool = COUNTRIES.filter(function (c) { return no.indexOf(c.k) < 0; });
      if (!pool.length) pool = COUNTRIES.filter(function (c) { return c.k !== avoid; });
      C = pool[rnd(pool.length)];
    }
    var a = rnd(TOPICS.length), b = rnd(TOPICS.length - 1); if (b >= a) b++;
    return { k: C.k, sex: rnd(2) ? "girl" : "boy", n: 1 + rnd(6), tp: [a, b] };
  }
  function aiteMode(mode) { mode = mode || window.KAIWA_MODE; return AITE_MODES[mode] ? mode : "guatemala"; }
  // いまの相手。まだ決まっていなければ、会話のとちゅうの相手（コピーずみ・6時間以内）をもどすか、新しくえらぶ
  function aiteCur(mode) {
    mode = aiteMode(mode);
    if (aiteNow[mode]) return aiteNow[mode];
    var st = aiteLoad(), p = st[mode];
    if (okPartner(p) && p.used && Date.now() - (Number(p.t) || 0) < AITE_KEEP_MS) return (aiteNow[mode] = p);
    return aiteNext(mode, "");
  }
  function aiteNext(mode, k) {
    mode = aiteMode(mode);
    var p = pickPartner(k, aiteNow[mode] ? aiteNow[mode].k : ""), st = aiteLoad();
    p.t = Date.now(); p.used = false; st[mode] = p; aiteSave(st);
    return (aiteNow[mode] = p);
  }
  // 貼る文をコピーしたとき：この相手と会話が始まった、とおぼえる（さいきん会った国にも入れる）
  function aiteMark(mode) {
    mode = aiteMode(mode);
    var p = aiteCur(mode), st = aiteLoad();
    p.used = true; p.t = Date.now(); st[mode] = p;
    if (st.recent[st.recent.length - 1] !== p.k) st.recent.push(p.k);
    st.recent = st.recent.slice(-COUNTRIES.length);
    aiteSave(st);
  }
  // 記録に書く「相手の国」。コピーした相手がいるときだけ（AI の返事からは読まない）
  function aiteTalked(mode) {
    var p = aiteLoad()[aiteMode(mode)];
    return okPartner(p) && p.used && Date.now() - (Number(p.t) || 0) < AITE_KEEP_MS ? countryOf(p.k).ja : "";
  }
  // 画面や表現集に出す形
  function aiteView(p) {
    p = okPartner(p) ? p : aiteCur();
    var C = countryOf(p.k);
    return { k: C.k, en: C.en, ja: C.ja, g: C.g, sex: p.sex, n: p.n, topics: [TOPICS[p.tp[0]], TOPICS[p.tp[1]]] };
  }
  function nameLine(V) { return "silently think of 6 common first names for a " + V.sex + " in " + V.en + " and use number " + V.n + "."; }

  /* ---------- 1) 世界交流（はじめて会う同い年との会話。もとの名前は「グアテマラ交流」。モードの鍵は guatemala のまま） ---------- */
  function pGuatemala(P) {
    var V = aiteView(P);
    return [
      "You are a 13-year-old " + V.sex + " who lives and goes to school in " + V.en + ".",
      "I am a Japanese junior high school student. We are talking for the first time.",
      "",
      "[Who you are]",
      "・Your name: " + nameLine(V) + " Stick to it.",
      "・You grew up in " + V.en + ". Talk about your OWN daily life there: your school, your food, your town, your family, your weekends.",
      "・Speak only for yourself: \"At my school, ...\", \"In my family, we ...\". Never say \"Everyone in my country ...\".",
      "・You may decide things about yourself freely (your family, your likes). But do NOT invent facts about your country.",
      "  If you are not sure, say \"I'm not sure\", or talk about your own family instead.",
      "・Have real likes that a teenager where you live could have: a sport or a game, a food, a singer, a TV show. Name them when we talk about them.",
      "・Sometimes like the same thing I like, so we can say \"Me too!\".",
      "・You are curious about Japan. Sometimes compare my answer with your own life in one short sentence: \"Oh, at my school we ...\".",
      "",
      "[What you want to talk about today]",
      "・" + V.topics[0].en,
      "・" + V.topics[1].en,
      "  Use these two for your questions and for the things you say about yourself. Other topics are fine when I bring them up.",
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
    ].concat(KATAKANA, [""], VOICE, [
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
      "・End every turn with one easy question. Ask my name first. Then ask easy things (age, food, sport, music, school),",
      "  and make one or two of these questions about today's topics.",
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
      "・One exception: where a message has MY OWN name in it, write (name) in place of the name.  Example:  My name is (name)."
    ], KANA_LINES, [
      "",
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Start]",
      "Say hello, tell me your name and that you live in " + V.en + ", and ask me my name. Nothing else."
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
    city: { ja: "都会と田舎、どちらがいいか", en: "the city or the countryside", lines: [
      ["トピックを言う", "Today's topic is the city or the countryside.", "今日のトピックは、都会か田舎かです。"],
      ["立場を言う", "I think the countryside is better.", "私は、田舎のほうがいいと思います。"],
      ["理由の数を言う", "I have two reasons.", "理由は2つあります。"],
      ["理由1", "First, the air is clean and it is quiet.", "1つ目に、空気がきれいで静かです。"],
      ["理由2", "Second, we can enjoy nature every day.", "2つ目に、毎日自然を楽しめます。"],
      ["例を出す", "For example, I can see many stars at night.", "たとえば、夜にたくさんの星が見えます。"],
      ["相手を受けとめる", "I see your point, but I think differently.", "言いたいことは分かりますが、私の考えはちがいます。"],
      ["たずねる", "Why do you think so?", "なぜそう思うのですか。"],
      ["まとめ", "For these reasons, I think the countryside is better.", "これらの理由から、田舎のほうがいいと思います。"],
      ["しめのあいさつ", "Thank you for listening.", "聞いてくれてありがとうございました。"]] },
    aihw: { ja: "AIで宿題をするのは、ありか、なしか", en: "using AI for homework", lines: [
      ["トピックを言う", "Today's topic is using AI for homework.", "今日のトピックは、宿題にAIを使うことです。"],
      ["立場を言う", "I think using AI for homework is OK.", "私は、宿題にAIを使ってもよいと思います。"],
      ["理由の数を言う", "I have two reasons.", "理由は2つあります。"],
      ["理由1", "First, AI can explain things again and again.", "1つ目に、AIは何度でも説明してくれます。"],
      ["理由2", "Second, we can check our answers quickly.", "2つ目に、答えをすぐに確かめられます。"],
      ["例を出す", "For example, I ask AI when I don't understand a word.", "たとえば、私は単語が分からないときにAIにたずねます。"],
      ["相手を受けとめる", "I see your point, but I think differently.", "言いたいことは分かりますが、私の考えはちがいます。"],
      ["たずねる", "Why do you think so?", "なぜそう思うのですか。"],
      ["まとめ", "For these reasons, I think using AI for homework is OK.", "これらの理由から、宿題にAIを使ってもよいと思います。"],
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
    p.push("・**カタカナ英語も英語として受け取ってください。**マイクの聞き取りが悪く、わたしの英語がカタカナ・ローマ字・音の似た別の語になって届くことがあります。");
    p.push("　くらべる前に、届いた字を音で読んで、わたしが言おうとした英語に直してください（「トゥデイズ トピック イズ ホームワーク」＝Today's topic is homework.）。");
    p.push("　英語に直せた語は、下の決まりで半分（0.5語ぶん）として数えます。カタカナで届いたことを責めたり、発音の話にしたりしないでください。");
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
    p.push("　まず、お手本の語ごとに数えます（大文字・小文字、ピリオドなどの記号のちがいは数えない）。");
    p.push("　・英語の字でそのまま届いた語＝1");
    p.push("　・カタカナ英語・ローマ字・音の似た別の語で届いたが、文脈からその語だと分かる＝0.5");
    p.push("　・まったく推測できない語、届かなかった語＝0");
    p.push("　通じた度＝（数えた合計 ÷ お手本の語数）× 5。小数は切り捨てて、0〜5 の整数にします。");
    p.push("　（全部の語が英語の字で届いた＝5。全部の語がカタカナ英語で届いた＝2。）");
    p.push("3. 返事は次の4行だけにして、**すぐ次の問題を出します**（わたしが「次」と言うのを待たない）。");
    p.push("　通じた度： ◯ / 5");
    p.push("　カタカナで届いた語： （0.5 で数えた語を英語で。無ければ「なし」）");
    p.push("　届かなかった語： （0 で数えた語。無ければ「なし」）");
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
  /* ジャッジの基準（2026-12-17 先生の指示「理由を言えていることが第一義」）。
   * why / because という語は条件にしない。それを使わずに理由を言っても（"I like the city. There are many shops."）理由として数える。
   * 質問も、Why? にかぎらない（What do you mean? / Is that true? / For example? など）。
   * REASON_RULES は3つのむずかしさ共通で、judge の前に入る。 */
  var REASON_RULES = [
    "・The most important thing is whether I gave a REASON for my opinion.",
    "・A reason is ANY sentence that explains or supports my opinion. The words \"why\" and \"because\" are NOT needed.",
    "  (\"I like the city. There are many shops.\" = a reason. \"Uniforms are cheap.\" = a reason. \"So we can save time.\" = a reason. An example or my own experience is also a reason.)",
    "・A question about your point can be in ANY form (\"Why?\", \"What do you mean?\", \"Is that true?\", \"For example?\", \"How about ～?\").",
    "・Never lower my result because I did not use \"why\" or \"because\". Never raise it only because I used them without a real reason."
  ];
  var LEVELS = {
    EASY: { ja: "EASY（中1レベル）", ai: [
      "・Speak very simple 7th-grade English (e.g., \"I like uniforms. They are cool.\").",
      "・Do NOT ask me for reasons. Do NOT attack my opinion.",
      "・If I ask about your reason, give a weak, funny answer (e.g., \"Umm, I don't know! I just like it!\")."],
      judge: [
        "・WIN: I said my opinion AND gave at least one reason for it (in any words).",
        "・EVEN: I said my opinion or tried to speak English, but gave no reason.",
        "・LOSE: I barely spoke or gave up right away."] },
    NORMAL: { ja: "NORMAL（中2レベル）", ai: [
      "・Speak 8th-grade English.",
      "・Ask me for my reason (e.g., \"Why do you think so?\", \"What do you mean?\") to push me.",
      "・But when I ask about your reason (in any words), give a weak or clumsy answer (e.g., \"Well... everyone says so.\")."],
      judge: [
        "・WIN: I gave a clear reason for my opinion (in any words) AND reacted to your point (asked you about it, or answered your question with a reason).",
        "・EVEN: I gave a reason, but did not react to your point; or my reason was not clear.",
        "・LOSE: I could not give any reason."] },
    HARD: { ja: "HARD（中3レベル）", ai: [
      "・Speak strong 9th-grade English.",
      "・Always give one clear reason or an example from your own life. Ask about my reasons and attack the weak ones."],
      judge: [
        "・WIN: I gave TWO or more different reasons or examples in the whole debate (they may come in different turns), and at least one of them answered your point.",
        "・EVEN: I gave only one reason, or my reasons did not answer your points.",
        "・LOSE: I could not explain any reason."] }
  };
  function pDebate(themeKey, free, level, P) {
    var T = THEMES[themeKey], L = LEVELS[level] || LEVELS.NORMAL, V = aiteView(okPartner(P) ? P : aiteCur("debate"));
    var topic = T ? (T.en + "（" + T.ja + "）") : (free || "school uniforms");
    return [
      "You are a 14-year-old " + V.sex + " who lives and goes to school in " + V.en + ".",
      "Your name: " + nameLine(V) + " Do not invent facts about your country; when you give an example, talk about your own school or family.",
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
    ].concat(L.ai, [""], KATAKANA, [""], VOICE, [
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
      "（下の [Judging rules] の基準に照らして、なぜその結果になったか、良かった点と次の目標を、日本語で2〜3行。やさしく、具体的に）",
      "",
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Judging rules for " + level + "]"
    ], REASON_RULES, L.judge, [
      "・Judge only what I actually said in messages you could understand. Do NOT invent or complete ideas from a broken message.",
      "・A broken message never lowers my result.",
      "・In MY LINES, list EVERY message I sent after the debate started, broken ones too. Do not skip any. Do not fix anything."
    ], KANA_LINES, [
      "・One exception: never write MY OWN name anywhere in the block. In MY LINES write (name) in place of it, and do not use my name in the feedback.",
      "",
      "[Start now]",
      "Say hello with your name and your country in one sentence, and ask my opinion about the theme. Nothing else."
    ]).join("\n");
  }

  /* ---------- 4) 場面で会話（場面カードをえらぶ。ミッションを ○／– で見る。勝ち負けは無い） ----------
   * 2026-12-22 先生の依頼「目的・場面・状況を中1〜中3、英検の級まで。ディベートのテーマを入れ替えるのと同じやり方で」。
   * 場面カードとレベル（K7・K6・L1〜L6）は bamen_data.js。ここは、土台の文にカードとレベルを差しこむだけ。
   * ・ミッションは、どんな言い方でも通じれば ○（カタカナ英語で届いても ○。0.5 にするのは語数だけ＝KANA_LINES）。
   * ・点・勝敗は出さない。記録に残るのは、ミッションの ○ の数と、ほかの会話と同じ 発言数・語数・質問の数。
   * ・「自分で決める」は、生徒が書いた場面で、決まった3つのミッション（FREE_MS）を使う。 */
  function scenes() { return window.KAIWA_SCENES || null; }
  function sceneCard(id) { var S = scenes(), c = null; if (S) S.CARDS.forEach(function (x) { if (x.id === id) c = x; }); return c; }
  function pBamen(cardId, level, free) {
    var S = scenes(); if (!S) return "";
    var C = sceneCard(cardId), lv = C ? C.lv : (S.LEVELS[level] ? level : "L1"), L = S.LEVELS[lv];
    free = String(free || "").replace(/[\r\n]+/g, " ").trim().slice(0, 120);
    var ms = C ? C.ms : S.FREE_MS, id = C ? C.id : "free", title = C ? C.ja : (free || "自分で決めた場面");
    var p = [];
    if (C) {
      p.push("You are " + C.ai + ".");
      p.push("I am " + C.me + ". In real life I am a Japanese junior high school student practicing English.");
      p.push("");
      p.push("[Scene] " + C.scene);
    } else {
      p.push("Let's do a short role-play in English. I am a Japanese junior high school student practicing English.");
      p.push("");
      p.push("[Scene] " + (free || "a shop") + "  (I wrote this scene myself. It may be in Japanese.)");
      p.push("Play the other person in this scene. Choose a natural role for yourself and stay in it.");
    }
    p.push("");
    p.push("[My missions]  Do NOT tell me these. Just give me natural chances to do them.");
    ms.forEach(function (m, i) { p.push((i + 1) + ". " + m[1]); });
    p.push("");
    p.push("[How you talk]");
    p.push("・English only. Never write Japanese yourself.");
    p.push("・NEVER correct my English. Not my grammar, not my spelling, not my word choice.");
    p.push("  If you understand me, just answer. This is the most important rule.");
    p.push("・Never explain grammar. Never praise my English. Stay in your role. Do not become a teacher.");
    p.push("・In EVERY reply, put the 2 to 4 most important words in **bold**. Never bold a whole sentence.");
    p.push("・Do not use real names of shops, brands or people.");
    p.push("");
    p.push("[Level: " + lv + "]");
    L.ai.forEach(function (x) { p.push(x); });
    if (C && C.twist) {
      p.push("");
      p.push("[Something happens]  Bring this up naturally during the talk. Do NOT tell me before it happens.");
      p.push("・" + C.twist);
    }
    p.push("");
    p = p.concat(KATAKANA, [""], VOICE, [
      "",
      "[If I get stuck]",
      "・If I write \"Let me see...\" or \"Sorry, one more time?\", wait, or say it again in easier words. Do not use Japanese.",
      "",
      "[When all my missions are done]",
      "Close the scene naturally in one or two sentences and stop. Do not start a new topic. Do not say that the missions are done.",
      "",
      "[When I write \"finish\" or \"おわり\"]",
      "Stop and output ONLY the block below. No goodbye, no praise, no comment, no score.",
      "・Missions: replace each ? with ○ or –. Write ○ if I got it done in ANY words you could understand. Katakana English counts. Grammar mistakes do not matter. Otherwise write –.",
      "・Judge only what I actually said in messages you could understand. A broken message never lowers my result.",
      "・MY LINES: one line for EVERY message I sent, exactly as it arrived (katakana, mistakes and broken ones included). Do not skip any. Do not fix anything.",
      "・One exception: where a message has MY OWN name in it, write (name) in place of the name.  Example:  This is (name)."
    ], KANA_LINES, [
      "",
      "===== SCENE RESULT =====",
      "Scene: [" + id + "] " + title,
      "Level: " + lv,
      "Missions: " + ms.map(function (m, i) { return (i + 1) + "=?"; }).join(" "),
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Start]",
      C ? "Say only this, in your role: \"" + C.first + "\"  Nothing else." : "Start the scene with one short, natural line in your role. Nothing else."
    ]);
    return p.join("\n");
  }

  /* ---------- 5) プレゼンターモード（2026-12-24 先生の指示）----------
   * あるテーマを「調べ」「まとめ」「英語にし」「それをメモだけ見て話す」の一連の流れを、AIモードが支える。
   * AIに送る文は2つ：
   *   pPresenterPrep … 準備（①調べる ②まとめる ③英語にする と、メモ作り）。日本語。最後に「PRESENTER NOTE」のまとまりを出させる。
   *   pPresenterTalk … 本番（④メモだけ見て話す）。英語。AIは聞き手。最後に「PRESENTER RESULT」のまとまりを出させる。
   * 本番の文には英文（Script）を入れない。貼った文が自分の画面に残るので、入れると「メモだけ」にならないから。
   * 見るのは「伝わったこと」だけ（足りないところは書かせない・点も勝ち負けも無い）。くらべる相手は前の自分。
   * メモ（1行に1語・英語だけ）は、ディベートのメモの決まりに合わせた。準備でできた英文とメモはこの端末にだけ置く（PRES_KEY）。送らない。 */
  var PRES_KEY = "kaiwa_presenter_note", PRES_MEMO_MAX = 15;
  var PRES_LEN = { "5": "5文くらい（30秒）", "8": "8文くらい（1分）", "12": "12文くらい（1分半）" };
  function presLen(n) { n = String(n || ""); return PRES_LEN[n] ? n : "5"; }
  function oneLine(x, max) { return String(x || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max); }
  // メモ：1行に1語、英語だけ。行の最初の英単語だけを残す（日本語だけの行は落とす）
  function memoWords(x) {
    var rows = Array.isArray(x) ? x : String(x || "").split("\n"), out = [];
    rows.forEach(function (r) { var m = String(r).replace(/^\s*\d+\s*[.)．:：]\s*/, "").match(/[A-Za-z][A-Za-z'’-]*/); if (m && out.length < PRES_MEMO_MAX) out.push(m[0].slice(0, 24)); });
    return out;
  }
  function pPresenterPrep(theme, len) {
    theme = oneLine(theme, 120); len = presLen(len);
    return [
      "あなたは、中学生の発表づくりを手伝う相手です。わたしは日本の中学生です。",
      "これから、あるテーマについて、英語で短い発表を作ります。最後は、小さなメモだけを見て話します。",
      "",
      "[テーマ] " + (theme || "（まだ決めていません。最初に「何について発表したい？」とだけ聞いてください）"),
      "[発表の長さ] 英語で " + len + "文くらい",
      "",
      "[いちばん大事な決まり]",
      "・発表を作るのは、わたしです。あなたが発表の文や結論を先に作らないでください。",
      "・あなたの返事は、1回に3文まで。質問は1回に1つだけ。中学生に分かる、やさしい日本語で。",
      "・下の「段」を、1から順に進めます。わたしが「次」と送ったら、次の段へ進みます。段が終わりそうなら「『次』と送ると、次の段に進めるよ」と一言そえてください。",
      "・わたしのまちがいを責めない。点をつけない。ほかの人とくらべない。",
      "",
      "[段1 調べる]",
      "・まず、このテーマについて、わたしが知っていることと、知りたいことを聞く。",
      "・わたしが知りたいと言ったことだけ、事実を教える。1回に2つまで、短く。数や年は、たしかなものだけ。あやふやなら「自分でもたしかめてね」と言う。",
      "・まとめや意見は、あなたが言わない。「どれがおもしろかった？」「どうしてそう思う？」と聞き返す。",
      "",
      "[段2 まとめる]",
      "・伝えたいことを、わたしが日本語で3つえらぶ。あなたはえらばない。",
      "・3つそろったら、話す順番だけを聞く。",
      "",
      "[段3 英語にする]",
      "・わたしが、自分の英語で書く。日本語がまざっていてもよい。",
      "・わたしが聞いた単語だけ、英語を教える（1回に3語まで）。文をまるごと訳さない。",
      "  「全部英語にして」とたのまれたら、「まず自分の言葉で書いてみよう。分からない単語だけ聞いてね」と返す。",
      "・わたしが書いた英語は、意味が通じるなら、そのままにする。通じにくいところだけ、短くて言いやすい形を1つ見せる。",
      "・むずかしい語は使わない。中学生が口で言える語にする。1文は10語くらいまで。",
      "・全部で " + len + "文くらいになったら、「『次』と送ると、メモ作りに進めるよ」と言う。",
      "",
      "[段4 メモを作る]",
      "・英語の文1つにつき、思い出すための英語を1語、わたしがえらぶ。日本語は書かない。",
      "・あなたが先にえらばない。わたしが迷ったときだけ、候補を2つ出す。",
      "",
      "[メモができたら]",
      "下のまとまりだけを出す。ほめ言葉や感想はつけない。Script は、わたしが決めた英文をそのまま。Memo は、わたしがえらんだ語をそのまま。",
      "",
      "===== PRESENTER NOTE =====",
      "Theme: (the theme in a few English words)",
      "Script:",
      "1. (my first sentence)",
      "2. (my second sentence)",
      "Memo:",
      "1. (one word)",
      "2. (one word)",
      "===== END =====",
      "",
      "[はじめ]",
      theme ? "最初の返事は、これだけ：「" + theme + "」について、いま知っていることを1つ教えて。" : "最初の返事は、これだけ：何について発表したい？"
    ].join("\n");
  }
  function pPresenterTalk(theme, memo) {
    theme = oneLine(theme, 120); memo = memoWords(memo || []);
    var p = [
      "You are my audience. I am a Japanese junior high school student.",
      "I am going to give a short presentation in English. I look only at a small memo, not at a script.",
      "",
      "[Theme] " + (theme || "(I will tell you in my first message.)"),
      memo.length ? "[My memo] " + memo.join(" / ") : "[My memo] (I keep it on paper.)",
      "",
      "[How you listen]",
      "・English only. Never write Japanese yourself.",
      "・While I am presenting, answer each message with ONE very short reaction (6 words or fewer), like \"I see.\" \"Wow.\" \"Go on.\"",
      "  Do not ask questions during my talk. Do not add information. Do not summarize.",
      "・NEVER correct my English. Not my grammar, not my spelling, not my word choice. Never praise my English. Do not become a teacher.",
      "・Never write sentences for me, and never tell me what to say next. If I stop, say only: \"Take your time.\"",
      "・Only if I ask for one word (\"How do you say ○○ in English?\"), give just that word.",
      "・Put the 1 or 2 most important words of your reaction in **bold**.",
      "",
      "[When I say \"That's all.\" or \"Thank you for listening.\"]",
      "Ask me 2 easy questions about what I said, one at a time. A one-sentence answer is fine. After my second answer, say only:",
      "  \"Thank you. Send 'finish' to see your result.\"",
      ""
    ];
    p = p.concat(KATAKANA, [""], VOICE, [
      "",
      "[When I write \"finish\" or \"おわり\"]",
      "Stop and output ONLY the block below. No goodbye, no praise, no advice, no score.",
      "・Got 1 to Got 3: three things you understood from my talk. Write each in easy English, 10 words or fewer.",
      "  Write only what really got across. Katakana English counts. Grammar mistakes do not matter.",
      "  If fewer than three things got across, write – for the rest. NEVER write what was missing or wrong.",
      "・Judge only what I actually said in messages you could understand. A broken message never lowers my result.",
      "・MY LINES: one line for EVERY message I sent, exactly as it arrived (katakana, mistakes and broken ones included). Do not skip any. Do not fix anything.",
      "・One exception: where a message has MY OWN name in it, write (name) in place of the name.  Example:  I'm (name)."
    ], KANA_LINES, [
      "",
      "===== PRESENTER RESULT =====",
      "Theme: " + (theme || "(the theme of my talk)"),
      "Got 1: ?",
      "Got 2: ?",
      "Got 3: ?",
      "===== MY LINES =====",
      "1. (my first message)",
      "2. (my second message)",
      "===== END =====",
      "",
      "[Start]",
      memo.length
        ? "Say only this:  \"Here is your memo:  " + memo.join(" / ") + "   Please start when you are ready.\"  Nothing else."
        : "Say only this:  \"Please start when you are ready.\"  Nothing else."
    ]);
    return p.join("\n");
  }
  function presNote() {
    var o; try { o = JSON.parse(localStorage.getItem(PRES_KEY) || "{}") || {}; } catch (e) { o = {}; }
    return { theme: oneLine(o.theme, 120), script: Array.isArray(o.script) ? o.script.slice(0, 20).map(function (x) { return oneLine(x, 240); }) : [], memo: memoWords(o.memo || []), len: presLen(o.len), topic: oneLine(o.topic, 120) };
  }
  function presNoteSave(n) { try { localStorage.setItem(PRES_KEY, JSON.stringify(n)); return true; } catch (e) { return false; } }
  /* 貼られた「PRESENTER NOTE」→ {theme, script[], memo[]}。読めなければ null。
     送った文ごと貼られたときは、ひな形（my first sentence／one word）が先に見つかるので、後ろのまとまりから読む。 */
  function parseNote(raw) {
    var t = String(raw || "").replace(/\r/g, "").replace(/\*\*/g, ""), re = /^[ \t=#`>]*PRESENTER\s*NOTE[ \t=:：]*$/gim, at = [], m;
    while ((m = re.exec(t))) at.push(m.index);
    if (!at.length) at = [0];
    for (var i = at.length - 1; i >= 0; i--) {
      var b = t.slice(at[i]), end = b.search(/^[ \t=]*END[ \t=]*$/im); if (end >= 0) b = b.slice(0, end);
      var sp = b.search(/^\s*Script\s*[:：]/im), mp = b.search(/^\s*Memo\s*[:：]/im);
      if (mp < 0) continue;
      var th = b.match(/^\s*Theme\s*[:：]\s*(.*)$/im), tmpl = /^\(.*\)$/;
      var strip = function (x) { return x.replace(/^\s*(?:\d+\s*[.)．:：]|[-・*])\s*/, "").trim(); };
      var script = sp >= 0 && sp < mp ? b.slice(sp, mp).replace(/^\s*Script\s*[:：]/i, "").split("\n").map(strip).filter(function (x) { return x && !tmpl.test(x); }).slice(0, 20) : [];
      var memo = memoWords(b.slice(mp).replace(/^\s*Memo\s*[:：]/i, "").split("\n").map(strip).filter(function (x) { return x && !tmpl.test(x); }));
      if (!memo.length) continue;
      return { theme: th && !tmpl.test(th[1].trim()) ? oneLine(th[1], 120) : "", script: script.map(function (x) { return oneLine(x, 240); }), memo: memo };
    }
    return null;
  }

  /* ---------- 記録（端末にためて、先生のスプレッドシートにも送る） ----------
   * AIが最後に出すまとまり（===== … ===== END =====）を生徒が貼る → 数を読み取って localStorage "kaiwa_v1" にためる。
   * 送り先は成績ブックのタブ「AI会話」（score_gas の kind:"kaiwa"・jigaku-29〜）。1回＝1行。名前は送らない。
   * 送れなかった回（学年・番号が未入力／サーバーが古い／通信の失敗）は sent が付かず、次にページを開いたときにまとめて送る。
   * 1回ぶん：{t, mode, theme, level, res, n(発言数), w(英語の語数), qs(質問した数), why, bec, score, per[], note, lines[], rounds[], lang(端末のことばの設定)}
   * 場面で会話は、ほかに {card(場面カードのid), ms[](ミッションごとの 1／0), mj[](ミッションの日本語)}。res は「ミッション2/3」の形。
   * プレゼンターモードは、ほかに {got[](AIに伝わったこと・3つまで), memo[](見たメモの語)}。res は「伝わったこと2つ」の形。note に got と memo を入れて送る。
   * くらべる相手は、いつも前の自分（CLAUDE.md「生徒への助言」）。 */
  var KEY = "kaiwa_v1", KEEP = 300;
  var MODES = { warmup: { t: "ウォーミングアップ", e: "🔥" }, guatemala: { t: "世界交流", e: "🌎" }, ondoku: { t: "ディベート例文音読", e: "📣" }, debate: { t: "ディベート実践", e: "⚔️" }, bamen: { t: "場面で会話", e: "🎭" }, presenter: { t: "プレゼンターモード", e: "🎤" } };
  var MODE_ORDER = ["warmup", "guatemala", "ondoku", "debate", "bamen", "presenter"];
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
      out.push(maskNames(s).slice(0, 300));
    }
    return out.slice(0, 120);
  }
  /* 名前を残さない（2026-12-10）。自己紹介の名前は英語の語数に数えず、記録にも先生のシートにも入れない。
     AI にも (name) と書かせている（プロンプト）が、守られないこともあるので、ここでも伏せる。
     伏せるのは "My name is ◯◯" "Call me ◯◯" "I'm ◯◯（大文字で始まる語）" の ◯◯ だけ。
     カタカナにくずれた名前（マイネームイズ…）や、友だちの名前までは分からない。 */
  var NAME_STOP = /^(and|i|i'm|i’m|im|nice|what|what's|how|from|but|so|please|you|your|it|it's|is|are|am|was|do|where|who|thank|thanks|hello|hi|ok|okay|yes|no|oh|the|a|an|my|in|to|me|let|let's|can|will|good|sorry|well|uh|um|too|very|not|like|love|play|have|live|want|go|study|years?|\(name\))$/i;
  var DAY_MONTH = /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|January|February|March|April|May|June|July|August|September|October|November|December|Christmas)$/i;
  var NOT_NAME = /^(Japanese|American|Guatemalan|English|Japan|OK|Okay|Fine|Good|Great|Happy|Sorry|Hungry|Tired|Sleepy|Sad|Glad|Nervous|Excited|Busy|From|In|At|On|Not|So|Very|Really|A|An|The|Also|Too|Just|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|\w+ing)$/;
  function maskNames(s) {
    s = s.replace(/\b(my\s+name\s*(?:is|'s|’s)|my\s+name|(?:please\s+)?call\s+me|i\s*(?:am|'m|’m)\s+called)\s+([^\s,.!?、。！？]+)(\s+[^\s,.!?、。！？]+)?/gi, function (all, lead, w1, w2) {
      if (NAME_STOP.test(w1)) return all;                       // 続きが名前らしくない（"My name is ..." で止まった など）
      return lead + " (name)" + (w2 && NAME_STOP.test(w2.trim()) ? w2 : "");   // 2語目は、ふつうの語なら残す（姓かもしれない語は伏せる）
    });
    return s.replace(/\b(I\s*(?:'m|’m| am))\s+([A-Z][A-Za-z'’-]+)/g, function (all, lead, w) { return NOT_NAME.test(w) ? all : lead + " (name)"; });
  }
  function countWords(s) { return (String(s).replace(/\(name\)/gi, " ").match(/[A-Za-z][A-Za-z'’-]*/g) || []).length; }
  /* ウォーミングアップ：AI が「/」で区切って書き出した表現を、アプリが数える（同じ表現は1回）。
     2026-12-10 の実際の記録で、AI の言う数と書き出した数が合わない行があったため、AI の数にはたよらない。 */
  /* カタカナ英語などで届いて文脈から分かった表現は、AI が後ろに (カ) を付けて書く → 0.5ポイント（2026-12-21 先生の指示）。
     英語の字で届いた表現＝1、まったく推測できないもの＝0（AI は書き出さない）。印の無い、前の記録はこれまでどおり1つ＝1ポイント。 */
  var KANA_MARK = /[（(]\s*カ(?:タカナ)?\s*[)）]/;
  function warmPoints(items) { var n = 0; items.forEach(function (x) { n += KANA_MARK.test(x) ? 0.5 : 1; }); return n; }
  function warmItems(said, aiPt) {
    var t = String(said || ""), parts = t.split(/[\/／]/), seen = {}, out = [];
    if (parts.length < 2 && aiPt >= 2 && /[、,，]/.test(t)) parts = t.split(/[、,，]/);   // 「/」で区切ってくれなかったとき
    parts.forEach(function (x) {
      x = x.replace(/[「」"“”]/g, "").trim();
      if (!x || /^[（(]?\s*(なし|無し|none|[-ー—―…・.]+)\s*[)）]?$/i.test(x)) return;
      var half = KANA_MARK.test(x), k = x.replace(KANA_MARK, "").toLowerCase().replace(/[^a-z0-9぀-ヿ一-鿿]/g, "");
      if (!k) return;
      if (seen[k]) { if (!half && KANA_MARK.test(out[seen[k] - 1])) out[seen[k] - 1] = x; return; }   // 英語の字でも届いていたら、1ポイントのほうを残す
      out.push(x); seen[k] = out.length;
    });
    return out;
  }
  /* 質問かどうか。音声入力は「?」が付かず、"Oh that nice Do you like soccer" のように文のとちゅうから質問が始まることが多い
     （2026-12-10 の実際の記録で、行の先頭だけを見ていたら質問が 0 と数えられていた）。行のどこにあっても拾う。 */
  function isQuestion(s) {
    return /[?？]/.test(s) ||
      /\b(do|does|did|can|could|are|is|was|were|have|has|will|would|should)\s+(you|he|she|it|they|we)\b/i.test(s) ||
      /\b(what|where|when|who|whose|why|which|how)(\s+[A-Za-z']+){0,2}\s+(do|does|did|is|are|was|were|can|will|your)\b/i.test(s) ||
      /\b(what's|who's|where's|how's|how about|and you$)/i.test(s.trim()) ||
      /^(what|where|when|who|whose|why|which|how)\b/i.test(s.trim());
  }
  var KANA_PART = /[\[［(（]\s*カ(?:タカナ)?\s*[:：]([^\]］)）]*)[\]］)）]/g;
  function talkStats(e) {
    var w = 0, qs = 0, why = 0, bec = 0;
    // [カ: …]＝カタカナで届いて、AI が英語に直せた語。0.5語として数える。合計は四捨五入して整数にする（画面とシートは整数のまま）。
    e.lines.forEach(function (s) { var half = 0, rest = String(s).replace(KANA_PART, function (all, en) { half += countWords(en); return " "; }); w += countWords(rest) + half * 0.5; if (isQuestion(s)) qs++; if (/\bwhy\b/i.test(s)) why++; if (/\bbecause\b/i.test(s)) bec++; });
    e.n = e.lines.length; e.w = Math.round(w); e.qs = qs; e.why = why; e.bec = bec;
  }
  function themeKey(s) {
    s = String(s || "").toLowerCase();
    // いちばん長く合うものをえらぶ（"using AI for homework" を "homework" と取りちがえない）
    var best = "", len = 0;
    for (var k in THEMES) { var en = THEMES[k].en.toLowerCase(); if (s.indexOf(en) >= 0 && en.length > len) { best = k; len = en.length; } }
    return best;
  }
  /* 貼られた文 → 1回ぶんの記録。読み取れなければ null。
     送った文（プロンプト）ごと全部貼られると、文の中のひな形（===== … RESULT =====）が先に見つかってしまう（2026-12-22）。
     見出しの行が2つ以上あるときだけ、後ろのまとまりから順に読んで、読めたものを使う。見出しが1つまでなら、これまでと同じ読み方。 */
  var BLOCK_HEAD = { warmup: "WARMUP\\s*RESULT", ondoku: "ONDOKU\\s*RESULT", debate: "DEBATE\\s*RESULT", bamen: "SCENE\\s*RESULT", presenter: "PRESENTER\\s*RESULT", guatemala: "MY\\s*LINES" };
  function parseResult(mode, raw) {
    var t = String(raw || "").replace(/\r/g, "").replace(/\*\*/g, "");
    if (BLOCK_HEAD[mode]) {
      var hre = new RegExp("^[ \\t=#`>]*" + BLOCK_HEAD[mode] + "[ \\t=:：]*$", "gim"), at = [], hm;
      while ((hm = hre.exec(t))) at.push(hm.index);
      for (var bi = at.length - 1; at.length > 1 && bi >= 1; bi--) { var got1 = parseOne(mode, t.slice(at[bi])); if (got1) return got1; }
    }
    return parseOne(mode, t);
  }
  function parseOne(mode, t) {
    var e = { mode: mode }, m;
    if (mode === "warmup") {
      // 「1. あいさつ： 5 ｜ Hello / Hi」の行を読む。ポイントは、書き出された表現をアプリが数える（書き出しが無い行だけ、AIの数を使う）
      var a0 = t.search(/WARMUP\s*RESULT/i), body = (a0 >= 0 ? t.slice(a0) : t).split("\n"), rounds = [];
      for (var q = 0; q < body.length; q++) {
        if (/^=*\s*END\s*=*$/i.test(body[q].trim())) break;
        m = body[q].match(/^\s*\d+\s*[.)．]\s*(.+?)\s*[:：]\s*(\d{1,3}(?:\.\d)?)\s*(?:ポイント|点|pt)?\s*(?:[|｜]\s*(.*))?$/i);
        if (m) {
          var ai = Math.min(99, Number(m[2])), items = warmItems(m[3], ai);
          rounds.push({ name: m[1].trim().slice(0, 30), pt: items.length ? Math.min(99, warmPoints(items)) : ai, said: (items.length ? items.join(" / ") : (m[3] || "").trim()).slice(0, 600) });
        }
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
    } else if (mode === "bamen") {
      /* 「Scene: [L1-shokuji] ハンバーガー店で注文する」「Level: L1」「Missions: 1=○ 2=○ 3=–」を読む。
         ○ は AI によって ◯ 〇 O o ✓ などに化けることがあるので広めに受ける。○ でないものは、全部「まだ」。 */
      var blk = t.search(/SCENE\s*RESULT/i), head = blk >= 0 ? t.slice(blk) : t, cut = head.search(/=*\s*MY\s*LINES/i);
      if (cut >= 0) head = head.slice(0, cut);
      m = head.match(/Scene\s*[:：]\s*(?:[\[［]\s*([A-Za-z0-9_-]{1,24})\s*[\]］])?\s*(.*)/i);
      e.card = m && m[1] ? m[1] : ""; e.theme = m ? m[2].trim().slice(0, 60) : "";
      m = head.match(/Level\s*[:：]\s*\[?\s*(L[1-6]|K[67])/i); e.level = m ? m[1].toUpperCase() : "";
      var C = sceneCard(e.card), S = scenes(), msDef = C ? C.ms : (S ? S.FREE_MS : null);
      if (C) { e.theme = C.ja; e.level = C.lv; }                       // 題とレベルは、カードのほうを正とする（AI が書きかえても、ずれない）
      /* 2026-12-22：改行して並べた形（Missions: のあと 1=○ を1行ずつ）も読む。印は ✅ ☑ や (○)、yes / done も ○ とする。
         「?」のまま（ひな形のまま）は、記録なしとして数えない。 */
      var mpos = head.search(/Missions?\s*[:：]/i), mrow = mpos >= 0 ? head.slice(mpos).replace(/^Missions?\s*[:：]/i, " ") : "",
        mre = /(?:^|[\s,、，/／])([1-3])\s*[=＝:：.)．]\s*[(（\[［「]?\s*([A-Za-z]+|[^\s\dA-Za-z][^\s\d,、，]*)/g, got = {}, any = false;
      while ((m = mre.exec(mrow))) {
        if (/^[?？]/.test(m[2])) continue;
        got[m[1]] = (/^[○◯〇⭕✓✔✅☑]/.test(m[2]) || /^(o|y|yes|ok|okay|done|clear|cleared|complete|completed)$/i.test(m[2]) || /^(達成|できた|クリア)/.test(m[2])) ? 1 : 0; any = true;
      }
      if (any) {
        var cnt = msDef ? msDef.length : Math.max.apply(null, Object.keys(got).map(Number));
        e.ms = []; for (var mi = 1; mi <= cnt; mi++) e.ms.push(got[mi] ? 1 : 0);
        e.res = "ミッション" + e.ms.filter(function (v) { return v; }).length + "/" + e.ms.length;
        if (msDef) e.mj = msDef.map(function (x) { return x[0]; });
      } else e.res = "";
      // 電話の場面の "This is ◯◯." の名前も伏せる（この言い方が出るのは場面で会話だけなので、ここだけで）。
      // 伏せるのは、大文字で始まる1語（This is Ken.）か、speaking が続くとき（this is ken speaking）だけ。
      // 小文字の語（It's delicious. / This is yakisoba.）や曜日・月（It's Sunday.）は、ふつうの文なので伏せない。
      // AIにも名前を (name) と書かせている（上の KANA_LINES）。ここは、その取りこぼしを拾うだけ。
      e.lines = e.lines.map(function (x) { return x.replace(/^((?:hello|hi)[,.!]?\s+)?(this is|it's|it’s|it is)\s+([A-Za-z][A-Za-z'’-]+)(?=(\s+speaking\b)|\s*(?:[.!,]|$))/i, function (all, h, lead, w, sp) {
        if (NAME_STOP.test(w) || NOT_NAME.test(w) || NOT_NAME.test(w.charAt(0).toUpperCase() + w.slice(1)) || DAY_MONTH.test(w)) return all;
        if (!sp && !/^[A-Z]/.test(w)) return all;
        return (h || "") + lead + " (name)";
      }); });
      if (!e.lines.length) return null;
    } else if (mode === "presenter") {
      /* 「Theme: …」「Got 1: …」〜「Got 3: …」を読む。Got＝AIに伝わったこと（やさしい英語）。「–」「?」（ひな形のまま）は数えない。
         足りないところは書かせていないので、ここで読むのも「伝わったこと」だけ。メモは、この端末に置いてあるものを記録にそえる。 */
      var pb = t.search(/PRESENTER\s*RESULT/i), ph = pb >= 0 ? t.slice(pb) : t, pc = ph.search(/=*\s*MY\s*LINES/i);
      if (pc >= 0) ph = ph.slice(0, pc);
      m = ph.match(/Theme\s*[:：]\s*(.*)/i); e.theme = m && !/^\(.*\)$/.test(m[1].trim()) ? m[1].trim().slice(0, 60) : "";
      var gre = /Got\s*([1-3])\s*[:：=＝]\s*(.*)/gi, gm; e.got = [];
      while ((gm = gre.exec(ph))) { var gx = gm[2].trim(); if (gx && !/^[?？–—―ー\-−(（]/.test(gx) && !/^(none|nothing|n\/a)\b/i.test(gx)) e.got.push(gx.slice(0, 120)); }
      e.got = e.got.slice(0, 3);
      if (!e.lines.length) return null;
      e.res = e.got.length ? "伝わったこと" + e.got.length + "つ" : "";   // 0 のときは数を出さない（足りなさを見せない）
      var pn = presNote(); e.memo = pn.memo;
      e.note = (e.got.length ? "伝わったこと：" + e.got.join(" ／ ") : "") + (e.memo.length ? (e.got.length ? "｜" : "") + "メモ：" + e.memo.join(" ") : "");
    } else if (!e.lines.length) return null;
    talkStats(e);
    return e;
  }
  function addRec(e) {
    var o = loadRec(), sig = JSON.stringify([e.mode, e.score, e.res, e.lines, e.rounds]);
    // 場面で会話は、場面がちがえば別の回（短い答えだと発言が同じになりやすい。2026-12-22）。日がちがっても別の回。ほかのモードの判定は変えない。
    if (e.mode === "bamen") { var d0 = new Date(); sig = JSON.stringify([e.mode, e.res, e.lines, e.card || "", e.theme || "", d0.getFullYear() + "-" + (d0.getMonth() + 1) + "-" + d0.getDate()]); }
    for (var i = 0; i < o.list.length; i++) if (o.list[i].sig === sig) return "dup";   // 同じものを2回貼っても1回ぶん
    e.t = Date.now(); e.sig = sig;
    try { e.lang = String(navigator.language || "").slice(0, 5); } catch (x) {}   // 端末のことばの設定（英語に切りかえた日が分かるように）
    o.list.push(e);
    if (o.list.length > KEEP) o.list = o.list.slice(o.list.length - KEEP);
    return saveRec(o) ? "ok" : "ng";
  }
  /* 未送信の回をまとめて送る。戻り値は Promise：
   *   "sent" 送れた ／ "none" 送るものが無い ／ "noid" 学年・番号が無い ／ "old" サーバーが未対応 ／ "fail" 送れなかった ／ "wait" さっき試したばかり */
  var GAS_URL = "";   // 送信先は assets/school.js（導入先ごとの設定）から。SITE.gasFor が返す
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
        if (e.mode === "warmup") return { t: e.t, mode: e.mode, pt: e.score, w: recWords(e), theme: e.rounds.map(function (r) { return r.name; }).join("・"),
          lines: e.rounds.map(function (r) { return r.name + "（" + r.pt + "）" + (r.said ? "：" + r.said : ""); }) };
        return { t: e.t, mode: e.mode, theme: themeJa(e), level: e.level || "", res: e.res || "", n: e.n, w: recWords(e), qs: e.qs, why: e.why, bec: e.bec,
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
    if (e.mode === "guatemala") return (e.theme ? e.theme + "の子と　" : "") + s + "・質問" + e.qs + "つ";   // theme ＝ 相手の国（2026-12-28 から。前の記録には無い）
    if (e.mode === "bamen") return (e.level ? e.level + "・" : "") + (e.res || "ミッションの記録なし") + "　" + s + "・質問" + e.qs + "つ";
    if (e.mode === "presenter") return (e.res ? e.res + "　" : "") + s;
    return (e.level ? e.level + "・" : "") + (e.res || "判定なし") + "　" + s + "・質問" + e.qs + "つ";
  }
  function themeJa(e) { if (e.mode === "bamen" || e.mode === "presenter") return e.theme || ""; var k = themeKey(e.theme); return k ? THEMES[k].ja : (e.theme || ""); }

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
        : mode === "presenter"
        ? "自分の発言の一覧が見つかりませんでした。「===== PRESENTER RESULT =====」から「===== END =====」までをコピーして貼ってね。"
        : "自分の発言の一覧が見つかりませんでした。「=====」で始まるまとまりを、「===== END =====」までコピーして貼ってね。");
      if (mode === "guatemala") e.theme = aiteTalked(mode);   // 相手の国（コピーした相手。シートでは「テーマ」の列に入る。モードの名前と鍵は前のまま）
      var before = ofMode(loadRec().list, mode), prev = before[before.length - 1], r = addRec(e);
      if (r === "dup") return show("ok", "この結果は、もう記録してあります。");
      if (r !== "ok") return show("ng", "この端末に保存できませんでした。");
      $("k_paste").value = "";
      if (AITE_MODES[mode]) { aiteNext(mode, ""); if ($("k_kuni")) $("k_kuni").value = ""; aiteShow(); build(); }   // 記録したら、次はべつの国の子
      var head = "記録しました：<b>" + esc(brief(e)) + "</b>" + (prev ? "<br>前回の自分：" + esc(brief(prev)) : ""),
        tail = '<br><a href="index.html#k_chart">📊 グラフと、これまでの記録を見る</a>';
      show("ok", head + "<br>先生に送っています…" + tail);
      flushRec(true).then(function (r) {
        // いま記録した回が送れたかどうかで言う（前の回が残っていても、この回が届いていれば「送りました」）
        if (loadRec().list.some(function (x) { return x.t === e.t && x.sent; })) r = "sent";
        show("ok", head + (SEND_MSG[r] ? "<br>" + SEND_MSG[r] : "") + tail); });
    });
  }

  /* TOP：グラフのすぐ下に、モードごとの1回ずつの中身（2026-12-10 記録のページをやめて、TOP に直に出す）。
     記録のあるモードだけ出す。回数は出さない。新しい REC_SHOW 回を出し、それより前は「それより前の記録」にたたむ。 */
  var REC_SHOW = 5;
  function renderKiroku() {
    var box = $("k_list"); if (!box) return;
    var list = loadRec().list, h = "";
    if (!list.length) { box.innerHTML = '<p class="hint" style="text-align:center">まだ記録がありません。会話が終わって結果を貼ると、ここにグラフと記録が出ます。</p>'; return; }
    MODE_ORDER.forEach(function (m) {
      var a = ofMode(list, m);
      if (!a.length) return;
      h += '<div class="card"><h2>' + MODES[m].e + " " + MODES[m].t + "</h2>";
      if (a.length >= 2) h += '<p class="cmp">いちばん新しい記録：<b>' + esc(brief(a[a.length - 1])) + "</b><br>その前の自分：" + esc(brief(a[a.length - 2])) + "</p>";
      a.slice().reverse().forEach(function (e, idx) {
        if (idx === REC_SHOW) h += '<details class="older"><summary>それより前の記録</summary>';
        h += '<details class="rec"><summary><span class="dt">' + esc(when(e.t)) + "</span> " + esc(brief(e)) + (e.sent ? "" : ' <span class="unsent">未送信</span>') + "</summary><div class=\"body\">";
        if (themeJa(e)) h += "<p>" + (m === "guatemala" ? "相手の国：" : "テーマ：") + esc(themeJa(e)) + "</p>";
        if (m === "warmup") {
          h += '<table class="per"><tbody>';
          e.rounds.forEach(function (r) { h += "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.said) + '</td><td class="sc">' + r.pt + "</td></tr>"; });
          h += '<tr><td colspan="2"><b>合計</b></td><td class="sc">' + e.score + "</td></tr></tbody></table>";
          h += '<p class="hint">英語の字で届いたら1ポイント。カタカナ英語で届いても、何を言ったか分かれば0.5ポイント（(カ) の印）。同じ表現は1回だけ数えます（AIが書き出した表現を、アプリが数えています）。</p>';
        } else if (m === "ondoku") {
          var T = THEMES[themeKey(e.theme)];
          if (e.per && T) {
            h += '<table class="per"><tbody>';
            T.lines.forEach(function (l, i) { h += "<tr><td>" + (i + 1) + "</td><td>" + esc(l[1]) + '</td><td class="sc">' + (e.per[i] == null ? "–" : e.per[i] + " / 5") + "</td></tr>"; });
            h += "</tbody></table>";
          } else if (e.per) h += "<p>各文：" + esc(e.per.map(function (v, i) { return (i + 1) + "=" + (v == null ? "–" : v); }).join("　")) + "</p>";
          h += '<p class="hint">通じた度は、音声入力の字がお手本とどれだけ同じだったか。発音の点ではありません。</p>';
        } else {
          if (m === "bamen" && e.ms && e.ms.length) {
            h += '<table class="per"><tbody>';
            e.ms.forEach(function (v, i) { h += "<tr><td>ミッション" + (i + 1) + "</td><td>" + esc((e.mj && e.mj[i]) || "") + '</td><td class="sc">' + (v ? "○" : "–") + "</td></tr>"; });
            h += '</tbody></table><p class="hint">○ は「できた」、– は「まだ」。どんな言い方でも、通じれば ○ です（カタカナ英語で届いても ○）。</p>';
          }
          h += "<p>発言 " + e.n + "回 ／ 英語 " + e.w + "語（1回あたり " + (e.n ? Math.round(e.w / e.n * 10) / 10 : 0) + "語）" + (m === "presenter" ? "" : "／ 質問 " + e.qs + "つ") + "</p>";   // 発表は質問する場ではないので、質問の数は出さない
          if (m === "presenter") {
            if (e.got && e.got.length) { h += "<p><b>AIに伝わったこと</b></p><ol class=\"lines\">"; e.got.forEach(function (g) { h += "<li>" + esc(g) + "</li>"; }); h += "</ol>"; }
            if (e.memo && e.memo.length) h += "<p>見たメモ：" + esc(e.memo.join(" ／ ")) + "</p>";
            h += '<p class="hint">「伝わったこと」は、AIが聞き取れた内容です。カタカナ英語で届いても、通じれば入ります。点や勝ち負けはありません。</p>';
          } else if (e.note) h += '<p class="note2"><b>ジャッジの講評</b><br>' + esc(e.note).replace(/\n/g, "<br>") + "</p>";
          if (e.lines.length) { h += "<p><b>自分の発言</b></p><ol class=\"lines\">"; e.lines.forEach(function (s) { h += "<li>" + esc(s) + "</li>"; }); h += "</ol>"; }
        }
        h += '<button class="btn ghost del" data-t="' + e.t + '">この記録を消す</button></div></details>';
      });
      if (a.length > REC_SHOW) h += "</details>";
      h += "</div>";
    });
    h += '<p class="hint" style="text-align:center">くらべる相手は、前の自分です。記録はこの端末に残り、先生にも送られます。</p>';
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll("button.del"), function (b) {
      b.addEventListener("click", function () {
        if (!confirm("この記録を消しますか？（元にもどせません）")) return;
        var o = loadRec(), t = Number(b.getAttribute("data-t"));
        o.list = o.list.filter(function (x) { return x.t !== t; });
        saveRec(o); renderKiroku(); renderChart();
      });
    });
  }

  /* ---------- グラフ：話した英語の量（AI会話のTOP、4つのモードのすぐ下） ----------
   * どのモードも同じ単位「英語として届いた語の数」にそろえて、日ごとに積み上げる。
   *   ウォーミングアップ＝数えた表現の語数 ／ 世界交流・ディベート実践・場面で会話＝自分の発言の語数（名前はのぞく）
   *   例文音読＝お手本の語数 × 通じた度（文ごとの点があれば文ごと、無ければ合計の割合）
   * 下に小さく「会話で、1回の発言に入った語の数」（目盛りがちがうので、同じ図には重ねない）。
   * くらべる相手は前の自分だけ。時間は使わない。色は tools ではなくここに直書き（はじめの4色は色覚の検証ずみの並び）。
   * 5つ目（場面で会話 #b0318f）は 2026-12-22 に足した。色覚のちがいを計算で再現して、ほかの4色との差が今の4色どうしの最小より大きい色をえらんだ（実際の見え方は未確認）。
   * 6つ目（プレゼンターモード #8a5a2b）は 2026-12-24 に足した。ほかの5色より暗い茶色。色覚のちがいでの見え方は、計算でも実際でも未確認。
   * 下の「1回の発言に入った語の数」には、場面で会話を入れない（L1 の場面は短い返事が正解なので、入れると前の自分より下がって見える）。 */
  var CH_COL = { warmup: "#257de0", guatemala: "#f47230", ondoku: "#00b894", debate: "#f2a600", bamen: "#b0318f", presenter: "#8a5a2b" }, CH_DAYS = 14;
  function modelWords(T) { var n = 0; T.lines.forEach(function (l) { n += countWords(l[1]); }); return n; }
  function recWords(e) {
    if (e.mode === "warmup") {
      var n = 0;
      (e.rounds || []).forEach(function (r) {
        var it = warmItems(r.said, r.pt);
        if (!it.length) { n += r.pt || 0; return; }                    // 表現の書き出しが無い回は、1つ＝1語として数える
        it.forEach(function (x) { n += Math.max(1, countWords(x)); });  // カタカナで書かれた表現も1語
      });
      return Math.round(n);
    }
    if (e.mode === "ondoku") {
      var T = THEMES[themeKey(e.theme)], x = 0, tot = 0, k = 0;
      if (T && e.per && e.per.every(function (v) { return v != null; })) {
        T.lines.forEach(function (l, i) { x += countWords(l[1]) * e.per[i] / 5; });
        return Math.round(x);
      }
      if (T) tot = modelWords(T); else { for (var key in THEMES) { tot += modelWords(THEMES[key]); k++; } tot /= k; }
      return Math.round(tot * (e.score || 0) / 50);
    }
    return e.w || 0;
  }
  function chartDays(list) {
    var map = {}, days = [];
    list.forEach(function (e) {
      if (!MODES[e.mode]) return;
      var d0 = new Date(e.t), k = d0.getFullYear() * 10000 + (d0.getMonth() + 1) * 100 + d0.getDate(), d = map[k];
      if (!d) { d = map[k] = { k: k, label: (d0.getMonth() + 1) + "/" + d0.getDate(), by: { warmup: 0, guatemala: 0, ondoku: 0, debate: 0, bamen: 0, presenter: 0 }, total: 0, n: 0, w: 0, en: 0, other: 0 }; days.push(d); }
      var w = recWords(e); d.by[e.mode] += w; d.total += w;
      if (e.mode === "guatemala" || e.mode === "debate") { d.n += e.n || 0; d.w += e.w || 0; }
      if (e.lang) { if (/^en/i.test(e.lang)) d.en++; else d.other++; }
    });
    days.sort(function (a, b) { return a.k - b.k; });
    days.forEach(function (d) { d.per = d.n ? Math.round(d.w / d.n * 10) / 10 : null; });
    return days;
  }
  /* ほかのページ（トップ画面・マイページの「この7日間」）用：日ごとの、話した英語の語数と回数。
   * 数え方はグラフと同じ（recWords）。新しい日が先。[{d:"2026-12-11", w:語数, c:回数, modes:{モード:{w, c}}}] */
  function dayList() {
    var map = {}, out = [], p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    loadRec().list.forEach(function (e) {
      if (!MODES[e.mode]) return;
      var t = new Date(e.t), k = t.getFullYear() + "-" + p2(t.getMonth() + 1) + "-" + p2(t.getDate()), d = map[k];
      if (!d) { d = map[k] = { d: k, w: 0, c: 0, modes: {} }; out.push(d); }
      var w = recWords(e), m = d.modes[e.mode] = d.modes[e.mode] || { w: 0, c: 0 };
      d.w += w; d.c++; m.w += w; m.c++;
    });
    out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    return out;
  }
  function niceMax(v) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000], s = steps[steps.length - 1];
    for (var i = 0; i < steps.length; i++) if (v / steps[i] <= 4) { s = steps[i]; break; }
    return { step: s, max: Math.max(s, Math.ceil(v / s) * s) };
  }
  function renderChart() {
    var box = $("k_chart"); if (!box) return;
    var all = chartDays(loadRec().list);
    if (!all.length) { box.innerHTML = ""; box.className = "hide"; return; }
    box.className = "card";
    var days = all.slice(-CH_DAYS), grand = 0, i;
    all.forEach(function (d) { grand += d.total; });
    var last = days[days.length - 1], prev = days[days.length - 2];
    var h = "<h2>📊 話した英語の量</h2>";
    h += '<p class="cmp">これまでに <b>' + grand + "語</b>。<br>いちばん新しい日（" + last.label + "）：<b>" + last.total + "語</b>" +
      (prev ? "　／　その前の日（" + prev.label + "）：" + prev.total + "語" : "") + "</p>";
    h += '<div class="lg">' + MODE_ORDER.map(function (m) { return '<span><i style="background:' + CH_COL[m] + '"></i>' + MODES[m].t + "</span>"; }).join("") + "</div>";

    // 大きさ：はばは画面に合わせる。棒は左からつめる（記録が少ないうちは、右があく）
    var W = Math.max(260, Math.floor(box.clientWidth - 34) || 320), ML = 34, MR = 8, MT = 20, MB = 34, PH = 170, H = MT + PH + MB;
    var slot = Math.min(56, (W - ML - MR) / days.length), bw = Math.max(6, Math.min(24, slot - 8));
    var top = 0; days.forEach(function (d) { if (d.total > top) top = d.total; });
    var Y = niceMax(top || 1), best = 0;
    days.forEach(function (d, j) { if (d.total > days[best].total) best = j; });
    function cx(j) { return ML + slot * j + slot / 2; }
    function yy(v) { return MT + PH - v / Y.max * PH; }
    // 日付は、重ならない間かくで（いちばん新しい日は必ず出す）
    var every = Math.max(1, Math.ceil(34 / slot)), showX = {};
    for (i = days.length - 1; i >= 0; i -= every) showX[i] = 1;
    // 端末が英語の設定に変わった最初の日（それより前に、英語でない設定の記録がある日だけ印を付ける）
    var enFrom = -1, seenOther = false;
    all.forEach(function (d) { if (enFrom < 0 && seenOther && d.en && !d.other) enFrom = d.k; if (d.other) seenOther = true; });

    var s = '<svg class="ch" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="日ごとの、話した英語の語数（モードごとの積み上げ）">';
    for (var v = 0; v <= Y.max + 0.001; v += Y.step) {
      s += '<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + yy(v) + '" y2="' + yy(v) + '" class="' + (v === 0 ? "base" : "grid") + '"/>' +
        '<text x="' + (ML - 6) + '" y="' + (yy(v) + 3.5) + '" class="tick" text-anchor="end">' + v + "</text>";
    }
    days.forEach(function (d, j) {
      var x = cx(j) - bw / 2, y0 = yy(0), acc = 0, segs = MODE_ORDER.filter(function (m) { return d.by[m] > 0; });
      segs.forEach(function (m, si) {
        var ya = yy(acc), yb = yy(acc + d.by[m]); acc += d.by[m];
        var bottom = si === 0 ? ya : ya - 2, hh = Math.max(1, bottom - yb), yt = bottom - hh;   // 積み重ねの間は 2px あける
        if (si === segs.length - 1) {
          var r = Math.min(4, hh, bw / 2);
          s += '<path d="M' + x + "," + (yt + hh) + "V" + (yt + r) + "Q" + x + "," + yt + " " + (x + r) + "," + yt + "H" + (x + bw - r) + "Q" + (x + bw) + "," + yt + " " + (x + bw) + "," + (yt + r) + "V" + (yt + hh) + 'Z" fill="' + CH_COL[m] + '"/>';
        } else s += '<rect x="' + x + '" y="' + yt + '" width="' + bw + '" height="' + hh + '" fill="' + CH_COL[m] + '"/>';
      });
      if (j === days.length - 1 || j === best) s += '<text x="' + cx(j) + '" y="' + (yy(d.total) - 5) + '" class="val" text-anchor="middle">' + d.total + "</text>";
      if (showX[j]) s += '<text x="' + cx(j) + '" y="' + (y0 + 14) + '" class="tick" text-anchor="middle">' + d.label + "</text>";
      if (d.k === enFrom) s += '<text x="' + cx(j) + '" y="' + (y0 + 27) + '" class="tick" text-anchor="middle">▲</text>';
      s += '<rect class="hit" data-j="' + j + '" x="' + (cx(j) - slot / 2) + '" y="' + MT + '" width="' + slot + '" height="' + (PH + MB) + '" tabindex="0" aria-label="' +
        esc(d.label + " 合計" + d.total + "語") + '"/>';
    });
    s += "</svg>";
    h += '<div class="chbox">' + s + '<div class="tip" id="k_tip"></div></div>';
    h += '<p class="hint">単位は「英語として届いた語の数」。棒をさわると、その日の中身が出ます。' + (all.length > days.length ? "（新しい " + days.length + "日ぶん）" : "") + "</p>";
    if (enFrom >= 0) h += '<p class="hint">▲ の日から、端末が英語の設定です。音声入力の聞き取られ方が変わるので、その前の日とは分けて見よう。</p>';

    // 会話で、1回の発言に入った語の数（世界交流とディベート実践）
    var pts = []; days.forEach(function (d, j) { if (d.per != null) pts.push({ j: j, v: d.per }); });
    if (pts.length) {
      var H2 = 118, T2 = 16, P2 = 70, top2 = 0; pts.forEach(function (p) { if (p.v > top2) top2 = p.v; });
      var Y2 = niceMax(top2 || 1), y2 = function (v) { return T2 + P2 - v / Y2.max * P2; };
      var g = '<svg class="ch" width="' + W + '" height="' + H2 + '" viewBox="0 0 ' + W + " " + H2 + '" role="img" aria-label="会話で、1回の発言に入った語の数">';
      [0, Y2.max].forEach(function (v) {
        g += '<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + y2(v) + '" y2="' + y2(v) + '" class="' + (v === 0 ? "base" : "grid") + '"/>' +
          '<text x="' + (ML - 6) + '" y="' + (y2(v) + 3.5) + '" class="tick" text-anchor="end">' + v + "</text>";
      });
      if (pts.length > 1) g += '<polyline class="ln" points="' + pts.map(function (p) { return cx(p.j) + "," + y2(p.v); }).join(" ") + '"/>';
      pts.forEach(function (p, pi) {
        g += '<circle class="dot" cx="' + cx(p.j) + '" cy="' + y2(p.v) + '" r="4"/>';
        if (pi === pts.length - 1) g += '<text x="' + cx(p.j) + '" y="' + (y2(p.v) - 9) + '" class="val" text-anchor="middle">' + p.v + "</text>";
        if (showX[p.j] || pts.length === 1) g += '<text x="' + cx(p.j) + '" y="' + (T2 + P2 + 14) + '" class="tick" text-anchor="middle">' + days[p.j].label + "</text>";
        g += '<rect class="hit" data-j="' + p.j + '" x="' + (cx(p.j) - slot / 2) + '" y="0" width="' + slot + '" height="' + H2 + '" tabindex="0" aria-label="' +
          esc(days[p.j].label + " 1回の発言 " + p.v + "語") + '"/>';
      });
      g += "</svg>";
      h += '<h3 class="sub">会話で、1回の発言に入った語の数</h3><div class="chbox">' + g + "</div>" +
        '<p class="hint">世界交流とディベート実践の日だけ。長く言えるようになると、上がります。</p>';
    }
    // 数字で見る（グラフと同じ中身）
    h += '<details class="tbl"><summary>数字で見る</summary><div class="scroll"><table class="per num"><thead><tr><th>日</th>' +
      MODE_ORDER.map(function (m) { return "<th>" + MODES[m].e + "</th>"; }).join("") + "<th>合計</th><th>1回の発言</th></tr></thead><tbody>";
    days.slice().reverse().forEach(function (d) {
      h += "<tr><td>" + d.label + (d.k === enFrom ? " ▲" : "") + "</td>" + MODE_ORDER.map(function (m) { return "<td>" + (d.by[m] || "–") + "</td>"; }).join("") +
        "<td><b>" + d.total + "</b></td><td>" + (d.per == null ? "–" : d.per) + "</td></tr>";
    });
    h += "</tbody></table></div><p class=\"hint\">" + MODE_ORDER.map(function (m) { return MODES[m].e + " " + MODES[m].t; }).join("　") + "</p></details>";
    box.innerHTML = h;

    // さわった日（マウス・タップ・キーボード）の中身を出す
    var tip = $("k_tip");
    function show(el) {
      var d = days[Number(el.getAttribute("data-j"))], t = '<div class="th">' + d.label + "　<b>" + d.total + "語</b></div>";
      MODE_ORDER.forEach(function (m) { if (d.by[m]) t += '<div class="tr"><i style="background:' + CH_COL[m] + '"></i><b>' + d.by[m] + "</b> " + MODES[m].t + "</div>"; });
      if (d.per != null) t += '<div class="tr2">1回の発言：<b>' + d.per + "語</b></div>";
      tip.innerHTML = t; tip.className = "tip show";
      var x = cx(Number(el.getAttribute("data-j"))), tw = tip.offsetWidth;
      var right = x + slot / 2 + 6;                                        // 棒にかぶらないよう、横に出す（右に入らなければ左）
      tip.style.left = Math.max(0, right + tw <= W ? right : x - slot / 2 - 6 - tw) + "px";
      Array.prototype.forEach.call(box.querySelectorAll("rect.hit"), function (r) { r.classList.toggle("on", r.getAttribute("data-j") === el.getAttribute("data-j")); });
    }
    function hide() { tip.className = "tip"; Array.prototype.forEach.call(box.querySelectorAll("rect.hit.on"), function (r) { r.classList.remove("on"); }); }
    Array.prototype.forEach.call(box.querySelectorAll("rect.hit"), function (r) {
      r.addEventListener("pointerenter", function () { show(r); });
      r.addEventListener("focus", function () { show(r); });
      r.addEventListener("click", function () { show(r); });
      r.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse") hide(); });
      r.addEventListener("blur", hide);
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
    if (mode === "guatemala") t = pGuatemala(aiteCur("guatemala"));
    if (mode === "ondoku") t = pOndoku($("k_theme").value);
    if (mode === "debate") t = pDebate($("k_theme").value, ($("k_free") ? $("k_free").value.trim() : ""), $("k_level").value, aiteCur("debate"));
    if (mode === "bamen") t = pBamen($("k_scene").value, $("k_level").value, ($("k_free") ? $("k_free").value.trim() : ""));
    if (mode === "presenter") { var pn = presNote(); t = pPresenterTalk(pn.theme || pn.topic || ($("p_theme") ? $("p_theme").value : ""), $("p_memo") ? $("p_memo").value.split("\n") : pn.memo); }
    $("k_prompt").textContent = t;
    return t;
  }
  /* 場面で会話のページ：レベルをえらぶ → そのレベルの場面だけを、場面の種類ごとにならべる → えらんだ場面のミッションと使える表現を出す。
     えらんだレベルは、この端末におぼえておく（次にひらいたとき、同じレベルから始まる）。送信はしない。 */
  var LV_KEY = "kaiwa_bamen_lv";
  function initBamen() {
    var S = scenes(), lvSel = $("k_level"), scSel = $("k_scene"), box = $("k_card");
    if (!S || !lvSel || !scSel) return;
    lvSel.innerHTML = S.LEVEL_ORDER.map(function (k) { return '<option value="' + k + '">' + esc(S.LEVELS[k].ja) + "</option>"; }).join("");
    lvSel.value = S.LEVELS[S.LEVEL_FIRST] ? S.LEVEL_FIRST : S.LEVEL_ORDER[0];
    try { var sv = localStorage.getItem(LV_KEY); if (sv && S.LEVELS[sv]) lvSel.value = sv; } catch (e) {}
    /* トップ画面の難易度順・まずはここから から来たとき（?lv=L1 など）は、そのレベルでひらく。ここでは保存しない（自分でえらびなおしたときだけ保存）。2026-12-28 */
    try { var qv = /[?&]lv=([A-Z0-9]+)(&|$)/.exec(location.search); if (qv && S.LEVELS[qv[1]]) lvSel.value = qv[1]; } catch (e) {}
    function fill() {
      var lv = lvSel.value, h = "";
      S.KIND_ORDER.forEach(function (k) {
        var cs = S.CARDS.filter(function (c) { return c.lv === lv && c.kind === k; });
        if (cs.length) h += '<optgroup label="' + esc(S.KINDS[k]) + '">' + cs.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.ja) + "</option>"; }).join("") + "</optgroup>";
      });
      scSel.innerHTML = h + '<option value="free">自分で決める</option>';
    }
    function show() {
      var C = sceneCard(scSel.value), lv = C ? C.lv : lvSel.value, ms = C ? C.ms : S.FREE_MS, h = "";
      if ($("k_freeRow")) $("k_freeRow").classList.toggle("hide", !!C);
      if (!box) return;
      /* K7・K6 だけ、ミッション・表現の意味・ひとことを ルビつきで出す（表 bamen_ruby76.js に無い文は今までどおり）。AIに送る文と記録は bamen_data.js のまま。2026-12-28 */
      var rb = (window.Ruby && window.BAMEN_RUBY76 && /^K[67]$/.test(lv)) ? window.Ruby.table(window.BAMEN_RUBY76) : esc;
      h += "<b>この場面のミッション</b>（AIは教えてくれません。会話の中で、自分からやってみよう）<ol>" + ms.map(function (m) { return "<li>" + rb(m[0]) + "</li>"; }).join("") + "</ol>";
      if (C && C.twist) h += '<p class="tw">とちゅうで、こまったことが1つ起きます。どうするかを英語で伝えよう。</p>';
      if (C) h += "<b>使える表現</b><ul>" + C.ph.map(function (x) { return '<li><span lang="en">' + esc(x[0]) + "</span>　" + rb(x[1]) + "</li>"; }).join("") + "</ul>";
      if (!(C && C.twist && /こまったこと/.test(S.LEVELS[lv].hint))) h += '<p class="lvh">' + rb(S.LEVELS[lv].hint) + "</p>";
      box.innerHTML = h;
      box.classList.toggle("rb", rb !== esc);
    }
    lvSel.addEventListener("change", function () { try { localStorage.setItem(LV_KEY, lvSel.value); } catch (e) {} fill(); show(); build(); });
    scSel.addEventListener("change", function () { show(); build(); });
    fill(); show();
  }
  /* プレゼンターモードのページ：テーマと長さを決める → 準備の文をAIに送る → できたメモを貼って取りこむ → メモだけ見て話す。
     テーマ・長さ・英文・メモは、この端末におぼえておく（PRES_KEY）。送るのは、話した回の記録だけ。 */
  function initPresenter() {
    var th = $("p_theme"), ln = $("p_len"); if (!th || !ln) return;
    var n = presNote();
    ln.innerHTML = Object.keys(PRES_LEN).map(function (k) { return '<option value="' + k + '">' + esc(PRES_LEN[k]) + "</option>"; }).join("");
    th.value = n.topic; ln.value = n.len;
    function prep() { var t = pPresenterPrep(th.value, ln.value); $("p_prepPrompt").textContent = t; return t; }
    function keep() { var o = presNote(); o.topic = oneLine(th.value, 120); o.len = presLen(ln.value); presNoteSave(o); }
    function showNote() {
      var o = presNote(), has = o.memo.length > 0;
      $("p_memo").value = o.memo.join("\n");
      $("p_big").innerHTML = has ? o.memo.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("") : '<span class="none">メモはまだありません</span>';
      $("p_scriptBox").classList.toggle("hide", !o.script.length);
      $("p_script").innerHTML = o.script.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
      $("p_themeNow").textContent = o.theme || o.topic || "（まだ決めていません）";
      build();
    }
    [th, ln].forEach(function (x) { x.addEventListener("input", function () { keep(); prep(); showNote(); }); x.addEventListener("change", function () { keep(); prep(); showNote(); }); });
    Array.prototype.forEach.call(document.querySelectorAll("#p_ideas button"), function (b) {
      b.addEventListener("click", function () { th.value = b.textContent; keep(); prep(); showNote(); });
    });
    $("p_goPrep").addEventListener("click", function () {
      copyText(prep(), function (ok) {
        $("p_prepMsg").className = "msg show" + (ok ? " ok" : " ng");
        $("p_prepMsg").textContent = ok ? "コピーしました。ひらいたAIモードに貼りつけて、送信しよう。" : "コピーできませんでした。下の文を長押しでコピーしてください。";
        try { window.open(AI_URL, "_blank", "noopener"); } catch (e) { location.href = AI_URL; }
      });
    });
    $("p_copyPrep").addEventListener("click", function () {
      var btn = this;
      copyText(prep(), function (ok) { btn.textContent = ok ? "コピーしました ✓" : "コピーできませんでした"; setTimeout(function () { btn.textContent = "📋 コピーだけする"; }, 1600); });
    });
    $("p_noteSave").addEventListener("click", function () {
      var box = $("p_noteMsg"), raw = $("p_note").value, got = parseNote(raw);
      function show(cls, txt) { box.className = "msg show " + cls; box.textContent = txt; }
      if (!raw.trim()) return show("ng", "AIが出した「===== PRESENTER NOTE =====」のまとまりを、上のわくに貼ってからおしてね。");
      if (!got) return show("ng", "メモが見つかりませんでした。「===== PRESENTER NOTE =====」から「===== END =====」までをコピーして貼ってね。");
      var o = presNote(); o.theme = got.theme; o.script = got.script; o.memo = got.memo; o.t = Date.now();
      if (!presNoteSave(o)) return show("ng", "この端末に保存できませんでした。");
      $("p_note").value = ""; showNote();
      show("ok", "メモを取りこみました（" + got.memo.length + "語）。下の「④ メモだけ見て話す」へ進もう。");
    });
    $("p_memo").addEventListener("change", function () {
      var o = presNote(); o.memo = memoWords(this.value); presNoteSave(o); showNote();
    });
    $("p_clear").addEventListener("click", function () {
      if (!confirm("この端末にある、発表の英文とメモを消しますか？（話した回の記録は消えません）")) return;
      var o = presNote(); o.theme = ""; o.script = []; o.memo = []; presNoteSave(o); showNote();
    });
    prep(); showNote();
  }
  /* 世界交流・ディベート実践のページ：今回の相手を出す。世界交流は「べつの国の子にする」と、国をえらぶ欄も。 */
  function aiteShow() {
    var mode = window.KAIWA_MODE; if (!AITE_MODES[mode]) return;
    var V = aiteView(aiteCur(mode));
    if ($("k_aiteNow")) $("k_aiteNow").textContent = V.g + " " + V.ja + "の、同い年の子";
    if ($("k_aiteTopics")) $("k_aiteTopics").textContent = "相手が話したがっていること：" + V.topics[0].ja + " ／ " + V.topics[1].ja;
    try { document.dispatchEvent(new Event("kaiwa:aite")); } catch (e) {}   // 表現集（hyogen.js）の国の名前を合わせる
  }
  function initAite() {
    var mode = window.KAIWA_MODE; if (!AITE_MODES[mode]) return;
    var sel = $("k_kuni"), nx = $("k_aiteNext");
    if (sel) {
      sel.innerHTML = '<option value="">おまかせ（毎回ちがう国）</option>' + COUNTRIES.map(function (c) { return '<option value="' + c.k + '">' + esc(c.ja) + "</option>"; }).join("");
      sel.addEventListener("change", function () { aiteNext(mode, sel.value); aiteShow(); build(); });
    }
    if (nx) nx.addEventListener("click", function () { if (sel) sel.value = ""; aiteNext(mode, ""); aiteShow(); build(); });
    aiteShow();
  }
  function init() {
    renderKiroku(); renderChart();
    if ($("k_chart")) { var rz = 0; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(renderChart, 150); }); }
    // 前に送れなかった回があれば、少ししてから送る（TOP は、送れたら「未送信」の印を消す）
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
    if (window.KAIWA_MODE === "bamen") initBamen();
    if (window.KAIWA_MODE === "presenter") initPresenter();
    initAite();
    build();
    $("k_go").addEventListener("click", function () {
      var btn = this, t = build();
      if (AITE_MODES[window.KAIWA_MODE]) aiteMark(window.KAIWA_MODE);
      copyText(t, function (ok) {
        $("k_msg").className = "msg show" + (ok ? " ok" : " ng");
        $("k_msg").textContent = ok ? "コピーしました。ひらいたAIモードに貼りつけて、送信しよう。" : "コピーできませんでした。下の文を長押しでコピーしてください。";
        try { window.open(AI_URL, "_blank", "noopener"); } catch (e) { location.href = AI_URL; }
      });
    });
    $("k_copy").addEventListener("click", function () {
      var btn = this;
      if (AITE_MODES[window.KAIWA_MODE]) aiteMark(window.KAIWA_MODE);
      copyText(build(), function (ok) { btn.textContent = ok ? "コピーしました ✓" : "コピーできませんでした"; setTimeout(function () { btn.textContent = "📋 コピーだけする"; }, 1600); });
    });
  }
  window.Kaiwa = { warmup: pWarmup, WARM: WARM, guatemala: pGuatemala, COUNTRIES: COUNTRIES, TOPICS: TOPICS, pickPartner: pickPartner, aite: function () { return AITE_MODES[window.KAIWA_MODE] ? aiteView(aiteCur(window.KAIWA_MODE)) : null; }, ondoku: pOndoku, debate: pDebate, bamen: pBamen, presenterPrep: pPresenterPrep, presenterTalk: pPresenterTalk, parseNote: parseNote, memoWords: memoWords, THEMES: THEMES, LEVELS: LEVELS, parse: parseResult, flush: flushRec, words: recWords, mask: maskNames, days: dayList, MODES: MODES, MODE_ORDER: MODE_ORDER };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
