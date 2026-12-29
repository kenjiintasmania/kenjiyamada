/* data/okayama_ippan1.js ─ 岡山県 入試型（一般入学者選抜の型）②（中3）
   令和8年度の一般入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点（20/13/6/14/17）。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の ippan.py が作る。

   ▼ 解き方の吹き出し（HOW）
   okayama_toku1.js と同じ決まり。設問ごとの「解き方」の文は HOW だけに書き、アプリの「解き方」ボタンと
   紙の吹き出し解説版（nyushi-print/make_fukidashi.py）の両方がここを読む。
   no＝見開きの中で解く順の番号。page＝紙の見開きの番号（＝大問の番号）。at＝紙で吹き出しが指す位置
   （生徒用PDFの座標、pt）。side＝紙で吹き出しを置く余白（top＝上、right＝右）。
   正答と配点は吹き出しに書かない（解説シートに書く）。

   ▼ 解き方チェック（CHECK）
   大問の終わりに出す「最初に使うテク」を選ぶ問題。設問ごとに、問いの型（1〜6）、いちばん効くテク（best）、
   それでも解けるテク（ok）、この設問には合わないテク（no）、根拠になる問いの文の合図（cue）を書く。
   テクの名前と問いの型の手順は assets/engine.js の HC_CAT にある。_sections は大問ごとの並べかえ（order）と
   まちがい探し（wrong）の型。紙の解き方チェック（nyushi-print/make_howcheck.py）も同じところを読む。
   HOW_BEGIN〜HOW_END、CHECK_BEGIN〜CHECK_END のあいだは JSON のまま書くこと。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_ippan1/'+f+'?v=1229b" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page":1, "no":1, "side":"top",   "at":[62,151],  "text":"放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「いまの天気」と「午後の天気」の組み合わせ。英文は１回だけなので、now と this afternoon の前にある天気のことばを１つずつメモする。"},
"1A2": {"page":1, "no":2, "side":"top",   "at":[62,338],  "text":"「持っていくもの」をえらぶ問題。カードの組み合わせのちがいを先に見る。won't take（持っていかない）のように not がついた物は、聞こえてもメモに×をつけて消す。"},
"1B1": {"page":1, "no":3, "side":"top",   "at":[62,469],  "text":"最後の人が何をたずね、何を教えてもらったかを先に決める。教えてもらった側の返事になっていない選択肢（答える側のことば、お礼を言われた側のことば）を消していく（消去法）。"},
"1B2": {"page":1, "no":4, "side":"top",   "at":[62,526],  "text":"さそいへの返事を聞きとる。Sorry のうしろの理由と「いつの話か」（today）をメモし、それと合わない選択肢を消す。"},
"1Ca": {"page":1, "no":5, "side":"right", "at":[905,180], "text":"メモの見出し When／Where／What to bring が待ちぶせの場所。（あ）は Saturday と 15 のあいだ。１回目は数字と月を書きなぐり、２回目に確かめる。"},
"1Ci": {"page":1, "no":6, "side":"right", "at":[869,205], "text":"Where の行は near the station の前。meet at のうしろを待ちぶせる。"},
"1Cu": {"page":1, "no":7, "side":"right", "at":[848,229], "text":"What to bring は持ち物。bring が２回出る。You don't need to bring（持ってこなくてよい）のほうは消して、Please bring のうしろを書く。"},
"1D1": {"page":1, "no":8, "side":"right", "at":[662,304], "text":"放送の前に選択肢の時刻と動物を見ておく。１回目は「時刻・動物・場所」を横にならべてメモし、２回目に選択肢の組み合わせを確かめる。時刻と動物の入れかわりに注意。"},
"1D2": {"page":1, "no":9, "side":"right", "at":[662,406], "text":"妹の「ウサギにさわりたい」と at two o'clock をアンカーにする。放送で rabbits の前後を待ちぶせ、in the のうしろの場所の名前を２語以上で写す。"},

"21":  {"page":2, "no":1, "side":"right", "at":[662,318], "text":"２か所の（あ）をならべる。You can make (あ) there は「そこで作れるもの」、one of my (あ) は「いくつかあるうちの一つ」。画面の表の Event の列から作るものをさがし、２か所目に合う形で写す。"},
"22":  {"page":2, "no":2, "side":"right", "at":[662,362], "text":"下線の read の前の enjoy に V の印。V のすぐうしろに動詞を続けるときの形を考える。"},
"23":  {"page":2, "no":3, "side":"right", "at":[662,386], "text":"図表は条件が先。「どのイベントか（Volunteer Day）」「何を聞かれたか（始まる時刻）」を決めてから、表のその行の Time だけを見る。２語以上で書く。"},
"24":  {"page":2, "no":4, "side":"right", "at":[662,410], "text":"（い）up on the website と同じ形を、画面の中からさがす（言いかえを見抜く）。表の Note の列を見る。"},
"25":  {"page":2, "no":5, "side":"right", "at":[662,452], "text":"選択肢ごとに、イベント名をアンカーにして表の行と会話を確かめる。日付（Tom が東京にいる期間）、時刻（午前か午後か）、場所の列で、ちがう語が１つでもあれば×。"},

"31":  {"page":3, "no":1, "side":"top",   "at":[62,344],  "text":"②の雲の中の日本語から、Ann が知りたいことを１つに決める（結論を先に）。だれが→する→なにを→だれに に並べ、聞きたいこと（いつ）を先頭に出す。次の Kota の返事とつながるか読んで確かめる。４語以上。"},
"32":  {"page":3, "no":2, "side":"top",   "at":[62,371],  "text":"③の雲の中から、Kota が Ann にたのみたいことを決める。お願いの形を思い出し、だれが→する→だれを に並べる。次の Ann の返事とつながるか確かめる。３語以上。"},

"41":  {"page":4, "no":1, "side":"right", "at":[662,271], "text":"（あ）のすぐうしろの文を読む。Some plants died because it didn't rain（雨が降らなくて植物が枯れた）が、（あ）の理由になっている。その理由に合う語をえらぶ。"},
"42":  {"page":4, "no":2, "side":"right", "at":[662,313], "text":"組み合わせの問題は（い）から決める。直前の we decided to come here every morning（みんなで毎朝来た）と、Ken が毎日早起きしたことのつながりを考えて２つにしぼり、のこりを（え）の直前のトマトの様子で決める。"},
"43":  {"page":4, "no":3, "side":"right", "at":[662,434], "text":"They は直前の文からさがす（指示語）。直前の Ken の文を ／ と → で区切り、→ の先にある「複数の人」を見つけて、３語で写す。"},
"44":  {"page":4, "no":4, "side":"right", "at":[662,458], "text":"選択肢ごとに会話をさがす（内容一致）。時（何月から）、天気（雨が多いか少ないか）、だれの家族か、Ms. White の国、を確かめ、ちがう語が１つでもあれば×。"},
"45":  {"page":4, "no":5, "side":"right", "at":[662,553], "text":"日記は会話の言いかえ。日記の food comes from a lot of と同じことばを、Ms. White の発言でさがす。"},

"51":  {"page":5, "no":1, "side":"right", "at":[662,186], "text":"「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。３と４の段落で、Rina が「したこと」をさがす。"},
"52":  {"page":5, "no":2, "side":"right", "at":[662,268], "text":"（　）のうしろの didn't look に V の印をつけ、その前までが主語のかたまり。The bread のうしろに語がつづくので、まず bread をうしろから説明する〈だれが→した〉を作る。のこった２語はひとかたまりにして最後に置く。"},
"53":  {"page":5, "no":3, "side":"right", "at":[662,293], "text":"下線部(あ)の直前の文を読む。Rina が着いた時刻と、Mr. Mori が仕事を始める時刻をくらべる。"},
"54":  {"page":5, "no":4, "side":"right", "at":[662,413], "text":"５の段落の Mr. Mori のことばを ／ で区切る。Because のうしろが①、Bread is not only food. のうしろの It can ～ が②。It が何をさすか確かめてから日本語にする。"},
"55":  {"page":5, "no":5, "side":"right", "at":[662,496], "text":"６の段落の I want to be ～ に印。be は＝なので、＝の右が「なりたい人」。through の前で ／ を入れ、６語を数えて写す。"},
"56":  {"page":5, "no":6, "side":"right", "at":[662,540], "text":"選択肢ごとに段落をさがし、時刻（何時に始めるか）と、not・either・yet のある文（逆の内容）を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

const CHECK = /*CHECK_BEGIN*/{
"1D1": {"type":6, "best":"T11", "ok":"T07", "no":["Q3","T03"], "cue":"「放送の内容として最も適当なもの」は内容と合うものの型。放送なので、まずメモで時刻と動物をならべる。"},
"25":  {"type":6, "best":"T02", "ok":"Q6", "no":["T11","Q3"], "cue":"「画面と会話の内容として最も適当なもの」は内容と合うものの型。選択肢にイベント名があるので、それをアンカーにして表の行をさがす。"},
"42":  {"type":1, "best":"Q1", "ok":"T05", "no":["T11","Q4"], "cue":"「（い）、（え）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"43":  {"type":4, "best":"T03", "ok":"Q5", "no":["T11","W01"], "cue":"「下線部 They が指すもの」「抜き出して」が合図。They は指示語なので直前の文からさがす。"},
"44":  {"type":6, "best":"Q6", "ok":"T07", "no":["T11","Q3"], "cue":"「会話の内容として最も適当なもの」は内容と合うものの型。選択肢の時・天気・人に線を引いて○×。"},
"51":  {"type":2, "best":"Q2", "ok":"T07", "no":["T11","W01"], "cue":"「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"52":  {"type":3, "best":"Q3", "ok":"G01", "no":["T11","Q2"], "cue":"「並べかえて」が合図。主語と動詞を先に決める。"},
"54":  {"type":5, "best":"Q5", "ok":"T03", "no":["T11","Q3"], "cue":"「適当な日本語を書きなさい」が合図。英文をかたまりで区切って、日本語の文と対応させる。"},
"55":  {"type":4, "best":"G01", "ok":"Q4", "no":["T11","Q2"], "cue":"「同じ段落の中から英語６語で抜き出して」が合図。want to be の be に＝の印をつけると、＝の右が答えのかたまり。"},
"56":  {"type":6, "best":"Q6", "ok":"T07", "no":["T11","W01"], "cue":"「スピーチの内容と合っているもの…すべて」が合図。人・時・数字に線を引いて○×。"},
"_sections": {"2":{"order":6, "wrong":6}, "4":{"order":1, "wrong":4}, "5":{"order":"common", "wrong":3}}
}/*CHECK_END*/;

window.EXAM = {
title: "岡山県 入試型（一般入試の型）②",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [

/* ===== 大問1 聞き取り検査（問題A〜D）　20点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[

  { intro:"問題Ａ　(1)、(2)のそれぞれの英文の内容に最も合うものを、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:'(1) It is cloudy now, but it will rain this afternoon.',
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("i_1A1.png"),
      choices:["の絵","の絵","の絵","の絵"], answer:0, cols2:true } ] },
  { script:'(2) I\'m going to go camping this weekend. I\'ll take a cap and a water bottle. I won\'t take my jacket because it will be warm.',
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"話し手が週末に持っていくものはどれですか。"+IMG("i_1A2.png"),
      choices:["のカード","のカード","のカード","のカード"], answer:2, cols2:true } ] },

  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      '<span class="sp"><span class="who">A:</span> Mom, have you seen my English dictionary?</span>'+
      '<span class="sp"><span class="who">B:</span> Yes. I saw it on the table in the living room.</span>'+
      '<span class="sp"><span class="who">A:</span> （チャイム）</span>',
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[ E("No, I haven't."), E("You're welcome."), E("Thanks. I'll go and get it."), E("It's my teacher's.") ], answer:2 } ] },
  { script:
      '<span class="sp"><span class="who">A:</span> Let\'s go to the new library after school.</span>'+
      '<span class="sp"><span class="who">B:</span> Sorry, I have to go to the dentist today.</span>'+
      '<span class="sp"><span class="who">A:</span> （チャイム）</span>',
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[ E("Sure, let's go today."), E("OK. How about tomorrow, then?"), E("I'm going to the dentist, too."), E("The library is very new.") ], answer:1 } ] },

  { intro:"問題Ｃ　中学生の Daiki のクラスで、ALT の Mr. Hill が話をしています。その話を聞きながら、Daiki が英語でメモをとっています。（あ）～（う）に入れるのに最も適当な英語１語を、それぞれ書きなさい。話は２回読まれます。",
    script:
      '<span class="sp">Hello, everyone. Our town will have a clean-up event next month. It will be on Saturday, October fifteenth. We will meet at the river near the station at nine in the morning.</span>'+
      '<span class="sp">We will pick up trash for two hours. After that, we can eat lunch together. Please bring gloves. You don\'t need to bring trash bags. If you want to join, please tell me by this Friday.</span>',
    passageEn:true,
    passage:'<b>Clean-up Event</b><br>When：Saturday, (　あ　) 15<br>Where：the (　い　) near the station<br>What to bring：(　う　)',
    items:[
    { type:"fill", label:"あ", pt:2, how:HOW["1Ca"], stem:"（あ）", answers:["October"], hint:"英語1語" },
    { type:"fill", label:"い", pt:2, how:HOW["1Ci"], stem:"（い）", answers:["river"], hint:"英語1語" },
    { type:"fill", label:"う", pt:2, how:HOW["1Cu"], stem:"（う）", answers:["gloves"], hint:"英語1語" } ] },

  { intro:"問題Ｄ　中学生の Kenta が、家族と動物園に来ています。園内の放送を聞いて、(1)、(2)に答えなさい。放送は２回読まれます。",
    script:
      '<span class="sp">Thank you for coming to Midori Zoo. Here is some information about today\'s events. At eleven o\'clock, you can watch the penguins eat lunch at the Penguin House.</span>'+
      '<span class="sp">At two o\'clock, you can touch rabbits in the Kids\' Garden. Please do not give any food to the animals. The zoo closes at five o\'clock. Thank you.</span>',
    items:[
    { type:"mcq", label:"(1)", pt:3, how:HOW["1D1"], stem:"放送の内容として最も適当なものを選びなさい。",
      choices:["11時に、ウサギにさわることができる。","14時に、ペンギンが食事をするところを見ることができる。",
               "動物に食べ物をあげてはいけない。","動物園は６時に閉まる。"], answer:2 },
    { type:"fill", label:"(2)", pt:3, how:HOW["1D2"],
      stem:"放送を聞いたあと、Kenta が妹と話をしています。（　）に入る英語を２語以上で書きなさい。<br>"+
           E("Sister: I want to touch rabbits!<br>Kenta: OK. Let's go to the (　　　　　　) at two o'clock."),
      answers:["Kids' Garden","Kids Garden","Kid's Garden"], hint:"英語2語以上" } ] }
]},

/* ===== 大問2 ウェブサイトの画面と会話　13点 ===== */
{ no:2, title:"ウェブサイトの画面と会話", lead:"中学生の Mika と、アメリカからの留学生の Tom が、市立図書館のウェブサイトの画面を見ながら話をしています。次の英文は、その画面と会話です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      '<div style="border:1px solid #888;padding:6px 8px;margin:4px 0 8px">'+
      '<div style="text-align:center"><b>Hikari City Library</b><br>Summer Events for Junior High School Students</div>'+
      '<table style="border-collapse:collapse;width:100%;font-size:.92em;margin-top:4px">'+
      '<tr style="background:#e6e6e6"><th style="border:1px solid #999;padding:2px 4px">Event</th><th style="border:1px solid #999;padding:2px 4px">Date</th><th style="border:1px solid #999;padding:2px 4px">Time</th><th style="border:1px solid #999;padding:2px 4px">Place</th><th style="border:1px solid #999;padding:2px 4px">Note</th></tr>'+
      '<tr><td style="border:1px solid #999;padding:2px 4px">Book Talk</td><td style="border:1px solid #999;padding:2px 4px">July 25</td><td style="border:1px solid #999;padding:2px 4px">10:00 – 11:30</td><td style="border:1px solid #999;padding:2px 4px">Room A</td><td style="border:1px solid #999;padding:2px 4px">Bring your favorite book.</td></tr>'+
      '<tr><td style="border:1px solid #999;padding:2px 4px">Making Bookmarks</td><td style="border:1px solid #999;padding:2px 4px">July 28</td><td style="border:1px solid #999;padding:2px 4px">13:00 – 14:00</td><td style="border:1px solid #999;padding:2px 4px">Room B</td><td style="border:1px solid #999;padding:2px 4px">Only 20 students can join. Sign up on this website.</td></tr>'+
      '<tr><td style="border:1px solid #999;padding:2px 4px">English Story Time</td><td style="border:1px solid #999;padding:2px 4px">August 3</td><td style="border:1px solid #999;padding:2px 4px">14:00 – 15:00</td><td style="border:1px solid #999;padding:2px 4px">Children\'s Room</td><td style="border:1px solid #999;padding:2px 4px">Read picture books in English to small children.</td></tr>'+
      '<tr><td style="border:1px solid #999;padding:2px 4px">Volunteer Day</td><td style="border:1px solid #999;padding:2px 4px">August 10</td><td style="border:1px solid #999;padding:2px 4px">9:00 – 12:00</td><td style="border:1px solid #999;padding:2px 4px">Library Entrance</td><td style="border:1px solid #999;padding:2px 4px">Help with library work.</td></tr>'+
      '</table><div style="font-size:.92em;margin-top:2px">* All events are free.</div></div>'+
      '<span class="sp"><span class="who">Mika:</span> Tom, look at this website. The city library has some events this summer.</span>'+
      '<span class="sp"><span class="who">Tom:</span> Interesting. I enjoy <u>read</u> picture books to small children.</span>'+
      '<span class="sp"><span class="who">Mika:</span> Then English Story Time is good for you. It\'s on August 3.</span>'+
      '<span class="sp"><span class="who">Tom:</span> Oh, I\'ll be in Tokyo with my host family from August 1 to August 5.</span>'+
      '<span class="sp"><span class="who">Mika:</span> That\'s too bad. How about this one? You can make (　あ　) there.</span>'+
      '<span class="sp"><span class="who">Tom:</span> Sounds fun. I\'ll give one of my (　あ　) to my host mother. She loves books.</span>'+
      '<span class="sp"><span class="who">Mika:</span> Good idea. But only twenty students can join it. We have to (　い　) up on the website.</span>'+
      '<span class="sp"><span class="who">Tom:</span> OK. Let\'s do it today. Mika, are you going to join Volunteer Day, too?</span>'+
      '<span class="sp"><span class="who">Mika:</span> Yes. I want to help with library work.</span>'+
      '<span class="sp"><span class="who">Tom:</span> What time does it start?</span>'+
      '<span class="sp"><span class="who">Mika:</span> It starts at (　う　) in the morning.</span>',
    note:"〔注〕bookmark(s) しおり　sign up 申し込む　entrance 入り口　picture book(s) 絵本　host family ホストファミリー　host mother ホストマザー",
    items:[
    { type:"fill", label:"(1)", pt:3, how:HOW["21"], stem:"２か所の（あ）に共通して入る英語１語を、ウェブサイトの画面の中から抜き出して書きなさい。", answers:["bookmarks"], hint:"英語1語" },
    { type:"fill", label:"(2)", pt:2, how:HOW["22"], stem:"下線部の語を、適当な形に直して書きなさい。", answers:["reading"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:3, how:HOW["23"], stem:"（う）に入る英語を２語以上で書きなさい。", answers:["nine o'clock","9 o'clock","nine am","9 am","nine a.m.","9 a.m."], hint:"英語2語以上" },
    { type:"mcq", label:"(4)", pt:2, how:HOW["24"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("sign"),E("look"),E("give"),E("wake")], answer:0, cols2:true },
    { type:"mcq", label:"(5)", pt:3, how:HOW["25"], stem:"ウェブサイトの画面と会話の内容として最も適当なものを選びなさい。",
      choices:[E("Tom will join English Story Time on August 3."),
               E("Mika and Tom are going to sign up for Making Bookmarks."),
               E("Book Talk starts in the afternoon, so students can join it after lunch."),
               E("Volunteer Day is held in the Children's Room.")], answer:1 } ] }
]},

/* ===== 大問3 絵を見て英語で書く　6点 ===== */
{ no:3, title:"絵を見て英語で書く", lead:"次の絵は、アメリカからの留学生の Ann と中学生の Kota が会話をしている場面を表しています。会話は①～③の順に進んでいます。雲の形の吹き出しの中の日本語は、そのとき考えていることを表しています。(1)、(2)に答えなさい。", groups:[
  { passage:IMG("i_3.png"),
    items:[
    { type:"en", label:"(1)", pt:3, how:HOW["31"], stem:"②の（　(1)　）に入る英語を、４語以上で書きなさい。", minWords:4,
      model:"When will you give it to him?",
      tip:"When are you going to give it to him? なども同じ内容で「できた」。" },
    { type:"en", label:"(2)", pt:3, how:HOW["32"], stem:"③の（　(2)　）に入る英語を、３語以上で書きなさい。", minWords:3,
      model:"Can you help me?",
      tip:"Will you help me? や Please help me. なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問4 会話と日記　14点 ===== */
{ no:4, title:"会話と日記", lead:"中学生の Nao と Ken が、学校の畑で ALT の Ms. White と話をしています。次の英文は、そのときの会話と、その日に Nao が書いた日記です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      '<span class="sp"><span class="who">Ms. White:</span> Hi, Nao. Hi, Ken. What are you doing here?</span>'+
      '<span class="sp"><span class="who">Nao:</span> We\'re giving water to the tomatoes. Our class grows vegetables in this school garden.</span>'+
      '<span class="sp"><span class="who">Ms. White:</span> Wonderful! How long have you grown them?</span>'+
      '<span class="sp"><span class="who">Ken:</span> Since May. At first, it was (　あ　) for us. Some plants died because it didn\'t rain for a long time.</span>'+
      '<span class="sp"><span class="who">Nao:</span> So we decided to come here every morning before school. (　い　) Ken got up early every day.</span>'+
      '<span class="sp"><span class="who">Ms. White:</span> Really? That\'s great, Ken.</span>'+
      '<span class="sp"><span class="who">Ken:</span> Well, it was hard, but I enjoyed it. Now the tomatoes are big and red. (　え　)</span>'+
      '<span class="sp"><span class="who">Ms. White:</span> What will you do with them?</span>'+
      '<span class="sp"><span class="who">Nao:</span> We want to cook something with them. Ken has an idea.</span>'+
      '<span class="sp"><span class="who">Ken:</span> Yes. My grandmother makes delicious tomato soup. I want to make it with her recipe and give it to the local farmers. <u>They</u> gave us some seeds in spring and taught us how to grow vegetables.</span>'+
      '<span class="sp"><span class="who">Ms. White:</span> That\'s a kind idea. In my country, many schools have gardens, too. Students learn that food comes from a lot of work.</span>'+
      '<span class="sp"><span class="who">Nao:</span> I understand that now. Before, I sometimes left some food at lunch. But now I eat everything.</span>'+
      '<span class="sp"><span class="who">Ms. White:</span> I\'m happy to hear that.</span>'+
      '<div style="border:1px solid #888;padding:6px 8px;margin:8px 0 4px"><b>Nao の日記</b><br>July 10<br>Today Ms. White came to our school garden. We showed her our tomatoes. She told us that students in her country learn that food comes from a lot of (　　　). I agree with her. Next week, we will make tomato soup for the local farmers.</div>',
    note:"〔注〕at first 最初は　die(d) 枯れる　decide(d) 決める　recipe 作り方　local 地元の　farmer(s) 農家の人　seed(s) 種　left leave（残す）の過去形",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["41"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("easy"),E("difficult"),E("exciting"),E("expensive")], answer:1, cols2:true },
    { type:"mcq", label:"(2)", pt:3, how:HOW["42"], stem:"（い）、（え）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（い）"+E("Even")+"　（え）"+E("I'm proud of them."), "（い）"+E("Even")+"　（え）"+E("I'm sorry about them."),
               "（い）"+E("Only")+"　（え）"+E("I'm proud of them."), "（い）"+E("Only")+"　（え）"+E("I'm sorry about them.")], answer:0 },
    { type:"fill", label:"(3)", pt:3, how:HOW["43"], stem:"下線部 "+E("They")+" が指すものを、Ken の発言の中から英語３語で抜き出して書きなさい。", answers:["the local farmers"], hint:"英語3語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"会話の内容として最も適当なものを選びなさい。",
      choices:[E("The students started growing vegetables in April."), E("Some plants died because it rained too much."),
               E("Ken's grandmother makes tomato soup."), E("There are no school gardens in Ms. White's country.")], answer:2 },
    { type:"fill", label:"(5)", pt:3, how:HOW["45"], stem:"Nao の日記の（　）に入れるのに最も適当な英語１語を書きなさい。", answers:["work"], hint:"英語1語" } ] }
]},

/* ===== 大問5 スピーチ（長文）　17点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Rina が、英語の授業で、職場体験についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～６は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      '<p><b>1</b>　Last year, I did work experience at a small bakery in my town for three days. The owner, Mr. Mori, has made bread there for thirty years. Before the work experience, I thought making bread was easy.</p>'+
      '<p><b>2</b>　On the first day, I got to the bakery at six in the morning. Mr. Mori was already working. He told me, "I start at four every day." <u>(あ)I was surprised.</u> After that, he showed me how to clean the kitchen.</p>'+
      '<p><b>3</b>　My first job was to clean the shop. Then I put bread on the shelves. Customers came in one after another. An old woman said to me, "This bread is my favorite. I come here every morning." Mr. Mori knew the names of many customers and talked with them.</p>'+
      '<p><b>4</b>　On the second day, Mr. Mori let me make some rolls. I tried hard, but my rolls didn\'t look beautiful. I felt sad. Mr. Mori smiled and said, "The bread (い)( first / I / at / made ) didn\'t look beautiful, either. Just keep trying." His words made me happy.</p>'+
      '<p><b>5</b>　On the last day, I asked Mr. Mori, "Why do you work so hard every day?" He said, "Because I want to see people\'s smiles. Bread is not only food. It can make someone\'s morning happy." Then I understood why the old woman comes to the bakery every morning.</p>'+
      '<p><b>6</b>　Now I want to be someone who can make people happy through my work. I don\'t know my future job yet, but I will always remember Mr. Mori\'s words.</p>',
    note:"〔注〕work experience 職場体験　bakery パン屋　owner 店主　shelves shelf（棚）の複数形　customer(s) 客　one after another 次々に　roll(s) ロールパン　either （否定の文で）〜もまた　keep trying 挑戦し続ける　smile(s) 笑顔　through 〜を通して　future 将来の",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Rina が職場体験の間にしたこととして当てはまらないものを選びなさい。",
      choices:["店のそうじをした。","パンを棚に並べた。","ロールパンを作った。","客にパンの作り方を教えた。"], answer:3, cols2:true },
    { type:"wordorder", label:"(2)", pt:3, how:HOW["52"],
      stem:"下線部(い)の（　）内の語を並べかえて、意味が通る英文を完成させなさい。<br>"+E("The bread ( first / I / at / made ) didn't look beautiful, either."),
      words:["first","I","at","made"], answer:"I made at first" },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"下線部(あ)について、Rina が驚いた理由として最も適当なものを選びなさい。",
      choices:["Mr. Mori が毎日４時に仕事を始めているから。","店に客が一人も来なかったから。",
               "Mr. Mori がその日は店を休みにして、Rina を待っていたから。","パンがすべて売り切れていたから。"], answer:0 },
    { type:"jp", label:"(4)①", pt:2, how:HOW["54"],
      stem:"次の文は、５の段落の Mr. Mori の言葉をまとめたものです。（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>Mr. Mori が毎日一生けんめい働くのは、（　①　）からである。また、パンはただの食べ物ではなく、（　②　）ことができるものだと考えている。<br>まず（　①　）を書きなさい。",
      model:"① 人々の笑顔が見たい",
      tip:"①が書けていれば「できた」。" },
    { type:"jp", label:"(4)②", pt:2, how:HOW["54"],
      stem:"上の文の（　②　）に入る適当な日本語を書きなさい。",
      model:"② だれかの朝を幸せにする",
      tip:"②が書けていれば「できた」。" },
    { type:"fill", label:"(5)", pt:3, how:HOW["55"], stem:"Rina がどのような人になりたいと思っているかを、同じ段落の中から英語６語で抜き出して書きなさい。", answers:["someone who can make people happy"], hint:"英語6語" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Rina thought making bread was easy before the work experience."),
               E("Mr. Mori starts working at six every day."),
               E("An old woman comes to the bakery every morning."),
               E("Mr. Mori said that his first bread looked beautiful."),
               E("Rina has already decided her future job.")], answer:[0,2] } ] }
]}

]};
