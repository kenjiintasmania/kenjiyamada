/* data/okayama_ippan3.js ─ 岡山県 入試型（一般入学者選抜の型）パターン３（中3）
   令和8年度の一般入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点（20/13/6/14/17）。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の gen_ippan.py と pat_ippan3.py が作る。
   このファイルも同じ中身から作っている（make_patterns.py）。直すときは pat_ippan3.py を直して作りなおす。

   ▼ 解き方の吹き出し（HOW）と解き方チェック（CHECK）
   書き方は okayama_toku1.js・okayama_ippan1.js の頭の説明と同じ。HOW_BEGIN〜HOW_END、
   CHECK_BEGIN〜CHECK_END のあいだは JSON のまま書くこと（紙のスクリプトが JSON として読む）。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_ippan3/'+f+'?v=1229b" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page": 1, "no": 1, "side": "top", "at": [62, 151], "text": "放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「かさかぼうしか」と「ギターかボールか」の組み合わせ。英文は１回だけなので、持っていく物に○、持っていけない物に×をメモする。"},
"1A2": {"page": 1, "no": 2, "side": "top", "at": [62, 337], "text": "「この夏休みにしたこと」をえらぶ問題。カードの組み合わせのちがいを先に見る。couldn't go（行けなかった）のように、しなかったと分かった物は、聞こえてもメモに×をつけて消す。"},
"1B1": {"page": 1, "no": 3, "side": "top", "at": [62, 469], "text": "最後の人が何を言ったか（ノートを見た場所）を先に決める。その答えを受けていない選択肢（好きか、買ったか、いつか）を消していく（消去法）。"},
"1B2": {"page": 1, "no": 4, "side": "top", "at": [62, 526], "text": "最後の人の気持ち（今日は行けない）を聞きとる。その話を受けていない選択肢や、話がつながらない選択肢を消す。"},
"1Ca": {"page": 1, "no": 5, "side": "right", "at": [857, 180], "text": "メモの見出し Place／Bring／Meet が待ちぶせの場所。（あ）は near Aoba Lake の前なので、泊まる所の名前。１回目は書きなぐり、２回目に確かめる。"},
"1Ci": {"page": 1, "no": 6, "side": "right", "at": [857, 204], "text": "Bring の行は and a notebook の前。bring のうしろを待ちぶせる。"},
"1Cu": {"page": 1, "no": 7, "side": "right", "at": [940, 229], "text": "Meet の行は at the station のうしろの時刻。meet のうしろの数を待ちぶせる。数は１語で書く。"},
"1D1": {"page": 1, "no": 8, "side": "right", "at": [662, 304], "text": "放送の前に選択肢の時刻と動物と場所を見ておく。１回目は「時刻・動物・場所」を横にならべてメモし、２回目に選択肢の組み合わせを確かめる。動物や門の入れかわりに注意。"},
"1D2": {"page": 1, "no": 9, "side": "right", "at": [662, 405], "text": "妹の give food to the elephants と at eleven をアンカーにする。放送で elephants の前後を待ちぶせ、near the のうしろの場所の名前を２語以上で写す。"},
"21": {"page": 2, "no": 1, "side": "right", "at": [662, 310], "text": "２か所の（あ）をならべる。bring any (あ) は「持ってこなくてよい物」、make a crane with colorful (あ) は「つるを作る材料」。画面の表の Note の列からさがして写す。"},
"22": {"page": 2, "no": 2, "side": "right", "at": [662, 354], "text": "下線の go の前の I'm に印。I'm のうしろでこれからの予定を言う形を考える。"},
"23": {"page": 2, "no": 3, "side": "right", "at": [662, 378], "text": "図表は条件が先。「どの行事か（Origami Class）」「何を聞かれたか（始まる時刻）」を決めてから、表のその行の Time だけを見る。２語以上で書く。"},
"24": {"page": 2, "no": 4, "side": "right", "at": [662, 402], "text": "直前の How much is it?（いくら？）に答える語を、画面の中からさがす。表の下の * の行を見る。"},
"25": {"page": 2, "no": 5, "side": "right", "at": [662, 444], "text": "選択肢ごとに、行事の名前をアンカーにして表の行と会話を確かめる。日付、時刻（午前か午後か）、申しこみの有無で、ちがう語が１つでもあれば×。"},
"31": {"page": 3, "no": 1, "side": "top", "at": [62, 345], "text": "②の雲の中の日本語から、Kenta がたずねたいことを１つに決める（結論を先に）。たずねる形→だれが→する→なにを に並べる。次の Lisa の Yes, please. とつながるか読んで確かめる。４語以上。"},
"32": {"page": 3, "no": 2, "side": "top", "at": [62, 372], "text": "③の雲の中から、Lisa が Kenta をさそいたいことを決める。さそう形→だれが→する→なにを に並べる。次の Kenta の Sure! とつながるか確かめる。３語以上。"},
"41": {"page": 4, "no": 1, "side": "right", "at": [662, 283], "text": "（あ）の前の文に印をつける。給食の約10％が毎日残る、は（あ）の気持ちの理由。その理由に合う語をえらぶ。"},
"42": {"page": 4, "no": 2, "side": "right", "at": [662, 325], "text": "組み合わせの問題は（い）から決める。直後の so we talked to our teacher about it から、短いと言った人が多いか少ないかを考えて２つにしぼり、のこりを（え）のあとの Five more minutes? とのつながりで決める。"},
"43": {"page": 4, "no": 3, "side": "right", "at": [662, 485], "text": "They は直前の文からさがす（指示語）。直前の Mana の文の主語を見つけて、３語で写す。"},
"44": {"page": 4, "no": 4, "side": "right", "at": [662, 509], "text": "選択肢ごとに会話をさがす（内容一致）。食べ残しの量、だれの家族か、行った場所、だれがどこで作るか、を確かめ、ちがう語が１つでもあれば×。"},
"45": {"page": 4, "no": 5, "side": "right", "at": [662, 604], "text": "日記は会話の言いかえ。日記の five more minutes と同じ話を、会話の中でさがす。"},
"51": {"page": 5, "no": 1, "side": "right", "at": [662, 216], "text": "「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。３～５の段落で、Saki が「したこと」をさがす。だれがしたかの入れかわりと、これからの話に注意。"},
"52": {"page": 5, "no": 2, "side": "right", "at": [662, 298], "text": "（　）のうしろの since then に印をつける。「そのときから～している」の形を考え、each other をひとかたまりにして have のうしろに過去分詞を置く。"},
"53": {"page": 5, "no": 3, "side": "right", "at": [662, 322], "text": "下線部(あ)の前後の文を読む。直後の I was afraid of ～ に、Saki がそう言ったわけがある。"},
"54": {"page": 5, "no": 4, "side": "right", "at": [662, 443], "text": "５の段落の最後の文を ／ で区切る。but の前が①、うしろの enjoying something with others is が②。is のうしろに何が省かれているか確かめてから日本語にする。"},
"55": {"page": 5, "no": 5, "side": "right", "at": [662, 526], "text": "６の段落の I want to be ～ に印。be は＝なので、＝の右が「なりたい人」。文の終わりまでの７語を数えて写す。"},
"56": {"page": 5, "no": 6, "side": "right", "at": [662, 570], "text": "選択肢ごとに段落をさがし、だれが言ったか、年や場所と、not・Don't のある文（逆の内容）を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

const CHECK = /*CHECK_BEGIN*/{
"1D1": {"type": 6, "best": "T11", "ok": "T07", "no": ["Q3", "T03"], "cue": "「放送の内容として最も適当なもの」は内容と合うものの型。放送なので、まずメモで時刻と動物と場所をならべる。"},
"25": {"type": 6, "best": "T02", "ok": "Q6", "no": ["T11", "Q3"], "cue": "「画面と会話の内容として最も適当なもの」は内容と合うものの型。選択肢に行事の名前があるので、それをアンカーにして表の行をさがす。"},
"42": {"type": 1, "best": "Q1", "ok": "T05", "no": ["T11", "Q4"], "cue": "「（い）、（え）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"43": {"type": 4, "best": "T03", "ok": "Q5", "no": ["T11", "W01"], "cue": "「下線部 They が指すもの」「抜き出して」が合図。They は指示語なので直前の文からさがす。"},
"44": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "Q3"], "cue": "「会話の内容として最も適当なもの」は内容と合うものの型。選択肢の人・場所・量に線を引いて○×。"},
"51": {"type": 2, "best": "Q2", "ok": "T07", "no": ["T11", "W01"], "cue": "「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"52": {"type": 3, "best": "Q3", "ok": "G01", "no": ["T11", "Q2"], "cue": "「並べかえて」が合図。主語と動詞を先に決める。"},
"54": {"type": 5, "best": "Q5", "ok": "T03", "no": ["T11", "Q3"], "cue": "「適当な日本語を書きなさい」が合図。英文をかたまりで区切って、日本語の文と対応させる。"},
"55": {"type": 4, "best": "G01", "ok": "Q4", "no": ["T11", "Q2"], "cue": "「同じ段落の中から英語７語で抜き出して」が合図。want to be の be に＝の印をつけると、＝の右が答えのかたまり。"},
"56": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "W01"], "cue": "「スピーチの内容と合っているもの…すべて」が合図。人・時・場所に線を引いて○×。"},
"_sections": {"2": {"order": 6, "wrong": 6}, "4": {"order": 1, "wrong": 4}, "5": {"order": "common", "wrong": 3}}
}/*CHECK_END*/;


