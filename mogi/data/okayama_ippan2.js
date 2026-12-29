/* data/okayama_ippan2.js ─ 岡山県 入試型（一般入学者選抜の型）パターン２（中3）
   令和8年度の一般入学者選抜（英語）の形に合わせた新作。大問5つ・45分・70点（20/13/6/14/17）。
   本文・会話・設問・選択肢・絵はすべて新しく書いたもの。県の問題文は使っていない。
   紙の版（A3見開き）は /mnt/project-files/nyushi-print/ の gen_ippan.py と pat_ippan2.py が作る。
   このファイルも同じ中身から作っている（make_patterns.py）。直すときは pat_ippan2.py を直して作りなおす。

   ▼ 解き方の吹き出し（HOW）と解き方チェック（CHECK）
   書き方は okayama_toku1.js・okayama_ippan1.js の頭の説明と同じ。HOW_BEGIN〜HOW_END、
   CHECK_BEGIN〜CHECK_END のあいだは JSON のまま書くこと（紙のスクリプトが JSON として読む）。 */
const E = s => '<span class="en">'+s+'</span>';
const IMG = f => '<img src="img/nyushi_ippan2/'+f+'?v=1229b" alt="" style="max-width:100%;height:auto;display:block;margin:6px 0">';

const HOW = /*HOW_BEGIN*/{
"1A1": {"page": 1, "no": 1, "side": "top", "at": [62, 151], "text": "放送の前に４つの絵のちがいを見つけておく（設問先読み）。ここは「家を出た時刻」と「けさの天気」の組み合わせ。英文は１回だけなので、天気と時刻を１つずつメモする。usually（いつも）の話は今日のことではない。"},
"1A2": {"page": 1, "no": 2, "side": "top", "at": [62, 337], "text": "「今日の放課後にすること」をえらぶ問題。カードの組み合わせのちがいを先に見る。closed（休み）のように、できないと分かった物は、聞こえてもメモに×をつけて消す。"},
"1B1": {"page": 1, "no": 3, "side": "top", "at": [62, 469], "text": "最後の人が何をたずねているか（10分待てる？）を先に決める。その質問への返事になっていない選択肢（料理をする側のことば、時刻の話）を消していく（消去法）。"},
"1B2": {"page": 1, "no": 4, "side": "top", "at": [62, 526], "text": "最後の人の気持ち（旅行が楽しかった）を聞きとる。その話を受けていない選択肢や、別の質問への答えになっている選択肢を消す。"},
"1Ca": {"page": 1, "no": 5, "side": "right", "at": [847, 180], "text": "メモの見出し Date／Topic／Length が待ちぶせの場所。（あ）は November 20 の前なので曜日。１回目は曜日と日付を書きなぐり、２回目に確かめる。"},
"1Ci": {"page": 1, "no": 6, "side": "right", "at": [868, 204], "text": "Topic の行は My のうしろ。the topic is のうしろを待ちぶせる。"},
"1Cu": {"page": 1, "no": 7, "side": "right", "at": [883, 229], "text": "Length は長さ。about のうしろの数と minutes を待ちぶせる。数は１語で書く。"},
"1D1": {"page": 1, "no": 8, "side": "right", "at": [662, 304], "text": "放送の前に選択肢の時刻とショーを見ておく。１回目は「時刻・ショー・場所」を横にならべてメモし、２回目に選択肢の組み合わせを確かめる。時刻とショーの入れかわりに注意。"},
"1D2": {"page": 1, "no": 9, "side": "right", "at": [662, 405], "text": "兄の What should we do first? と get tickets をアンカーにする。放送で ticket の前後を待ちぶせ、at the のうしろの場所の名前を２語以上で写す。"},
"21": {"page": 2, "no": 1, "side": "right", "at": [662, 313], "text": "２か所の（あ）をならべる。We can eat (あ) は「料理のあとに食べるもの」、make my (あ) は「ホストマザーが作るもの」。画面の表の Note の列からさがして写す。"},
"22": {"page": 2, "no": 2, "side": "right", "at": [662, 356], "text": "下線の take の前の Have you ever に印。経験をたずねる形なので、have のうしろの動詞の形を考える。"},
"23": {"page": 2, "no": 3, "side": "right", "at": [662, 380], "text": "図表は条件が先。「どの教室か（Curry and Rice）」「何を聞かれたか（値段）」を決めてから、表のその行の Price だけを見る。２語以上で書く。"},
"24": {"page": 2, "no": 4, "side": "right", "at": [662, 405], "text": "make a (い) on the website と同じ形を、画面の中からさがす（言いかえを見抜く）。表の下の * の行を見る。"},
"25": {"page": 2, "no": 5, "side": "right", "at": [662, 447], "text": "選択肢ごとに、教室の名前をアンカーにして表の行と会話を確かめる。日付、時刻（午前か午後か）、値段の列で、ちがう語が１つでもあれば×。"},
"31": {"page": 3, "no": 1, "side": "top", "at": [62, 345], "text": "②の雲の中の日本語から、Yui が知りたいことを１つに決める（結論を先に）。だれが→する→どこへ に並べ、聞きたいこと（どうやって）を先頭に出す。次の Mike の返事とつながるか読んで確かめる。４語以上。"},
"32": {"page": 3, "no": 2, "side": "top", "at": [62, 372], "text": "③の雲の中から、Mike が Yui に聞きたいことを決める。だれが→する に並べ、聞きたいこと（なにを）を先頭に出す。次の Yui の返事とつながるか確かめる。３語以上。"},
"41": {"page": 4, "no": 1, "side": "right", "at": [662, 253], "text": "（あ）の前の文に印をつける。only a few students borrowed books（借りた生徒が少なかった）は、（あ）の気持ちの理由。その理由に合う語をえらぶ。"},
"42": {"page": 4, "no": 2, "side": "right", "at": [662, 295], "text": "組み合わせの問題は（い）から決める。直後の so we chose a lot of comics から、好きだと言った人が多いか少ないかを考えて２つにしぼり、のこりを（え）のあとの Book reviews? とのつながりで決める。"},
"43": {"page": 4, "no": 3, "side": "right", "at": [662, 435], "text": "They は直前の文からさがす（指示語）。直前の Shota の文を ＝ で区切り、＝ の左にある「複数の人」を見つけて、３語で写す。"},
"44": {"page": 4, "no": 4, "side": "right", "at": [662, 460], "text": "選択肢ごとに会話をさがす（内容一致）。去年の生徒の数、行った場所、だれの家族か、だれが本を読んだか、を確かめ、ちがう語が１つでもあれば×。"},
"45": {"page": 4, "no": 5, "side": "right", "at": [662, 554], "text": "日記は会話の言いかえ。日記の We will write short と同じことばを、会話の中でさがす。"},
"51": {"page": 5, "no": 1, "side": "right", "at": [662, 201], "text": "「当てはまらないもの」は、本文にあるものに○をつけて、のこった１つ。２～４の段落で、Yuto が「したこと」をさがす。だれがしたかの入れかわりに注意。"},
"52": {"page": 5, "no": 2, "side": "right", "at": [662, 283], "text": "（　）のうしろの for a long time に印をつける。「長いあいだ～していない」の形を考え、have と過去分詞のあいだに not を入れる。"},
"53": {"page": 5, "no": 3, "side": "right", "at": [662, 307], "text": "下線部(あ)の直前の文を読む。but のうしろに、Yuto がそう感じたわけがある。"},
"54": {"page": 5, "no": 4, "side": "right", "at": [662, 428], "text": "５の段落の最後の文を ／ で区切る。but の前が①、うしろの it can ～ が②。it が何をさすか確かめてから日本語にする。"},
"55": {"page": 5, "no": 5, "side": "right", "at": [662, 492], "text": "６の段落の I want to be ～ に印。be は＝なので、＝の右が「なりたい人」。文の終わりまでの６語を数えて写す。"},
"56": {"page": 5, "no": 6, "side": "right", "at": [662, 536], "text": "選択肢ごとに段落をさがし、何日目の話か、だれが言ったかと、not・Don't のある文（逆の内容）を確かめる。「すべて」なので１つ見つけても止めない。"}
}/*HOW_END*/;

