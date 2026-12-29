/* data/okayama_toku3.js ─ 岡山県 入試型（特別入学者選抜の型）パターン３（中3）
   令和8年度の特別入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点（17/19/11/10/13）。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の gen_toku.py と pat_toku3.py が作る。
   このファイルも同じ中身から作っている（make_patterns.py）。直すときは pat_toku3.py を直して作りなおす。

   ▼ 解き方の吹き出し（HOW）と解き方チェック（CHECK）
   書き方は okayama_toku1.js・okayama_ippan1.js の頭の説明と同じ。HOW_BEGIN〜HOW_END、
   CHECK_BEGIN〜CHECK_END のあいだは JSON のまま書くこと（紙のスクリプトが JSON として読む）。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_toku3/'+f+'" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page": 1, "no": 1, "side": "top", "at": [62, 158], "text": "放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「何の物か」。聞こえた２つのこと（何ができるか、どんな形か）の両方に合う絵をえらぶ。"},
"1A2": {"page": 1, "no": 2, "side": "top", "at": [62, 291], "text": "絵のちがいは「ぼうしの場所」と「ボールの場所」。on・under などの場所のことばを、物ごとにメモしてからえらぶ。"},
"1A3": {"page": 1, "no": 3, "side": "top", "at": [62, 423], "text": "日付の問題は数字が２つ出る。最初に聞こえた日付だけで決めず、one week later（１週間あと）まで聞いて計算する。英文は１回だけ。"},
"1B1": {"page": 1, "no": 4, "side": "top", "at": [62, 600], "text": "会話の最後の文の疑問詞（What time）に印をつける。時刻を答えていない選択肢を消していく（消去法）。"},
"1B2": {"page": 1, "no": 5, "side": "top", "at": [62, 693], "text": "最後の文の内容（毎週本を読む）を聞きとる。その話とつながらない選択肢や、自分の話にずれている選択肢を消す。"},
"1C1": {"page": 1, "no": 6, "side": "right", "at": [661, 238], "text": "メモの（あ）（い）を先に読み、「とまる日数」と「毎晩すること」を待ちぶせる。日の数字が２つ出るので、１回目は書きなぐり、２回目に「何の数か」を確かめる。"},
"1C2": {"page": 1, "no": 7, "side": "right", "at": [661, 321], "text": "Please bring ～（～を持ってきて）が聞こえたら、そのうしろを待ちぶせる。don't need（いらない）の物は消す。"},
"1C3": {"page": 1, "no": 8, "side": "right", "at": [661, 443], "text": "先に結論を決める（キャンプでしたいことを一つ）。決めたら I want to (　) at the camp. の（　）に動詞から入れる。２語以上で書く。"},
"2a": {"page": 2, "no": 1, "side": "top", "at": [190, 212], "text": "答えの文の Mike's に印。「だれのものか」を答えているので、持ち主をたずねる語を考える。"},
"2i": {"page": 2, "no": 2, "side": "top", "at": [245, 287], "text": "Have you ever のうしろに入る形を考える。have のうしろは過去分詞。「行ったことがある」の形を思い出す。"},
"2u": {"page": 2, "no": 3, "side": "top", "at": [376, 363], "text": "２か所の（う）の両方に入れて確かめる。１か所目は野菜を買いに行く場所、２か所目は駅の近くで夜まで開いている場所。"},
"2e": {"page": 2, "no": 4, "side": "right", "at": [897, 114], "text": "メモは会話の言いかえ。会話から climb Mt. Kibi をさがし、だれと登るかを、メモの with my host のうしろに入れる。"},
"2o": {"page": 2, "no": 5, "side": "right", "at": [857, 131], "text": "会話から leave home をさがす。何時に出るか、at のうしろの数を１語で書く。"},
"2ka": {"page": 2, "no": 6, "side": "right", "at": [914, 149], "text": "会話から lunch をさがす。ホストマザーが作る物の、rice のうしろの１語を写す。数えられる物なので、形も確かめる。"},
"2k1": {"page": 2, "no": 7, "side": "right", "at": [673, 254], "text": "文の終わりの last year（去年）に印。動詞を過去の形にする。形が大きく変わる動詞なので、つづりに注意。"},
"2k2": {"page": 2, "no": 8, "side": "right", "at": [673, 312], "text": "I don't のうしろには動詞が来る。まず動詞を置き、のこりの語で「何を知らないか」のかたまり（～のしかた）を作る。"},
"24": {"page": 2, "no": 9, "side": "right", "at": [661, 392], "text": "絵の考えごとのふきだしから、Ben がしてほしいことを先に決める（結論を先に）。男の人の答えに合うように、何をたのんだかを考えて３語以上で書く。"},
"3A1": {"page": 3, "no": 1, "side": "top", "at": [62, 268], "text": "本文より先に(1)(2)と選択肢を読む。(1)は「述べられていないもの」なので、ほかの３つは本文にある。朝・昼のできごとが出てくると予想してから読む。"},
"3A2": {"page": 3, "no": 2, "side": "top", "at": [62, 399], "text": "選択肢のことばを本文でさがす。だれと（祖父か祖母か）、いつ（朝か午後か、今年か来年か）を確かめる。ちがう語が１つでもあれば×。"},
"3B1": {"page": 3, "no": 3, "side": "top", "at": [923, 152], "text": "（あ）は季節の前の語。（い）のうしろの than in Japan に＞の印をつけると、比べる形が入ると分かる。次の文の beach も手がかりにする。"},
"3B2": {"page": 3, "no": 4, "side": "right", "at": [661, 449], "text": "Mr. Jones の発言を区切る。We （often） go ／to the beach ＆ have a barbecue ／on Christmas Day。行く場所は to のうしろ。"},
"3B3": {"page": 3, "no": 5, "side": "right", "at": [661, 493], "text": "組み合わせの問題は①から決めて選択肢をしぼる。①が決まったら、のこった選択肢だけ②③を本文で確かめる。"},
"41": {"page": 4, "no": 1, "side": "right", "at": [661, 320], "text": "図表は条件が先。（う）の文から「ペットを飼っている人」「どの動物か」の２つを取り出して、どちらのグラフのどこを見るか決めてから読む。"},
"42": {"page": 4, "no": 2, "side": "right", "at": [661, 344], "text": "２か所の（え）を並べる。her dog is like a (え) と A pet can be a good (え)。どちらに入れても意味が通る１語を考える。"},
"43": {"page": 4, "no": 3, "side": "right", "at": [661, 369], "text": "質問の Yui をアンカーにして、記事の Yui の行だけを読む。答えの文の takes に合わせ、take のうしろの語を２語でぬき出す。"},
"44": {"page": 4, "no": 4, "side": "right", "at": [661, 450], "text": "選択肢ごとに、数字と人をグラフと記事で確かめる（内容一致）。グラフの棒の高さをくらべる。だれのことばかの入れかわりにも注意。"},
"51": {"page": 5, "no": 1, "side": "right", "at": [661, 222], "text": "「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。１と３と５の段落で、Sho が「したこと」をさがす。"},
"52": {"page": 5, "no": 2, "side": "right", "at": [661, 285], "text": "（あ）の前の「英語の地図を作る」「写真をとった」を読む。地図に何を書いたか、次の４の段落の Writing in English とつながるものをえらぶ。"},
"53": {"page": 5, "no": 3, "side": "right", "at": [661, 362], "text": "（い）の前の、観光案内所の人のことばを読む。それを聞いた Sho たちの気持ちを考え、７の段落の内容とつながるかも確かめる。"},
"54": {"page": 5, "no": 4, "side": "right", "at": [661, 456], "text": "下線部の直前の文を読む（指示語と同じく直前から）。Before, I thought のうしろは V が２つ。２つ目の V の前の主語から５語を数える。"},
"55": {"page": 5, "no": 5, "side": "right", "at": [661, 500], "text": "First, と Second, がつなぎの目印。それぞれのうしろの文を日本語にして、（　）に合う部分だけを書く。"},
"56": {"page": 5, "no": 6, "side": "right", "at": [661, 583], "text": "選択肢ごとに本文の段落をさがし、時（何月か）と、だれがしたか、を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

const CHECK = /*CHECK_BEGIN*/{
"1C1": {"type": 1, "best": "T11", "ok": "Q1", "no": ["Q3", "T03"], "cue": "「（あ）、（い）に入れる…組み合わせ」は組み合わせの型。放送は聞きなおせないので、まず（あ）（い）を先に読んで待ちぶせる。"},
"2k2": {"type": 3, "best": "Q3", "ok": "W01", "no": ["T11", "Q2"], "cue": "「語句を並べかえて」が合図。I don't のうしろに置く動詞を先に決める。"},
"3A1": {"type": 2, "best": "Q2", "ok": "T01", "no": ["T03", "T11"], "cue": "「述べられていないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"3A2": {"type": 6, "best": "Q6", "ok": "T07", "no": ["Q3", "T11"], "cue": "「スピーチの内容として最も適当なもの」は内容と合うものの型。選択肢の時・人に線を引いて○×。"},
"3B1": {"type": 1, "best": "Q1", "ok": "T05", "no": ["T11", "Q4"], "cue": "「（あ）、（い）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"3B3": {"type": 1, "best": "Q1", "ok": "T04", "no": ["T11", "Q3"], "cue": "「①～③に入れる…組み合わせ」が合図。①から決めて選択肢をしぼる。"},
"43": {"type": 4, "best": "T02", "ok": "Q4", "no": ["T11", "Q3"], "cue": "「英語２語を記事の中から抜き出して」が合図。質問の Yui をアンカーにして、その行だけを読む。"},
"44": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "W01"], "cue": "「記事と会話の内容として最も適当なもの」は内容と合うものの型。選択肢の数字・人に線を引いて○×。"},
"51": {"type": 2, "best": "Q2", "ok": "T07", "no": ["T11", "Q3"], "cue": "「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"54": {"type": 4, "best": "T03", "ok": "Q4", "no": ["T11", "W01"], "cue": "「下線部 my idea changed…」「英語５語で抜き出して」が合図。下線部の内容は直前の文からさがす。"},
"55": {"type": 5, "best": "T05", "ok": "Q5", "no": ["T11", "Q3"], "cue": "「適当な日本語を書きなさい」は日本語で書く型。この段落には First, と Second, があるので、つなぎ語で①②の場所を先に決める。"},
"56": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "Q3"], "cue": "「スピーチの内容と合っているもの…すべて」が合図。人・時・数字に線を引いて○×。"},
"_sections": {"2": {"order": 3, "wrong": 3}, "3": {"order": 2, "wrong": 6}, "4": {"order": 4, "wrong": 6}, "5": {"order": "common", "wrong": 4}}
}/*CHECK_END*/;


