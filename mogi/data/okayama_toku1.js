/* data/okayama_toku1.js ─ 岡山県 入試型（特別入学者選抜の型）①（中3）
   令和8年度の特別入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の toku.py が作る。

   ▼ 解き方の吹き出し（HOW）
   設問ごとの「解き方」の文は、下の HOW だけに書く。アプリ（engine.js の「解き方」ボタン）と
   紙の吹き出し解説版（nyushi-print/make_fukidashi.py）の両方がここを読む。直すときはここだけ直す。
   no＝見開きの中で解く順の番号（①②③…）。page＝紙の見開きの番号。at＝紙で吹き出しのしっぽが指す位置
   （生徒用PDFの座標、pt）。side＝紙で吹き出しを置く余白（top＝上、right＝右）。
   正答と配点は吹き出しに書かない（解説シートに書く）。
   HOW_BEGIN と HOW_END のあいだは JSON のまま書くこと（紙のスクリプトが JSON として読む）。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_toku1/'+f+'" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page":1, "no":1, "side":"top",   "at":[62,157],  "text":"放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「何の道具か」と「どこにあるか」。聞こえた２つのことの両方に合う絵をえらぶ。"},
"1A2": {"page":1, "no":2, "side":"top",   "at":[62,290],  "text":"絵のちがいは「本の数」と「かばんの場所」。数と、on・under などの場所のことばを、２つともメモしてからえらぶ。"},
"1A3": {"page":1, "no":3, "side":"top",   "at":[62,423],  "text":"時刻の問題は数字が２つ出る。最初に聞こえた時刻だけで決めず、minutes later（～分後）まで聞いて計算する。英文は１回だけ。"},
"1B1": {"page":1, "no":4, "side":"top",   "at":[62,600],  "text":"会話の最後の人がどんな様子か（疲れている、困っている など）を先に決める。その様子への返事になっていない選択肢を消していく（消去法）。"},
"1B2": {"page":1, "no":5, "side":"top",   "at":[62,675],  "text":"最後の文が「お礼」か「質問」か「お願い」かを聞きとる。お礼を言われた側のことばや、聞かれていないことへの答えを消す。"},
"1C1": {"page":1, "no":6, "side":"right", "at":[661,315], "text":"メモの（あ）（い）を先に読み、「日数」と「場所」を待ちぶせる。数字が２つ出るので、１回目は数字を書きなぐり、２回目に「何の数か」を確かめる。"},
"1C2": {"page":1, "no":7, "side":"right", "at":[661,398], "text":"I hope you will ～（～してほしい）が聞こえたら、そのうしろを待ちぶせる。先生が望んでいることは hope のうしろにある。"},
"1C3": {"page":1, "no":8, "side":"right", "at":[661,520], "text":"先に結論を決める（プランＡかプランＢか）。決めたら I think (　) is better. の（　）にそのまま入れる。２語以上で書く。"},

"2a":  {"page":2, "no":1, "side":"top",   "at":[203,212], "text":"you のうしろの eaten に V の印。eaten は過去分詞。ever（今までに）と過去分詞がそろったら、文の頭に何が来る形かを考える。"},
"2i":  {"page":2, "no":2, "side":"top",   "at":[182,305], "text":"It's (　). は It ＝ (　)。＝の右は「だれのものか」。うしろに名詞がないので、名詞なしで言える形をえらぶ。"},
"2u":  {"page":2, "no":3, "side":"top",   "at":[236,362], "text":"２か所の（う）の両方に入れて確かめる。１か所目は何を買いに行った場所か、２か所目はそこがどうだったか。"},
"2e":  {"page":2, "no":4, "side":"right",   "at":[856,114], "text":"メモは会話の言いかえ。会話から Saturday をさがし、take me to ～ の行き先を、メモの visit のうしろに入れる。"},
"2o":  {"page":2, "no":5, "side":"right",   "at":[895,131], "text":"会話から Sunday をさがす。Sota の何の試合か、game の前の１語をそのまま写す。"},
"2ka": {"page":2, "no":6, "side":"right",   "at":[776,167],"text":"レポートの中身は about のうしろにある。メモの Japanese (　) の形に合わせて書く。１つか２つ以上か、語の形も写す。"},
"2k1": {"page":2, "no":7, "side":"right", "at":[676,255], "text":"the ( big ) fish ／in the aquarium と区切る。／のうしろが「どの中で」なら「いちばん～」の形。つづりが変わる語なので最後の文字に注意。"},
"2k2": {"page":2, "no":8, "side":"right", "at":[676,314], "text":"This ＝ the bag で区切り、のこりの語を語順メソッドの「だれが→する→だれに」にならべる。gave（V）の前に来るのはだれかを先に決める。"},
"24":  {"page":2, "no":9, "side":"right", "at":[661,377], "text":"絵の吹き出しから、Emma が困っていることを先に決める（結論を先に）。だれが（you）→する→なにを の順で、店員にたのむ文を３語以上で書く。"},

"3A1": {"page":3, "no":1, "side":"top",   "at":[62,285],  "text":"本文より先に(1)(2)と選択肢を読む。(1)は「述べられていないもの」なので、ほかの３つは本文にある。季節ごとに１つずつ出てくると予想してから読む。"},
"3A2": {"page":3, "no":2, "side":"top",   "at":[62,416],  "text":"選択肢のことばを本文でさがす。ア every evening は本文では morning、ウ in spring は本文では fall。ちがう語が１つでもあれば×。"},
"3B1": {"page":3, "no":3, "side":"top",   "at":[944,153], "text":"（あ）のまわりに図形分析法の印をつける。「(あ), so many people go to the beach」の so は「原因→結果」。so のうしろの結果から、（あ）がどんな季節かを考える。（い）は、次の Haruka の発言とくらべて、学年の何を言っているかを考える。"},
"3B2": {"page":3, "no":4, "side":"right", "at":[661,484], "text":"Haruka の最後の発言を区切る。My birthday ＝ ／in the month ／just before our school year begins。before のうしろを、Haruka が言った日本の学年の始まりに当てはめる。"},
"3B3": {"page":3, "no":5, "side":"right", "at":[661,508], "text":"組み合わせの問題は①から決めて選択肢をしぼる。①が決まったら、のこった２つだけ②③を本文で確かめる。"},

"41":  {"page":4, "no":1, "side":"right", "at":[661,388], "text":"図表は条件が先。「いつ（１年生のとき）」「何さつ（０さつ）」の２つを会話から取り出して、どちらのグラフのどこを見るか決めてから読む。"},
"42":  {"page":4, "no":2, "side":"right", "at":[661,412], "text":"２か所の（え）を並べる。free (え) for reading と don't have much free (え) after club activities。どちらに入れても意味が通る１語を考える。"},
"43":  {"page":4, "no":3, "side":"right", "at":[661,436], "text":"質問の Aki をアンカーにして、記事の Aki の行だけを読む。答えの文に the がもうあるので、the のうしろの２語をぬき出す。"},
"44":  {"page":4, "no":4, "side":"right", "at":[661,517], "text":"選択肢ごとに、数字・時・話題を記事とグラフで確かめる（内容一致）。グラフは左右の２つをくらべる。ちがう語が１つでもあれば×。"},

"51":  {"page":5, "no":1, "side":"right",   "at":[661,207], "text":"「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。３と４の段落で、地図を作るために「したこと」をさがす。"},
"52":  {"page":5, "no":2, "side":"right",   "at":[661,289], "text":"（あ）の直前の文を見る。訪れた場所（an old shop, a temple, a small museum）をまとめて言いかえている選択肢をえらぶ。"},
"53":  {"page":5, "no":3, "side":"right",   "at":[661,348], "text":"（い）の前の、フランスの人のことばを読む。それを聞いた Kaito の気持ちを考え、６の段落の最初の内容とつながるかも確かめる。"},
"54":  {"page":5, "no":4, "side":"right", "at":[661,425], "text":"that は直前の文をさす（指示語）。Before, I thought のうしろは V が２つ。２つ目の V の前の主語から４語を数える。"},
"55":  {"page":5, "no":5, "side":"right", "at":[661,469], "text":"First, と Second, がつなぎの目印。それぞれのうしろの文を日本語にして、（　）に合う部分だけを書く。"},
"56":  {"page":5, "no":6, "side":"right", "at":[661,552], "text":"選択肢ごとに本文の段落をさがし、時（何月か）と、but のうしろ（本当にあったこと）を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

/* 解き方チェック（CHECK）。書き方は okayama_ippan1.js の頭の説明と同じ。 */
const CHECK = /*CHECK_BEGIN*/{
"1C1": {"type": 1, "best": "T11", "ok": "Q1", "no": ["Q3", "T03"], "cue": "「（あ）、（い）に入れる…組み合わせ」は組み合わせの型。放送は聞きなおせないので、まず（あ）（い）を先に読んで待ちぶせる。"},
"2k2": {"type": 3, "best": "Q3", "ok": "W01", "no": ["T11", "Q2"], "cue": "「語句を並べかえて」が合図。主語と動詞（gave）を先に決める。"},
"3A1": {"type": 2, "best": "Q2", "ok": "T01", "no": ["T03", "T11"], "cue": "「述べられていないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"3A2": {"type": 6, "best": "Q6", "ok": "T07", "no": ["Q3", "T11"], "cue": "「スピーチの内容として最も適当なもの」は内容と合うものの型。選択肢の時・数字に線を引いて○×。"},
"3B1": {"type": 1, "best": "Q1", "ok": "T05", "no": ["T11", "Q4"], "cue": "「（あ）、（い）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"3B3": {"type": 1, "best": "Q1", "ok": "T04", "no": ["T11", "Q3"], "cue": "「①～③に入れる…組み合わせ」が合図。①から決めて選択肢をしぼる。"},
"43": {"type": 4, "best": "T02", "ok": "Q4", "no": ["T11", "Q3"], "cue": "「英語２語を記事の中から抜き出して」が合図。質問の Aki をアンカーにして、その行だけを読む。"},
"44": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "W01"], "cue": "「記事と会話の内容として最も適当なもの」は内容と合うものの型。選択肢の数字・時に線を引いて○×。"},
"51": {"type": 2, "best": "Q2", "ok": "T07", "no": ["T11", "Q3"], "cue": "「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"54": {"type": 4, "best": "T03", "ok": "Q4", "no": ["T11", "W01"], "cue": "「下線部 that…」「英語４語で抜き出して」が合図。that は指示語なので直前の文からさがす。"},
"55": {"type": 5, "best": "T05", "ok": "Q5", "no": ["T11", "Q3"], "cue": "「適当な日本語を書きなさい」は日本語で書く型。この段落には First, と Second, があるので、つなぎ語で①②の場所を先に決める。"},
"56": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "Q3"], "cue": "「スピーチの内容と合っているもの…すべて」が合図。人・時・数字に線を引いて○×。"},
"_sections": {"2": {"order": 3, "wrong": 3}, "3": {"order": 2, "wrong": 6}, "4": {"order": 4, "wrong": 6}, "5": {"order": "common", "wrong": 4}}
}/*CHECK_END*/;