const CHECK = /*CHECK_BEGIN*/{
"1D1": {"type": 6, "best": "T11", "ok": "T07", "no": ["Q3", "T03"], "cue": "「放送の内容として最も適当なもの」は内容と合うものの型。放送なので、まずメモで時刻とショーをならべる。"},
"25": {"type": 6, "best": "T02", "ok": "Q6", "no": ["T11", "Q3"], "cue": "「画面と会話の内容として最も適当なもの」は内容と合うものの型。選択肢に教室の名前があるので、それをアンカーにして表の行をさがす。"},
"42": {"type": 1, "best": "Q1", "ok": "T05", "no": ["T11", "Q4"], "cue": "「（い）、（え）に入れる…組み合わせ」が合図。片方ずつ決める。"},
"43": {"type": 4, "best": "T03", "ok": "Q5", "no": ["T11", "W01"], "cue": "「下線部 They が指すもの」「抜き出して」が合図。They は指示語なので直前の文からさがす。"},
"44": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "Q3"], "cue": "「会話の内容として最も適当なもの」は内容と合うものの型。選択肢の人・場所・数に線を引いて○×。"},
"51": {"type": 2, "best": "Q2", "ok": "T07", "no": ["T11", "W01"], "cue": "「当てはまらないもの」が合図。本文にあるものに○をつけて、のこった１つ。"},
"52": {"type": 3, "best": "Q3", "ok": "G01", "no": ["T11", "Q2"], "cue": "「並べかえて」が合図。主語と動詞を先に決める。"},
"54": {"type": 5, "best": "Q5", "ok": "T03", "no": ["T11", "Q3"], "cue": "「適当な日本語を書きなさい」が合図。英文をかたまりで区切って、日本語の文と対応させる。"},
"55": {"type": 4, "best": "G01", "ok": "Q4", "no": ["T11", "Q2"], "cue": "「同じ段落の中から英語６語で抜き出して」が合図。want to be の be に＝の印をつけると、＝の右が答えのかたまり。"},
"56": {"type": 6, "best": "Q6", "ok": "T07", "no": ["T11", "W01"], "cue": "「スピーチの内容と合っているもの…すべて」が合図。人・時・数字に線を引いて○×。"},
"_sections": {"2": {"order": 6, "wrong": 6}, "4": {"order": 1, "wrong": 4}, "5": {"order": "common", "wrong": 3}}
}/*CHECK_END*/;