window.EXAM = {
title: "岡山県 入試型（特別入試の型）パターン３",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [
/* ===== 大問1 聞き取り検査（問題A〜C）　17点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[
  { intro:"問題Ａ　(1)～(3)のそれぞれの英文の内容に最も合う絵を、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:"(1) You can ride this. It has two wheels, and many students use it to go to school.",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t3_1A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:3, cols2:true } ] },
  { script:"(2) The cap is on the table, and the ball is under the chair.",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t3_1A2.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:1, cols2:true } ] },
  { script:"(3) Our school festival was going to be on September 20. But it will be one week later because of the rain.",
    items:[
    { type:"mcq", label:"(3)", pt:2, how:HOW["1A3"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t3_1A3.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:0, cols2:true } ] },
  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Do you want to come to my house this Saturday?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> I'd love to. What time should I come?</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("Yes, I came to your house last Saturday."), E("How about two o'clock?"), E("I'm going to the park with my sister on Sunday afternoon."), E("No, thank you. I'm full.")], answer:1 } ] },
  { script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Ken, you have a lot of books in your room!</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> Yes. I read one book every week.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("What kind of books do you like?"), E("No, I don't have any books."), E("I went to the library with my sister yesterday morning."), E("Yes, it's my room.")], answer:0 } ] },
  { intro:"問題Ｃ　英語の授業で、ALT の Ms. White が話をしています。その話を聞きながら、中学生の Nao がメモをとっています。(1)～(3)に答えなさい。話は２回読まれます。",
    script:
      "<span class=\"sp\">Hello, everyone. This summer, we will have an English camp. We will stay at a mountain house for three days. You will speak only English there.</span>"+
      "<span class=\"sp\">On the second day, we will cook dinner together. Every night, we will play games. Please bring your notebook, a pen and something to drink. You don't need a dictionary.</span>"+
      "<span class=\"sp\">Now, what do you want to do at the camp? Please tell me your idea.</span>",
    passage:"<b>Nao のメモ　Ms. White の話</b><br>・夏休みに英語キャンプがある。<br>・山の家に（　あ　）日間とまる。<br>・毎晩（　い　）をする。",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1C1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせはどれですか。",
      choices:["（あ）２　　（い）ゲーム", "（あ）３　　（い）料理", "（あ）３　　（い）ゲーム", "（あ）２　　（い）料理"], answer:2, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["1C2"], stem:"Ms. White が持ってくるように言ったものとして最も適当なものはどれですか。",
      choices:["辞書とノート。", "ノートとペンと飲み物。", "ペンと辞書と飲み物。", "ノートと飲み物と食べ物。"], answer:1 },
    { type:"en", label:"(3)", pt:3, how:HOW["1C3"],
      stem:"Ms. White の最後の質問に対して、あなたならどのように答えますか。<span class=\"en\">I want to (　　　　) at the camp.</span> の（　）に入る英語を２語以上で書きなさい。", hint:"２語以上", model:"I want to <b>sing English songs</b> at the camp.　／　I want to <b>talk with friends</b> at the camp.",
      tip:"sing English songs や talk with friends など、キャンプでしたいことが２語以上で書けていれば「できた」。" } ] }
]},

/* ===== 大問2 会話と文法　19点 ===== */
{ no:2, title:"会話と文法", lead:"中学生の Kana の学校に、オーストラリアから留学生の Ben が来ています。(1)～(4)に答えなさい。", groups:[
  { intro:"(1)　次の①～③は、Kana と Ben の会話です。（あ）～（う）に入れるのに最も適当なものを、それぞれア～エのうちから一つ選びなさい。ただし、③の２か所の（う）には、同じ語句が入ります。",
    items:[
    { type:"mcq", label:"あ", pt:2, how:HOW["2a"], stem:"① "+E("Kana: Ben, (　あ　) bag is this?<br>Ben: It's Mike's."),
      choices:[E("who"), E("whose"), E("which"), E("where")], answer:1, cols2:true },
    { type:"mcq", label:"い", pt:2, how:HOW["2i"], stem:"② "+E("Ben: Have you ever (　い　) to Australia?<br>Kana: No, but I want to go there someday."),
      choices:[E("go"), E("went"), E("been"), E("going")], answer:2, cols2:true },
    { type:"mcq", label:"う", pt:2, how:HOW["2u"], stem:"③ "+E("Kana: I want to buy vegetables. I'll go to the (　う　).<br>Ben: There is a big (　う　) near the station. It's open until ten."),
      choices:[E("library"), E("supermarket"), E("fire station"), E("bookstore")], answer:1, cols2:true } ] },
  { intro:"(2)　次の会話は、Kana と Ben が話したものです。また、その下の英文は、会話のあとに Ben が書いたメモです。（え）～（か）に入れるのに最も適当な英語１語を、それぞれ書きなさい。",
    passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Kana:</span> What are you going to do this weekend, Ben?</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> My host family and I will climb Mt. Kibi on Sunday. We will leave home at seven in the morning.</span>"+
      "<span class=\"sp\"><span class=\"who\">Kana:</span> That's early! What will you eat for lunch?</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> My host mother will make rice balls for us. I'm going to help her.</span>"+
      "<span class=\"sp\"><span class=\"who\">Kana:</span> Sounds nice. Take a lot of water, too. It will be hot.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Thanks, Kana.</span>"+
      "<br><b>My Plan for Sunday</b><br>I will climb Mt. Kibi with my host (　え　). We will leave home at (　お　) in the morning.<br>My host mother and I will make rice (　か　) for lunch.",
    note:"〔注〕host family ホストファミリー　Mt. Kibi 吉備山（山の名前）　rice ball(s) おにぎり",
    items:[
    { type:"fill", label:"え", pt:2, how:HOW["2e"], stem:"（え）", answers:["family"], hint:"英語1語" },
    { type:"fill", label:"お", pt:2, how:HOW["2o"], stem:"（お）", answers:["seven", "7"], hint:"英語1語" },
    { type:"fill", label:"か", pt:2, how:HOW["2ka"], stem:"（か）", answers:["balls"], hint:"英語1語" } ] },
  { intro:"(3)　次の①、②の会話について、それぞれの指示に従って答えなさい。",
    items:[
    { type:"fill", label:"①", pt:2, how:HOW["2k1"],
      stem:"（　）内の語を、最も適当な形に変えて書きなさい。<br>"+E("Kana: Is this your camera?<br>Ben: Yes. My father ( give ) it to me last year."),
      answers:["gave"], hint:"英語1語" },
    { type:"wordorder", label:"②", pt:2, how:HOW["2k2"],
      stem:"（　）内の語句を並べかえて、意味が通る英文を完成させなさい。<br>"+E("Ben: Kana, can you help me?<br>Kana: Sure. What's the matter?<br>Ben: I don't ( to / how / use / know ) this machine."),
      words:["to", "how", "use", "know"], answer:"know how to use" } ] },
  { intro:"(4)　次の絵は、Ben が観光地で、近くにいた男の人に話しかけている場面です。Ben は男の人に何と言っていると考えられますか。（　　）に入る英語を３語以上で書きなさい。",
    items:[
    { type:"en", label:"(4)", pt:3, how:HOW["24"], stem:IMG("t3_2_4.png")+"Ben が男の人に言うことばを書きなさい。", minWords:3,
      model:"Can you take a picture?",
      tip:"Could you take a picture of me? や Will you take my picture? なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問3 スピーチと会話　11点 ===== */
{ no:3, title:"スピーチと会話", lead:"次の問題Ａ、問題Ｂに答えなさい。", groups:[
  { intro:"問題Ａ　英語の授業で、Aya が自分の日曜日についてスピーチをしました。次の英文は、そのスピーチの原稿です。",
    passageEn:true,
    passage:"I like flowers. Every Sunday morning, I water the flowers in our garden with my grandfather. After that, we drink tea together. In the afternoon, I sometimes play soccer with my sister in the park. Next year, I want to grow vegetables in the garden, too.",
    note:"〔注〕water 水をやる　garden 庭　grow 育てる",
    items:[
    { type:"mcq", label:"Ａ(1)", pt:2, how:HOW["3A1"], stem:"スピーチの中で述べられていないものを選びなさい。"+IMG("t3_3A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:2, cols2:true },
    { type:"mcq", label:"Ａ(2)", pt:2, how:HOW["3A2"], stem:"スピーチの内容として最も適当なものを選びなさい。",
      choices:[E("Aya waters the flowers in the garden with her grandmother every Sunday."), E("Aya drinks tea with her grandfather after she waters the flowers."), E("Aya plays soccer with her sister every morning."), E("Aya grew vegetables last year.")], answer:1 } ] },
  { intro:"問題Ｂ　中学生の Daiki と ALT の Mr. Jones が話をしています。",
    passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Daiki:</span> Mr. Jones, what do you do on Christmas Day in New Zealand?</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Jones:</span> In New Zealand, Christmas is (　あ　) summer. It's summer in December there.</span>"+
      "<span class=\"sp\"><span class=\"who\">Daiki:</span> Really? So it's not cold at Christmas.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Jones:</span> No. It is much (　い　) than in Japan in December. We often go to the beach and have a barbecue on Christmas Day.</span>"+
      "<span class=\"sp\"><span class=\"who\">Daiki:</span> That sounds fun. Will you go back to New Zealand this December?</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Jones:</span> No, I'll stay in Japan this December. I'll go back in March.</span>"+
      "<span class=\"sp\"><span class=\"who\">Daiki:</span> I see. Please tell me more about your country.</span>",
    note:"〔注〕Christmas クリスマス　New Zealand ニュージーランド　beach 海辺　barbecue バーベキュー",
    items:[
    { type:"mcq", label:"Ｂ(1)", pt:2, how:HOW["3B1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（あ）"+E("in")+"　（い）"+E("hotter"), "（あ）"+E("in")+"　（い）"+E("colder"), "（あ）"+E("at")+"　（い）"+E("hotter"), "（あ）"+E("at")+"　（い）"+E("colder")], answer:0, cols2:true },
    { type:"fill", label:"Ｂ(2)", pt:2, how:HOW["3B2"], stem:"会話の内容から考えて、Mr. Jones の家族がクリスマスの日によく行く場所を英語１語で書きなさい。", answers:["beach"], hint:"英語1語" },
    { type:"mcq", label:"Ｂ(3)", pt:3, how:HOW["3B3"],
      stem:"次の英文は、Daiki がその日に書いた日記の一部です。①～③に入れるのに最も適当なものの組み合わせを選びなさい。<br>"+
           E("Today Mr. Jones told me about Christmas in New Zealand. It is ( ① ) there in December. His family often goes to the ( ② ) on Christmas Day. He will go back to New Zealand in ( ③ )."),
      choices:["① "+E("cold")+"　② "+E("beach")+"　③ "+E("March"), "① "+E("hot")+"　② "+E("mountain")+"　③ "+E("March"), "① "+E("hot")+"　② "+E("beach")+"　③ "+E("March"), "① "+E("hot")+"　② "+E("beach")+"　③ "+E("December")], answer:2 } ] }
]},

/* ===== 大問4 記事と会話（グラフ）　10点 ===== */
{ no:4, title:"記事と会話（グラフ）", lead:"中学生の Rin と Tom が、英語の授業で学校の英語新聞の記事を読み、担任の Mr. Mori と話をしています。次の英文は、その記事と会話です。(1)～(4)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<b>Aoba Junior High School English News　　　　　　　No. 5</b><br><b>Do You Have a Pet?</b><br>We asked 120 students two questions. The first chart shows their answers to \"Do you have a pet?\" The second chart shows what pets the students who have a pet have."+
      IMG("t3_4.png")+
      "<b>Yui :</b> I have a dog. I take a walk with my dog every evening. My dog is like a friend to me.<br><b>Ken :</b> I don't have a pet because my apartment is small. But I want to have a cat someday.<br><br>"+
      "<span class=\"sp\"><span class=\"who\">Rin:</span> Look at the charts. Forty percent of the students have a pet.</span>"+
      "<span class=\"sp\"><span class=\"who\">Tom:</span> And dogs are the most popular. (　う　) percent of the students who have a pet have cats.</span>"+
      "<span class=\"sp\"><span class=\"who\">Rin:</span> For Yui, her dog is like a (　え　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Tom:</span> I understand. A pet can be a good (　え　) when you feel sad.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Mori:</span> That's right. But taking care of a pet every day is not easy.</span>"+
      "<span class=\"sp\"><span class=\"who\">Rin:</span> I'll ask Yui how she takes care of her dog.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Mori:</span> Good idea.</span>",
    note:"〔注〕pet ペット　chart(s) グラフ　take a walk 散歩する　apartment アパート　percent パーセント　take care of ～ ～の世話をする",
    items:[
    { type:"fill", label:"(1)", pt:2, how:HOW["41"], stem:"（う）に入れるのに最も適当な数字を書きなさい。", answers:["30", "thirty"], hint:"数字" },
    { type:"fill", label:"(2)", pt:3, how:HOW["42"], stem:"２か所の（え）に共通して入る英語１語を書きなさい。", answers:["friend"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:2, how:HOW["43"],
      stem:"記事の内容から考えて、次の質問に対する答えとなるように、（　）に入る英語２語を記事の中から抜き出して書きなさい。<br>"+
           "質問　"+E("What does Yui do with her dog every evening?")+"<br>答え　"+E("She takes (　　　　　) with her dog."),
      answers:["a walk"], hint:"英語2語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"記事と会話の内容として最も適当なものを選びなさい。",
      choices:[E("More than half of the students who answered the survey have a pet."), E("Yui wants to have a cat in the future."), E("Dogs are the most popular pet among the students who have a pet."), E("Mr. Mori has a cat at home.")], answer:2 } ] }
]},

/* ===== 大問5 スピーチ（長文）　13点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Sho が、英語の授業で、自分の体験についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～７は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      "<p><b>1</b>　Last spring, I saw a woman from another country at the station near my house. She was looking at a map, and she looked worried. I wanted to help her, but I couldn't speak to her. I was too nervous.</p>"+
      "<p><b>2</b>　That night, I told my mother about it. She said, \"Many people from other countries visit our town now. But there are not many signs in English.\" I didn't know that. I thought, \"Maybe I can do something for them.\"</p>"+
      "<p><b>3</b>　In June, I talked about this idea with my classmates. We decided to make an English map of our town. First, we walked around the town and took pictures of famous places. Then we wrote (　あ　).</p>"+
      "<p><b>4</b>　Writing in English was hard. We often asked our ALT, Ms. Green, for help. She said, \"Use short and easy words. Then many people can understand them.\" Her advice was very useful.</p>"+
      "<p><b>5</b>　In October, we finished the map. We gave it to the station and the tourist information center. A few weeks later, a man at the center called our school and said, \"Many visitors take your map. They say it is very helpful.\" (　い　)</p>"+
      "<p><b>6</b>　Through this experience, I learned two things. First, even students can help people in their town. Second, working with others makes our ideas better. Before, I thought only adults could help visitors. But <u>my idea changed</u>.</p>"+
      "<p><b>7</b>　Last week, I saw a man with our map at the station. This time, I said to him, \"Can I help you?\" Now we are making a new map for the summer festival. I hope you will also try something for your town.</p>",
    note:"〔注〕worried 心配そうな　nervous きんちょうした　sign(s) 表示、看板　decide(d) 決める　advice 助言　useful 役に立つ　tourist information center 観光案内所　visitor(s) 訪れる人　helpful 役に立つ　experience 経験　even ～でさえ　adult(s) 大人　festival 祭り",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Sho がしたこととして当てはまらないものを選びなさい。",
      choices:["駅で困っている女性を見た。", "町の有名な場所の写真をとった。", "観光案内所に電話をかけた。", "地図を駅にわたした。"], answer:2, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["52"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("about our school in Japanese"), E("about each place in easy English"), E("a letter to the woman at the station"), E("about the history of other countries")], answer:1, cols2:true },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("We were very happy to hear that."), E("We decided to stop making maps."), E("The man didn't like our map at all."), E("Ms. Green asked us to write the map in Japanese.")], answer:0, cols2:true },
    { type:"fill", label:"(4)", pt:2, how:HOW["54"],
      stem:"下線部 <span class=\"en\">my idea changed</span> について、Sho が以前に考えていたことは何ですか。同じ段落の中から英語５語で抜き出して書きなさい。",
      answers:["only adults could help visitors"], hint:"英語5語" },
    { type:"jp", label:"(5)", pt:2, how:HOW["55"],
      stem:"Sho がこの経験から学んだことをまとめた次の文の（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>・（　　①　　）でも、町の人の役に立てるということ。<br>・ほかの人といっしょに取り組むと、考えが（　　②　　）なるということ。",
      model:"① 生徒（中学生）　② よく（よりよく）",
      tip:"①②の両方が書けていれば「できた」。" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Sho's mother said that there were a lot of signs in English in the town."), E("Sho and his classmates took pictures of famous places in their town."), E("Ms. Green wrote the English map for Sho and his classmates."), E("Sho and his classmates finished the map in June."), E("Sho spoke to a visitor at the station last week.")], answer:[1, 4] } ] }
]}

]};
