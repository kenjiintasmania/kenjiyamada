/* data/okayama_toku2.js ─ 岡山県 入試型（特別入学者選抜の型）パターン２（中3）
   令和8年度の特別入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点（17/19/11/10/13）。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の gen_toku.py と pat_toku2.py が作る。
   このファイルも同じ中身から作っている（make_patterns.py）。直すときは pat_toku2.py を直して作りなおす。

   ▼ 解き方の吹き出し（HOW）と解き方チェック（CHECK）
   書き方は okayama_toku1.js・okayama_ippan1.js の頭の説明と同じ。HOW_BEGIN〜HOW_END、
   CHECK_BEGIN〜CHECK_END のあいだは JSON のまま書くこと（紙のスクリプトが JSON として読む）。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_toku2/'+f+'?v=1229b" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page": 1, "no": 1, "side": "top", "at": [62, 158], "text": "放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「何に使う物か」。聞こえた２つのこと（いつ使うか、どう使うか）の両方に合う絵をえらぶ。"},
"1A2": {"page": 1, "no": 2, "side": "top", "at": [62, 291], "text": "絵のちがいは「カップの数」と「ボールの場所」。数と、on・under などの場所のことばを、２つともメモしてからえらぶ。"},
"1A3": {"page": 1, "no": 3, "side": "top", "at": [62, 423], "text": "時刻の問題は数字が２つ出る。最初に聞こえた時刻だけで決めず、minutes before（～分前）まで聞いて計算する。英文は１回だけ。"},
"1B1": {"page": 1, "no": 4, "side": "top", "at": [62, 600], "text": "会話の最後の人がどんな様子か（困っている、さがしている など）を先に決める。その様子への返事になっていない選択肢を消していく（消去法）。"},
"1B2": {"page": 1, "no": 5, "side": "top", "at": [62, 675], "text": "最後の文の「条件」を聞きとる（次の授業で使う、など）。その条件に答えていない選択肢や、話す人が入れかわっている選択肢を消す。"},
"1C1": {"page": 1, "no": 6, "side": "right", "at": [661, 238], "text": "メモの（あ）（い）を先に読み、「出発の時刻」と「つむ物」を待ちぶせる。数字が２つ出るので、１回目は数字を書きなぐり、２回目に「何の時刻か」を確かめる。"},
"1C2": {"page": 1, "no": 7, "side": "right", "at": [661, 321], "text": "Please bring ～（～を持ってきて）が聞こえたら、そのうしろを待ちぶせる。don't need to bring（持ってこなくてよい）の物は消す。"},
"1C3": {"page": 1, "no": 8, "side": "right", "at": [661, 443], "text": "先に結論を決める（作りたい物を一つ）。決めたら I want to make (　) with them. の（　）にそのまま入れる。２語以上で書く。"},
"2a": {"page": 2, "no": 1, "side": "top", "at": [268, 212], "text": "答えの文の on October 10 に印。日付を答えているので、日付をたずねる語を考える。do you know のうしろは〈主語＋動詞〉の順。"},
"2i": {"page": 2, "no": 2, "side": "top", "at": [182, 323], "text": "I'm（I ＝）のうしろに入る形を考える。質問の What are you doing? の doing と同じ形で答える。"},
"2u": {"page": 2, "no": 3, "side": "top", "at": [309, 398], "text": "２か所の（う）の両方に入れて確かめる。１か所目は手紙を送りに行く場所、２か所目はそこが日曜日に開いているか。"},
"2e": {"page": 2, "no": 4, "side": "right", "at": [865, 114], "text": "メモは会話の言いかえ。会話から Friday をさがし、その日に何を買いに行くかを、メモの buy some のうしろに入れる。"},
"2o": {"page": 2, "no": 5, "side": "right", "at": [902, 131], "text": "会話から host mother をさがす。いっしょに何を作るか、make a のうしろの１語を写す。"},
"2ka": {"page": 2, "no": 6, "side": "right", "at": [888, 149], "text": "Aya の年れいは She will be ～. にある。メモの (か) years old の形に合わせて、数を１語で書く。"},
"2k1": {"page": 2, "no": 7, "side": "right", "at": [673, 239], "text": "質問の last night（きのうの夜）に印。答えも同じ時の形にする。形が大きく変わる動詞なので、つづりに注意。"},
"2k2": {"page": 2, "no": 8, "side": "right", "at": [673, 297], "text": "This ＝ a book で区切る。のこりの語で「どんな本か」をうしろから説明する。〈～された〉の形と by ～ をひとかたまりにする。"},
"24": {"page": 2, "no": 9, "side": "right", "at": [661, 377], "text": "絵の考えごとのふきだしから、Lucy がしたいことを先に決める（結論を先に）。男の人の答えが道順なので、何をたずねたかを考えて３語以上で書く。"},
"3A1": {"page": 3, "no": 1, "side": "top", "at": [62, 268], "text": "本文より先に(1)(2)と選択肢を読む。(1)は「述べられていないもの」なので、ほかの３つは本文にある。朝・昼・夜に１つずつ出てくると予想してから読む。"},
"3A2": {"page": 3, "no": 2, "side": "top", "at": [62, 399], "text": "選択肢のことばを本文でさがす。いつ（朝か夜か、昼食の前かあとか）と、だれと・だれのために、を確かめる。ちがう語が１つでもあれば×。"},
"3B1": {"page": 3, "no": 3, "side": "top", "at": [1021, 170], "text": "（あ）は日付の前の語。（い）のうしろの than Okayama に＞の印をつけると、比べる形が入ると分かる。次の文の snow も手がかりにする。"},
"3B2": {"page": 3, "no": 4, "side": "right", "at": [661, 484], "text": "Ms. Baker の発言を区切る。Halloween ＝ ／on October 31, ＆ snow starts ／in the next month。「次の月」を日付から考える。"},
"3B3": {"page": 3, "no": 5, "side": "right", "at": [661, 528], "text": "組み合わせの問題は①から決めて選択肢をしぼる。①が決まったら、のこった２つだけ③を本文で確かめる。"},
"41": {"page": 4, "no": 1, "side": "right", "at": [661, 338], "text": "図表は条件が先。（う）の文から「朝食を食べる人の中で」「rice を食べる人」の２つを取り出して、どちらのグラフのどこを見るか決めてから読む。"},
"42": {"page": 4, "no": 2, "side": "right", "at": [661, 362], "text": "２か所の（え）を並べる。gives us (え) for the morning と gives us (え) to study。どちらに入れても意味が通る１語を考える。"},
"43": {"page": 4, "no": 3, "side": "right", "at": [661, 386], "text": "質問の Mai をアンカーにして、記事の Mai の行だけを読む。答えの文の with rice に合わせ、rice といっしょに食べる物を２語でぬき出す。"},
"44": {"page": 4, "no": 4, "side": "right", "at": [661, 467], "text": "選択肢ごとに、数字と人をグラフと記事で確かめる（内容一致）。グラフの棒の高さをくらべる。だれがだれに作るかの入れかわりにも注意。"},
"51": {"page": 5, "no": 1, "side": "right", "at": [661, 237], "text": "「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。１と４と５の段落で、Hana が「したこと」をさがす。"},
"52": {"page": 5, "no": 2, "side": "right", "at": [661, 300], "text": "（あ）の直前の、先生のことばを読む。それを聞いた Hana が何をもっと知りたくなったか、次の４の段落の内容とつながるものをえらぶ。"},
"53": {"page": 5, "no": 3, "side": "right", "at": [661, 377], "text": "（い）の前の、高校生のことばを読む。それを聞いた祖母のようすを考え、７の段落の内容とつながるかも確かめる。"},
"54": {"page": 5, "no": 4, "side": "right", "at": [661, 471], "text": "下線部の直前の文を読む（指示語と同じく直前から）。Before, I thought のうしろは V が２つ。２つ目の V の前の主語から５語を数える。"},
"55": {"page": 5, "no": 5, "side": "right", "at": [661, 515], "text": "First, と Second, がつなぎの目印。それぞれのうしろの文を日本語にして、（　）に合う部分だけを書く。"},
"56": {"page": 5, "no": 6, "side": "right", "at": [661, 618], "text": "選択肢ごとに本文の段落をさがし、時（何月か）と、だれがしたか、を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

const CHECK = /*CHECK_BEGIN*/{
"1C1": {"type": 1, "best": "T11", "ok": "Q1", "no": ["Q3", "T03"], "cue": "「（あ）、（い）に入れる…組み合わせ」は組み合わせの型。放送は聞きなおせないので、まず（あ）（い）を先に読んで待ちぶせる。"},
"2k2": {"type": 3, "best": "Q3", "ok": "W01", "no": ["T11", "Q2"], "cue": "「語句を並べかえて」が合図。主語と動詞（This is）はもう決まっている。a book のうしろに置くかたまり（written by ～）を作る。"},
"3A1": {"type": 2, "best": "Q2", "ok": "T01", "no": ["T03", "T11"], "cue": "「述べられていないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"3A2": {"type": 6, "best": "Q6", "ok": "T07", "no": ["Q3", "T11"], "cue": "「スピーチの内容として最も適当なもの」は内容と合うものの型。選択肢の時・人に線を引いて○×。"},
"3B1": {"type": 1, "best": "Q1", "ok": "T05", "no": ["T11", "Q4"], "cue": "「（あ）、（い）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"3B3": {"type": 1, "best": "Q1", "ok": "T04", "no": ["T11", "Q3"], "cue": "「①～③に入れる…組み合わせ」が合図。①から決めて選択肢をしぼる。"},
"43": {"type": 4, "best": "T02", "ok": "Q4", "no": ["T11", "Q3"], "cue": "「英語２語を記事の中から抜き出して」が合図。質問の Mai をアンカーにして、その行だけを読む。"},
"44": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "W01"], "cue": "「記事と会話の内容として最も適当なもの」は内容と合うものの型。選択肢の数字・人に線を引いて○×。"},
"51": {"type": 2, "best": "Q2", "ok": "T07", "no": ["T11", "Q3"], "cue": "「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"54": {"type": 4, "best": "Q4", "ok": "T03", "no": ["T11", "W01"], "cue": "「下線部 I was wrong…」「英語５語で抜き出して」が合図。下線部の内容は直前の文からさがす。"},
"55": {"type": 5, "best": "T05", "ok": "Q5", "no": ["T11", "Q3"], "cue": "「適当な日本語を書きなさい」は日本語で書く型。この段落には First, と Second, があるので、つなぎ語で①②の場所を先に決める。"},
"56": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "Q3"], "cue": "「スピーチの内容と合っているもの…すべて」が合図。人・時・数字に線を引いて○×。"},
"_sections": {"2": {"order": 3, "wrong": 3}, "3": {"order": 2, "wrong": 6}, "4": {"order": 4, "wrong": 6}, "5": {"order": "common", "wrong": 4}}
}/*CHECK_END*/;