window.EXAM = {
title: "岡山県 入試型（一般入試の型）パターン２",
fullMarks: 70,
howCheck: {how:HOW, check:CHECK},
sections: [
/* ===== 大問1 聞き取り検査（問題A〜D）　20点 ===== */
{ no:1, title:"聞き取り検査", lead:"放送文を読んで答えましょう（実際の試験では音声が流れます）。", groups:[
  { intro:"問題Ａ　(1)、(2)のそれぞれの英文の内容に最も合うものを、ア～エのうちから一つずつ選びなさい。英文はそれぞれ１回ずつ読まれます。",
    script:"(1) It was rainy this morning, so I left home at eight. I usually leave at seven.",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1A1"], stem:"英文の内容に最も合う絵はどれですか。"+IMG("i2_1A1.png"),
      choices:["の絵", "の絵", "の絵", "の絵"], answer:3, cols2:true } ] },
  { script:"(2) After school today, I'll do my homework at home. Then I'll go shopping with my mother. I usually go to the library on Fridays, but it's closed today.",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1A2"], stem:"話し手が今日の放課後にすることはどれですか。"+IMG("i2_1A2.png"),
      choices:["のカード", "のカード", "のカード", "のカード"], answer:1, cols2:true } ] },
  { intro:"問題Ｂ　(1)、(2)のそれぞれの会話の最後の英文に続けて言うのに最も適当なものを、ア～エのうちから一つずつ選びなさい。会話はそれぞれ２回ずつ読まれます。",
    script:
      "<span class=\"sp\"><span class=\"who\">A:</span> Dad, can you help me with my homework?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> Sorry, I'm cooking dinner now. Can you wait for ten minutes?</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["1B1"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("Yes, I can cook dinner."), E("No, I finished it yesterday."), E("It's ten o'clock now."), E("OK. I'll wait in my room.")], answer:3 } ] },
  { script:
      "<span class=\"sp\"><span class=\"who\">A:</span> How was your trip to Kyoto?</span>"+
      "<span class=\"sp\"><span class=\"who\">B:</span> It was great. I visited many old temples.</span>"+
      "<span class=\"sp\"><span class=\"who\">A:</span> （チャイム）</span>",
    items:[
    { type:"mcq", label:"(2)", pt:2, how:HOW["1B2"], stem:"チャイムの部分に続けて言うのに最も適当なものは？",
      choices:[E("I'm going to go to Kyoto next week."), E("That sounds wonderful. Did you take pictures?"), E("No, I didn't go there."), E("By train with my family.")], answer:1 } ] },
  { intro:"問題Ｃ　中学生の Sora のクラスで、ALT の Ms. Green が話をしています。その話を聞きながら、Sora が英語でメモをとっています。（あ）～（う）に入れるのに最も適当な英語１語を、それぞれ書きなさい。話は２回読まれます。",
    script:
      "<span class=\"sp\">Hello, everyone. Our school will have an English speech contest next month. It will be held on Friday, November twentieth, in the gym.</span>"+
      "<span class=\"sp\">This year, the topic is \"My Dream.\" Please talk about what you want to be or what you want to do in the future. Each speech should be about three minutes.</span>"+
      "<span class=\"sp\">You don't need to memorize all of your speech. You can look at your paper. If you want to join, please give me your name by next Monday.</span>",
    passageEn:true,
    passage:"<b>English Speech Contest</b><br>Date：(　あ　), November 20<br>Topic：My (　い　)<br>Length：about (　う　) minutes",
    items:[
    { type:"fill", label:"あ", pt:2, how:HOW["1Ca"], stem:"（あ）", answers:["Friday"], hint:"英語1語" },
    { type:"fill", label:"い", pt:2, how:HOW["1Ci"], stem:"（い）", answers:["dream"], hint:"英語1語" },
    { type:"fill", label:"う", pt:2, how:HOW["1Cu"], stem:"（う）", answers:["three", "3"], hint:"英語1語" } ] },
  { intro:"問題Ｄ　中学生の Yuki が、兄と科学館に来ています。館内の放送を聞いて、(1)、(2)に答えなさい。放送は２回読まれます。",
    script:
      "<span class=\"sp\">Thank you for visiting Aoba Science Museum. Today we have two special shows. At ten thirty, you can watch a robot show in Hall A. At one o'clock, you can see the stars at the Star Dome.</span>"+
      "<span class=\"sp\">The Star Dome show is very popular, so please get a ticket at the information desk before twelve. Please do not eat or drink in the museum. You can have lunch in the park next to the museum. Thank you.</span>",
    items:[
    { type:"mcq", label:"(1)", pt:3, how:HOW["1D1"], stem:"放送の内容として最も適当なものを選びなさい。",
      choices:["10時30分に、星の映像を見ることができる。", "星の映像を見るには、12時までに案内所で券をもらう。", "館内で昼食を食べることができる。", "ロボットのショーは午後１時から始まる。"], answer:1 },
    { type:"fill", label:"(2)", pt:3, how:HOW["1D2"], stem:"放送を聞いたあと、Yuki が兄と話をしています。（　　）に入る英語を２語以上で書きなさい。<br>"+
           E("Brother: The Star Dome show sounds fun. What should we do first?<br>Yuki: We should go to the (　　　　　　) and get tickets."), answers:["information desk"], hint:"英語2語以上" } ] }
]},