window.EXAM = {
title: "岡山県 入試型（一般入試の型）パターン３",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [
/* ===== 大問1 聞き取り検査（問題A〜D）　20点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[
  { intro:"問題Ａ　(1)、(2)のそれぞれの英文の内容に最も合うものを、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:"(1) It will be sunny tomorrow, so I'll take my cap. I wanted to take my guitar, but my brother is using it. So I'll take a ball and play with my friends.",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("i3_1A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:3, cols2:true } ] },
  { script:"(2) This summer, I visited my grandmother with my family. I wanted to go camping with my friends, but it rained a lot, so we couldn't go. Instead, I swam in the sea near her house.",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"話し手がこの夏休みにしたことはどれですか。"+IMG("i3_1A2.png"),
      choices:["のカード", "のカード", "のカード", "のカード"], answer:1, cols2:true } ] },
  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Mom, have you seen my math notebook?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> I saw it on the table in the living room this morning.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("Yes, I like math class very much."), E("No, I didn't buy it."), E("Thanks. I'll go and look there."), E("It's on Monday morning.")], answer:2 } ] },
  { script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Shall we play tennis after school?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> Sorry, I have to go to the dentist today.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("Too bad. How about tomorrow?"), E("Yes, let's play tennis today."), E("I went to the dentist, too."), E("Me too. I like tennis.")], answer:0 } ] },
  { intro:"問題Ｃ　中学生の Riku のクラスで、ALT の Mr. Brown が話をしています。その話を聞きながら、Riku が英語でメモをとっています。（あ）～（う）に入れるのに最も適当な英語１語を、それぞれ書きなさい。話は２回読まれます。",
    script:
      "<span class=\"sp\">Hello, everyone. I'm going to tell you about our Summer English Camp. It will be on July twenty-eighth and twenty-ninth. We will stay at a hotel near Aoba Lake.</span>"+
      "<span class=\"sp\">You will speak only English for two days, so please bring a dictionary. You also need a notebook. You don't need to bring lunch on the first day.</span>"+
      "<span class=\"sp\">We will meet at the station at eight in the morning. Please don't be late. If you have any questions, come to the teachers' room.</span>",
    passageEn:true,
    passage:"<b>Summer English Camp</b><br>Place：a (　あ　) near Aoba Lake<br>Bring：a (　い　) and a notebook<br>Meet：at the station at (　う　)",
    items:[
    { type:"fill", label:"あ", pt:2, how:HOW["1Ca"], stem:"（あ）", answers:["hotel"], hint:"英語1語" },
    { type:"fill", label:"い", pt:2, how:HOW["1Ci"], stem:"（い）", answers:["dictionary"], hint:"英語1語" },
    { type:"fill", label:"う", pt:2, how:HOW["1Cu"], stem:"（う）", answers:["eight", "8"], hint:"英語1語" } ] },
  { intro:"問題Ｄ　中学生の Ken が、妹と動物園に来ています。園内の放送を聞いて、(1)、(2)に答えなさい。放送は２回読まれます。",
    script:
      "<span class=\"sp\">Welcome to Midori Zoo. Today we have two special events. At eleven, you can give food to the elephants near the North Gate. At two, you can hold baby rabbits in the Kids Area. The Kids Area is for children under twelve.</span>"+
      "<span class=\"sp\">The zoo closes at five today. The gift shop near the South Gate is open until five thirty. Please don't give your food to the animals. Thank you.</span>",
    items:[
    { type:"mcq", label:"(1)", pt:3, how:HOW["1D1"], stem:"放送の内容として最も適当なものを選びなさい。",
      choices:["11時に、ウサギにえさをあげることができる。", "子ども広場には、12歳より下の子どもが入れる。", "動物園は５時30分に閉まる。", "おみやげの店は北門の近くにある。"], answer:1 },
    { type:"fill", label:"(2)", pt:3, how:HOW["1D2"], stem:"放送を聞いたあと、Ken が妹と話をしています。（　　）に入る英語を２語以上で書きなさい。<br>"+
           E("Sister: I want to give food to the elephants. Where should we go?<br>Ken: Let's go to the (　　　　　　) at eleven."), answers:["North Gate", "north gate"], hint:"英語2語以上" } ] }
]},

/* ===== 大問2 ウェブサイトの画面と会話　13点 ===== */
{ no:2, title:"ウェブサイトの画面と会話", lead:"中学生の Haruka と、オーストラリアからの留学生の Ben が、市の図書館のウェブサイトの画面を見ながら話をしています。次の英文は、その画面と会話です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<div style=\"border:1px solid #888;padding:6px 8px;margin:4px 0 8px\"><div style=\"text-align:center\"><b>Aoba City Library</b><br>Events in March</div><table style=\"border-collapse:collapse;width:100%;font-size:.92em;margin-top:4px\"><tr style=\"background:#e6e6e6\"><th style=\"border:1px solid #999;padding:2px 4px\">Event</th><th style=\"border:1px solid #999;padding:2px 4px\">Date</th><th style=\"border:1px solid #999;padding:2px 4px\">Time</th><th style=\"border:1px solid #999;padding:2px 4px\">Place</th><th style=\"border:1px solid #999;padding:2px 4px\">Note</th></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Story Time</td><td style=\"border:1px solid #999;padding:2px 4px\">March 2</td><td style=\"border:1px solid #999;padding:2px 4px\">10:30 – 11:00</td><td style=\"border:1px solid #999;padding:2px 4px\">Kids Room</td><td style=\"border:1px solid #999;padding:2px 4px\">For children under six.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">English Book Club</td><td style=\"border:1px solid #999;padding:2px 4px\">March 9</td><td style=\"border:1px solid #999;padding:2px 4px\">14:00 – 15:30</td><td style=\"border:1px solid #999;padding:2px 4px\">Room 1</td><td style=\"border:1px solid #999;padding:2px 4px\">Bring a book you like.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Origami Class</td><td style=\"border:1px solid #999;padding:2px 4px\">March 16</td><td style=\"border:1px solid #999;padding:2px 4px\">13:00 – 14:30</td><td style=\"border:1px solid #999;padding:2px 4px\">Room 2</td><td style=\"border:1px solid #999;padding:2px 4px\">Paper is free.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Movie Day</td><td style=\"border:1px solid #999;padding:2px 4px\">March 23</td><td style=\"border:1px solid #999;padding:2px 4px\">15:00 – 17:00</td><td style=\"border:1px solid #999;padding:2px 4px\">Hall</td><td style=\"border:1px solid #999;padding:2px 4px\">Food and drinks are not sold.</td></tr></table><div style=\"font-size:.92em;margin-top:2px\">* All events are free. You don't need to sign up.</div></div>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> Ben, look at this website. The city library has some events in March.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Interesting. I like reading, but English books are not easy to find in Japan.</span>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> Then how about the English Book Club? You can talk about books in English.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Sounds fun. But I'm <u>go</u> to visit my uncle on March 9.</span>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> That's too bad. Then let's go to the Origami Class. You don't have to bring any (　あ　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Great. I want to make a crane with colorful (　あ　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> I can teach you. It's easy.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Thanks. How much is it?</span>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> It's (　い　). We don't need to sign up, either.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> Good. What time does it start?</span>"+
      "<span class=\"sp\"><span class=\"who\">Haruka:</span> It starts at (　う　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Ben:</span> OK. Let's meet in front of Room 2.</span>",
    note:"〔注〕event(s) 行事　story time 読み聞かせ　origami 折り紙　sold sell（売る）の過去分詞　sign up 申しこむ　uncle おじ　crane つる　colorful 色とりどりの　either （否定文で）～も",
    items:[
    { type:"fill", label:"(1)", pt:3, how:HOW["21"], stem:"２か所の（あ）に共通して入る英語１語を、ウェブサイトの画面の中から抜き出して書きなさい。", answers:["paper"], hint:"英語1語" },
    { type:"fill", label:"(2)", pt:2, how:HOW["22"], stem:"下線部の語を、適当な形に直して書きなさい。", answers:["going"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:3, how:HOW["23"], stem:"（う）に入る英語を２語以上で書きなさい。", answers:["one o'clock", "1 o'clock", "one p.m.", "1 p.m.", "one pm", "1 pm"], hint:"英語2語以上" },
    { type:"mcq", label:"(4)", pt:2, how:HOW["24"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("sold"), E("easy"), E("free"), E("full")], answer:2, cols2:true },
    { type:"mcq", label:"(5)", pt:3, how:HOW["25"], stem:"ウェブサイトの画面と会話の内容として最も適当なものを選びなさい。",
      choices:[E("Ben is going to talk about books in English on March 9."), E("The Origami Class is held in the morning."), E("People have to sign up on the website before they join the events."), E("Haruka and Ben will take the Origami Class on March 16.")], answer:3 } ] }
]},

/* ===== 大問3 絵を見て英語で書く　6点 ===== */
{ no:3, title:"絵を見て英語で書く", lead:"次の絵は、中学生の Kenta とアメリカからの留学生の Lisa が会話をしている場面を表しています。会話は①～③の順に進んでいます。雲の形の吹き出しの中の日本語は、そのとき考えていることを表しています。(1)、(2)に答えなさい。", groups:[
  { passage:IMG("i3_3.png"),
    items:[
    { type:"en", label:"(1)", pt:3, how:HOW["31"], stem:"②の（　(1)　）に入る英語を、４語以上で書きなさい。", minWords:4,
      model:"Do you want something hot to drink?",
      tip:"Would you like something warm to drink? や Do you want a hot drink? なども同じ内容で「できた」。" },
    { type:"en", label:"(2)", pt:3, how:HOW["32"], stem:"③の（　(2)　）に入る英語を、３語以上で書きなさい。", minWords:3,
      model:"shall we make a snowman?",
      tip:"let's make a snowman together. や why don't we make a snowman? なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問4 会話と日記　14点 ===== */
{ no:4, title:"会話と日記", lead:"中学生の Mana と Taku が、教室で ALT の Ms. White と話をしています。次の英文は、そのときの会話と、その日に Taku が書いた日記です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> Hi, Mana. Hi, Taku. What are you looking at?</span>"+
      "<span class=\"sp\"><span class=\"who\">Mana:</span> A graph about our school lunch. Our class makes a lot of food waste.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> Really? How much food is left?</span>"+
      "<span class=\"sp\"><span class=\"who\">Taku:</span> About ten percent every day. We feel (　あ　) about that.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mana:</span> So we asked thirty students about it. (　い　) of them said lunch time is too short, so we talked to our teacher about it.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> What did your teacher say?</span>"+
      "<span class=\"sp\"><span class=\"who\">Taku:</span> (　え　)</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> Five more minutes? That's a good change.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mana:</span> Yes. We also visited a farm near our school last month. The rice farmers there grow rice for our lunch. <u>They</u> told us how hard it is to grow good rice.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> That's important. In my country, students sometimes cook lunch for small children. They learn a lot about food.</span>"+
      "<span class=\"sp\"><span class=\"who\">Taku:</span> That's interesting. I want to try that someday.</span>"+
      "<span class=\"sp\"><span class=\"who\">Ms. White:</span> Let's make a poster about food waste together. I'll help you with the English.</span>"+
      "<div style=\"border:1px solid #888;padding:6px 8px;margin:8px 0 4px\"><b>Taku の日記</b><br>November 12<br>Today we talked with Ms. White about food waste. Now we have five more minutes for (          ). We will also make a poster with her. I hope our class will leave less food.</div>",
    note:"〔注〕graph グラフ　food waste 食品ロス　left leave（残す）の過去分詞　percent パーセント　change 変化　farm 農場　farmer(s) 農家の人　important 大切な　less より少ない",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["41"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("excited"), E("sorry"), E("sleepy"), E("lucky")], answer:1, cols2:true },
    { type:"mcq", label:"(2)", pt:3, how:HOW["42"], stem:"（い）、（え）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（い）"+E("Most")+"　（え）"+E("She said we could start lunch five minutes earlier."), "（い）"+E("Most")+"　（え）"+E("She said we should stop talking and eat our lunch faster."), "（い）"+E("None")+"　（え）"+E("She said we could start lunch five minutes earlier."), "（い）"+E("None")+"　（え）"+E("She said we should stop talking and eat our lunch faster.")], answer:0 },
    { type:"fill", label:"(3)", pt:3, how:HOW["43"], stem:"下線部 <span class=\"en\">They</span> が指すものを、Mana の発言の中から英語３語で抜き出して書きなさい。", answers:["the rice farmers"], hint:"英語3語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"会話の内容として最も適当なものを選びなさい。",
      choices:[E("Mana's class makes very little food waste."), E("Taku's father grows rice near the school."), E("Mana and Taku went to a farm near their school."), E("Ms. White cooked lunch for small children in Japan.")], answer:2 },
    { type:"fill", label:"(5)", pt:3, how:HOW["45"], stem:"Taku の日記の（　）に入れるのに最も適当な英語１語を書きなさい。", answers:["lunch"], hint:"英語1語" } ] }
]},

/* ===== 大問5 スピーチ（長文）　17点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Saki が、英語の授業で、地域の活動についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～６は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      "<p><b>1</b>　Last spring, my family moved to a small town. At first, I didn't have any friends there, and I spent most of my free time alone at home.</p>"+
      "<p><b>2</b>　One day, an old man next door, Mr. Ito, asked me, \"Do you want to join our summer festival? We need young people to play the taiko drums.\" I was surprised because I didn't know how to play the taiko. <u>(あ)I said no.</u> I was afraid of making mistakes in front of many people.</p>"+
      "<p><b>3</b>　A week later, I heard the sound of the taiko from the community center. I went there and watched. Mr. Ito and some children were practicing. A girl about my age, Yuka, smiled at me and said, \"Come and try!\" So I hit the drum for the first time. It was very loud, but it was fun.</p>"+
      "<p><b>4</b>　After that, I practiced with them every Saturday. Mr. Ito was strict, but he always said, \"Don't worry about mistakes. Enjoy the sound.\" Yuka and I (い)( each / helped / other / have ) since then.</p>"+
      "<p><b>5</b>　On the day of the festival, I made a small mistake, but nobody stopped. The people of the town clapped and cheered for us. Then I understood Mr. Ito's words. Mistakes are not important, but enjoying something with others is.</p>"+
      "<p><b>6</b>　Now I have many friends in my town. I want to be someone who tries new things without fear. Next summer, I will teach the taiko to the new children in my town.</p>",
    note:"〔注〕move(d) 引っ越す　spent spend（過ごす）の過去形　alone ひとりで　next door となりの　taiko drum(s) 太鼓　surprised おどろいて　be afraid of ～ ～をこわがる　community center 公民館　practice 練習する　strict きびしい　each other おたがい　clap(ped) 拍手する　cheer(ed) 声援を送る　without fear こわがらずに",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Saki が町に引っ越してからしたこととして当てはまらないものを選びなさい。",
      choices:["公民館で太鼓の練習を見た。", "初めて太鼓をたたいた。", "毎週土曜日に練習をした。", "伊藤さんに太鼓を教えた。"], answer:3, cols2:true },
    { type:"wordorder", label:"(2)", pt:3, how:HOW["52"],
      stem:"下線部(い)の（　）内の語を並べかえて、意味が通る英文を完成させなさい。<br>"+E("Yuka and I ( each / helped / other / have ) since then."),
      words:["each", "helped", "other", "have"], answer:"have helped each other" },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"下線部(あ)について、Saki がそう言った理由として最も適当なものを選びなさい。",
      choices:["祭りの日に、家族で出かける予定があったから。", "多くの人の前でまちがえるのがこわかったから。", "太鼓の音が大きすぎて、聞いているだけで耳が痛くなったから。", "伊藤さんは練習のときとてもきびしい人だと、近所の人から聞いていたから。"], answer:1 },
    { type:"jp", label:"(4)", pt:4, how:HOW["54"],
      stem:"次の文は、５の段落で Saki が分かったことをまとめたものです。（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>まちがいは（　　①　　）が、ほかの人といっしょに何かを（　　②　　）ことは大切だ。",
      model:"① 大切ではない　② 楽しむ",
      tip:"①②の両方が書けていれば「できた」。" },
    { type:"fill", label:"(5)", pt:3, how:HOW["55"], stem:"Saki がどのような人になりたいと思っているかを、同じ段落の中から英語７語で抜き出して書きなさい。", answers:["someone who tries new things without fear"], hint:"英語7語" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Mr. Ito asked Saki to join the summer festival."), E("Saki had many friends when she moved to the town."), E("Yuka was older than Saki and taught her the taiko at school."), E("Mr. Ito told Saki to stop the drums after a mistake."), E("Saki made a small mistake on the day of the festival.")], answer:[0, 4] } ] }
]}

]};