window.EXAM = {
title: "岡山県 入試型（特別入試の型）パターン２",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [
/* ===== 大問1 聞き取り検査（問題A〜C）　17点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[
  { intro:"問題Ａ　(1)～(3)のそれぞれの英文の内容に最も合う絵を、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:"(1) We use this when it rains. We can open it and close it.",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t2_1A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:1, cols2:true } ] },
  { script:"(2) There are two cups on the table. The ball is under the chair.",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t2_1A2.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:0, cols2:true } ] },
  { script:"(3) Our train leaves at eight forty. We have to be at the station fifteen minutes before that.",
    items:[
    { type:"mcq", label:"(3)", pt:2, how:HOW["1A3"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t2_1A3.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:3, cols2:true } ] },
  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Lisa, what's wrong?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> I can't find my pencil case. I think I left it in the music room.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("Yes, I like music."), E("I'm sorry, but I don't play any musical instruments."), E("Let's go and look for it together."), E("No, I don't have a pencil.")], answer:2 } ] },
  { script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Can I borrow your dictionary?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> Sure. But I need it in the next class.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("OK. I'll give it back before then."), E("No, I don't need it."), E("Sure. Here you are."), E("Thank you. I bought a new dictionary yesterday.")], answer:0 } ] },
  { intro:"問題Ｃ　英語の授業で、ALT の Mr. Brown が話をしています。その話を聞きながら、中学生の Mio がメモをとっています。(1)～(3)に答えなさい。話は２回読まれます。",
    script:
      "<span class=\"sp\">Hello, everyone. Next week, we will visit a farm. We will leave school at eight thirty and come back at three.</span>"+
      "<span class=\"sp\">At the farm, we will pick strawberries. After that, we will make jam with them. Please bring your lunch and a towel. You don't need to bring any money.</span>"+
      "<span class=\"sp\">Now, what do you want to make with strawberries? Please tell me your idea.</span>",
    passage:"<b>Mio のメモ　Mr. Brown の話</b><br>・来週、農場に行く。<br>・学校を（　あ　）時半に出発し、３時にもどる。<br>・農場で（　い　）をつみ、そのあとジャムを作る。",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1C1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせはどれですか。",
      choices:["（あ）８　　（い）トマト", "（あ）３　　（い）いちご", "（あ）３　　（い）トマト", "（あ）８　　（い）いちご"], answer:3, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["1C2"], stem:"Mr. Brown が持ってくるように言ったものとして最も適当なものはどれですか。",
      choices:["昼食とお金。", "タオルとジャムのびん。", "昼食とタオル。", "お金とタオル。"], answer:2 },
    { type:"en", label:"(3)", pt:3, how:HOW["1C3"],
      stem:"Mr. Brown の最後の質問に対して、あなたならどのように答えますか。<span class=\"en\">I want to make (　　　　) with them.</span> の（　）に入る英語を２語以上で書きなさい。", hint:"２語以上", model:"I want to make <b>strawberry cake</b> with them.　／　I want to make <b>ice cream</b> with them.",
      tip:"strawberry cake や ice cream など、作りたい物が２語以上で書けていれば「できた」。" } ] }
]},

/* ===== 大問2 会話と文法　19点 ===== */
{ no:2, title:"会話と文法", lead:"中学生の Yuto の学校に、イギリスから留学生の Lucy が来ています。(1)～(4)に答えなさい。", groups:[
  { intro:"(1)　次の①～③は、Yuto と Lucy の会話です。（あ）～（う）に入れるのに最も適当なものを、それぞれア～エのうちから一つ選びなさい。ただし、③の２か所の（う）には、同じ語句が入ります。",
    items:[
    { type:"mcq", label:"あ", pt:2, how:HOW["2a"], stem:"① "+E("Yuto: Lucy, do you know (　あ　) the school festival will be held?<br>Lucy: Yes. It will be held on October 10."),
      choices:[E("when"), E("who"), E("what"), E("which")], answer:0, cols2:true },
    { type:"mcq", label:"い", pt:2, how:HOW["2i"], stem:"② "+E("Lucy: What are you doing, Yuto?<br>Yuto: I'm (　い　) a cake for my mother's birthday."),
      choices:[E("make"), E("made"), E("to make"), E("making")], answer:3, cols2:true },
    { type:"mcq", label:"う", pt:2, how:HOW["2u"], stem:"③ "+E("Lucy: I want to send this letter to my family in the UK.<br>Yuto: Then you should go to the (　う　). It's near the station.<br>Lucy: Thank you. Is the (　う　) open on Sundays?"),
      choices:[E("hospital"), E("police station"), E("post office"), E("museum")], answer:2, cols2:true } ] },
  { intro:"(2)　次の会話は、Yuto と Lucy が話したものです。また、その下の英文は、会話のあとに Lucy が書いたメモです。（え）～（か）に入れるのに最も適当な英語１語を、それぞれ書きなさい。",
    passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Yuto:</span> Lucy, you look happy. What's up?</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucy:</span> This Saturday is my host sister Aya's birthday. She will be fifteen. My host mother and I will make a cake for her.</span>"+
      "<span class=\"sp\"><span class=\"who\">Yuto:</span> That's great. Are you going to give her a present?</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucy:</span> Yes. I want to give her some flowers. Do you know a good flower shop?</span>"+
      "<span class=\"sp\"><span class=\"who\">Yuto:</span> Yes, there is one near my house. I can take you there on Friday after school.</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucy:</span> Thank you, Yuto!</span>"+
      "<br><b>Plans for Aya's Birthday</b><br>Friday　 — I will buy some (　え　) with Yuto.<br>Saturday — I will make a birthday (　お　) with my host mother. Aya will be (　か　) years old.",
    note:"〔注〕host sister ホストシスター　host mother ホストマザー　present プレゼント",
    items:[
    { type:"fill", label:"え", pt:2, how:HOW["2e"], stem:"（え）", answers:["flowers"], hint:"英語1語" },
    { type:"fill", label:"お", pt:2, how:HOW["2o"], stem:"（お）", answers:["cake"], hint:"英語1語" },
    { type:"fill", label:"か", pt:2, how:HOW["2ka"], stem:"（か）", answers:["fifteen", "15"], hint:"英語1語" } ] },
  { intro:"(3)　次の①、②の会話について、それぞれの指示に従って答えなさい。",
    items:[
    { type:"fill", label:"①", pt:2, how:HOW["2k1"],
      stem:"（　）内の語を、適当な形に直して書きなさい。<br>"+E("Yuto: What did you do last night, Lucy?<br>Lucy: I ( write ) a letter to my grandmother."),
      answers:["wrote"], hint:"英語1語" },
    { type:"wordorder", label:"②", pt:2, how:HOW["2k2"],
      stem:"（　）内の語句を並べかえて、意味が通る英文を完成させなさい。<br>"+E("Lucy: What are you reading?<br>Yuto: This is a book ( by / written / a famous / writer ).<br>Lucy: Oh, can I read it after you?"),
      words:["by", "written", "a famous", "writer"], answer:"written by a famous writer" } ] },
  { intro:"(4)　次の絵は、Lucy が町で道をたずねている場面です。Lucy は男の人に何と言っていると考えられますか。（　　）に入る英語を３語以上で書きなさい。",
    items:[
    { type:"en", label:"(4)", pt:3, how:HOW["24"], stem:IMG("t2_2_4.png")+"Lucy が男の人に言うことばを書きなさい。", minWords:3,
      model:"Where is the museum?",
      tip:"How can I get to the museum? や Could you tell me the way to the museum? なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問3 スピーチと会話　11点 ===== */
{ no:3, title:"スピーチと会話", lead:"次の問題Ａ、問題Ｂに答えなさい。", groups:[
  { intro:"問題Ａ　英語の授業で、Ken が自分の週末についてスピーチをしました。次の英文は、そのスピーチの原稿です。",
    passageEn:true,
    passage:"On weekends, I usually get up at seven. In the morning, I run in the park with my brother. After lunch, I practice the guitar in my room. In the evening, I cook dinner with my mother. I like cooking because my family enjoys the food. Someday I want to cook dinner for my family by myself.",
    note:"〔注〕practice 練習する　someday いつか　by myself 自分ひとりで",
    items:[
    { type:"mcq", label:"Ａ(1)", pt:2, how:HOW["3A1"], stem:"スピーチの中で述べられていないものを選びなさい。"+IMG("t2_3A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:1, cols2:true },
    { type:"mcq", label:"Ａ(2)", pt:2, how:HOW["3A2"], stem:"スピーチの内容として最も適当なものを選びなさい。",
      choices:[E("Ken runs in the park with his brother every evening."), E("Ken practices the guitar before lunch."), E("Ken cooks dinner with his mother."), E("Ken wants to cook only for himself.")], answer:2 } ] },
  { intro:"問題Ｂ　中学生の Saki と ALT の Ms. Baker が話をしています。",
    passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Saki:</span> Ms. Baker, what are you going to do during the winter vacation?</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. Baker:</span> I'm going to go back to Canada. I'll leave Japan (　あ　) December 20 and come back on January 7.</span>"+
      "<span class=\"sp\"><span class=\"who\">Saki:</span> That's nice. Is it cold in your town?</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. Baker:</span> Yes. My town is much (　い　) than Okayama. Halloween is on October 31, and snow often starts in the next month.</span>"+
      "<span class=\"sp\"><span class=\"who\">Saki:</span> Wow! What do you do in winter there?</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. Baker:</span> I go skating on the lake near my house with my family. It's my favorite thing in winter.</span>"+
      "<span class=\"sp\"><span class=\"who\">Saki:</span> That sounds fun. I want to try it someday.</span>",
    note:"〔注〕vacation 休み　leave 出発する　Halloween ハロウィーン　skating スケート　lake 湖",
    items:[
    { type:"mcq", label:"Ｂ(1)", pt:2, how:HOW["3B1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（あ）"+E("in")+"　（い）"+E("warmer"), "（あ）"+E("in")+"　（い）"+E("colder"), "（あ）"+E("on")+"　（い）"+E("warmer"), "（あ）"+E("on")+"　（い）"+E("colder")], answer:3, cols2:true },
    { type:"fill", label:"Ｂ(2)", pt:2, how:HOW["3B2"], stem:"会話の内容から考えて、Ms. Baker の町で雪が降り始めることが多い月を英語１語で書きなさい。", answers:["November"], hint:"英語1語" },
    { type:"mcq", label:"Ｂ(3)", pt:3, how:HOW["3B3"],
      stem:"次の英文は、Saki がその日に書いた日記の一部です。①～③に入れるのに最も適当なものの組み合わせを選びなさい。<br>"+
           E("Today Ms. Baker told me about her town in Canada. It is very ( ① ) there in winter. She enjoys ( ② ) on the lake with her family. She will come back to Japan in ( ③ )."),
      choices:["① "+E("warm")+"　② "+E("skating")+"　③ "+E("January"), "① "+E("cold")+"　② "+E("skating")+"　③ "+E("December"), "① "+E("cold")+"　② "+E("skating")+"　③ "+E("January"), "① "+E("warm")+"　② "+E("fishing")+"　③ "+E("January")], answer:2 } ] }
]},

/* ===== 大問4 記事と会話（グラフ）　10点 ===== */
{ no:4, title:"記事と会話（グラフ）", lead:"中学生の Rei と Sam が、英語の授業で学校の英語新聞の記事を読み、担任の Ms. Kato と話をしています。次の英文は、その記事と会話です。(1)～(4)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<b>Midori Junior High School English News　　　　　　　No. 8</b><br><b>What Do You Eat for Breakfast?</b><br>We asked 150 students two questions. The first chart shows their answers to \"Do you eat breakfast?\" The second chart shows what the students who eat breakfast usually eat."+
      IMG("t2_4.png")+
      "<b>Mai :</b> I eat rice and miso soup every morning. My grandmother makes miso soup for me.<br><b>Taku :</b> I sometimes don't eat breakfast because I get up late. Then I feel hungry in the first class.<br><br>"+
      "<span class=\"sp\"><span class=\"who\">Rei:</span> Look at the charts. Most students eat breakfast every day.</span>"+
      "<span class=\"sp\"><span class=\"who\">Sam:</span> Yes. And rice is the most popular. (　う　) percent of the students who eat breakfast eat rice.</span>"+
      "<span class=\"sp\"><span class=\"who\">Rei:</span> I usually eat bread, but rice is good, too. It gives us (　え　) for the morning.</span>"+
      "<span class=\"sp\"><span class=\"who\">Sam:</span> Taku feels hungry in the first class. I think breakfast gives us (　え　) to study.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. Kato:</span> That's right. Getting up early is the first step.</span>"+
      "<span class=\"sp\"><span class=\"who\">Rei:</span> I'll tell Taku to go to bed early.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. Kato:</span> Good idea. You can help each other.</span>",
    note:"〔注〕chart(s) グラフ　cereal シリアル　miso soup みそ汁　hungry 空腹の　percent パーセント　step 一歩　each other おたがい",
    items:[
    { type:"fill", label:"(1)", pt:2, how:HOW["41"], stem:"（う）に入れるのに最も適当な数字を書きなさい。", answers:["45", "forty-five"], hint:"数字" },
    { type:"fill", label:"(2)", pt:3, how:HOW["42"], stem:"２か所の（え）に共通して入る英語１語を書きなさい。", answers:["energy", "power"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:2, how:HOW["43"],
      stem:"記事の内容から考えて、次の質問に対する答えとなるように、（　）に入る英語２語を記事の中から抜き出して書きなさい。<br>"+
           "質問　"+E("What does Mai eat with rice?")+"<br>答え　"+E("She eats (　　　　　) with rice."),
      answers:["miso soup"], hint:"英語2語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"記事と会話の内容として最も適当なものを選びなさい。",
      choices:[E("Half of the students don't eat breakfast."), E("Mai makes miso soup for her grandmother."), E("Rice is more popular than bread among the students."), E("Ms. Kato says that students should eat bread every morning.")], answer:2 } ] }
]},

/* ===== 大問5 スピーチ（長文）　13点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Hana が、英語の授業で、自分の体験についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～７は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      "<p><b>1</b>　My grandmother has a peach farm. Every summer, I help her there. Last summer, she said to me, \"I'm getting old. I may stop growing peaches in a few years.\" I was surprised. I love her peaches, and I didn't want her to stop.</p>"+
      "<p><b>2</b>　I asked her, \"Why do you want to stop?\" She said, \"Working on the farm is hard for me now. There are no young people who can help me.\" I wanted to help her, but I didn't know what to do.</p>"+
      "<p><b>3</b>　In September, I talked about this in my class. My teacher said, \"Many farmers in our town have the same problem.\" I didn't know that. So I decided to learn more (　あ　).</p>"+
      "<p><b>4</b>　My friends and I visited the city office and asked some questions. We found that many farmers in our town were over seventy. We also learned that some young people from big cities want to try farming. But they don't know where to start.</p>"+
      "<p><b>5</b>　In November, we made a short video about my grandmother's farm. In the video, she talked about her peaches and how to grow them. We showed the video at the school festival. After that, two high school students came to the farm and said, \"We want to help you.\" (　い　)</p>"+
      "<p><b>6</b>　Through this experience, I learned two things. First, we should know the problems near us. Second, we can share our ideas with others, and they may help us. Before, I thought students could not change anything. But <u>I was wrong</u>.</p>"+
      "<p><b>7</b>　Now my grandmother is still growing peaches. I want to tell more people about the farms in our town. I hope you will also look at the problems around you and think about what you can do.</p>",
    note:"〔注〕peach(es) もも　farm 畑、農場　grow(ing) 育てる　surprised おどろいた　farmer(s) 農家の人　decide(d) 決める　city office 市役所　over seventy 70才をこえる　farming 農業　video 動画　school festival 学校祭　experience 経験　share 分かち合う　idea(s) 考え　still いまも",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Hana がしたこととして当てはまらないものを選びなさい。",
      choices:["夏に祖母の畑を手伝った。", "市役所に手紙を書いた。", "祖母の畑の動画を作った。", "学校祭で動画を見せた。"], answer:1, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["52"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("about the school festival in our town"), E("about foreign festivals"), E("about farming in our town"), E("about my favorite sports")], answer:2, cols2:true },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("My grandmother didn't want to watch the video at all."), E("My grandmother looks happier than before."), E("The high school students went back home."), E("We stopped making videos.")], answer:1, cols2:true },
    { type:"fill", label:"(4)", pt:2, how:HOW["54"],
      stem:"下線部 <span class=\"en\">I was wrong</span> について、Hana が以前に考えていたことは何ですか。同じ段落の中から英語５語で抜き出して書きなさい。",
      answers:["students could not change anything"], hint:"英語5語" },
    { type:"jp", label:"(5)", pt:2, how:HOW["55"],
      stem:"Hana がこの経験から学んだことをまとめた次の文の（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>・身近な（　　①　　）を知るべきだということ。<br>・自分たちの（　　②　　）をほかの人と分かち合えば、助けてもらえるかもしれないということ。",
      model:"① 問題　② 考え（アイデア）",
      tip:"①②の両方が書けていれば「できた」。" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Hana's grandmother stopped growing peaches last summer."), E("Hana's teacher told her to make a video about the farm."), E("Hana learned that a lot of farmers in her town were older than seventy."), E("Hana and her friends showed the video in September."), E("Hana hopes that more people will know about the farms in her town.")], answer:[2, 4] } ] }
]}

]};