/* ===== 大問2 ウェブサイトの画面と会話　13点 ===== */
{ no:2, title:"ウェブサイトの画面と会話", lead:"中学生の Emi と、ブラジルからの留学生の Lucas が、料理教室のウェブサイトの画面を見ながら話をしています。次の英文は、その画面と会話です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<div style=\"border:1px solid #888;padding:6px 8px;margin:4px 0 8px\"><div style=\"text-align:center\"><b>Sakura Cooking School</b><br>One-day Classes in August</div><table style=\"border-collapse:collapse;width:100%;font-size:.92em;margin-top:4px\"><tr style=\"background:#e6e6e6\"><th style=\"border:1px solid #999;padding:2px 4px\">Class</th><th style=\"border:1px solid #999;padding:2px 4px\">Date</th><th style=\"border:1px solid #999;padding:2px 4px\">Time</th><th style=\"border:1px solid #999;padding:2px 4px\">Price</th><th style=\"border:1px solid #999;padding:2px 4px\">Note</th></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Japanese Sweets</td><td style=\"border:1px solid #999;padding:2px 4px\">August 5</td><td style=\"border:1px solid #999;padding:2px 4px\">10:00 – 12:00</td><td style=\"border:1px solid #999;padding:2px 4px\">800 yen</td><td style=\"border:1px solid #999;padding:2px 4px\">Make dango and take them home.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Pizza</td><td style=\"border:1px solid #999;padding:2px 4px\">August 12</td><td style=\"border:1px solid #999;padding:2px 4px\">13:00 – 15:00</td><td style=\"border:1px solid #999;padding:2px 4px\">1,000 yen</td><td style=\"border:1px solid #999;padding:2px 4px\">You can choose your favorite toppings.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Curry and Rice</td><td style=\"border:1px solid #999;padding:2px 4px\">August 19</td><td style=\"border:1px solid #999;padding:2px 4px\">10:00 – 12:30</td><td style=\"border:1px solid #999;padding:2px 4px\">900 yen</td><td style=\"border:1px solid #999;padding:2px 4px\">Eat lunch together after cooking.</td></tr><tr><td style=\"border:1px solid #999;padding:2px 4px\">Cookies for Beginners</td><td style=\"border:1px solid #999;padding:2px 4px\">August 26</td><td style=\"border:1px solid #999;padding:2px 4px\">14:00 – 15:30</td><td style=\"border:1px solid #999;padding:2px 4px\">500 yen</td><td style=\"border:1px solid #999;padding:2px 4px\">Good for small children, too.</td></tr></table><div style=\"font-size:.92em;margin-top:2px\">* You need to make a reservation on this website three days before the class.</div></div>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> Lucas, look. Sakura Cooking School has one-day classes in August.</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> Oh, nice. I want to learn how to cook Japanese food.</span>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> Have you ever <u>take</u> a cooking class?</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> No, never. This will be my first time.</span>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> Then how about Japanese Sweets? You can make dango.</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> Sounds good, but I have a soccer game on August 5.</span>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> OK. How about Curry and Rice? We can eat (　あ　) together after cooking.</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> Great. My host mother doesn't need to make my (　あ　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> But we have to make a (　い　) on the website three days before the class.</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> All right. Let's do it tonight. How much is it?</span>"+
      "<span class=\"sp\"><span class=\"who\">Emi:</span> It's (　う　).</span>"+
      "<span class=\"sp\"><span class=\"who\">Lucas:</span> Not bad. I'm looking forward to it!</span>",
    note:"〔注〕one-day １日だけの　sweets おかし　dango だんご　topping(s) トッピング　beginner(s) 初心者　host mother ホストマザー　look forward to ～ ～を楽しみにする",
    items:[
    { type:"fill", label:"(1)", pt:3, how:HOW["21"], stem:"２か所の（あ）に共通して入る英語１語を、ウェブサイトの画面の中から抜き出して書きなさい。", answers:["lunch"], hint:"英語1語" },
    { type:"fill", label:"(2)", pt:2, how:HOW["22"], stem:"下線部の語を、適当な形に直して書きなさい。", answers:["taken"], hint:"英語1語" },
    { type:"fill", label:"(3)", pt:3, how:HOW["23"], stem:"（う）に入る英語を２語以上で書きなさい。", answers:["900 yen", "nine hundred yen", "900yen"], hint:"英語2語以上" },
    { type:"mcq", label:"(4)", pt:2, how:HOW["24"], stem:"（い）に入れるのに最も適当なものを選びなさい。",
      choices:[E("reservation"), E("cooking class"), E("price"), E("topping")], answer:0, cols2:true },
    { type:"mcq", label:"(5)", pt:3, how:HOW["25"], stem:"ウェブサイトの画面と会話の内容として最も適当なものを選びなさい。",
      choices:[E("Lucas has taken a cooking class in Japan many times."), E("The Pizza class is held in the morning."), E("Emi and Lucas are going to join the class on August 19."), E("The Cookies for Beginners class is the most expensive of the four.")], answer:2 } ] }
]},