window.EXAM = {
title: "岡山県 入試型（特別入試の型）①",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [

/* ===== 大問1 聞き取り検査（問題A〜C）　17点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[

  { intro:"問題Ａ　(1)～(3)のそれぞれの英文の内容に最も合う絵を、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:'(1) We use this when we want to know the time. We have one on the wall of our classroom.',
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t_1A1.png"),
      choices:["の絵","の絵","の絵","の絵"], answer:0, cols2:true } ] },
  { script:'(2) There are three books on the desk. My bag is under the desk.',
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t_1A2.png"),
      choices:["の絵","の絵","の絵","の絵"], answer:2, cols2:true } ] },
  { script:'(3) I usually get up at six thirty. This morning, I got up forty-five minutes later because it was Sunday.',
    items:[
    { type:"mcq", label:"(3)", pt:2, how:HOW["1A3"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("t_1A3.png"),
      choices:["の絵","の絵","の絵","の絵"], answer:1, cols2:true } ] },

  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      '<span class="sp"><span class="who">A:</span> Hi, Mark. You look tired.</span>'+
      '<span class="sp"><span class="who">B:</span> Yes. I practiced tennis for three hours yesterday.</span>'+
      '<span class="sp"><span class="who">A:</span> （チャイム）</span>',
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[ E("I'm going to play tennis tomorrow."), E("Really? You should go to bed early tonight."), E("No, I didn't practice tennis."), E("Sure. Here you are.") ], answer:1 } ] },
  { script:
      '<span class="sp"><span class="who">A:</span> Excuse me. Could you tell me the way to the station?</span>'+
      '<span class="sp"><span class="who">B:</span> Sure. Go straight and turn left at the second corner.</span>'+
      '<span class="sp"><span class="who">A:</span> （チャイム）</span>',
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[ E("You're welcome."), E("Yes, I can."), E("Thank you. How long does it take from here?"), E("It's a big station.") ], answer:2 } ] },

  { intro:"問題Ｃ　英語の授業で、ALT の Ms. Green が話をしています。その話を聞きながら、中学生の Riku がメモをとっています。(1)～(3)に答えなさい。話は２回読まれます。",
    script:
      '<span class="sp">Hello, everyone. Next month, ten students from Australia will come to our school. They will stay with us for two days. On the first day, we will have a welcome party in the gym.</span>'+
      '<span class="sp">I have two plans for the party. Plan A is to show them some Japanese songs. Plan B is to teach them how to make origami. Each class will choose one plan.</span>'+
      '<span class="sp">During their stay, I hope you will talk with them a lot and become good friends. Now, which plan do you like better, Plan A or Plan B?</span>',
    passage:'<b>Riku のメモ　Ms. Green の話</b><br>・来月、オーストラリアから生徒が来て、（　あ　）日間学校に滞在する。<br>'+
            '・１日目に（　い　）で歓迎会をする。<br>・歓迎会の案　プランＡ：日本の歌を紹介する／プランＢ：折り紙の作り方を教える<br>'+
            '・クラスごとに、どちらか一つを選ぶ。',
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1C1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせはどれですか。",
      choices:["（あ）２　（い）体育館","（あ）２　（い）音楽室","（あ）10　（い）体育館","（あ）10　（い）音楽室"], answer:0, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["1C2"], stem:"Ms. Green が生徒たちに望んでいることとして最も適当なものはどれですか。",
      choices:["日本の歌をたくさん練習すること。","オーストラリアの生徒とたくさん話し、仲良くなること。",
               "オーストラリアについて調べ、発表すること。","折り紙の作品を作って、プレゼントすること。"], answer:1 },
    { type:"en", label:"(3)", pt:3, how:HOW["1C3"],
      stem:"Ms. Green の最後の質問に対して、あなたならどのように答えますか。"+E("I think (　　　　) is better.")+" の（　）に入る英語を２語以上で書きなさい。",
      hint:"２語以上", model:"I think <b>Plan A</b> is better.　／　I think <b>Plan B</b> is better.",
      tip:"Plan A か Plan B の２語が入っていれば「できた」。" } ] }
]},

/* ===== 大問2 会話と文法　19点 ===== */
{ no:2, title:"会話と文法", lead:"中学生の Sota の学校に、カナダから留学生の Emma が来ています。(1)～(4)に答えなさい。", groups:[
  { intro:"(1)　次の①～③は、Sota と Emma の会話です。（あ）～（う）に入れるのに最も適当なものを、それぞれア～エのうちから一つ選びなさい。ただし、③の２か所の（う）には、同じ語が入ります。",
    items:[
    { type:"mcq", label:"あ", pt:2, how:HOW["2a"],
      stem:"① "+E("Sota: Emma, (　あ　) you ever eaten okonomiyaki?<br>Emma: No, I haven't. I want to try it."),
      choices:[E("do"),E("did"),E("have"),E("can't")], answer:2, cols2:true },
    { type:"mcq", label:"い", pt:2, how:HOW["2i"],
      stem:"② "+E("Sota: Whose notebook is this?<br>Emma: It's (　い　). Thank you, Sota."),
      choices:[E("my"),E("me"),E("mine"),E("myself")], answer:2, cols2:true },
    { type:"mcq", label:"う", pt:2, how:HOW["2u"],
      stem:"③ "+E("Sota: I went to the (　う　) to buy some medicine yesterday.<br>Emma: Oh, are you sick?<br>Sota: No, my mother has a cold. The (　う　) was very crowded."),
      choices:[E("library"),E("drugstore"),E("bakery"),E("post office")], answer:1, cols2:true } ] },

  { intro:"(2)　次の会話は、週末の予定について Sota と Emma が話したものです。また、その下の英文は、会話のあとに Emma が書いたメモです。（え）～（か）に入れるのに最も適当な英語１語を、それぞれ書きなさい。",
    passageEn:true,
    passage:
      '<span class="sp"><span class="who">Sota:</span> What will you do this weekend, Emma?</span>'+
      '<span class="sp"><span class="who">Emma:</span> On Saturday, my host family will take me to the aquarium in the next city. I like fish very much.</span>'+
      '<span class="sp"><span class="who">Sota:</span> Nice! On Sunday, I have a soccer game in the park. Can you come and watch it?</span>'+
      '<span class="sp"><span class="who">Emma:</span> I\'d love to, but I have to finish my report. It\'s about festivals in Japan.</span>'+
      '<span class="sp"><span class="who">Sota:</span> OK. Good luck!</span>'+
      '<br><b>My Weekend</b><br>Saturday — I will visit the (　え　) with my host family.<br>'+
      'Sunday — I can\'t watch Sota\'s (　お　) game because I have to write my report about Japanese (　か　).',
    note:"〔注〕host family ホストファミリー　aquarium 水族館　report レポート",
    items:[
    { type:"fill", label:"え", pt:2, how:HOW["2e"], stem:"（え）", answers:["aquarium"], hint:"英語1語" },
    { type:"fill", label:"お", pt:2, how:HOW["2o"], stem:"（お）", answers:["soccer"], hint:"英語1語" },
    { type:"fill", label:"か", pt:2, how:HOW["2ka"], stem:"（か）", answers:["festivals"], hint:"英語1語" } ] },

  { intro:"(3)　次の①、②の会話について、それぞれの指示に従って答えなさい。",
    items:[
    { type:"fill", label:"①", pt:2, how:HOW["2k1"],
      stem:"（　）内の語を、最も適当な形に変えて書きなさい。<br>"+E("Emma: Look at this picture. This is the ( big ) fish in the aquarium.<br>Sota: Wow, it's really big!"),
      answers:["biggest"], hint:"英語1語" },
    { type:"wordorder", label:"②", pt:2, how:HOW["2k2"],
      stem:"（　）内の語句を並べかえて、意味が通る英文を完成させなさい。<br>"+E("Sota: Is that a new bag?<br>Emma: Yes. This is the bag ( gave / my / me / host mother )."),
      words:["gave","my","me","host mother"], answer:"my host mother gave me" } ] },

  { intro:"(4)　次の絵は、Emma が店で買い物をしている場面です。Emma は店員に何と言っていると考えられますか。（　）に入る英語を３語以上で書きなさい。",
    items:[
    { type:"en", label:"(4)", pt:3, how:HOW["24"], stem:IMG("t_2_4.png")+"Emma が店員に言うことばを書きなさい。", minWords:3,
      model:"Do you have a bigger one?",
      tip:"Can I try a bigger one? や Do you have a larger size? なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問3 スピーチと会話　11点 ===== */
{ no:3, title:"スピーチと会話", lead:"次の問題Ａ、問題Ｂに答えなさい。", groups:[
  { intro:"問題Ａ　英語の授業で、Kana が自分の好きな場所についてスピーチをしました。次の英文は、そのスピーチの原稿です。",
    passageEn:true,
    passage:"I like the river near my house. I often walk along it with my dog in the morning. In spring, there are a lot of cherry blossoms there. In summer, many children play in the water. In fall, I can see some birds that come from far away. I want to keep this river clean, so I joined a cleaning activity there last month.",
    note:"〔注〕cherry blossom(s) 桜の花　far away 遠く　activity 活動",
    items:[
    { type:"mcq", label:"Ａ(1)", pt:2, how:HOW["3A1"], stem:"スピーチの中で述べられていないものを選びなさい。"+IMG("t_3A1.png"),
      choices:["の絵","の絵","の絵","の絵"], answer:3, cols2:true },
    { type:"mcq", label:"Ａ(2)", pt:2, how:HOW["3A2"], stem:"スピーチの内容として最も適当なものを選びなさい。",
      choices:[E("Kana walks along the river every evening."), E("Kana helped to clean the river last month."),
               E("Kana can see birds from far away in spring."), E("Kana wants to swim in the river with children.")], answer:1 } ] },
  { intro:"問題Ｂ　中学生の Haruka と ALT の Mr. Smith が話をしています。",
    passageEn:true,
    passage:
      '<span class="sp"><span class="who">Haruka:</span> Mr. Smith, what do people do on New Year\'s Day in Australia?</span>'+
      '<span class="sp"><span class="who">Mr. Smith:</span> In Australia, New Year\'s Day is in (　あ　), so many people go to the beach.</span>'+
      '<span class="sp"><span class="who">Haruka:</span> Wow! It\'s very cold here in January. My family usually eats special food at home.</span>'+
      '<span class="sp"><span class="who">Mr. Smith:</span> That sounds nice. I want to try it someday. Also, in Australia, the school year (　い　) in January or February.</span>'+
      '<span class="sp"><span class="who">Haruka:</span> Really? In Japan, it begins in April. Which do you like better?</span>'+
      '<span class="sp"><span class="who">Mr. Smith:</span> I like the Japanese way. We can see cherry blossoms on the first day of school.</span>'+
      '<span class="sp"><span class="who">Haruka:</span> I agree. My birthday is in the month just before our school year begins, so I always feel that spring is coming.</span>',
    note:"〔注〕New Year's Day 元日　beach 海辺　school year 学年　someday いつか　way やり方",
    items:[
    { type:"mcq", label:"Ｂ(1)", pt:2, how:HOW["3B1"], stem:"（あ）、（い）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（あ）"+E("summer")+"　（い）"+E("starts"),"（あ）"+E("summer")+"　（い）"+E("ends"),
               "（あ）"+E("winter")+"　（い）"+E("starts"),"（あ）"+E("winter")+"　（い）"+E("ends")], answer:0, cols2:true },
    { type:"fill", label:"Ｂ(2)", pt:2, how:HOW["3B2"], stem:"会話の内容から考えて、Haruka の誕生日がある月を英語１語で書きなさい。",
      answers:["March"], hint:"英語1語" },
    { type:"mcq", label:"Ｂ(3)", pt:3, how:HOW["3B3"],
      stem:"次の英文は、Haruka がその日に書いた日記の一部です。①～③に入れるのに最も適当なものの組み合わせを選びなさい。<br>"+
           E("Today I talked with Mr. Smith about New Year's Day. In Australia, many people ( ① ) on that day. He likes the Japanese school year because he can see cherry blossoms on the ( ② ) day of school. Someday I want to ( ③ ) our special New Year food with him."),
      choices:["① "+E("go to the beach")+"　② "+E("last")+"　③ "+E("eat"),
               "① "+E("go to the beach")+"　② "+E("first")+"　③ "+E("eat"),
               "① "+E("eat special food")+"　② "+E("first")+"　③ "+E("make"),
               "① "+E("eat special food")+"　② "+E("last")+"　③ "+E("make")], answer:1 } ] }
]},

/* ===== 大問4 記事と会話（グラフ）　10点 ===== */
{ no:4, title:"記事と会話（グラフ）", lead:"中学生の Yui と Leo が、英語の授業で学校の英語新聞の記事を読み、担任の Mr. Ito と話をしています。次の英文は、その記事と会話です。(1)～(4)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      '<b>Hikari Junior High School English News　No. 12</b><br><b>How Many Books Do You Read in a Month?</b><br>'+
      'We asked 120 third-year students this question. We also checked their answers from two years ago, when they were first-year students. Look at the charts.'+
      IMG("t_4.png")+
      '<b>Aki :</b> I started reading in the morning reading time in my second year. Now I read about three books a month. My favorite place is the school library.<br>'+
      '<b>Ken :</b> I don\'t read many books. But I read newspaper articles on my tablet every day. I like news about sports.<br><br>'+
      '<span class="sp"><span class="who">Yui:</span> Look at the charts. The students who read no books became fewer.</span>'+
      '<span class="sp"><span class="who">Leo:</span> Yes. When we were first-year students, (　う　) percent of us read no books. Now it\'s only twenty percent.</span>'+
      '<span class="sp"><span class="who">Yui:</span> I think the morning reading time helped us. I also use my free (　え　) for reading.</span>'+
      '<span class="sp"><span class="who">Leo:</span> That\'s nice, but I don\'t have much free (　え　) after club activities. Like Aki, I sometimes borrow books from the library on weekends.</span>'+
      '<span class="sp"><span class="who">Mr. Ito:</span> That\'s good. What do you think about Ken\'s comment?</span>'+
      '<span class="sp"><span class="who">Yui:</span> He reads news every day. I think that is also reading. Reading is not only about books.</span>'+
      '<span class="sp"><span class="who">Mr. Ito:</span> You\'re right. Different people have different ways of reading.</span>',
    note:"〔注〕article(s) 記事　chart(s) グラフ　morning reading time 朝読書の時間　tablet タブレット　percent パーセント　borrow 借りる　comment コメント　way(s) 方法",
    items:[
    { type:"fill", label:"(1)", pt:2, how:HOW["41"], stem:"（う）に入れるのに最も適当な数字を書きなさい。", answers:["40","forty"], hint:"数字" },
    { type:"fill", label:"(2)", pt:3, how:HOW["42"], stem:"２か所の（え）に共通して入る英語１語を書きなさい。", answers:["time"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:2, how:HOW["43"],
      stem:"記事の内容から考えて、次の質問に対する答えとなるように、（　）に入る英語２語を記事の中から抜き出して書きなさい。<br>"+
           "質問　"+E("What is Aki's favorite place?")+"<br>答え　"+E("It is the (　　　　　)."),
      answers:["school library"], hint:"英語2語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"記事と会話の内容として最も適当なものを選びなさい。",
      choices:[E("More students read three or more books a month now than before."),
               E("Aki started the morning reading time in the first year."),
               E("Ken reads newspaper articles about music every day."),
               E("Mr. Ito thinks that all students should read books in the same way.")], answer:0 } ] }
]},

/* ===== 大問5 スピーチ（長文）　13点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Kaito が、英語の授業で、自分の体験についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～７は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      '<p><b>1</b>　Last summer, I saw a woman from abroad at the station. She was looking at a map on her phone, and she looked worried. I wanted to help her, but I couldn\'t say anything. I felt sad after that.</p>'+
      '<p><b>2</b>　At home, I told my father about it. He said, "Many people from abroad visit our town these days. But there are only a few signs in English." I didn\'t know that. I wanted to do something for those visitors.</p>'+
      '<p><b>3</b>　In September, I talked about this with my friends in the English club. We decided to make an English map of our town. First, we walked around the town and took pictures. We visited an old shop, a temple, and a small museum. We wanted to show visitors (　あ　).</p>'+
      '<p><b>4</b>　Making the map was not easy. We didn\'t know how to explain some things in English. For example, the old shop sells kibidango, and we couldn\'t explain it well. So we asked our ALT, Ms. Lee, for help. She said, "Don\'t try to use difficult words. Simple English is enough." Her advice helped us a lot. We wrote, "Kibidango is a soft and sweet Japanese snack."</p>'+
      '<p><b>5</b>　In November, we finished the map. We put it at the station and the city hall. A week later, a man from France visited our school. He said to us, "I used your map. I enjoyed the old shop very much." (　い　)</p>'+
      '<p><b>6</b>　Through this activity, I learned two things. First, small actions can help people. Second, simple English can be a strong tool for communication. Before, I thought I needed perfect English to talk with people from abroad. But <u>that was not true</u>.</p>'+
      '<p><b>7</b>　Now we are making a new map for spring. I hope more people will come to our town and enjoy it. If you see someone who needs help, please try to talk to them. Your words can make a difference.</p>',
    note:"〔注〕from abroad 外国からの　worried 心配そうな　sign(s) 案内板　visitor(s) 訪れる人　decide(d) 決める　explain 説明する　kibidango きびだんご　advice 助言　snack おやつ　city hall 市役所　France フランス　action(s) 行動　tool 道具　perfect 完ぺきな　make a difference 変化を生む",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Kaito たちが地図を作るためにしたこととして当てはまらないものを選びなさい。",
      choices:["町を歩いて、写真をとった。","古い店や寺、小さな博物館を訪れた。","ALT に助言を求めた。","市役所の人に話を聞いた。"], answer:3, cols2:true },
    { type:"mcq", label:"(2)", pt:2, how:HOW["52"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("the good points of our town"), E("the way to the big station"), E("the times of the trains to Tokyo"), E("the rules of our English club")], answer:0, cols2:true },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("I was very happy to hear that."), E("I didn't understand his English."), E("He went back to France the next day."), E("We stopped making the map.")], answer:0 },
    { type:"fill", label:"(4)", pt:2, how:HOW["54"],
      stem:"下線部 "+E("that was not true")+" について、Kaito が以前に考えていたことは何ですか。同じ段落の中から英語４語で抜き出して書きなさい。",
      answers:["I needed perfect English"], hint:"英語4語" },
    { type:"jp", label:"(5)", pt:2, how:HOW["55"],
      stem:"Kaito がこの活動から学んだことをまとめた次の文の（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>・小さな行動が（　①　）ということ。<br>・（　②　）英語は、コミュニケーションのための強い道具になりうるということ。",
      model:"① 人の助けになる（人を助けることができる）　② 簡単な",
      tip:"①②の両方が書けていれば「できた」。" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Kaito helped the woman at the station last summer."),
               E("Kaito's father told him that there were only a few signs in English in the town."),
               E("Kaito and his friends finished the map in September."),
               E("A man from France enjoyed the old shop by using the map."),
               E("Kaito thinks that visitors should learn Japanese before coming to Japan.")], answer:[1,3] } ] }
]}

]};