/* ===== 大問3 絵を見て英語で書く　6点 ===== */
{ no:3, title:"絵を見て英語で書く", lead:"次の絵は、カナダからの留学生の Mike と中学生の Yui が会話をしている場面を表しています。会話は①～③の順に進んでいます。雲の形の吹き出しの中の日本語は、そのとき考えていることを表しています。(1)、(2)に答えなさい。", groups:[
  { passage:IMG("i2_3.png"),
    items:[
    { type:"en", label:"(1)", pt:3, how:HOW["31"], stem:"②の（　(1)　）に入る英語を、４語以上で書きなさい。", minWords:4,
      model:"How will you go there?",
      tip:"How are you going to go there? なども同じ内容で「できた」。" },
    { type:"en", label:"(2)", pt:3, how:HOW["32"], stem:"③の（　(2)　）に入る英語を、３語以上で書きなさい。", minWords:3,
      model:"What should I eat?",
      tip:"Can you tell me some good food? や What food is good? なども同じ内容で「できた」。" } ] }
]},

/* ===== 大問4 会話と日記　14点 ===== */
{ no:4, title:"会話と日記", lead:"中学生の Riko と Shota が、学校の図書館で ALT の Mr. Davis と話をしています。次の英文は、そのときの会話と、その日に Riko が書いた日記です。(1)～(5)に答えなさい。", groups:[
  { passageEn:true,
    passage:
      "<span class=\"sp\"><span class=\"who\">Mr. Davis:</span> Hi, Riko. Hi, Shota. What are you making?</span>"+
      "<span class=\"sp\"><span class=\"who\">Riko:</span> A poster for Book Week. Our library committee wants more students to read books.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Davis:</span> Good idea. Do many students come to the library?</span>"+
      "<span class=\"sp\"><span class=\"who\">Shota:</span> Not many. Last year, only a few students borrowed books. We felt (　あ　) about that.</span>"+
      "<span class=\"sp\"><span class=\"who\">Riko:</span> So we asked forty students about books. (　い　) of them said they like comics, so we chose a lot of comics for Book Week.</span>"+
      "<span class=\"sp\"><span class=\"who\">Shota:</span> Many students said they are busy. (　え　)</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Davis:</span> Book reviews? Tell me more.</span>"+
      "<span class=\"sp\"><span class=\"who\">Riko:</span> We'll write about each book in only three lines. Students can read them quickly and choose a book.</span>"+
      "<span class=\"sp\"><span class=\"who\">Shota:</span> Last week, we visited a bookstore near the station. The bookstore staff were very kind. <u>They</u> showed us their short reviews and gave us some advice.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Davis:</span> That's great. When I was a student in America, my teacher read a book to us every Friday. I loved that time.</span>"+
      "<span class=\"sp\"><span class=\"who\">Riko:</span> That sounds nice. I'm sure students will enjoy it, too.</span>"+
      "<span class=\"sp\"><span class=\"who\">Mr. Davis:</span> I can help you. I'll bring some English picture books.</span>"+
      "<div style=\"border:1px solid #888;padding:6px 8px;margin:8px 0 4px\"><b>Riko の日記</b><br>October 18<br>Today we told Mr. Davis about our plan for Book Week. We will write short (          ) about books. He will also bring some English picture books. I hope more students will come to the library.</div>",
    note:"〔注〕committee 委員会　borrow(ed) 借りる　comic(s) まんが　review(s) 紹介文　quickly すばやく　staff 店員　advice 助言　picture book(s) 絵本",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["41"], stem:"（あ）に入れるのに最も適当なものを選びなさい。",
      choices:[E("happy"), E("proud"), E("hungry"), E("sad")], answer:3, cols2:true },
    { type:"mcq", label:"(2)", pt:3, how:HOW["42"], stem:"（い）、（え）に入れるのに最も適当なものの組み合わせを選びなさい。",
      choices:["（い）"+E("None")+"　（え）"+E("So we decided to write book reviews."), "（い）"+E("None")+"　（え）"+E("So we stopped making the poster for Book Week."), "（い）"+E("More than half")+"　（え）"+E("So we decided to write book reviews."), "（い）"+E("More than half")+"　（え）"+E("So we stopped making the poster for Book Week.")], answer:2 },
    { type:"fill", label:"(3)", pt:3, how:HOW["43"], stem:"下線部 <span class=\"en\">They</span> が指すものを、Shota の発言の中から英語３語で抜き出して書きなさい。", answers:["the bookstore staff"], hint:"英語3語" },
    { type:"mcq", label:"(4)", pt:3, how:HOW["44"], stem:"会話の内容として最も適当なものを選びなさい。",
      choices:[E("Many students borrowed books from the library last year."), E("Riko and Shota visited a bookstore near the station."), E("Shota's sister works at a bookstore."), E("Mr. Davis read a book to his students every Friday in America.")], answer:1 },
    { type:"fill", label:"(5)", pt:3, how:HOW["45"], stem:"Riko の日記の（　）に入れるのに最も適当な英語１語を書きなさい。", answers:["reviews"], hint:"英語1語" } ] }
]},

/* ===== 大問5 スピーチ（長文）　17点 ===== */
{ no:5, title:"スピーチ（長文）", lead:"中学生の Yuto が、英語の授業で、ボランティア活動についてスピーチをしました。次の英文は、そのスピーチの原稿です。(1)～(6)に答えなさい。なお、１～６は段落の番号を表しています。", groups:[
  { passageEn:true,
    passage:
      "<p><b>1</b>　Last summer, I joined a volunteer program at a nursing home near my school for five days. Before the program, I was worried because I didn't know how to talk with old people.</p>"+
      "<p><b>2</b>　On the first day, I talked to an old woman, Ms. Tanaka. I asked her many questions, but she didn't say much. <u>(あ)I felt a little sad.</u> I thought she didn't want to talk with me.</p>"+
      "<p><b>3</b>　On the second day, a staff member, Ms. Ono, said to me, \"Don't ask too many questions. Just listen and wait.\" So I sat next to Ms. Tanaka and looked at the flowers in the garden with her. After a while, she started to talk about her old house and the flowers she grew there.</p>"+
      "<p><b>4</b>　On the third day, she showed me an old picture of her family. She said, \"This is my son. He lives in Tokyo now. I (い)( seen / have / him / not ) for a long time.\" She looked lonely. I didn't know what to say, so I just held her hand.</p>"+
      "<p><b>5</b>　On the last day, Ms. Tanaka said to me, \"Thank you for listening to me. You made my days happy.\" I was very glad to hear that. Then I understood Ms. Ono's words. Listening is not easy, but it can make people feel better.</p>"+
      "<p><b>6</b>　Now I try to listen to my family and friends more carefully. I want to be a person who listens to others. I will visit the nursing home again this winter.</p>",
    note:"〔注〕volunteer program ボランティア活動　nursing home 老人ホーム　worried 心配して　staff member 職員　after a while しばらくして　grew grow（育てる）の過去形　lonely さびしい　held hold（にぎる）の過去形　glad うれしい　feel better 気分がよくなる　carefully 注意深く　others ほかの人たち",
    items:[
    { type:"mcq", label:"(1)", pt:2, how:HOW["51"], stem:"Yuto が老人ホームでしたこととして当てはまらないものを選びなさい。",
      choices:["Ms. Tanaka に質問をした。", "自分の家族の写真を見せた。", "庭の花をいっしょに見た。", "Ms. Tanaka の手をにぎった。"], answer:1, cols2:true },
    { type:"wordorder", label:"(2)", pt:3, how:HOW["52"],
      stem:"下線部(い)の（　）内の語を並べかえて、意味が通る英文を完成させなさい。<br>"+E("I ( seen / have / him / not ) for a long time."),
      words:["seen", "have", "him", "not"], answer:"have not seen him" },
    { type:"mcq", label:"(3)", pt:2, how:HOW["53"], stem:"下線部(あ)について、Yuto がそう感じた理由として最も適当なものを選びなさい。",
      choices:["Ms. Ono に注意されたから。", "庭の花が枯れていたから。", "Ms. Tanaka に質問をしても、あまり話してくれなかったから。", "Ms. Tanaka の家族が、遠くはなれた東京で長い間ずっと暮らしていたから。"], answer:2 },
    { type:"jp", label:"(4)", pt:4, how:HOW["54"],
      stem:"次の文は、５の段落で Yuto が分かったことをまとめたものです。（ ① ）、（ ② ）に入る適当な日本語を書きなさい。<br>人の話を聞くことは（　　①　　）が、人の（　　②　　）ことができる。",
      model:"① 簡単ではない　② 気持ちを楽にする（気分をよくする）",
      tip:"①②の両方が書けていれば「できた」。" },
    { type:"fill", label:"(5)", pt:3, how:HOW["55"], stem:"Yuto がどのような人になりたいと思っているかを、同じ段落の中から英語６語で抜き出して書きなさい。", answers:["a person who listens to others"], hint:"英語6語" },
    { type:"mcqMulti", label:"(6)", pt:3, how:HOW["56"], stem:"スピーチの内容と合っているものを、ア～オのうちから<u>すべて</u>選びなさい。",
      choices:[E("Ms. Tanaka talked a lot on the first day."), E("Yuto was worried before the volunteer program."), E("Ms. Ono told Yuto to ask many questions."), E("Ms. Tanaka's son lives in Tokyo."), E("Yuto will not visit the nursing home again.")], answer:[1, 3] } ] }
]}

]};
