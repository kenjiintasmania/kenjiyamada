/* eiken/data/bank3.js ─ 英検アプリの類似問題の追加ぶん（2026-12-17 先生指示「7・6級は軽く、5〜3級は厚く、準2・準2プラス・2級はそこそこ」）
 * index.html の BANK に連結される（bank2.js と同じ仕組み。index.html の merge を参照）。形は index.html の問題とまったく同じ。
 *   mc：ch は4つ・正解は ch[0]（a:0）・表示時に混ぜる／fill：a は文字列（ac に別解）
 * すべて自作（実際の英検の問題は使っていない）。本文つきの読解は入っていない。検査は tools/check_eiken.mjs（npm run check）。
 * 1回分の出題数は index.html の FULL_PLAN。ここを増やしても1回のテストの長さは変わらない。 */
window.EIKEN_BANK3 = {
 "BANK": {
  "2": {
   "vocab": [
    {
     "t": "mc",
     "en": "The researchers (   ) the data carefully before they wrote their report.",
     "q": "(   ) に入る語は？",
     "ch": [
      "analyzed",
      "apologized",
      "applauded",
      "abandoned"
     ],
     "a": 0,
     "ex": "analyze＝分析する。analyze the data＝データを分析する。"
    },
    {
     "t": "fill",
     "q": "「利点」を英語で（a で始まる）。",
     "a": "advantage",
     "ex": "advantage＝利点・長所。反対は disadvantage。"
    },
    {
     "t": "mc",
     "en": "Many animals are losing their natural (   ) because forests are being cut down.",
     "q": "(   ) に入る語は？",
     "ch": [
      "habitats",
      "harvests",
      "hobbies",
      "headaches"
     ],
     "a": 0,
     "ex": "habitat＝生息地。森が切られて動物がすむ場所を失っている。"
    },
    {
     "t": "mc",
     "en": "The new bus route is a great (   ) for elderly people because it stops right in front of the hospital.",
     "q": "(   ) に入る語は？",
     "ch": [
      "convenience",
      "disadvantage",
      "competition",
      "conclusion"
     ],
     "a": 0,
     "ex": "convenience＝便利なもの。病院の前に止まるので便利。"
    },
    {
     "t": "fill",
     "q": "「機会」を英語で（o で始まる）。",
     "a": "opportunity",
     "ac": [
      "occasion"
     ],
     "ex": "opportunity＝機会。occasion も可。"
    },
    {
     "t": "mc",
     "en": "The company decided to (   ) 50 new workers to meet growing demand.",
     "q": "(   ) に入る語は？",
     "ch": [
      "employ",
      "explode",
      "erase",
      "evaporate"
     ],
     "a": 0,
     "ex": "employ＝雇う。需要にこたえるために人を雇う。"
    },
    {
     "t": "mc",
     "en": "Please (   ) from using your phone during the performance.",
     "q": "(   ) に入る語は？",
     "ch": [
      "refrain",
      "restore",
      "reflect",
      "respond"
     ],
     "a": 0,
     "ex": "refrain from ～ing＝〜するのを控える。"
    },
    {
     "t": "fill",
     "q": "「実験」を英語で（e で始まる）。",
     "a": "experiment",
     "ex": "experiment＝実験。"
    },
    {
     "t": "mc",
     "en": "Thanks to the new medicine, the patient made a quick (   ) and left the hospital in a week.",
     "q": "(   ) に入る語は？",
     "ch": [
      "recovery",
      "recipe",
      "receipt",
      "reputation"
     ],
     "a": 0,
     "ex": "recovery＝回復。make a quick recovery＝早く回復する。"
    },
    {
     "t": "mc",
     "en": "The teacher's explanation was so (   ) that none of the students understood what to do.",
     "q": "(   ) に入る語は？",
     "ch": [
      "vague",
      "vivid",
      "valid",
      "vacant"
     ],
     "a": 0,
     "ex": "vague＝あいまいな。だれも理解できなかった、が手がかり。"
    },
    {
     "t": "fill",
     "q": "「科学技術」を英語で（t で始まる）。",
     "a": "technology",
     "ex": "technology＝科学技術。"
    },
    {
     "t": "mc",
     "en": "The company plans to (   ) its business into Asia next year.",
     "q": "(   ) に入る語は？",
     "ch": [
      "expand",
      "expire",
      "exhaust",
      "exclaim"
     ],
     "a": 0,
     "ex": "expand＝拡大する。expand its business into ～＝〜へ事業を広げる。"
    },
    {
     "t": "mc",
     "en": "The city (   ) the old factory into a modern art museum.",
     "q": "(   ) に入る語は？",
     "ch": [
      "converted",
      "congratulated",
      "convinced",
      "confessed"
     ],
     "a": 0,
     "ex": "convert A into B＝AをBに変える・改装する。"
    },
    {
     "t": "fill",
     "q": "「態度」を英語で（a で始まる）。",
     "a": "attitude",
     "ex": "attitude＝態度・姿勢。"
    },
    {
     "t": "mc",
     "en": "He was (   ) to admit his mistake because he was afraid of being scolded.",
     "q": "(   ) に入る語は？",
     "ch": [
      "reluctant",
      "sufficient",
      "brilliant",
      "generous"
     ],
     "a": 0,
     "ex": "be reluctant to ～＝〜したがらない。しかられるのがこわいから。"
    },
    {
     "t": "mc",
     "en": "It is (   ) for all passengers to wear a seat belt; you will be fined if you do not.",
     "q": "(   ) に入る語は？",
     "ch": [
      "compulsory",
      "comfortable",
      "competitive",
      "complicated"
     ],
     "a": 0,
     "ex": "compulsory＝義務の。しないと罰金、が手がかり。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "He sat on the sofa with his arms (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "folded",
      "folding",
      "fold",
      "to fold"
     ],
     "a": 0,
     "ex": "with＋O＋過去分詞＝Oが〜された状態で。腕は「組まれる」ので folded。"
    },
    {
     "t": "mc",
     "en": "No matter (   ) busy she is, she calls her grandmother every Sunday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "how",
      "what",
      "which",
      "why"
     ],
     "a": 0,
     "ex": "No matter how＋形容詞＝どんなに〜でも。"
    },
    {
     "t": "mc",
     "en": "(   ) surprised me most was the size of the stadium.",
     "q": "(   ) に入る語は？",
     "ch": [
      "What",
      "That",
      "Which",
      "Whose"
     ],
     "a": 0,
     "ex": "先行詞を含む関係代名詞 What＝〜なもの・こと。"
    },
    {
     "t": "mc",
     "en": "The coach made the players (   ) ten laps around the field.",
     "q": "(   ) に入る語は？",
     "ch": [
      "run",
      "to run",
      "running",
      "ran"
     ],
     "a": 0,
     "ex": "make＋O＋原形＝Oに〜させる。to は付けない。"
    },
    {
     "t": "mc",
     "en": "The actor is said (   ) in this town when he was a child.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to have lived",
      "to be living",
      "having lived",
      "to live"
     ],
     "a": 0,
     "ex": "is said より前のことは to have＋過去分詞で表す。"
    },
    {
     "t": "mc",
     "en": "This smartphone is twice (   ) my old one.",
     "q": "(   ) に入る語は？",
     "ch": [
      "as expensive as",
      "expensive than",
      "expensive as",
      "as expensive than"
     ],
     "a": 0,
     "ex": "twice as ～ as …＝…の2倍〜。"
    },
    {
     "t": "mc",
     "en": "There (   ) no bus service after ten, we had to walk home.",
     "q": "(   ) に入る語は？",
     "ch": [
      "being",
      "was",
      "having",
      "been"
     ],
     "a": 0,
     "ex": "主語がちがう分詞構文（独立分詞構文）。There being ～＝〜がなかったので。was だと2つの文がつながらない。"
    },
    {
     "t": "mc",
     "en": "(   ) for your help, I could not have finished the project in time.",
     "q": "(   ) に入る語は？",
     "ch": [
      "But",
      "Without",
      "Unless",
      "Despite"
     ],
     "a": 0,
     "ex": "But for ～＝〜がなかったら（仮定法）。Without は for が不要。"
    },
    {
     "t": "mc",
     "en": "By next March, my father (   ) for the same company for thirty years.",
     "q": "(   ) に入る語は？",
     "ch": [
      "will have worked",
      "has been working",
      "had worked",
      "is working"
     ],
     "a": 0,
     "ex": "未来のある時点までの継続 → 未来完了 will have＋過去分詞。"
    },
    {
     "t": "mc",
     "en": "Tired (   ) she was, she kept practicing until midnight.",
     "q": "(   ) に入る語は？",
     "ch": [
      "as",
      "so",
      "but",
      "if"
     ],
     "a": 0,
     "ex": "形容詞＋as＋S＋V＝〜だけれども（譲歩）。"
    },
    {
     "t": "mc",
     "en": "If I (   ) the truth then, I would have told you.",
     "q": "(   ) に入る語は？",
     "ch": [
      "had known",
      "knew",
      "have known",
      "would know"
     ],
     "a": 0,
     "ex": "仮定法過去完了：If＋had＋過去分詞, would have＋過去分詞（過去の事実に反する仮定）。then（そのとき）が過去の手がかり。"
    },
    {
     "t": "mc",
     "en": "Not a single word (   ) during the whole meeting.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "did he say",
      "he said",
      "he did say",
      "said he"
     ],
     "a": 0,
     "ex": "否定語（Not a single word）が文頭に出ると倒置：did＋主語＋原形。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "A: Do you think high school students should have part-time jobs? B: (   )",
     "q": "【2級・聞く/話す】意見を述べる応答は？",
     "ch": [
      "I think so. Working teaches them the value of money.",
      "Yes, I worked at the shop yesterday and I was very tired after that.",
      "It's on the third floor.",
      "You're welcome."
     ],
     "a": 0,
     "ex": "意見を求められたら立場＋理由で答える。"
    },
    {
     "t": "mc",
     "q": "【2級・聞く】A: Have you finished the science report? B: Not yet. I still need to add the graphs, and it's due tomorrow morning. 質問: What does the student still have to do?",
     "ch": [
      "Put some graphs in the report.",
      "Choose a topic for the science report.",
      "Hand in the report next week.",
      "Borrow a book from the library."
     ],
     "a": 0,
     "ex": "I still need to add the graphs＝グラフを加える必要がある。add を put in と言いかえている。"
    },
    {
     "t": "mc",
     "q": "【2級・読む】長文: Many supermarkets now sell fruit and vegetables that look imperfect at lower prices in order to cut food waste. 質問: Why do supermarkets sell imperfect-looking produce?",
     "ch": [
      "To throw away less food.",
      "To make more money from farmers.",
      "Because customers prefer cheaper fruit to vegetables.",
      "Because it tastes better than usual."
     ],
     "a": 0,
     "ex": "in order to のあとが目的。cut food waste＝食品の廃棄を減らす → 捨てる食べ物を減らす。"
    },
    {
     "t": "mc",
     "q": "【2級・書く】英作文で、理由を補う具体例を始める表現は？",
     "ch": [
      "For instance",
      "In conclusion",
      "On the other hand",
      "As a result"
     ],
     "a": 0,
     "ex": "具体例は For instance / For example で始める。"
    },
    {
     "t": "mc",
     "en": "A: Would you mind turning down the music? I'm trying to study. B: (   )",
     "q": "【2級・聞く/話す】依頼への応答は？",
     "ch": [
      "Oh, sorry. I didn't realize it was so loud.",
      "Yes, I listen to music every day on the way to school by train.",
      "It's five o'clock.",
      "Nice to meet you."
     ],
     "a": 0,
     "ex": "音を小さくしてほしいと頼まれたら、あやまって応じる。"
    },
    {
     "t": "mc",
     "q": "【2級・聞く】A: Welcome to the City Museum. B: Two adult tickets, please. A: I'm sorry, but the special exhibition is sold out today. Only the regular galleries are open. 質問: What does the staff member say about the special exhibition?",
     "ch": [
      "No tickets are left for it today.",
      "It will open again in the afternoon.",
      "It is free for adults today.",
      "It has moved to another museum."
     ],
     "a": 0,
     "ex": "sold out＝売り切れ → チケットが残っていない、と言いかえた選択肢を選ぶ。"
    },
    {
     "t": "mc",
     "q": "【2級・読む】長文: According to the survey, most teenagers get their news from social media rather than from TV or newspapers. 質問: What does the survey show about teenagers?",
     "ch": [
      "They mainly use social media to follow the news.",
      "They watch TV news more often than they use social media.",
      "They do not care about the news at all.",
      "They read newspapers every morning before school."
     ],
     "a": 0,
     "ex": "A rather than B＝BよりむしろA。ニュースは主にSNSから得ている。"
    },
    {
     "t": "mc",
     "en": "Volunteering helps the community. (   ), it gives students a chance to learn new skills.",
     "q": "【2級・書く】(   ) に合う語は？",
     "ch": [
      "In addition",
      "On the other hand",
      "In contrast",
      "Otherwise"
     ],
     "a": 0,
     "ex": "同じ方向の理由を付け加える → In addition（さらに）。"
    },
    {
     "t": "mc",
     "en": "A: Why don't we organize a beach cleanup this summer? B: (   )",
     "q": "【2級・聞く/話す】提案への応答は？",
     "ch": [
      "That's a great idea. I'll ask my friends to join.",
      "Yes, I cleaned my room last weekend because my mother told me to.",
      "It's next to the post office.",
      "Here you are."
     ],
     "a": 0,
     "ex": "Why don't we ～? は提案。賛成＋ひとことで応じる。"
    },
    {
     "t": "mc",
     "en": "The mayor (   ) his speech with a message of thanks to the volunteers.",
     "q": "【2級・大問1】(   ) に合う語は？",
     "ch": [
      "concluded",
      "consisted",
      "competed",
      "complained"
     ],
     "a": 0,
     "ex": "conclude A with B＝AをBでしめくくる。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "I prefer walking (   ) taking a crowded bus.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to",
      "than",
      "from",
      "for"
     ],
     "a": 0,
     "ex": "prefer A to B＝BよりAを好む。than は使わない。"
    },
    {
     "t": "mc",
     "en": "She succeeded (   ) passing the entrance exam on her first try.",
     "q": "(   ) に入る語は？",
     "ch": [
      "in",
      "on",
      "at",
      "for"
     ],
     "a": 0,
     "ex": "succeed in ～ing＝〜に成功する。"
    },
    {
     "t": "mc",
     "en": "(   ) I was walking home from school, it suddenly began to snow.",
     "q": "(   ) に入る語は？",
     "ch": [
      "While",
      "During",
      "Despite",
      "Among"
     ],
     "a": 0,
     "ex": "While＋節＝〜している間に。During は名詞が続く前置詞。"
    },
    {
     "t": "mc",
     "q": "英文: Unlike her brother, who enjoys team sports, Mika prefers activities she can do alone, such as jogging. 質問: What kind of activities does Mika like?",
     "ch": [
      "Ones she can do by herself.",
      "Team sports like soccer and basketball.",
      "The same ones as her brother.",
      "Ones she can watch on TV."
     ],
     "a": 0,
     "ex": "alone＝by herself（ひとりで）。Unlike her brother＝兄（弟）とはちがって。"
    },
    {
     "t": "mc",
     "en": "The news (   ) surprising to everyone in the class.",
     "q": "(   ) に入る語は？",
     "ch": [
      "was",
      "were",
      "are",
      "have been"
     ],
     "a": 0,
     "ex": "news は s で終わるが不可算・単数あつかい → was。"
    },
    {
     "t": "mc",
     "en": "You can borrow my camera (   ) you return it by Friday.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "as long as",
      "as far as",
      "as soon as",
      "as well as"
     ],
     "a": 0,
     "ex": "as long as ～＝〜するかぎり・〜という条件で。as far as は範囲、as soon as は「〜するとすぐ」。"
    },
    {
     "t": "mc",
     "q": "英文: The town's population has been decreasing, so several schools have been combined into one. 質問: Why were several schools combined?",
     "ch": [
      "There are fewer people in the town.",
      "The town built a large new school.",
      "Too many children moved into the town.",
      "The teachers wanted bigger classrooms."
     ],
     "a": 0,
     "ex": "so の前が理由。population has been decreasing＝人口が減っている。"
    },
    {
     "t": "mc",
     "en": "I couldn't help (   ) when I heard his joke.",
     "q": "(   ) に入る語は？",
     "ch": [
      "laughing",
      "to laugh",
      "laugh",
      "laughed"
     ],
     "a": 0,
     "ex": "cannot help ～ing＝〜せずにはいられない。"
    },
    {
     "t": "mc",
     "en": "He is not so much a singer (   ) an actor.",
     "q": "(   ) に入る語は？",
     "ch": [
      "as",
      "than",
      "but",
      "or"
     ],
     "a": 0,
     "ex": "not so much A as B＝AというよりむしろB。"
    },
    {
     "t": "mc",
     "q": "英文: The medicine works quickly; however, it should not be taken on an empty stomach. 質問: What should people do when taking the medicine?",
     "ch": [
      "Eat something first.",
      "Take it before breakfast without eating.",
      "Stop drinking water.",
      "Take twice as much."
     ],
     "a": 0,
     "ex": "on an empty stomach＝空腹時に。空腹で飲んではいけない → 先に何か食べる。"
    }
   ]
  },
  "3": {
   "vocab": [
    {
     "t": "fill",
     "q": "「伝統」を英語で（t で始まる）。",
     "a": "tradition",
     "ex": "tradition＝伝統。形容詞は traditional（伝統的な）。"
    },
    {
     "t": "fill",
     "q": "「〜を発明する」を英語で（i で始まる）。",
     "a": "invent",
     "ex": "invent＝発明する。名詞は invention（発明）。"
    },
    {
     "t": "fill",
     "q": "「言語」を英語で（l で始まる）。",
     "a": "language",
     "ex": "language＝言語。a foreign language＝外国語。"
    },
    {
     "t": "fill",
     "q": "「有名な」を英語で（f で始まる）。",
     "a": "famous",
     "ex": "famous＝有名な。be famous for ～＝〜で有名だ。"
    },
    {
     "t": "fill",
     "q": "「〜を忘れる」を英語で（f で始まる）。",
     "a": "forget",
     "ex": "forget＝忘れる。remember（覚えている）の反対。"
    },
    {
     "t": "fill",
     "q": "「世紀」を英語で（c で始まる）。",
     "a": "century",
     "ex": "century＝世紀（100年）。the 21st century＝21世紀。"
    },
    {
     "t": "fill",
     "q": "「到着する」を英語で（a で始まる）。",
     "a": "arrive",
     "ex": "arrive＝到着する。arrive at ～＝〜に着く。"
    },
    {
     "t": "fill",
     "en": "Our school festival will be (   ) on October 5.",
     "q": "(   ) に入る1語（h で始まる）。意味は「開かれる」。",
     "a": "held",
     "ex": "hold（開く・行う）の過去分詞 held。be held＝開かれる。"
    },
    {
     "t": "fill",
     "en": "This bridge was built 200 years (   ).",
     "q": "(   ) に入る1語（a で始まる）。",
     "a": "ago",
     "ex": "～ years ago＝「〜年前に」。過去の文で使う。"
    },
    {
     "t": "fill",
     "en": "Both Yuki (   ) her sister play the piano.",
     "q": "(   ) に入る1語。",
     "a": "and",
     "ex": "both A and B＝「AもBも両方とも」。"
    },
    {
     "t": "mc",
     "en": "The bus didn't come on (   ), so we waited for twenty minutes.",
     "q": "場面に合う語は？",
     "ch": [
      "time",
      "stage",
      "earth",
      "visit"
     ],
     "a": 0,
     "ex": "on time＝時間どおりに。20分待った、が根拠。"
    },
    {
     "t": "mc",
     "en": "I'm (   ). Can I have something to drink?",
     "q": "場面に合う語は？",
     "ch": [
      "thirsty",
      "sleepy",
      "surprised",
      "lucky"
     ],
     "a": 0,
     "ex": "飲み物がほしい → thirsty（のどがかわいた）。"
    },
    {
     "t": "mc",
     "en": "Please be (   ) when you cross the street. There are many cars.",
     "q": "場面に合う語は？",
     "ch": [
      "careful",
      "colorful",
      "hungry",
      "absent"
     ],
     "a": 0,
     "ex": "車が多い道をわたる → careful（注意深い）。Be careful.＝気をつけて。"
    },
    {
     "t": "mc",
     "en": "My sister wants to be a (   ) because she likes to help sick animals.",
     "q": "場面に合う語は？",
     "ch": [
      "vet",
      "pilot",
      "baker",
      "singer"
     ],
     "a": 0,
     "ex": "病気の動物を助ける仕事 → vet（獣医）。"
    },
    {
     "t": "mc",
     "en": "A: How was the (   ) in Sapporo? B: It was snowing all day.",
     "q": "場面に合う語は？",
     "ch": [
      "weather",
      "museum",
      "restaurant",
      "hotel"
     ],
     "a": 0,
     "ex": "「一日じゅう雪だった」と答えている → weather（天気）。"
    },
    {
     "t": "mc",
     "en": "I (   ) my umbrella on the train. I have to call the station.",
     "q": "場面に合う語は？",
     "ch": [
      "left",
      "drew",
      "painted",
      "cooked"
     ],
     "a": 0,
     "ex": "leave（置き忘れる）の過去形 left。駅に電話する、が根拠。"
    },
    {
     "t": "mc",
     "en": "This question is so (   ) that everyone in the class can answer it.",
     "q": "場面に合う語は？",
     "ch": [
      "easy",
      "strange",
      "noisy",
      "heavy"
     ],
     "a": 0,
     "ex": "クラスの全員が答えられる → easy（かんたんな）。"
    },
    {
     "t": "mc",
     "en": "The (   ) from the top of the tower was wonderful. We could see the whole city.",
     "q": "場面に合う語は？",
     "ch": [
      "view",
      "noise",
      "price",
      "smell"
     ],
     "a": 0,
     "ex": "町全体が見えた → view（ながめ・景色）。"
    },
    {
     "t": "mc",
     "en": "Emi is a (   ) of the tennis club. She practices every day.",
     "q": "場面に合う語は？",
     "ch": [
      "member",
      "visitor",
      "stranger",
      "passenger"
     ],
     "a": 0,
     "ex": "a member of ～＝〜の一員。毎日練習している、が根拠。"
    },
    {
     "t": "mc",
     "en": "I can't buy this bag. It's too (   ) for me.",
     "q": "場面に合う語は？",
     "ch": [
      "expensive",
      "interesting",
      "delicious",
      "friendly"
     ],
     "a": 0,
     "ex": "買えない理由 → expensive（値段が高い）。"
    },
    {
     "t": "mc",
     "en": "Thank you for the present. This is (   ) what I wanted.",
     "q": "場面に合う語は？",
     "ch": [
      "exactly",
      "carefully",
      "slowly",
      "sadly"
     ],
     "a": 0,
     "ex": "exactly＝まさに・ちょうど。exactly what I wanted＝まさにほしかったもの。"
    },
    {
     "t": "mc",
     "en": "It began to rain (   ), so we ran into a nearby shop.",
     "q": "場面に合う語は？",
     "ch": [
      "suddenly",
      "carefully",
      "politely",
      "recently"
     ],
     "a": 0,
     "ex": "急いで店にかけこんだ → suddenly（とつぜん）。"
    },
    {
     "t": "mc",
     "en": "More than 30,000 people came to the (   ) to watch the baseball game.",
     "q": "場面に合う語は？",
     "ch": [
      "stadium",
      "library",
      "hospital",
      "factory"
     ],
     "a": 0,
     "ex": "野球の試合を見る場所 → stadium（スタジアム・競技場）。"
    },
    {
     "t": "mc",
     "en": "I (   ) the first train, so I took the next one.",
     "q": "場面に合う語は？",
     "ch": [
      "missed",
      "caught",
      "painted",
      "built"
     ],
     "a": 0,
     "ex": "次の電車に乗った → 最初のには乗りおくれた（missed）。caught は『間に合った』で逆。"
    },
    {
     "t": "mc",
     "en": "My grandmother (   ) vegetables in her garden. Her tomatoes are delicious.",
     "q": "場面に合う語は？",
     "ch": [
      "grows",
      "builds",
      "draws",
      "teaches"
     ],
     "a": 0,
     "ex": "grow＝（野菜などを）育てる。庭・トマトが根拠。"
    },
    {
     "t": "mc",
     "en": "A: Do you know the (   ) of this flower? B: Yes. It's called a sunflower.",
     "q": "場面に合う語は？",
     "ch": [
      "name",
      "color",
      "price",
      "size"
     ],
     "a": 0,
     "ex": "It's called ～（〜と呼ばれている）と答えている → name（名前）。"
    },
    {
     "t": "mc",
     "en": "The classroom was (   ), so I could study well.",
     "q": "場面に合う語は？",
     "ch": [
      "quiet",
      "noisy",
      "dirty",
      "crowded"
     ],
     "a": 0,
     "ex": "よく勉強できた → quiet（静かな）。noisy（うるさい）は逆。"
    },
    {
     "t": "mc",
     "en": "The store is (   ) the bank and the post office.",
     "q": "場面に合う語は？",
     "ch": [
      "between",
      "during",
      "among",
      "through"
     ],
     "a": 0,
     "ex": "between A and B＝AとBの間に。among は3つ以上のものの間に使う。"
    },
    {
     "t": "mc",
     "en": "Soccer is my (   ) sport. I play it every weekend.",
     "q": "場面に合う語は？",
     "ch": [
      "favorite",
      "terrible",
      "dangerous",
      "sleepy"
     ],
     "a": 0,
     "ex": "毎週末している → favorite（いちばん好きな）。"
    },
    {
     "t": "mc",
     "en": "We always (   ) our hands before we eat lunch at school.",
     "q": "場面に合う語は？",
     "ch": [
      "wash",
      "brush",
      "close",
      "count"
     ],
     "a": 0,
     "ex": "wash one's hands＝手を洗う。brush は歯や髪に使う。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "My brother (   ) soccer when I came home.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "was playing",
      "is playing",
      "plays",
      "has been played"
     ],
     "a": 0,
     "ex": "when I came home（過去のある時点）にしていたこと → 過去進行形 was playing。"
    },
    {
     "t": "mc",
     "en": "I have (   ) read this book. It was very interesting.",
     "q": "(   ) に入る語は？",
     "ch": [
      "already",
      "yet",
      "ever",
      "still"
     ],
     "a": 0,
     "ex": "現在完了（完了）の肯定文は already（もう）。yet は疑問文・否定文で使う。"
    },
    {
     "t": "mc",
     "en": "Kenji has been (   ) the piano for two hours.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "playing",
      "played",
      "to playing",
      "plays"
     ],
     "a": 0,
     "ex": "have been ～ing＝（ずっと）〜し続けている。現在完了進行形。"
    },
    {
     "t": "mc",
     "en": "If I (   ) a bird, I could fly to you.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "were",
      "am",
      "will be",
      "have been"
     ],
     "a": 0,
     "ex": "仮定法。現実とちがうことは If I were ～, I could …（もし〜なら…できるのに）。"
    },
    {
     "t": "mc",
     "en": "I wish I (   ) speak Spanish like you.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "could",
      "can",
      "will be",
      "am"
     ],
     "a": 0,
     "ex": "I wish I could ～＝〜できたらいいのに。wish のあとは過去形（仮定法）。"
    },
    {
     "t": "mc",
     "en": "Who is the woman (   ) a red hat over there?",
     "q": "(   ) に入る語句は？",
     "ch": [
      "wearing",
      "wears",
      "wore",
      "is wearing"
     ],
     "a": 0,
     "ex": "名詞 the woman を後ろから説明する現在分詞 wearing（〜を身につけている）。"
    },
    {
     "t": "mc",
     "en": "This is a temple (   ) about 500 years ago.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "built",
      "building",
      "builds",
      "to build"
     ],
     "a": 0,
     "ex": "「建てられた寺」→ 名詞を後ろから説明する過去分詞 built。"
    },
    {
     "t": "mc",
     "en": "My mother (   ) me clean my room every Sunday.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "makes",
      "tells",
      "wants",
      "is asking"
     ],
     "a": 0,
     "ex": "make 人 原形＝（人）に〜させる。tell / want / ask は 人 のあとに to が必要。"
    },
    {
     "t": "mc",
     "en": "I helped my father (   ) the car.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "wash",
      "washed",
      "washes",
      "to washing"
     ],
     "a": 0,
     "ex": "help 人 原形＝（人）が〜するのを手伝う。"
    },
    {
     "t": "mc",
     "en": "This movie was (   ) than the one I saw last week.",
     "q": "(   ) に入る語句は？",
     "ch": [
      "more interesting",
      "the most interesting",
      "interesting",
      "as interesting"
     ],
     "a": 0,
     "ex": "than（〜より）があるので比較級。interesting は長い語なので more をつける。"
    },
    {
     "t": "mc",
     "en": "I like summer the (   ) of all the seasons.",
     "q": "(   ) に入る語は？",
     "ch": [
      "best",
      "better",
      "good",
      "well"
     ],
     "a": 0,
     "ex": "like ～ the best of all …＝…の中で〜がいちばん好き。of all が最上級の目印。"
    },
    {
     "t": "mc",
     "en": "My friends (   ) me Taku.",
     "q": "(   ) に入る語は？",
     "ch": [
      "call",
      "say",
      "speak",
      "talk"
     ],
     "a": 0,
     "ex": "call 人 名前＝（人）を〜と呼ぶ。say / speak / talk はこの形にできない。"
    },
    {
     "t": "mc",
     "en": "This song always makes (   ) happy.",
     "q": "(   ) に入る語は？",
     "ch": [
      "me",
      "I",
      "my",
      "mine"
     ],
     "a": 0,
     "ex": "make 人 形容詞。動詞のあとの「人」は目的格 me。"
    },
    {
     "t": "mc",
     "en": "I was so tired (   ) I went to bed early.",
     "q": "(   ) に入る語は？",
     "ch": [
      "that",
      "because",
      "but",
      "if"
     ],
     "a": 0,
     "ex": "so ～ that …＝とても〜なので…。"
    },
    {
     "t": "mc",
     "en": "He is old (   ) to drive a car.",
     "q": "(   ) に入る語は？",
     "ch": [
      "enough",
      "too",
      "very",
      "more"
     ],
     "a": 0,
     "ex": "形容詞＋enough to ～＝〜するのに十分…。enough は形容詞のうしろに置く。"
    },
    {
     "t": "mc",
     "en": "Do you know (   ) the next bus will come?",
     "q": "(   ) に入る語は？",
     "ch": [
      "when",
      "who",
      "what",
      "which"
     ],
     "a": 0,
     "ex": "間接疑問。when the next bus will come＝次のバスがいつ来るか。"
    },
    {
     "t": "mc",
     "en": "Could you tell me which bus (   ) take?",
     "q": "(   ) に入る語句は？",
     "ch": [
      "I should",
      "should I",
      "do I have",
      "I am"
     ],
     "a": 0,
     "ex": "間接疑問は平叙文の語順（主語＋助動詞＋動詞）。which bus I should take。"
    },
    {
     "t": "mc",
     "en": "You are from Canada, (   ) you?",
     "q": "(   ) に入る語は？",
     "ch": [
      "aren't",
      "don't",
      "isn't",
      "didn't"
     ],
     "a": 0,
     "ex": "付加疑問。You are ～ の肯定文 → 否定の aren't you?。"
    },
    {
     "t": "mc",
     "en": "(   ) fast he runs!",
     "q": "(   ) に入る語は？",
     "ch": [
      "How",
      "What",
      "Why",
      "Which"
     ],
     "a": 0,
     "ex": "感嘆文 How＋形容詞・副詞＋主語＋動詞!　名詞がないので What ではない。"
    },
    {
     "t": "mc",
     "en": "Kyoto is one of the oldest (   ) in Japan.",
     "q": "(   ) に入る語は？",
     "ch": [
      "cities",
      "city",
      "city's",
      "citys"
     ],
     "a": 0,
     "ex": "one of the＋最上級＋複数名詞＝最も〜な…の1つ。city の複数形は cities。"
    },
    {
     "t": "mc",
     "en": "Hurry up, (   ) you will miss the train.",
     "q": "(   ) に入る語は？",
     "ch": [
      "or",
      "and",
      "so",
      "but"
     ],
     "a": 0,
     "ex": "命令文, or …＝〜しなさい、さもないと…。and だと「そうすれば」で意味が合わない。"
    },
    {
     "t": "mc",
     "en": "Have you finished (   ) the letter?",
     "q": "(   ) に入る語句は？",
     "ch": [
      "writing",
      "to write",
      "wrote",
      "write"
     ],
     "a": 0,
     "ex": "finish のあとは動名詞 ～ing。finish to ～ とは言わない。"
    },
    {
     "t": "mc",
     "en": "Each of the students (   ) a tablet.",
     "q": "(   ) に入る語は？",
     "ch": [
      "has",
      "have",
      "are",
      "having"
     ],
     "a": 0,
     "ex": "each（それぞれ）は単数あつかい → has。students につられない。"
    },
    {
     "t": "mc",
     "en": "Mr. Brown has taught English at this school (   ) ten years.",
     "q": "(   ) に入る語は？",
     "ch": [
      "for",
      "since",
      "from",
      "during"
     ],
     "a": 0,
     "ex": "現在完了＋for＋期間＝〜の間ずっと。since は始まった時点（since 2015 など）に使う。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "A: Excuse me. Where is the nearest bus stop? B: (   )",
     "q": "【大問2】場所をたずねる問い",
     "ch": [
      "It's in front of the bank.",
      "It takes ten minutes by bus.",
      "Yes, I take it every day.",
      "I stopped it yesterday."
     ],
     "a": 0,
     "ex": "Where（どこ）には場所で答える。in front of ～＝〜の前に。"
    },
    {
     "t": "mc",
     "en": "A: I can't find my English notebook. B: (   ) A: Oh, here it is! Thanks.",
     "q": "【3級・大問2】会話に合う応答は？",
     "ch": [
      "Did you look in your bag?",
      "When is the English test?",
      "I don't like English.",
      "You can buy a new one tomorrow."
     ],
     "a": 0,
     "ex": "(   )のあとで「あった！ありがとう」と言っている → さがす場所を教えるひとことが入る。"
    },
    {
     "t": "mc",
     "en": "A: Mom, may I go to Ryo's house after dinner? B: (   ) It's too late.",
     "q": "【3級・大問2】会話に合う応答は？",
     "ch": [
      "No, you may not.",
      "Yes, of course.",
      "Sure. Have fun there.",
      "He is fine."
     ],
     "a": 0,
     "ex": "うしろの It's too late.（おそすぎる）が根拠 → 許可しない No, you may not.。"
    },
    {
     "t": "mc",
     "en": "A: What time shall we meet tomorrow? B: (   )",
     "q": "【3級・聞く/話す】自然な応答は？",
     "ch": [
      "How about ten thirty?",
      "At the station, please.",
      "For two hours.",
      "Yes, let's."
     ],
     "a": 0,
     "ex": "What time（何時）には時刻で答える。How about ～?＝〜はどう？"
    },
    {
     "t": "mc",
     "en": "A: How do you come to school? B: (   )",
     "q": "【3級・聞く/話す】手段をたずねる応答は？",
     "ch": [
      "I walk with my sister.",
      "It takes about fifteen minutes.",
      "At eight o'clock.",
      "Because it's near."
     ],
     "a": 0,
     "ex": "How（どうやって）には方法で答える。時間の長さ（How long）や時刻（What time）と区別する。"
    },
    {
     "t": "mc",
     "en": "A: Would you like something to drink? B: (   )",
     "q": "【3級・聞く/話す】自然な応答は？",
     "ch": [
      "Orange juice, please.",
      "It was delicious.",
      "Help yourself to the cake.",
      "I made it yesterday."
     ],
     "a": 0,
     "ex": "飲み物をすすめられたら、ほしい物＋please で答える。"
    },
    {
     "t": "mc",
     "en": "A: I'm going to have a tennis match tomorrow. B: (   )",
     "q": "【3級・聞く/話す】自然な応答は？",
     "ch": [
      "Good luck! Do your best.",
      "That's too bad. Take a rest.",
      "You're welcome.",
      "Nice to meet you."
     ],
     "a": 0,
     "ex": "これから試合がある相手には Good luck!（がんばって）。"
    },
    {
     "t": "mc",
     "q": "【3級・聞く】A: Mom, I'm hungry. Is dinner ready? B: Not yet. It'll be ready in ten minutes. Can you set the table? A: OK. 質問: What will A do next?",
     "ch": [
      "Get the table ready.",
      "Cook dinner for the family.",
      "Eat a snack.",
      "Go to bed."
     ],
     "a": 0,
     "ex": "Can you set the table? に OK と答えている。set the table＝食卓の用意をする。"
    },
    {
     "t": "mc",
     "q": "【3級・聞く】A: How much are these apples? B: They're 100 yen each, but you can get three for 250 yen. A: Then I'll take six. 質問: How much will A pay?",
     "ch": [
      "Five hundred yen.",
      "Six hundred yen.",
      "Three hundred yen.",
      "One thousand yen."
     ],
     "a": 0,
     "ex": "3個で250円 → 6個なら 250×2＝500円（five hundred yen）。1個100円で計算した six hundred yen にひっかからない。"
    },
    {
     "t": "mc",
     "q": "【3級・聞く】A: Lisa, are you coming to the club meeting today? B: I can't. I have to go to the dentist at four. A: OK. I'll tell you about it tomorrow. 質問: Why can't Lisa go to the meeting?",
     "ch": [
      "She has to see a dentist.",
      "She has to do her homework.",
      "She is sick in bed.",
      "She forgot about it."
     ],
     "a": 0,
     "ex": "I have to go to the dentist から。go to the dentist＝歯医者にみてもらう（see a dentist）。"
    },
    {
     "t": "mc",
     "q": "【3級・読む】掲示: BOOK SALE / Saturday, June 8, 10 a.m. - 3 p.m. / Midori Park / All books are 100 yen. / If it rains, the sale will be held in the city gym. 質問: Where will the sale be on a rainy day?",
     "ch": [
      "At the gym.",
      "At the park.",
      "At the library.",
      "At the school."
     ],
     "a": 0,
     "ex": "If it rains（雨なら）のあとを読む。晴れなら公園、雨なら体育館。"
    },
    {
     "t": "mc",
     "q": "【3級・読む】Eメール（Emma → Saki）: I'm sorry, but I can't go shopping with you tomorrow. My grandmother is coming to visit us. How about next Sunday? 質問: Why can't Emma go shopping tomorrow?",
     "ch": [
      "A family member will visit her home.",
      "She has to study for a test at school.",
      "She doesn't have enough money.",
      "The shop will be closed."
     ],
     "a": 0,
     "ex": "My grandmother is coming to visit us から。grandmother を a family member と言いかえている。"
    },
    {
     "t": "mc",
     "q": "【3級・読む】掲示: SCHOOL LIBRARY NEWS / This month's theme: Animals / Read five books and get a bookmark. / Ask Mr. Kato for a card. 質問: What do students need to do to get a bookmark?",
     "ch": [
      "Finish five books.",
      "Write a card to Mr. Kato.",
      "Buy an animal book.",
      "Come to the library five times."
     ],
     "a": 0,
     "ex": "Read five books and get a bookmark から。read を finish（読み終える）と言いかえている。"
    },
    {
     "t": "mc",
     "q": "【3級・読む】メモ: Ken, I'm going to the supermarket. Please take the dog for a walk before it gets dark. There are cookies on the table. - Dad 質問: What does Ken's father ask him to do?",
     "ch": [
      "Walk the dog.",
      "Go to the supermarket.",
      "Bake some cookies.",
      "Clean the table."
     ],
     "a": 0,
     "ex": "Please ～ の文がお願い。take the dog for a walk＝walk the dog（犬を散歩させる）。"
    },
    {
     "t": "mc",
     "q": "【3級・書く】QUESTION: What do you want to do this winter? 答えの書き出しとして正しいのは？",
     "ch": [
      "I want to go skiing.",
      "Yes, I do. I have two reasons.",
      "I want go to skiing.",
      "I'm wanting ski this winter."
     ],
     "a": 0,
     "ex": "What の質問には Yes/No で答えない。I want to ＋動詞の原形 で、したいことを書く。"
    },
    {
     "t": "mc",
     "en": "I like reading books. (   ), I often go to the library.",
     "q": "【3級・書く】結果を続けるつなぎ言葉は？",
     "ch": [
      "So",
      "Because",
      "But",
      "Or"
     ],
     "a": 0,
     "ex": "本が好き → だから図書館によく行く。結果を続けるのは So（だから）。"
    },
    {
     "t": "mc",
     "q": "【3級・話す】面接官: Please look at the picture. How many people are sitting on the bench?（絵: ベンチに女の人が2人すわっている）答え方は？",
     "ch": [
      "Two people are.",
      "They are sitting on it.",
      "Yes, they are.",
      "It is a bench."
     ],
     "a": 0,
     "ex": "How many（何人）には数で答える。Two people are (sitting on the bench). のように主語＋be動詞で。"
    },
    {
     "t": "mc",
     "q": "【3級・話す】面接官: Where would you like to go next summer? 自然な答えは？",
     "ch": [
      "I'd like to go to Okinawa.",
      "I went to Okinawa last summer.",
      "Yes, I would.",
      "I like summer very much."
     ],
     "a": 0,
     "ex": "Where would you like to ～? には I'd like to ～ で行きたい場所を答える。過去形で答えない。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "A: How long have you lived in this town? B: (   )",
     "q": "応答として自然なのは？",
     "ch": [
      "Since I was five.",
      "Next April.",
      "By bus and then by train.",
      "Yes, I have."
     ],
     "a": 0,
     "ex": "How long＋現在完了（どのくらいの間）には Since ～ / For ～ で答える。"
    },
    {
     "t": "mc",
     "en": "A: May I take your order? B: (   )",
     "q": "レストランでの応答として自然なのは？",
     "ch": [
      "I'll have the curry and rice.",
      "It was delicious.",
      "Sure. Here you are.",
      "No, I can't cook."
     ],
     "a": 0,
     "ex": "May I take your order?（ご注文は？）には I'll have ～ で注文する。"
    },
    {
     "t": "mc",
     "en": "A: What day of the week is it today? B: (   )",
     "q": "応答として最も適切なものは？",
     "ch": [
      "It's Friday.",
      "It's October 12.",
      "It's ten thirty now.",
      "It's cloudy."
     ],
     "a": 0,
     "ex": "What day of the week は曜日。日付（What's the date）や時刻（What time）と区別する。"
    },
    {
     "t": "mc",
     "en": "A: Shall we have lunch at the park? B: (   )",
     "q": "応答として最も適切なものは？",
     "ch": [
      "Yes, let's.",
      "Yes, I do.",
      "No, I wasn't.",
      "It's mine."
     ],
     "a": 0,
     "ex": "Shall we ～?（〜しましょうか）には Yes, let's. で答える。"
    },
    {
     "t": "mc",
     "en": "A: I left my textbook at home. B: (   )",
     "q": "応答として自然なのは？",
     "ch": [
      "You can share mine.",
      "I'm glad to hear that.",
      "Yes, please.",
      "See you tomorrow."
     ],
     "a": 0,
     "ex": "教科書を忘れた相手に「わたしのを一緒に使っていいよ」と助ける。share＝いっしょに使う。"
    },
    {
     "t": "mc",
     "q": "英文: Yuki's family has a dog named Coco. Yuki walks Coco in the morning, and her brother walks him in the evening. 質問: Who walks Coco in the evening?",
     "ch": [
      "Yuki's brother.",
      "Yuki.",
      "Yuki's grandfather.",
      "Yuki's friend."
     ],
     "a": 0,
     "ex": "and のあと her brother walks him in the evening から。朝は Yuki、夕方は兄（弟）。"
    },
    {
     "t": "mc",
     "q": "会話: A: Is this your first visit to Japan? B: No, this is my third time. I came here in 2019 and 2022. 質問: How many times has B been to Japan?",
     "ch": [
      "Three times.",
      "Only one time.",
      "Twice.",
      "Five times."
     ],
     "a": 0,
     "ex": "this is my third time＝今回が3回目 → three times。"
    },
    {
     "t": "mc",
     "q": "英文: Ryo usually goes to school by bike, but today he took the bus because it was raining hard. 質問: How did Ryo go to school today?",
     "ch": [
      "By bus.",
      "By bike.",
      "On foot.",
      "By car."
     ],
     "a": 0,
     "ex": "but today のあとが今日のこと。usually（ふだん）の by bike とまちがえない。"
    },
    {
     "t": "mc",
     "q": "英文: Our school has a chorus contest every November. Last year, Class 3-B won first prize. They practiced every morning for a month. 質問: What did Class 3-B do to win?",
     "ch": [
      "They practiced a lot.",
      "They sang in English.",
      "They bought new uniforms.",
      "They changed teachers."
     ],
     "a": 0,
     "ex": "practiced every morning for a month（1か月毎朝練習した）＝たくさん練習した。"
    },
    {
     "t": "mc",
     "q": "会話: A: Can you come to my house at three? B: Sorry, I have a swimming lesson until four. Is five OK? A: Sure. 質問: What time will B visit A's house?",
     "ch": [
      "At five.",
      "At three.",
      "At four.",
      "At six."
     ],
     "a": 0,
     "ex": "Is five OK? に Sure. と答えている → 5時。3時は最初の案、4時はレッスンが終わる時刻。"
    },
    {
     "t": "mc",
     "en": "My father is a (   ). He flies planes all over the world.",
     "q": "(   ) に入る語は？",
     "ch": [
      "pilot",
      "dentist",
      "farmer",
      "singer"
     ],
     "a": 0,
     "ex": "pilot＝パイロット。飛行機を操縦する（fly planes）が根拠。"
    },
    {
     "t": "mc",
     "en": "It's very hot in this room. Could you (   ) the window?",
     "q": "(   ) に入る語は？",
     "ch": [
      "open",
      "break",
      "draw",
      "wear"
     ],
     "a": 0,
     "ex": "open＝開ける。部屋が暑いので窓を開けてほしい。"
    },
    {
     "t": "mc",
     "en": "I (   ) up at six every morning to walk my dog.",
     "q": "(   ) に入る語は？",
     "ch": [
      "get",
      "go",
      "sit",
      "look"
     ],
     "a": 0,
     "ex": "get up＝起きる。look up は『見上げる・調べる』。"
    },
    {
     "t": "mc",
     "en": "Mr. Tanaka is (   ) by all his students because he is kind and funny.",
     "q": "(   ) に入る語は？",
     "ch": [
      "loved",
      "loving",
      "loves",
      "love"
     ],
     "a": 0,
     "ex": "be＋過去分詞＋by ～＝〜に…される（受け身）。is loved by ～＝〜に愛されている。"
    },
    {
     "t": "mc",
     "en": "My room is as (   ) as my brother's.",
     "q": "(   ) に入る語は？",
     "ch": [
      "big",
      "bigger",
      "biggest",
      "more big"
     ],
     "a": 0,
     "ex": "as ～ as …＝…と同じくらい〜。as と as の間は形容詞のもとの形。"
    },
    {
     "t": "mc",
     "en": "「私はその知らせを聞いて驚いた。」 I ( ① surprised ② to ③ was ④ the news ⑤ hear ).",
     "q": "並べかえて正しい文にしたとき、2番目と4番目にくる語の組み合わせは？",
     "ch": [
      "①－⑤",
      "③－②",
      "①－④",
      "②－⑤"
     ],
     "a": 0,
     "ex": "was surprised to hear the news（③①②⑤④）。be surprised to ＋原形＝〜して驚く。"
    },
    {
     "t": "mc",
     "en": "「向こうで走っている少年はケンです。」 The ( ① running ② boy ③ over ④ there ⑤ is ) Ken.",
     "q": "並べかえて正しい文にしたとき、2番目と4番目にくる語の組み合わせは？",
     "ch": [
      "①－④",
      "②－③",
      "①－⑤",
      "③－⑤"
     ],
     "a": 0,
     "ex": "boy running over there is（②①③④⑤）。現在分詞が後ろから名詞を説明。"
    },
    {
     "t": "mc",
     "en": "「私は一度も外国に行ったことがありません。」 I ( ① been ② have ③ to ④ never ⑤ a foreign country ).",
     "q": "並べかえて正しい文にしたとき、2番目と4番目にくる語の組み合わせは？",
     "ch": [
      "④－③",
      "②－①",
      "①－③",
      "④－⑤"
     ],
     "a": 0,
     "ex": "have never been to a foreign country（②④①③⑤）。have never been to ～＝一度も〜に行ったことがない。"
    }
   ]
  },
  "4": {
   "vocab": [
    {
     "t": "mc",
     "q": "「〜を説明する」は？",
     "ch": [
      "explain",
      "exercise",
      "exchange",
      "excuse"
     ],
     "a": 0,
     "ex": "explain＝説明する。"
    },
    {
     "t": "mc",
     "q": "「危険な」は？",
     "ch": [
      "dangerous",
      "delicious",
      "comfortable",
      "different"
     ],
     "a": 0,
     "ex": "dangerous＝危険な。delicious＝おいしい。"
    },
    {
     "t": "mc",
     "q": "「（値段が）高い・高価な」は？",
     "ch": [
      "expensive",
      "interesting",
      "exciting",
      "excellent"
     ],
     "a": 0,
     "ex": "expensive＝高価な。反対は cheap（安い）。"
    },
    {
     "t": "mc",
     "q": "「〜を覚えている・思い出す」は？",
     "ch": [
      "remember",
      "understand",
      "introduce",
      "practice"
     ],
     "a": 0,
     "ex": "remember＝覚えている。反対は forget（忘れる）。"
    },
    {
     "t": "mc",
     "q": "「注意深い」は？",
     "ch": [
      "careful",
      "beautiful",
      "wonderful",
      "colorful"
     ],
     "a": 0,
     "ex": "careful＝注意深い。Be careful.＝気をつけて。"
    },
    {
     "t": "mc",
     "q": "「突然」は？",
     "ch": [
      "suddenly",
      "carefully",
      "slowly",
      "usually"
     ],
     "a": 0,
     "ex": "suddenly＝突然。slowly＝ゆっくり。"
    },
    {
     "t": "mc",
     "q": "「〜を貸す」は？",
     "ch": [
      "lend",
      "borrow",
      "spend",
      "send"
     ],
     "a": 0,
     "ex": "lend＝貸す。borrow＝借りる。逆にしないように。"
    },
    {
     "t": "mc",
     "q": "「旅行する」は？",
     "ch": [
      "travel",
      "practice",
      "collect",
      "answer"
     ],
     "a": 0,
     "ex": "travel＝旅行する。travel to＝〜へ旅行する。"
    },
    {
     "t": "mc",
     "q": "「むずかしい」は？",
     "ch": [
      "difficult",
      "delicious",
      "comfortable",
      "favorite"
     ],
     "a": 0,
     "ex": "difficult＝むずかしい。反対は easy。"
    },
    {
     "t": "mc",
     "q": "「人気のある」は？",
     "ch": [
      "popular",
      "possible",
      "beautiful",
      "special"
     ],
     "a": 0,
     "ex": "popular＝人気のある。be popular among＝〜の間で人気がある。"
    },
    {
     "t": "mc",
     "q": "「〜を信じる」は？",
     "ch": [
      "believe",
      "continue",
      "become",
      "belong"
     ],
     "a": 0,
     "ex": "believe＝信じる。become＝〜になる。"
    },
    {
     "t": "mc",
     "q": "「大切な・重要な」は？",
     "ch": [
      "important",
      "interesting",
      "international",
      "impossible"
     ],
     "a": 0,
     "ex": "important＝大切な・重要な。"
    },
    {
     "t": "mc",
     "q": "「〜に登る」は？",
     "ch": [
      "climb",
      "cross",
      "clean",
      "change"
     ],
     "a": 0,
     "ex": "climb＝登る。climb a mountain＝山に登る。"
    },
    {
     "t": "mc",
     "q": "「病気の」は？",
     "ch": [
      "sick",
      "safe",
      "sure",
      "sweet"
     ],
     "a": 0,
     "ex": "sick＝病気の。be sick in bed＝病気でねている。"
    },
    {
     "t": "mc",
     "q": "「強い」は？",
     "ch": [
      "strong",
      "strange",
      "straight",
      "simple"
     ],
     "a": 0,
     "ex": "strong＝強い。strange＝奇妙な。"
    },
    {
     "t": "mc",
     "q": "「〜を集める」は？",
     "ch": [
      "collect",
      "connect",
      "complete",
      "continue"
     ],
     "a": 0,
     "ex": "collect＝集める。collect stamps＝切手を集める。"
    },
    {
     "t": "mc",
     "q": "「心配する」は？",
     "ch": [
      "worry",
      "hurry",
      "carry",
      "finish"
     ],
     "a": 0,
     "ex": "worry＝心配する。Don't worry.＝心配しないで。"
    },
    {
     "t": "mc",
     "q": "「〜を持ってくる」は？",
     "ch": [
      "bring",
      "build",
      "break",
      "borrow"
     ],
     "a": 0,
     "ex": "bring＝持ってくる。過去形は brought。"
    },
    {
     "t": "mc",
     "q": "「つかれた」は？",
     "ch": [
      "tired",
      "tidy",
      "thirsty",
      "sleepy"
     ],
     "a": 0,
     "ex": "tired＝つかれた。sleepy＝ねむい。"
    },
    {
     "t": "mc",
     "q": "「外国の」は？",
     "ch": [
      "foreign",
      "favorite",
      "friendly",
      "famous"
     ],
     "a": 0,
     "ex": "foreign＝外国の。a foreign country＝外国。"
    },
    {
     "t": "fill",
     "q": "「（夏休みなどの）休暇」を英語で（v で始まる）。",
     "a": "vacation",
     "ex": "vacation＝休暇。summer vacation＝夏休み。"
    },
    {
     "t": "fill",
     "q": "「歴史」を英語で（h で始まる）。",
     "a": "history",
     "ex": "history＝歴史。"
    },
    {
     "t": "fill",
     "q": "「文化」を英語で（c で始まる）。",
     "a": "culture",
     "ex": "culture＝文化。Japanese culture＝日本の文化。"
    },
    {
     "t": "fill",
     "q": "「言語・ことば」を英語で（l で始まる）。",
     "a": "language",
     "ex": "language＝言語。a foreign language＝外国語。"
    },
    {
     "t": "fill",
     "q": "「理由」を英語で（r で始まる）。",
     "a": "reason",
     "ex": "reason＝理由。"
    },
    {
     "t": "fill",
     "q": "「趣味」を英語で（h で始まる）。",
     "a": "hobby",
     "ex": "hobby＝趣味。複数形は hobbies。"
    },
    {
     "t": "fill",
     "q": "「美しい」を英語で（b で始まる）。",
     "a": "beautiful",
     "ex": "beautiful＝美しい。つづりに注意（beau-）。"
    },
    {
     "t": "fill",
     "q": "「質問」を英語で（q で始まる）。",
     "a": "question",
     "ex": "question＝質問。answer＝答え。"
    },
    {
     "t": "fill",
     "q": "「きのう」を英語で（y で始まる）。",
     "a": "yesterday",
     "ex": "yesterday＝きのう。過去形といっしょに使う。"
    },
    {
     "t": "fill",
     "q": "「野菜」を英語で（v で始まる）。",
     "a": "vegetable",
     "ac": [
      "vegetables"
     ],
     "ex": "vegetable＝野菜。ふつう複数形 vegetables で使う。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "My brother (   ) his room yesterday afternoon.",
     "q": "(   ) に入る語は？",
     "ch": [
      "cleaned",
      "cleans",
      "will clean",
      "is cleaning"
     ],
     "a": 0,
     "ex": "yesterday afternoon（きのうの午後）→ 過去形 cleaned。"
    },
    {
     "t": "mc",
     "en": "Yumi (   ) dinner when the phone rang.",
     "q": "(   ) に入る語は？",
     "ch": [
      "was cooking",
      "is going to cook",
      "cooks",
      "cook"
     ],
     "a": 0,
     "ex": "when the phone rang（電話が鳴ったとき）→ 過去進行形 was cooking。"
    },
    {
     "t": "mc",
     "en": "We (   ) a math test next Friday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "will have",
      "had",
      "were having",
      "have had"
     ],
     "a": 0,
     "ex": "next Friday（未来）→ will＋原形。"
    },
    {
     "t": "mc",
     "en": "Are you (   ) to join the tennis club next year?",
     "q": "(   ) に入る語は？",
     "ch": [
      "going",
      "to go",
      "will go",
      "goes"
     ],
     "a": 0,
     "ex": "be going to＋原形の疑問文。Are you going to ～?。"
    },
    {
     "t": "mc",
     "en": "Ken is the (   ) runner of all the boys on our team.",
     "q": "(   ) に入る語は？",
     "ch": [
      "fastest",
      "faster",
      "more fast",
      "fast"
     ],
     "a": 0,
     "ex": "the ～ of all（全員の中で）→ 最上級 fastest。"
    },
    {
     "t": "mc",
     "en": "This camera is (   ) expensive than mine.",
     "q": "(   ) に入る語は？",
     "ch": [
      "more",
      "much",
      "most",
      "better"
     ],
     "a": 0,
     "ex": "expensive は長い語なので more expensive than。"
    },
    {
     "t": "mc",
     "en": "English is as (   ) as math for me.",
     "q": "(   ) に入る語は？",
     "ch": [
      "important",
      "more important",
      "most important",
      "importanter"
     ],
     "a": 0,
     "ex": "as＋原級＋as。形は変えない。"
    },
    {
     "t": "mc",
     "en": "I have a lot of homework (   ) today.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to do",
      "do",
      "did",
      "am doing"
     ],
     "a": 0,
     "ex": "homework to do＝するべき宿題。名詞を説明する to＋原形。"
    },
    {
     "t": "mc",
     "en": "My hobby is (   ) pictures of birds.",
     "q": "(   ) に入る語は？",
     "ch": [
      "taking",
      "take",
      "taken",
      "to taking"
     ],
     "a": 0,
     "ex": "「〜すること」を表す動名詞 taking。"
    },
    {
     "t": "mc",
     "en": "He stopped (   ) and looked at me.",
     "q": "(   ) に入る語は？",
     "ch": [
      "talking",
      "talk",
      "talks",
      "is talking"
     ],
     "a": 0,
     "ex": "stop ～ing＝〜するのをやめる。"
    },
    {
     "t": "mc",
     "en": "Kana hopes (   ) abroad in the future.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to study",
      "studying",
      "is studying",
      "studied"
     ],
     "a": 0,
     "ex": "hope to＋原形＝〜することを望む。hope のあとは ～ing にしない。"
    },
    {
     "t": "mc",
     "en": "Wash your hands (   ) you eat lunch.",
     "q": "(   ) に入る語は？",
     "ch": [
      "before",
      "during",
      "between",
      "than"
     ],
     "a": 0,
     "ex": "before＋文＝〜する前に。during のあとは名詞。"
    },
    {
     "t": "mc",
     "en": "(   ) there any students in the classroom now?",
     "q": "(   ) に入る語は？",
     "ch": [
      "Are",
      "Is",
      "Does",
      "Were"
     ],
     "a": 0,
     "ex": "students（複数）＋now（現在）→ Are there ～?。"
    },
    {
     "t": "mc",
     "en": "The sign says \"No swimming.\" You (   ) swim in this river.",
     "q": "(   ) に入る語は？",
     "ch": [
      "must not",
      "don't have to",
      "have to",
      "will"
     ],
     "a": 0,
     "ex": "No swimming（遊泳禁止）の掲示 → must not＝〜してはいけない。don't have to は「〜しなくてよい」。"
    },
    {
     "t": "mc",
     "en": "A: (   ) I use your dictionary? B: Sure. Here you are.",
     "q": "(   ) に入る語は？",
     "ch": [
      "May",
      "Will",
      "Am",
      "Do"
     ],
     "a": 0,
     "ex": "May I ～?＝〜してもいいですか（許可）。"
    },
    {
     "t": "mc",
     "en": "Mr. Hill teaches (   ) English.",
     "q": "(   ) に入る語は？",
     "ch": [
      "us",
      "we",
      "our",
      "ours"
     ],
     "a": 0,
     "ex": "teach 人 物。人は目的格 us。"
    },
    {
     "t": "mc",
     "en": "Her name is Akiko. We (   ) her Aki.",
     "q": "(   ) に入る語は？",
     "ch": [
      "call",
      "say",
      "speak",
      "talk"
     ],
     "a": 0,
     "ex": "call A B＝A を B と呼ぶ。"
    },
    {
     "t": "mc",
     "en": "This song makes me (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "happy",
      "happily",
      "happiness",
      "be happily"
     ],
     "a": 0,
     "ex": "make 人＋形容詞＝人を〜にする。"
    },
    {
     "t": "mc",
     "en": "A: Whose notebook is this? B: It's (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "hers",
      "her",
      "she",
      "herself"
     ],
     "a": 0,
     "ex": "hers＝彼女のもの。うしろに名詞がないので her は使えない。"
    },
    {
     "t": "mc",
     "en": "How (   ) books do you have in your room?",
     "q": "(   ) に入る語は？",
     "ch": [
      "many",
      "much",
      "long",
      "often"
     ],
     "a": 0,
     "ex": "books（数えられる名詞の複数形）→ How many。"
    },
    {
     "t": "mc",
     "en": "My sister (   ) English every day, so she speaks it well.",
     "q": "(   ) に入る語は？",
     "ch": [
      "studies",
      "study",
      "studying",
      "is study"
     ],
     "a": 0,
     "ex": "every day（習慣）＋三人称単数 → studies。"
    },
    {
     "t": "mc",
     "en": "What (   ) you doing when I called you?",
     "q": "(   ) に入る語は？",
     "ch": [
      "were",
      "was",
      "did",
      "would"
     ],
     "a": 0,
     "ex": "主語 you の過去進行形 → were you doing。"
    },
    {
     "t": "mc",
     "en": "(   ) a nice bike! Is it new?",
     "q": "(   ) に入る語は？",
     "ch": [
      "What",
      "How",
      "Which",
      "Whose"
     ],
     "a": 0,
     "ex": "What a＋形容詞＋名詞!＝なんて〜な…だろう。How のあとは形容詞だけ。"
    },
    {
     "t": "mc",
     "en": "Don't (   ) late for school tomorrow.",
     "q": "(   ) に入る語は？",
     "ch": [
      "be",
      "are",
      "is",
      "being"
     ],
     "a": 0,
     "ex": "Don't のうしろは原形。be 動詞の原形は be。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "It was very cold, so I (   ) on my coat before I went out.",
     "q": "【4級・大問1】(   ) に合う語は？",
     "ch": [
      "put",
      "took",
      "made",
      "gave"
     ],
     "a": 0,
     "ex": "put on＝（服を）着る。put は過去形も put。"
    },
    {
     "t": "mc",
     "en": "My grandfather (   ) care of his garden every morning.",
     "q": "【4級・大問1】(   ) に合う語は？",
     "ch": [
      "takes",
      "makes",
      "gets",
      "brings"
     ],
     "a": 0,
     "ex": "take care of＝〜の世話をする。"
    },
    {
     "t": "mc",
     "en": "Emi is very good at math. She helped me (   ) my homework.",
     "q": "【4級・大問1】(   ) に合う語は？",
     "ch": [
      "with",
      "about",
      "at",
      "from"
     ],
     "a": 0,
     "ex": "help 人 with ～＝人の〜を手伝う。"
    },
    {
     "t": "mc",
     "en": "A: Whose umbrella is this? B: (   ) I left it here this morning.",
     "q": "【4級・大問2】持ち主をたずねる",
     "ch": [
      "It's mine.",
      "It's rainy today.",
      "Yes, it is.",
      "No, thank you."
     ],
     "a": 0,
     "ex": "Whose ～? には「だれのものか」で答える。mine＝わたしのもの。"
    },
    {
     "t": "mc",
     "en": "A: How long does it take from here to the station? B: (   )",
     "q": "【4級・大問2】かかる時間をたずねる",
     "ch": [
      "About ten minutes on foot.",
      "It's three hundred yen by bus.",
      "At ten thirty in the morning.",
      "I took the train yesterday."
     ],
     "a": 0,
     "ex": "How long does it take? には「かかる時間」で答える。"
    },
    {
     "t": "mc",
     "en": "A: Can I try on this jacket? B: (   )",
     "q": "【4級・大問2】店での応答",
     "ch": [
      "Of course. Go ahead.",
      "Yes, I tried it yesterday.",
      "No, it's my favorite color.",
      "You're welcome. See you again."
     ],
     "a": 0,
     "ex": "Can I ～?（〜してもいいですか）には Of course. / Sure. で答える。"
    },
    {
     "t": "mc",
     "q": "【4級・大問3】語を正しく並べた文は？ ( tallest / in / Ken / the / our class / is / boy )",
     "ch": [
      "Ken is the tallest boy in our class.",
      "Ken is tallest the boy in our class.",
      "Ken the tallest is boy in our class.",
      "Is Ken the boy tallest in our class."
     ],
     "a": 0,
     "ex": "主語＋be＋the＋最上級＋名詞＋in ～ の順。"
    },
    {
     "t": "mc",
     "q": "【4級・大問3】語を正しく並べた文は？ ( going / Kyoto / are / next month / to / we / visit )",
     "ch": [
      "We are going to visit Kyoto next month.",
      "We are going visit to Kyoto next month.",
      "We going are to visit Kyoto next month.",
      "Are we to going visit Kyoto next month."
     ],
     "a": 0,
     "ex": "be going to＋原形。are going to visit の順。"
    },
    {
     "t": "mc",
     "q": "【4級・大問3】語を正しく並べた文は？ ( a / me / watch / my uncle / nice / gave )",
     "ch": [
      "My uncle gave me a nice watch.",
      "My uncle gave a nice watch me.",
      "My uncle me gave a nice watch.",
      "Gave my uncle me a nice watch."
     ],
     "a": 0,
     "ex": "give 人 物 の順（人が先）。"
    },
    {
     "t": "mc",
     "q": "【4級・読む】掲示: TENNIS CLUB / We practice on Mondays, Wednesdays and Fridays after school. / New members are welcome! / Come to the tennis court at 4:00. 質問: How many days a week does the club practice?",
     "ch": [
      "Three.",
      "Two.",
      "Five.",
      "Every day."
     ],
     "a": 0,
     "ex": "月・水・金の3日。曜日を数える。"
    },
    {
     "t": "mc",
     "q": "【4級・読む】Eメール: Hi Lisa, I got two tickets for the baseball game on Sunday. My brother can't go because he has a cold. Do you want to come with me? — Kenta 質問: Why can't Kenta's brother go to the game?",
     "ch": [
      "He is sick.",
      "He has a lot of homework.",
      "He doesn't like baseball.",
      "He lost his ticket."
     ],
     "a": 0,
     "ex": "because he has a cold（かぜをひいている）＝ sick。"
    },
    {
     "t": "mc",
     "q": "【4級・読む】掲示: CITY ZOO / Open: 9:00 a.m. - 5:00 p.m. / Closed on Mondays / Adults: ¥600 / Children: ¥300 質問: One adult and one child are going to the zoo. How much will they pay?",
     "ch": [
      "Nine hundred yen.",
      "Six hundred yen.",
      "Three hundred yen.",
      "One thousand two hundred yen."
     ],
     "a": 0,
     "ex": "大人600円＋子ども300円＝900円（nine hundred）。"
    },
    {
     "t": "mc",
     "q": "【4級・聞く】A: Mom, where's my blue cap? B: I saw it on the sofa this morning, so I put it in your room. It's on your bed. 質問: Where is the cap now?",
     "ch": [
      "On the bed.",
      "On the sofa.",
      "Under the desk.",
      "In the school bag."
     ],
     "a": 0,
     "ex": "sofa は朝あった場所。今は It's on your bed.（ベッドの上）。"
    },
    {
     "t": "mc",
     "q": "【4級・聞く】A: Is today Wednesday, Saki? B: Yes, it is. I have my piano lesson tomorrow. 質問: When is Saki's piano lesson?",
     "ch": [
      "On Thursday.",
      "On Tuesday.",
      "On Wednesday.",
      "On Saturday."
     ],
     "a": 0,
     "ex": "今日が水曜日で、レッスンは tomorrow（明日）＝木曜日。"
    },
    {
     "t": "mc",
     "q": "【4級・聞く】Hi, I'm Miki. I have a brother and two sisters. My brother is in high school, and my sisters are both in elementary school. 質問: How many children are there in Miki's family?",
     "ch": [
      "Four.",
      "Two.",
      "Three.",
      "Five."
     ],
     "a": 0,
     "ex": "兄弟1人＋姉妹2人＋Miki 本人＝4人。自分を数え忘れない。"
    },
    {
     "t": "mc",
     "en": "A: Thank you for helping me with my science report. B: (   )",
     "q": "【4級・聞く/話す】お礼への応答は？",
     "ch": [
      "You're welcome.",
      "That's too bad.",
      "Yes, please.",
      "I'm sorry to hear that."
     ],
     "a": 0,
     "ex": "Thank you. には You're welcome.（どういたしまして）。"
    },
    {
     "t": "mc",
     "en": "A: You look sleepy today. What happened? B: (   )",
     "q": "【4級・聞く/話す】自然な応答は？",
     "ch": [
      "I didn't sleep well last night.",
      "Yes, I'm very good at running fast.",
      "It's the third door on the left.",
      "I'd like a hamburger, please."
     ],
     "a": 0,
     "ex": "What happened?（何があったの）には理由を答える。"
    },
    {
     "t": "mc",
     "en": "A: Which would you like, tea or coffee? B: (   )",
     "q": "【4級・聞く/話す】自然な応答は？",
     "ch": [
      "Tea, please.",
      "Yes, I do.",
      "It's delicious.",
      "No, I'm not hungry now."
     ],
     "a": 0,
     "ex": "Which ～, A or B? にはどちらかを選んで答える。Yes / No では答えない。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "My father (   ) his car every Sunday morning.",
     "q": "(   ) に入る語は？",
     "ch": [
      "washes",
      "wash",
      "washing",
      "is wash"
     ],
     "a": 0,
     "ex": "every Sunday（習慣）＋三人称単数 → washes。"
    },
    {
     "t": "mc",
     "en": "This bridge is (   ) than that one. It was built last year.",
     "q": "(   ) に入る語は？",
     "ch": [
      "newer",
      "new",
      "newest",
      "more new"
     ],
     "a": 0,
     "ex": "than → 比較級 newer。短い語は -er。"
    },
    {
     "t": "mc",
     "en": "I usually take a bath (   ) dinner.",
     "q": "(   ) に入る語は？",
     "ch": [
      "after",
      "between",
      "among",
      "into"
     ],
     "a": 0,
     "ex": "after dinner＝夕食のあとで。"
    },
    {
     "t": "mc",
     "en": "Be careful (   ) you cross the street.",
     "q": "(   ) に入る語は？",
     "ch": [
      "when",
      "that",
      "what",
      "which"
     ],
     "a": 0,
     "ex": "when＋文＝〜するとき。"
    },
    {
     "t": "mc",
     "en": "It will be sunny (   ) Saturday morning.",
     "q": "(   ) に入る語は？",
     "ch": [
      "on",
      "in",
      "at",
      "with"
     ],
     "a": 0,
     "ex": "曜日がつくと on。in the morning だが on Saturday morning。"
    },
    {
     "t": "mc",
     "en": "I need (   ) to the dentist today.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to go",
      "going to",
      "went",
      "goes"
     ],
     "a": 0,
     "ex": "need to＋原形＝〜する必要がある。"
    },
    {
     "t": "mc",
     "en": "My sister finished (   ) her report at ten.",
     "q": "(   ) に入る語は？",
     "ch": [
      "writing",
      "to write",
      "wrote",
      "writes"
     ],
     "a": 0,
     "ex": "finish ～ing＝〜し終える。finish のあとは to にしない。"
    },
    {
     "t": "mc",
     "en": "There (   ) a lot of snow in my town last winter.",
     "q": "(   ) に入る語は？",
     "ch": [
      "was",
      "were",
      "is",
      "are"
     ],
     "a": 0,
     "ex": "snow は数えられない名詞（単数あつかい）＋last winter（過去）→ was。"
    },
    {
     "t": "mc",
     "en": "These shoes are too small (   ) me.",
     "q": "(   ) に入る語は？",
     "ch": [
      "for",
      "of",
      "at",
      "than"
     ],
     "a": 0,
     "ex": "too ～ for 人＝人には〜すぎる。"
    },
    {
     "t": "mc",
     "q": "英文: Daiki got up late this morning and missed the bus. He ran to school, but he was ten minutes late for the first class. 質問: Why was Daiki late for school?",
     "ch": [
      "He didn't wake up early.",
      "He walked to school slowly.",
      "He forgot his homework at home.",
      "He was sick this morning."
     ],
     "a": 0,
     "ex": "got up late（おそく起きた）＝早く起きなかった。そのためバスに乗れなかった。"
    },
    {
     "t": "mc",
     "q": "英文: Sara's family has a small bakery. On weekends, she helps her parents by selling bread. She wants to make bread by herself someday. 質問: What does Sara do on weekends?",
     "ch": [
      "She works at her family's shop.",
      "She bakes bread by herself at school.",
      "She goes shopping with her parents.",
      "She studies cooking in France."
     ],
     "a": 0,
     "ex": "helps her parents by selling bread＝家の店（パン屋）を手伝う。自分で焼くのは「いつか」の話。"
    },
    {
     "t": "mc",
     "q": "英文: Hiro has a cat named Momo. Momo likes to sleep on Hiro's desk, so Hiro often studies on the floor. 質問: Why does Hiro often study on the floor?",
     "ch": [
      "His cat is using his desk.",
      "His desk is too small for him.",
      "He doesn't have a desk.",
      "He likes sleeping there."
     ],
     "a": 0,
     "ex": "so（だから）の前が理由。ねこが机の上でねているから。"
    },
    {
     "t": "mc",
     "en": "A: How about going to the zoo this Sunday? B: (   )",
     "q": "応答として自然なのは？",
     "ch": [
      "That's a good idea.",
      "I went by bus.",
      "Yes, they are very big animals.",
      "It was last Sunday."
     ],
     "a": 0,
     "ex": "How about ～ing?（〜するのはどう？）には賛成・反対で答える。"
    },
    {
     "t": "mc",
     "en": "A: May I take your order? B: (   )",
     "q": "応答として自然なのは？",
     "ch": [
      "I'd like a pizza, please.",
      "Yes, you may go home right now.",
      "It's next to the restaurant.",
      "I ordered it last week."
     ],
     "a": 0,
     "ex": "May I take your order?＝ご注文は？ I'd like ～ で注文する。"
    },
    {
     "t": "mc",
     "en": "A: Where did you get that nice bag? B: (   )",
     "q": "応答として自然なのは？",
     "ch": [
      "My aunt gave it to me.",
      "I'll get there at five.",
      "Yes, I got up early.",
      "It's under the table now."
     ],
     "a": 0,
     "ex": "Where did you get ～?（どこで手に入れたの）には入手先を過去形で答える。"
    },
    {
     "t": "mc",
     "q": "掲示: CLASS TRIP TO THE AQUARIUM / Date: May 20 / Meet at the school gate at 8:15. / Bring your lunch and a drink. / Don't be late! The bus leaves at 8:30. 質問: How will the students go to the aquarium?",
     "ch": [
      "By bus.",
      "By train.",
      "By bike.",
      "On foot."
     ],
     "a": 0,
     "ex": "The bus leaves at 8:30. から、バスで行くとわかる。"
    },
    {
     "t": "mc",
     "q": "Eメール: Hi Mark, Thank you for lending me your dictionary yesterday. I finished my English homework, so I'll give it back to you tomorrow at school. — Shun 質問: What will Shun do tomorrow?",
     "ch": [
      "Return the dictionary to Mark.",
      "Borrow a dictionary from his teacher.",
      "Do his English homework.",
      "Buy a new dictionary."
     ],
     "a": 0,
     "ex": "give it back＝返す（return）。宿題はもう終わっている。"
    },
    {
     "t": "mc",
     "q": "聞く: A: How many eggs do we have, Mom? B: We have six, but I'll use two of them for the cake. 質問: How many eggs will they have after Mom makes the cake?",
     "ch": [
      "Four.",
      "Two.",
      "Six.",
      "Eight."
     ],
     "a": 0,
     "ex": "6個−2個＝4個（four）。"
    }
   ]
  },
  "5": {
   "vocab": [
    {
     "t": "mc",
     "q": "「親切な」は？",
     "ch": [
      "kind",
      "strong",
      "hungry",
      "sleepy"
     ],
     "a": 0,
     "ex": "kind＝親切な。"
    },
    {
     "t": "fill",
     "q": "「月曜日」を英語で（M で始まる）。",
     "a": "Monday",
     "ex": "Monday＝月曜日。"
    },
    {
     "t": "mc",
     "q": "「朝」は？",
     "ch": [
      "morning",
      "evening",
      "afternoon",
      "night"
     ],
     "a": 0,
     "ex": "morning＝朝。"
    },
    {
     "t": "mc",
     "q": "「山」は？",
     "ch": [
      "mountain",
      "river",
      "island",
      "playground"
     ],
     "a": 0,
     "ex": "mountain＝山。"
    },
    {
     "t": "fill",
     "q": "「春」を英語で（s で始まる）。",
     "a": "spring",
     "ex": "spring＝春。summer は夏。"
    },
    {
     "t": "mc",
     "q": "「病院」は？",
     "ch": [
      "hospital",
      "station",
      "library",
      "restaurant"
     ],
     "a": 0,
     "ex": "hospital＝病院。"
    },
    {
     "t": "mc",
     "q": "「いとこ」は？",
     "ch": [
      "cousin",
      "uncle",
      "aunt",
      "grandmother"
     ],
     "a": 0,
     "ex": "cousin＝いとこ。uncle はおじ、aunt はおば。"
    },
    {
     "t": "fill",
     "q": "「白」を英語で（w で始まる）。",
     "a": "white",
     "ex": "white＝白。"
    },
    {
     "t": "mc",
     "q": "「飲む」は？",
     "ch": [
      "drink",
      "listen",
      "write",
      "speak"
     ],
     "a": 0,
     "ex": "drink＝飲む。"
    },
    {
     "t": "mc",
     "q": "「歩く」は？",
     "ch": [
      "walk",
      "swim",
      "jump",
      "dance"
     ],
     "a": 0,
     "ex": "walk＝歩く。"
    },
    {
     "t": "fill",
     "q": "「学校」を英語で（s で始まる）。",
     "a": "school",
     "ex": "school＝学校。"
    },
    {
     "t": "mc",
     "q": "「背が高い」は？",
     "ch": [
      "tall",
      "short",
      "young",
      "heavy"
     ],
     "a": 0,
     "ex": "tall＝背が高い。short は背が低い・短い。"
    },
    {
     "t": "mc",
     "q": "「教室」は？",
     "ch": [
      "classroom",
      "living room",
      "bathroom",
      "bedroom"
     ],
     "a": 0,
     "ex": "classroom＝教室。"
    },
    {
     "t": "fill",
     "q": "「ねこ」を英語で（c で始まる）。",
     "a": "cat",
     "ex": "cat＝ねこ。"
    },
    {
     "t": "mc",
     "q": "「くもりの」は？",
     "ch": [
      "cloudy",
      "sunny",
      "windy",
      "snowy"
     ],
     "a": 0,
     "ex": "cloudy＝くもりの。"
    },
    {
     "t": "mc",
     "q": "「朝食」は？",
     "ch": [
      "breakfast",
      "lunch",
      "dinner",
      "dessert"
     ],
     "a": 0,
     "ex": "breakfast＝朝食。lunch は昼食、dinner は夕食。"
    },
    {
     "t": "fill",
     "q": "「りんご」を英語で（a で始まる）。",
     "a": "apple",
     "ex": "apple＝りんご。"
    },
    {
     "t": "mc",
     "q": "「つくえ」は？",
     "ch": [
      "desk",
      "chair",
      "door",
      "bed"
     ],
     "a": 0,
     "ex": "desk＝つくえ。chair はいす。"
    },
    {
     "t": "mc",
     "q": "「買う」は？",
     "ch": [
      "buy",
      "sell",
      "make",
      "give"
     ],
     "a": 0,
     "ex": "buy＝買う。sell は売る。"
    },
    {
     "t": "fill",
     "q": "「10月」を英語で（O で始まる）。",
     "a": "October",
     "ex": "October＝10月。"
    },
    {
     "t": "mc",
     "q": "「のどがかわいた」は？",
     "ch": [
      "thirsty",
      "hungry",
      "sleepy",
      "beautiful"
     ],
     "a": 0,
     "ex": "thirsty＝のどがかわいた。"
    },
    {
     "t": "mc",
     "q": "「消しゴム」は？",
     "ch": [
      "eraser",
      "pencil",
      "ruler",
      "notebook"
     ],
     "a": 0,
     "ex": "eraser＝消しゴム。"
    },
    {
     "t": "fill",
     "q": "「母」を英語で（m で始まる）。",
     "a": "mother",
     "ac": [
      "mom",
      "mum",
      "mommy",
      "mama"
     ],
     "ex": "mother＝母。"
    },
    {
     "t": "mc",
     "q": "「理科」は？",
     "ch": [
      "science",
      "music",
      "history",
      "Japanese"
     ],
     "a": 0,
     "ex": "science＝理科。"
    },
    {
     "t": "mc",
     "q": "「駅」は？",
     "ch": [
      "station",
      "airport",
      "hospital",
      "bookstore"
     ],
     "a": 0,
     "ex": "station＝駅。"
    },
    {
     "t": "fill",
     "q": "「魚」を英語で（f で始まる）。",
     "a": "fish",
     "ex": "fish＝魚。"
    },
    {
     "t": "mc",
     "q": "「古い」は？",
     "ch": [
      "old",
      "young",
      "clean",
      "short"
     ],
     "a": 0,
     "ex": "old＝古い。young は「若い」。"
    },
    {
     "t": "mc",
     "q": "「書く」は？",
     "ch": [
      "write",
      "read",
      "speak",
      "listen"
     ],
     "a": 0,
     "ex": "write＝書く。"
    },
    {
     "t": "fill",
     "q": "「友だち」を英語で（f で始まる）。",
     "a": "friend",
     "ex": "friend＝友だち。"
    },
    {
     "t": "mc",
     "q": "「かわいい」は？",
     "ch": [
      "cute",
      "tall",
      "heavy",
      "strong"
     ],
     "a": 0,
     "ex": "cute＝かわいい。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "My sister (   ) math every night.",
     "q": "(   ) に入る語は？",
     "ch": [
      "studies",
      "study",
      "studying",
      "is study"
     ],
     "a": 0,
     "ex": "主語 My sister（三人称単数）→ study は y を i にかえて es をつけ studies。"
    },
    {
     "t": "mc",
     "en": "We (   ) eating lunch in the park now.",
     "q": "(   ) に入る語は？",
     "ch": [
      "are",
      "is",
      "am",
      "does"
     ],
     "a": 0,
     "ex": "now＋〜ing → 現在進行形。主語 We は are。"
    },
    {
     "t": "mc",
     "en": "(   ) your name here, please.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Write",
      "Writes",
      "Writing",
      "Wrote"
     ],
     "a": 0,
     "ex": "命令文は動詞の原形で始める。"
    },
    {
     "t": "mc",
     "en": "Do your parents (   ) Chinese food?",
     "q": "(   ) に入る語は？",
     "ch": [
      "like",
      "likes",
      "liking",
      "liked"
     ],
     "a": 0,
     "ex": "Do で始まる疑問文の動詞は原形 like。"
    },
    {
     "t": "mc",
     "en": "Kenta (   ) not have a computer.",
     "q": "(   ) に入る語は？",
     "ch": [
      "does",
      "do",
      "is",
      "aren't"
     ],
     "a": 0,
     "ex": "主語 Kenta（三人称単数）の一般動詞の否定文は does not。"
    },
    {
     "t": "mc",
     "en": "There (   ) three eggs in the box.",
     "q": "(   ) に入る語は？",
     "ch": [
      "are",
      "is",
      "am",
      "does"
     ],
     "a": 0,
     "ex": "three eggs（複数）→ There are。"
    },
    {
     "t": "mc",
     "en": "(   ) your sister a nurse? — No. She's a teacher.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Is",
      "Are",
      "Does",
      "Do"
     ],
     "a": 0,
     "ex": "a nurse（名詞）が続く → be動詞の疑問文。主語 your sister は Is。"
    },
    {
     "t": "mc",
     "en": "My little sister can (   ) a bike.",
     "q": "(   ) に入る語は？",
     "ch": [
      "ride",
      "rides",
      "riding",
      "rode"
     ],
     "a": 0,
     "ex": "can のあとは動詞の原形 ride。ride a bike＝自転車に乗る。"
    },
    {
     "t": "mc",
     "en": "I have a brother. (   ) name is Daiki.",
     "q": "(   ) に入る語は？",
     "ch": [
      "His",
      "He",
      "Him",
      "He's"
     ],
     "a": 0,
     "ex": "名詞 name の前は「彼の」を表す His。"
    },
    {
     "t": "mc",
     "en": "That girl (   ) my classmate.",
     "q": "(   ) に入る語は？",
     "ch": [
      "is",
      "are",
      "am",
      "does"
     ],
     "a": 0,
     "ex": "主語 That girl（単数）→ is。"
    },
    {
     "t": "mc",
     "en": "I eat an (   ) every morning.",
     "q": "(   ) に入る語は？",
     "ch": [
      "apple",
      "banana",
      "tomato",
      "peach"
     ],
     "a": 0,
     "ex": "an は母音（a, i, u, e, o）の音で始まる語の前に置く → apple。"
    },
    {
     "t": "mc",
     "en": "(   ) not touch this box.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Do",
      "Does",
      "Is",
      "Are"
     ],
     "a": 0,
     "ex": "Do not ＋動詞の原形＝〜してはいけない（Don't と同じ）。"
    },
    {
     "t": "mc",
     "en": "My mother (   ) English at a high school.",
     "q": "(   ) に入る語は？",
     "ch": [
      "teaches",
      "teach",
      "teaching",
      "is teach"
     ],
     "a": 0,
     "ex": "主語 My mother → 三単現 teaches（ch で終わる語は es）。"
    },
    {
     "t": "mc",
     "en": "What (   ) your brother do after school?",
     "q": "(   ) に入る語は？",
     "ch": [
      "does",
      "do",
      "is",
      "are"
     ],
     "a": 0,
     "ex": "主語 your brother（三人称単数）の一般動詞の疑問文 → does。"
    },
    {
     "t": "mc",
     "en": "Mr. Tanaka and Ms. Mori (   ) teachers.",
     "q": "(   ) に入る語は？",
     "ch": [
      "are",
      "is",
      "am",
      "does"
     ],
     "a": 0,
     "ex": "主語が2人（複数）→ are。"
    },
    {
     "t": "mc",
     "en": "Mr. Sato is our teacher. We like (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "him",
      "he",
      "his",
      "she"
     ],
     "a": 0,
     "ex": "動詞 like のあと（目的語）は him。"
    },
    {
     "t": "mc",
     "en": "Are these your notebooks? — Yes, (   ) are.",
     "q": "(   ) に入る語は？",
     "ch": [
      "they",
      "it",
      "he",
      "we"
     ],
     "a": 0,
     "ex": "these ～ でたずねられたら they で答える。"
    },
    {
     "t": "mc",
     "en": "Aya is (   ) a letter now.",
     "q": "(   ) に入る語は？",
     "ch": [
      "writing",
      "write",
      "writes",
      "wrote"
     ],
     "a": 0,
     "ex": "is ＋〜ing で現在進行形。write は e をとって writing。"
    },
    {
     "t": "mc",
     "en": "We love (   ) school.",
     "q": "(   ) に入る語は？",
     "ch": [
      "our",
      "we",
      "us",
      "ours"
     ],
     "a": 0,
     "ex": "名詞 school の前は「私たちの」を表す our。"
    },
    {
     "t": "mc",
     "en": "Yumi and Ken (   ) not like spiders.",
     "q": "(   ) に入る語は？",
     "ch": [
      "do",
      "does",
      "are",
      "is"
     ],
     "a": 0,
     "ex": "主語が複数の一般動詞の否定文は do not。"
    },
    {
     "t": "mc",
     "en": "My father (   ) cook dinner on weekdays.",
     "q": "(   ) に入る語は？",
     "ch": [
      "doesn't",
      "don't",
      "isn't",
      "aren't"
     ],
     "a": 0,
     "ex": "主語 My father（三人称単数）＋一般動詞 cook の否定 → doesn't。"
    },
    {
     "t": "mc",
     "en": "(   ) you help me, please? — Sure.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Can",
      "Are",
      "Is",
      "Does"
     ],
     "a": 0,
     "ex": "Can you ～?＝〜してくれますか（お願いする）。"
    },
    {
     "t": "mc",
     "en": "Are you from Canada? — Yes, I (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "am",
      "are",
      "do",
      "is"
     ],
     "a": 0,
     "ex": "Are you ～? には Yes, I am. で答える。"
    },
    {
     "t": "mc",
     "en": "My friends (   ) soccer after school every day.",
     "q": "(   ) に入る語は？",
     "ch": [
      "play",
      "plays",
      "playing",
      "is play"
     ],
     "a": 0,
     "ex": "主語 My friends（複数）→ s のつかない play。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "My father (   ) a newspaper every morning.",
     "q": "【5級・大問1】(   ) に合う語は？",
     "ch": [
      "reads",
      "listens",
      "swims",
      "sleeps"
     ],
     "a": 0,
     "ex": "read a newspaper＝新聞を読む。"
    },
    {
     "t": "mc",
     "en": "A: How many classes do you have today? B: (   )",
     "q": "【5級・大問2】会話に合う応答は？",
     "ch": [
      "We have five.",
      "It's five o'clock.",
      "Yes, we do.",
      "They're five years old."
     ],
     "a": 0,
     "ex": "How many ～?＝いくつ → 数を答える。It's five o'clock. は時刻の答え。"
    },
    {
     "t": "mc",
     "q": "【5級・大問3】正しい語順の文は？（これはだれのノートですか）",
     "ch": [
      "Whose notebook is this?",
      "Whose is notebook this?",
      "Is whose this notebook?",
      "Whose this notebook is?"
     ],
     "a": 0,
     "ex": "Whose＋名詞＋is this? の順。"
    },
    {
     "t": "mc",
     "en": "A: I'm going to bed, Mom.",
     "q": "【5級・聞く/話す】自然な応答は？",
     "ch": [
      "Good night.",
      "Good morning.",
      "Nice to meet you.",
      "Here you are."
     ],
     "a": 0,
     "ex": "ねる前のあいさつは Good night.（おやすみ）。"
    },
    {
     "t": "mc",
     "en": "I (   ) my teeth after breakfast.",
     "q": "【5級・大問1】(   ) に合う語は？",
     "ch": [
      "brush",
      "open",
      "play",
      "listen"
     ],
     "a": 0,
     "ex": "brush my teeth＝歯をみがく。"
    },
    {
     "t": "mc",
     "en": "A: Where do you play baseball? B: (   )",
     "q": "【5級・大問2】会話に合う応答は？",
     "ch": [
      "In the park.",
      "After school.",
      "With my friends.",
      "Yes, I do."
     ],
     "a": 0,
     "ex": "Where＝どこで → 場所を答える。After school. は「いつ」の答え。"
    },
    {
     "t": "mc",
     "en": "A: What sport do you play?",
     "q": "【5級・聞く/話す】自然な応答は？",
     "ch": [
      "I play volleyball.",
      "I'm thirteen years old.",
      "Yes, I do.",
      "It's a ball."
     ],
     "a": 0,
     "ex": "What sport＝何のスポーツ → スポーツ名で答える。"
    },
    {
     "t": "mc",
     "en": "It's cold. Please (   ) the window.",
     "q": "【5級・大問1】(   ) に合う語は？",
     "ch": [
      "close",
      "drink",
      "speak",
      "listen"
     ],
     "a": 0,
     "ex": "close the window＝窓をしめる。寒いのでしめてほしい。"
    },
    {
     "t": "mc",
     "q": "【5級・大問3】正しい語順の文は？（彼女は毎日英語を勉強します）",
     "ch": [
      "She studies English every day.",
      "She English studies every day.",
      "She studies every English day.",
      "Studies she English every day."
     ],
     "a": 0,
     "ex": "主語＋動詞＋目的語（English）＋時（every day）の順。"
    },
    {
     "t": "mc",
     "en": "A: What do you do on Sundays? B: (   )",
     "q": "【5級・大問2】会話に合う応答は？",
     "ch": [
      "I play video games.",
      "I'm a junior high school student.",
      "It's Sunday.",
      "Yes, I do."
     ],
     "a": 0,
     "ex": "What do you do ～?＝何をしますか → することを答える。"
    },
    {
     "t": "mc",
     "en": "A: How many students are in your class?",
     "q": "【5級・聞く/話す】自然な応答は？",
     "ch": [
      "Thirty-two.",
      "They're twelve years old.",
      "In room 5.",
      "Yes, they are."
     ],
     "a": 0,
     "ex": "How many＝何人 → 数を答える。"
    },
    {
     "t": "mc",
     "en": "I go to (   ) at ten every night.",
     "q": "【5級・大問1】(   ) に合う語は？",
     "ch": [
      "bed",
      "desk",
      "chair",
      "door"
     ],
     "a": 0,
     "ex": "go to bed＝ねる。"
    },
    {
     "t": "mc",
     "en": "A: Is your father a teacher? B: (   )",
     "q": "【5級・大問2】会話に合う応答は？",
     "ch": [
      "No, he's a doctor.",
      "No, he doesn't.",
      "Yes, I am.",
      "He's forty years old."
     ],
     "a": 0,
     "ex": "Is ～? には Yes / No ＋ he is の形で答える。doesn't では答えない。"
    },
    {
     "t": "mc",
     "en": "A: When do you do your homework?",
     "q": "【5級・聞く/話す】自然な応答は？",
     "ch": [
      "After dinner.",
      "In my room.",
      "With my sister.",
      "It's math."
     ],
     "a": 0,
     "ex": "When＝いつ → 時を答える。In my room. は場所。"
    },
    {
     "t": "mc",
     "q": "【5級・大問3】正しい語順の文は？（あなたはペンを何本持っていますか）",
     "ch": [
      "How many pens do you have?",
      "How pens many do you have?",
      "How many do you have pens?",
      "Do you how many pens have?"
     ],
     "a": 0,
     "ex": "How many＋名詞の複数形のあとに do you have? を続ける。"
    },
    {
     "t": "mc",
     "en": "Kenji (   ) soccer games on TV on Sundays.",
     "q": "【5級・大問1】(   ) に合う語は？",
     "ch": [
      "watches",
      "listens",
      "speaks",
      "writes"
     ],
     "a": 0,
     "ex": "watch ～ on TV＝テレビで〜を見る。"
    },
    {
     "t": "mc",
     "en": "A: What's your favorite animal? B: (   )",
     "q": "【5級・大問2】会話に合う応答は？",
     "ch": [
      "I like pandas.",
      "Yes, I do.",
      "It's a zoo.",
      "At the pet shop."
     ],
     "a": 0,
     "ex": "favorite animal＝いちばん好きな動物 → 動物名を答える。"
    },
    {
     "t": "mc",
     "en": "A: Can you play the piano?",
     "q": "【5級・聞く/話す】自然な応答は？",
     "ch": [
      "Yes, a little.",
      "I'm in the music room.",
      "Yes, I am.",
      "It's a piano."
     ],
     "a": 0,
     "ex": "Can you ～? には Yes / No で答える。a little＝少し。Yes, I am. は Are you ～? への答え。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "The festival is (   ) August 10.",
     "q": "(   ) に入る語は？",
     "ch": [
      "on",
      "in",
      "at",
      "with"
     ],
     "a": 0,
     "ex": "日付の前は on。月だけなら in August。"
    },
    {
     "t": "mc",
     "en": "(   ) do you have for breakfast? — I have rice and miso soup.",
     "q": "(   ) に入る語は？",
     "ch": [
      "What",
      "Who",
      "Where",
      "When"
     ],
     "a": 0,
     "ex": "食べるもの（何）を答えている → What。"
    },
    {
     "t": "mc",
     "en": "Please help (   ). This box is heavy.",
     "q": "(   ) に入る語は？",
     "ch": [
      "me",
      "I",
      "my",
      "mine"
     ],
     "a": 0,
     "ex": "動詞 help のあと（目的語）は me。"
    },
    {
     "t": "mc",
     "en": "It is very cold (   ) winter.",
     "q": "(   ) に入る語は？",
     "ch": [
      "in",
      "on",
      "at",
      "under"
     ],
     "a": 0,
     "ex": "季節の前は in。in winter＝冬に。"
    },
    {
     "t": "mc",
     "en": "How (   ) is your father? — He's 180 centimeters.",
     "q": "(   ) に入る語は？",
     "ch": [
      "tall",
      "old",
      "much",
      "heavy"
     ],
     "a": 0,
     "ex": "How tall＝身長はどのくらい。"
    },
    {
     "t": "mc",
     "en": "Ms. Ito is our music teacher. (   ) is very kind.",
     "q": "(   ) に入る語は？",
     "ch": [
      "She",
      "He",
      "It",
      "They"
     ],
     "a": 0,
     "ex": "Ms. は女性につける → She で受ける。"
    },
    {
     "t": "mc",
     "en": "I watch TV (   ) night.",
     "q": "(   ) に入る語は？",
     "ch": [
      "at",
      "in",
      "on",
      "under"
     ],
     "a": 0,
     "ex": "at night＝夜に。morning や evening は in the ～ だが night は at。"
    },
    {
     "t": "mc",
     "en": "Which do you like, tea (   ) coffee?",
     "q": "(   ) に入る語は？",
     "ch": [
      "or",
      "and",
      "but",
      "so"
     ],
     "a": 0,
     "ex": "A or B＝AかBか。どちらかをえらぶときは or。"
    },
    {
     "t": "mc",
     "en": "Is this your pen? — Yes, it's (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "mine",
      "my",
      "me",
      "I"
     ],
     "a": 0,
     "ex": "mine＝私のもの。あとに名詞がないので mine。"
    },
    {
     "t": "mc",
     "en": "I go to the park (   ) my dog.",
     "q": "(   ) に入る語は？",
     "ch": [
      "with",
      "at",
      "in",
      "on"
     ],
     "a": 0,
     "ex": "with ～＝〜といっしょに。"
    },
    {
     "t": "mc",
     "en": "(   ) is your grandmother? — She's fine, thank you.",
     "q": "(   ) に入る語は？",
     "ch": [
      "How",
      "Who",
      "Where",
      "What"
     ],
     "a": 0,
     "ex": "元気かどうかをたずねる How。"
    },
    {
     "t": "mc",
     "en": "Ken and I are friends. (   ) play soccer together.",
     "q": "(   ) に入る語は？",
     "ch": [
      "We",
      "They",
      "He",
      "Us"
     ],
     "a": 0,
     "ex": "Ken and I（私をふくむ複数）を受ける主語は We。"
    },
    {
     "t": "mc",
     "en": "This is a present (   ) you.",
     "q": "(   ) に入る語は？",
     "ch": [
      "for",
      "at",
      "in",
      "under"
     ],
     "a": 0,
     "ex": "for ～＝〜のための。a present for you＝あなたへのプレゼント。"
    },
    {
     "t": "mc",
     "en": "How (   ) eggs do you want? — Two, please.",
     "q": "(   ) に入る語は？",
     "ch": [
      "many",
      "much",
      "old",
      "long"
     ],
     "a": 0,
     "ex": "数をたずねる How many＋複数名詞。"
    },
    {
     "t": "mc",
     "en": "Those are my cats. I love (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "them",
      "they",
      "their",
      "it"
     ],
     "a": 0,
     "ex": "cats（複数）を受けて、動詞 love のあと（目的語）は them。"
    },
    {
     "t": "mc",
     "en": "(   ) does your uncle live? — In Hokkaido.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Where",
      "What",
      "Who",
      "How many"
     ],
     "a": 0,
     "ex": "場所を答えている → Where。"
    },
    {
     "t": "mc",
     "en": "I have a sister (   ) two brothers.",
     "q": "(   ) に入る語は？",
     "ch": [
      "and",
      "but",
      "or",
      "so"
     ],
     "a": 0,
     "ex": "A and B＝AとB。"
    },
    {
     "t": "mc",
     "en": "School is (   ) Monday to Friday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "from",
      "at",
      "in",
      "under"
     ],
     "a": 0,
     "ex": "from A to B＝AからBまで。"
    }
   ]
  },
  "6": {
   "vocab": [
    {
     "t": "mc",
     "q": "「秋」は？",
     "ch": [
      "fall",
      "spring",
      "winter",
      "summer"
     ],
     "a": 0,
     "ex": "fall＝秋。autumn ともいう。"
    },
    {
     "t": "mc",
     "q": "「晴れの（天気）」は？",
     "ch": [
      "sunny",
      "rainy",
      "cloudy",
      "snowy"
     ],
     "a": 0,
     "ex": "sunny＝晴れの。It's sunny. で「晴れです」。"
    },
    {
     "t": "mc",
     "q": "「悲しい」は？",
     "ch": [
      "sad",
      "happy",
      "busy",
      "sleepy"
     ],
     "a": 0,
     "ex": "sad＝悲しい。反対は happy。"
    },
    {
     "t": "mc",
     "q": "「走る」は？",
     "ch": [
      "run",
      "swim",
      "sing",
      "read"
     ],
     "a": 0,
     "ex": "run＝走る。"
    },
    {
     "t": "mc",
     "q": "「動物園」は？",
     "ch": [
      "zoo",
      "park",
      "station",
      "hospital"
     ],
     "a": 0,
     "ex": "zoo＝動物園。"
    },
    {
     "t": "mc",
     "q": "「午後」は？",
     "ch": [
      "afternoon",
      "morning",
      "evening",
      "night"
     ],
     "a": 0,
     "ex": "afternoon＝午後。Good afternoon. の afternoon。"
    },
    {
     "t": "fill",
     "q": "「犬」を英語で（d で始まる）。",
     "a": "dog",
     "ex": "dog＝犬。"
    },
    {
     "t": "fill",
     "q": "「本」を英語で（b で始まる）。",
     "a": "book",
     "ex": "book＝本。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "My brother (   ) baseball after school.",
     "q": "(   ) に入る語は？",
     "ch": [
      "plays",
      "play",
      "playing",
      "to play"
     ],
     "a": 0,
     "ex": "主語 My brother（三人称・単数）の現在形は plays。"
    },
    {
     "t": "mc",
     "en": "(   ) your mother a teacher?",
     "q": "(   ) に入る語は？",
     "ch": [
      "Is",
      "Are",
      "Do",
      "Does"
     ],
     "a": 0,
     "ex": "a teacher（名詞）なので be 動詞の疑問文。your mother（ひとり）には Is。"
    },
    {
     "t": "mc",
     "en": "I (   ) like milk. I like tea.",
     "q": "(   ) に入る語は？",
     "ch": [
      "don't",
      "doesn't",
      "isn't",
      "aren't"
     ],
     "a": 0,
     "ex": "主語 I の一般動詞否定は don't。"
    },
    {
     "t": "mc",
     "en": "Look at those (   ). They are cute.",
     "q": "(   ) に入る語は？",
     "ch": [
      "birds",
      "bird",
      "a bird",
      "birdes"
     ],
     "a": 0,
     "ex": "those（あれら）のあとは複数形 birds。s をつけるだけ。"
    },
    {
     "t": "mc",
     "en": "I play tennis (   ) Sunday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "on",
      "in",
      "at",
      "from"
     ],
     "a": 0,
     "ex": "曜日の前は on。"
    },
    {
     "t": "mc",
     "en": "I have a brother. (   ) name is Ken.",
     "q": "(   ) に入る語は？",
     "ch": [
      "His",
      "He",
      "She",
      "They"
     ],
     "a": 0,
     "ex": "名詞 name の前は「彼の」His。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "q": "【6級リーディング】“My mother has a white car. It is small.” 内容に合う絵は？",
     "ch": [
      "小さい白い車",
      "大きい白い車",
      "小さい白いバス",
      "小さい赤い車"
     ],
     "chJp": true,
     "a": 0,
     "ex": "乗り物（car）と色（white）と大きさ（small）がすべて合う絵。"
    },
    {
     "t": "mc",
     "q": "【6級リーディング】“It is rainy today. I read a book in my room.” 内容に合う絵は？",
     "ch": [
      "雨の日に部屋で本を読む女の子",
      "晴れの日に公園で本を読む女の子",
      "雨の日に部屋でテレビを見る女の子",
      "雪の日に外であそぶ女の子"
     ],
     "chJp": true,
     "a": 0,
     "ex": "天気（rainy）と場所（room）とすること（read a book）をすべて確認。"
    },
    {
     "t": "mc",
     "en": "A: Whose pencil is this?",
     "q": "【6級リスニング】自然な応答は？",
     "ch": [
      "It's mine.",
      "It's Sunday.",
      "I'm fine, thank you.",
      "Yes, I can."
     ],
     "a": 0,
     "ex": "Whose（だれの）には持ち主で答える。mine＝私のもの。"
    },
    {
     "t": "mc",
     "en": "A: What do you want for lunch?",
     "q": "【6級リスニング】自然な応答は？",
     "ch": [
      "I want pizza.",
      "It's twelve o'clock.",
      "Yes, I do.",
      "I'm from Japan."
     ],
     "a": 0,
     "ex": "What（何）には食べたい物で答える。Yes / No では答えない。"
    },
    {
     "t": "mc",
     "en": "A: Are you hungry?",
     "q": "【6級リスニング】自然な応答は？",
     "ch": [
      "Yes, I am.",
      "Yes, I can.",
      "Yes, it is.",
      "It's on the desk."
     ],
     "a": 0,
     "ex": "Are you ～? には Yes, I am. / No, I'm not.。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "A: (   ) are you? B: I'm twelve years old.",
     "q": "(   ) に入る語は？",
     "ch": [
      "How old",
      "How many",
      "What time",
      "What color"
     ],
     "a": 0,
     "ex": "年齢をたずねる How old。答えが twelve years old。"
    },
    {
     "t": "mc",
     "en": "A: (   ) you swim? B: Yes, a little.",
     "q": "(   ) に入る語は？",
     "ch": [
      "Can",
      "Are",
      "Is",
      "Does"
     ],
     "a": 0,
     "ex": "「泳げますか」は Can you swim?。Are / Is / Does は you swim の前には置けない。"
    },
    {
     "t": "mc",
     "en": "This is my father. (   ) is a doctor.",
     "q": "(   ) に入る語は？",
     "ch": [
      "He",
      "She",
      "It",
      "They"
     ],
     "a": 0,
     "ex": "my father（男の人ひとり）を指すので He。"
    },
    {
     "t": "mc",
     "en": "A: (   ) pens do you have? B: I have five.",
     "q": "(   ) に入る語は？",
     "ch": [
      "How many",
      "How much",
      "How old",
      "What time"
     ],
     "a": 0,
     "ex": "数をたずねる How many。答えが five（数）。"
    },
    {
     "t": "mc",
     "en": "I go to bed (   ) night.",
     "q": "(   ) に入る語は？",
     "ch": [
      "at",
      "in",
      "on",
      "from"
     ],
     "a": 0,
     "ex": "at night＝夜に。決まった言い方。"
    }
   ]
  },
  "7": {
   "vocab": [
    {
     "t": "mc",
     "q": "🍇 これを表す英語は？",
     "ch": [
      "grape",
      "banana",
      "melon",
      "lemon"
     ],
     "a": 0,
     "ex": "grape＝ぶどう。くだものの名前はよく出るよ。"
    },
    {
     "t": "mc",
     "q": "「茶色」を表す英語は？",
     "ch": [
      "brown",
      "yellow",
      "purple",
      "white"
     ],
     "a": 0,
     "ex": "brown＝茶色。"
    },
    {
     "t": "mc",
     "q": "数の「four」はいくつ？",
     "ch": [
      "4",
      "10",
      "5",
      "9"
     ],
     "chJp": true,
     "a": 0,
     "ex": "four＝4。five（5）とまちがえないようにしよう。"
    },
    {
     "t": "mc",
     "q": "🐯 これを表す英語は？",
     "ch": [
      "tiger",
      "lion",
      "monkey",
      "horse"
     ],
     "a": 0,
     "ex": "tiger＝とら。lion はライオンだよ。"
    },
    {
     "t": "mc",
     "q": "「はこ」を表す英語は？",
     "ch": [
      "box",
      "door",
      "bed",
      "cup"
     ],
     "a": 0,
     "ex": "box＝はこ。"
    },
    {
     "t": "mc",
     "q": "あいさつ「こんにちは（いつでも使える）」にあう英語は？",
     "ch": [
      "Hello.",
      "Goodbye.",
      "Thank you.",
      "Good night."
     ],
     "a": 0,
     "ex": "Hello.＝こんにちは。朝でも昼でも夜でも使えるあいさつだよ。"
    },
    {
     "t": "fill",
     "q": "「太陽」を英語で書こう（s で始まる）。",
     "a": "sun",
     "ex": "sun＝太陽。"
    },
    {
     "t": "fill",
     "q": "「水」を英語で書こう（w で始まる）。",
     "a": "water",
     "ex": "water＝水。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "Mika (   ) my friend.",
     "q": "(   ) に入る語は？",
     "ch": [
      "is",
      "am",
      "are",
      "be"
     ],
     "a": 0,
     "ex": "Mika は1人（わたしでもあなたでもない人）→ is。"
    },
    {
     "t": "mc",
     "en": "I have five (   ).",
     "q": "「5つのたまご」",
     "ch": [
      "eggs",
      "egg",
      "a egg",
      "an eggs"
     ],
     "a": 0,
     "ex": "five eggs＝5つのたまご。2つ以上は s をつけ、a や an はつけない。"
    },
    {
     "t": "mc",
     "en": "This is (   ) bag.",
     "q": "「これはわたしのかばんです」",
     "ch": [
      "my",
      "I",
      "you",
      "am"
     ],
     "a": 0,
     "ex": "「わたしの」は my。my bag＝わたしのかばん。"
    },
    {
     "t": "mc",
     "q": "「これはあなたのペンですか？」にあう英語は？",
     "ch": [
      "Is this your pen?",
      "Is your this pen?",
      "This is your a pen?",
      "Your pen this is?"
     ],
     "a": 0,
     "ex": "たずねる文は Is を前に出して Is this ～?。your pen＝あなたのペン。"
    },
    {
     "t": "mc",
     "en": "We (   ) bananas.",
     "q": "「わたしたちはバナナが好き」",
     "ch": [
      "like",
      "likes",
      "are",
      "is"
     ],
     "a": 0,
     "ex": "We like ～＝わたしたちは〜が好き。We のときは s をつけない。"
    },
    {
     "t": "mc",
     "en": "She is (   ) a teacher.",
     "q": "「彼女は先生ではありません」",
     "ch": [
      "not",
      "no",
      "don't",
      "isn't"
     ],
     "a": 0,
     "ex": "is の後ろに not を置いて「〜ではない」。is のあとにもう一度 isn't は置けない。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "q": "【7級リーディング】絵:🐸 ジャンプしているかえる に合う英文は？",
     "ch": [
      "The frog is jumping.",
      "The frog is sleeping.",
      "The frog is eating.",
      "The frog is flying."
     ],
     "a": 0,
     "ex": "動作 jumping（ジャンプしている）に合う文を選ぶ。"
    },
    {
     "t": "mc",
     "q": "【7級リーディング】絵:🎒黄色いかばん に合う英文は？",
     "ch": [
      "This is a yellow bag.",
      "This is a green bag.",
      "This is a yellow desk.",
      "This is a yellow cup."
     ],
     "a": 0,
     "ex": "色（yellow）と物（bag）が両方合うもの。"
    },
    {
     "t": "mc",
     "q": "【7級リスニング】絵:🐷 質問『What is this?』 答えは？",
     "ch": [
      "It's a pig.",
      "It's a cow.",
      "It's a bird.",
      "It's a frog."
     ],
     "a": 0,
     "ex": "絵についての質問。pig＝ぶた。"
    },
    {
     "t": "mc",
     "q": "【7級リスニング】絵:⭐⭐⭐⭐⭐ 質問『How many stars?』",
     "ch": [
      "Five.",
      "Four.",
      "Three.",
      "Six."
     ],
     "a": 0,
     "ex": "数を答える。星は5つなので Five。"
    },
    {
     "t": "mc",
     "q": "【7級リスニング】絵:👧🎤 歌っている女の子 質問『What is the girl doing?』",
     "ch": [
      "She is singing.",
      "She is reading.",
      "She is running.",
      "She is sleeping."
     ],
     "a": 0,
     "ex": "動作を答える。singing＝歌っている。女の子なので She。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "(   ) color is this? — It's red.",
     "q": "(   ) に入る語は？",
     "ch": [
      "What",
      "Who",
      "How",
      "Where"
     ],
     "a": 0,
     "ex": "色をたずねるときは What color（何色）。"
    },
    {
     "t": "mc",
     "q": "絵:🐸 緑のかえる に合う英文は？",
     "ch": [
      "This is a green frog.",
      "This is a green bird.",
      "This is a yellow frog.",
      "This is a black frog."
     ],
     "a": 0,
     "ex": "色（green）と動物（frog）が両方合うもの。"
    },
    {
     "t": "mc",
     "en": "How (   ) are you? — I'm seven.",
     "q": "(   ) に入る語は？",
     "ch": [
      "old",
      "many",
      "much",
      "long"
     ],
     "a": 0,
     "ex": "年齢をたずねる How old。答えの seven（7歳）がヒント。"
    },
    {
     "t": "mc",
     "en": "Are you a student? — Yes, I (   ).",
     "q": "(   ) に入る語は？",
     "ch": [
      "am",
      "is",
      "are",
      "do"
     ],
     "a": 0,
     "ex": "Are you ～? には Yes, I am. で答える。I には am。"
    },
    {
     "t": "mc",
     "q": "絵:🥚🥚🥚🥚 4つのたまご に合う英文は？",
     "ch": [
      "These are four eggs.",
      "These are three eggs.",
      "This is an egg.",
      "These are four apples."
     ],
     "a": 0,
     "ex": "数（four）と物（eggs）が合うもの。複数 These are。"
    }
   ]
  },
  "pre2": {
   "vocab": [
    {
     "t": "mc",
     "en": "The museum will (   ) paintings by young artists from our city next month.",
     "q": "(   ) に入る語は？",
     "ch": [
      "display",
      "complain",
      "hesitate",
      "apologize"
     ],
     "a": 0,
     "ex": "display＝展示する。paintings を目的語にとれるのはこれだけ。"
    },
    {
     "t": "fill",
     "q": "「〜を改善する・上達させる」を英語で（i で始まる）。",
     "a": "improve",
     "ex": "improve＝改善する・上達させる。improve my English。"
    },
    {
     "t": "mc",
     "en": "Thanks to the new medicine, my grandfather (   ) from his illness quickly.",
     "q": "(   ) に入る語は？",
     "ch": [
      "recovered",
      "prevented",
      "borrowed",
      "discovered"
     ],
     "a": 0,
     "ex": "recover from＝（病気などから）回復する。"
    },
    {
     "t": "mc",
     "en": "Please (   ) me to buy milk on the way home. I always forget.",
     "q": "(   ) に入る語は？",
     "ch": [
      "remind",
      "remove",
      "repeat",
      "respect"
     ],
     "a": 0,
     "ex": "remind 人 to＋原形＝人に〜することを思い出させる。"
    },
    {
     "t": "fill",
     "q": "「習慣」を英語で（h で始まる）。",
     "a": "habit",
     "ex": "habit＝（個人の）習慣。a good habit＝よい習慣。"
    },
    {
     "t": "mc",
     "en": "Plastic bags are (   ) to sea animals because they sometimes eat them by mistake.",
     "q": "(   ) に入る語は？",
     "ch": [
      "harmful",
      "thirsty",
      "punctual",
      "crowded"
     ],
     "a": 0,
     "ex": "harmful to＝〜にとって有害な。"
    },
    {
     "t": "mc",
     "en": "The number of children in this town has (   ) by half in the last twenty years, so two schools were closed.",
     "q": "(   ) に入る語は？",
     "ch": [
      "decreased",
      "explored",
      "translated",
      "recognized"
     ],
     "a": 0,
     "ex": "decrease＝減る。学校が閉校になったという結果から考える。"
    },
    {
     "t": "fill",
     "q": "「意見」を英語で（o で始まる）。",
     "a": "opinion",
     "ex": "opinion＝意見。in my opinion＝私の考えでは。"
    },
    {
     "t": "mc",
     "en": "I couldn't (   ) my little brother in the crowd because he was wearing a hat and a mask.",
     "q": "(   ) に入る語は？",
     "ch": [
      "recognize",
      "organize",
      "publish",
      "deliver"
     ],
     "a": 0,
     "ex": "recognize＝（だれ・何であるか）見分けがつく。"
    },
    {
     "t": "mc",
     "en": "My sister is very (   ). She never gives up until she reaches her goal.",
     "q": "(   ) に入る語は？",
     "ch": [
      "determined",
      "embarrassed",
      "disappointed",
      "frightened"
     ],
     "a": 0,
     "ex": "determined＝意志が固い・決意している。次の文の never gives up が手がかり。"
    },
    {
     "t": "fill",
     "q": "「便利な」を英語で（c で始まる）。",
     "a": "convenient",
     "ex": "convenient＝便利な。名詞は convenience。"
    },
    {
     "t": "mc",
     "en": "There was heavy (   ) on the highway, so we arrived two hours late.",
     "q": "(   ) に入る語は？",
     "ch": [
      "traffic",
      "climate",
      "furniture",
      "scenery"
     ],
     "a": 0,
     "ex": "heavy traffic＝交通渋滞・交通量が多いこと。"
    },
    {
     "t": "mc",
     "en": "On (   ), Japanese high school students sleep about seven hours a night.",
     "q": "(   ) に入る語は？",
     "ch": [
      "average",
      "surface",
      "effort",
      "distance"
     ],
     "a": 0,
     "ex": "on average＝平均して。"
    },
    {
     "t": "fill",
     "q": "「政府」を英語で（g で始まる）。",
     "a": "government",
     "ex": "government＝政府。動詞 govern（治める）から。"
    },
    {
     "t": "mc",
     "en": "This smartphone has many useful (   ), such as a good camera and a long battery life.",
     "q": "(   ) に入る語は？",
     "ch": [
      "features",
      "customers",
      "passengers",
      "ingredients"
     ],
     "a": 0,
     "ex": "feature＝特徴・機能。such as 以下が具体例。"
    },
    {
     "t": "mc",
     "en": "The typhoon caused serious (   ) to the houses near the coast.",
     "q": "(   ) に入る語は？",
     "ch": [
      "damage",
      "fashion",
      "courage",
      "knowledge"
     ],
     "a": 0,
     "ex": "cause damage to＝〜に被害を与える。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "The old bridge has (   ) used for more than a hundred years.",
     "q": "(   ) に入る語は？",
     "ch": [
      "been",
      "being",
      "be",
      "was"
     ],
     "a": 0,
     "ex": "現在完了の受動態：has been＋過去分詞。"
    },
    {
     "t": "mc",
     "en": "This box is too heavy for me (   ) by myself.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to carry",
      "carrying",
      "carried",
      "to carrying"
     ],
     "a": 0,
     "ex": "too ～ for 人 to＋原形＝〜すぎて人には…できない。"
    },
    {
     "t": "mc",
     "en": "It was very kind (   ) you to lend me your umbrella yesterday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "of",
      "for",
      "with",
      "to"
     ],
     "a": 0,
     "ex": "It is＋人の性質を表す形容詞（kind, nice など）＋of＋人＋to＋原形＝〜してくれるとは人は…だ。性質を表す形容詞のときは for ではなく of。"
    },
    {
     "t": "mc",
     "en": "My new bike was twice as (   ) as my old one.",
     "q": "(   ) に入る語は？",
     "ch": [
      "expensive",
      "more expensive",
      "most expensive",
      "expensively"
     ],
     "a": 0,
     "ex": "twice as＋原級＋as＝〜の2倍…。as と as の間は原級。"
    },
    {
     "t": "mc",
     "en": "Could you tell me what time (   )?",
     "q": "(   ) に入る語は？",
     "ch": [
      "the museum opens",
      "does the museum open",
      "the museum open",
      "opens the museum"
     ],
     "a": 0,
     "ex": "間接疑問は「疑問詞＋主語＋動詞」の語順。"
    },
    {
     "t": "mc",
     "en": "While I was walking in the park, I heard someone (   ) my name.",
     "q": "(   ) に入る語は？",
     "ch": [
      "calling",
      "to call",
      "is called",
      "to calling"
     ],
     "a": 0,
     "ex": "知覚動詞 hear＋人＋〜ing＝人が〜しているのが聞こえる。to不定詞は置けない。"
    },
    {
     "t": "mc",
     "en": "The doctor told me (   ) too much sugar.",
     "q": "(   ) に入る語は？",
     "ch": [
      "not to eat",
      "to not eating",
      "don't eat",
      "not eating"
     ],
     "a": 0,
     "ex": "tell 人 not to＋原形＝人に〜しないように言う。"
    },
    {
     "t": "mc",
     "en": "Your brother plays the guitar very well, (   ) he?",
     "q": "(   ) に入る語は？",
     "ch": [
      "doesn't",
      "isn't",
      "didn't",
      "wouldn't"
     ],
     "a": 0,
     "ex": "付加疑問：一般動詞の現在形（plays）の肯定文には doesn't he?。"
    },
    {
     "t": "mc",
     "en": "It has been (   ) since this morning, and the ground is very wet.",
     "q": "(   ) に入る語は？",
     "ch": [
      "raining",
      "rained",
      "rain",
      "rains"
     ],
     "a": 0,
     "ex": "現在完了進行形：has been＋〜ing＝ずっと〜している。"
    },
    {
     "t": "mc",
     "en": "She left the room without (   ) a word.",
     "q": "(   ) に入る語は？",
     "ch": [
      "saying",
      "to say",
      "said",
      "to saying"
     ],
     "a": 0,
     "ex": "前置詞 without のあとは動名詞。without saying a word＝ひと言も言わずに。"
    },
    {
     "t": "mc",
     "en": "I can't find my key anywhere. I (   ) it at school.",
     "q": "(   ) に入る語は？",
     "ch": [
      "must have left",
      "must leave",
      "am going to leave",
      "will leave"
     ],
     "a": 0,
     "ex": "must have＋過去分詞＝〜したにちがいない（過去のことへの推量）。"
    },
    {
     "t": "mc",
     "en": "Please speak louder (   ) everyone in the back can hear you.",
     "q": "(   ) に入る語は？",
     "ch": [
      "so that",
      "in order",
      "because of",
      "such as"
     ],
     "a": 0,
     "ex": "so that＋主語＋can ～＝〜できるように（目的）。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "A: Could you show me how to use this copy machine? B: (   )",
     "q": "【準2級・聞く/話す】依頼への応答は？",
     "ch": [
      "Sure. Just press this green button.",
      "Yes, I copied it yesterday afternoon at the library.",
      "No, it's not mine.",
      "It's ten dollars each."
     ],
     "a": 0,
     "ex": "Could you ～? の依頼に Sure. と引き受け、使い方を教える流れ。"
    },
    {
     "t": "mc",
     "en": "A: I heard you won the speech contest. Congratulations! B: (   )",
     "q": "【準2級・聞く/話す】お祝いの言葉への応答は？",
     "ch": [
      "Thanks. I practiced really hard.",
      "That's too bad. Better luck next time, I hope.",
      "Yes, please. I'd like two.",
      "I'm just looking."
     ],
     "a": 0,
     "ex": "Congratulations! にはお礼を言い、ひと言そえる。"
    },
    {
     "t": "mc",
     "en": "A: How long have you been learning the violin? B: (   )",
     "q": "【準2級・聞く/話す】自然な応答は？",
     "ch": [
      "For about five years.",
      "Twice a week, after school on Mondays.",
      "By train.",
      "It was a gift from my uncle."
     ],
     "a": 0,
     "ex": "How long（期間）には For ～ で答える。Twice a week は頻度（How often）への答え。"
    },
    {
     "t": "mc",
     "q": "【準2級・聞く】A: Excuse me, I bought this shirt yesterday, but it's too small. B: Would you like to exchange it for a larger one? A: Yes, please. 質問: What does the customer want to do?",
     "ch": [
      "Get a bigger shirt.",
      "Get his money back from the store.",
      "Buy another small shirt.",
      "Try on some shoes."
     ],
     "a": 0,
     "ex": "exchange it for a larger one に Yes, please. と答えている。larger＝bigger。"
    },
    {
     "t": "mc",
     "q": "【準2級・聞く】空港のアナウンス: Thank you for waiting. Flight 205 to Sapporo has been delayed because of strong winds. The new departure time is 3:30 p.m. 質問: Why is the flight late?",
     "ch": [
      "The weather is windy.",
      "The plane has a problem with its engine.",
      "The pilot has not arrived.",
      "It is snowing in Sapporo."
     ],
     "a": 0,
     "ex": "because of strong winds が理由。delayed＝late。"
    },
    {
     "t": "mc",
     "q": "【準2級・読む】掲示: The school library will be closed from July 20 to July 25 for painting. Students who have borrowed books should return them by July 19. 質問: What should students with library books do?",
     "ch": [
      "Give them back by the 19th.",
      "Keep them until July 25 and return them later.",
      "Help paint the library walls.",
      "Borrow more books on July 20."
     ],
     "a": 0,
     "ex": "should return them by July 19＝7月19日までに返す（give back）。"
    },
    {
     "t": "mc",
     "q": "【準2級・読む】長文: Honeybees do more than make honey. They fly from flower to flower, and this helps many fruits and vegetables grow. Without them, farmers would have serious trouble. 質問: Why are honeybees important to farmers?",
     "ch": [
      "They help farm plants grow.",
      "They eat harmful insects on the farm.",
      "They make the fields bigger.",
      "They sell honey at markets."
     ],
     "a": 0,
     "ex": "this helps many fruits and vegetables grow が理由。"
    },
    {
     "t": "mc",
     "en": "The printer has run (   ) of paper, so I'll get some more from the office.",
     "q": "【準2級・大問1】(   ) に合う語は？",
     "ch": [
      "out",
      "away",
      "over",
      "down"
     ],
     "a": 0,
     "ex": "run out of＝〜を使い切る・〜がなくなる。"
    },
    {
     "t": "mc",
     "en": "There are many ways to save water at home. (   ), we can take shorter showers.",
     "q": "【準2級・書く】具体例を導く (   ) に合う語句は？",
     "ch": [
      "For example",
      "However",
      "In conclusion",
      "On the other hand"
     ],
     "a": 0,
     "ex": "具体例を挙げるときは For example。However / On the other hand は逆接・対比、In conclusion は結論。"
    },
    {
     "t": "mc",
     "q": "【準2級・書く】質問 \"Do you think students should read newspapers?\" に答える意見文の、最初の文として適切なものは？",
     "ch": [
      "Yes, I think they should.",
      "For these reasons, newspapers are important for students.",
      "Second, newspapers are cheap.",
      "My father reads one every morning."
     ],
     "a": 0,
     "ex": "意見文はまず自分の立場（Yes / No）をはっきり述べる。For these reasons は結論、Second は2つ目の理由で使う。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "I'm looking for someone (   ) can teach me how to play the guitar.",
     "q": "(   ) に入る語は？",
     "ch": [
      "who",
      "whose",
      "which",
      "what"
     ],
     "a": 0,
     "ex": "人（someone）を説明する主格の関係代名詞は who。"
    },
    {
     "t": "mc",
     "en": "You had (   ) take an umbrella. It looks like rain.",
     "q": "(   ) に入る語は？",
     "ch": [
      "better",
      "rather",
      "more",
      "well"
     ],
     "a": 0,
     "ex": "had better＋原形＝〜したほうがよい。"
    },
    {
     "t": "mc",
     "en": "My opinion is different (   ) yours.",
     "q": "(   ) に入る語は？",
     "ch": [
      "from",
      "with",
      "of",
      "at"
     ],
     "a": 0,
     "ex": "be different from＝〜と違う。"
    },
    {
     "t": "mc",
     "q": "英文: Mika's school festival was held last Saturday. Her class sold handmade cookies and used the money to buy books for a children's hospital. 質問: What did Mika's class do with the money?",
     "ch": [
      "They spent it on books for a hospital.",
      "They bought more cookies.",
      "They saved it for next year's festival.",
      "They gave it to their teacher."
     ],
     "a": 0,
     "ex": "used the money to buy books for a children's hospital＝病院のための本に使った。"
    },
    {
     "t": "mc",
     "en": "I've never seen (   ) a beautiful sunset.",
     "q": "(   ) に入る語は？",
     "ch": [
      "such",
      "so",
      "very",
      "too"
     ],
     "a": 0,
     "ex": "such a＋形容詞＋名詞＝こんなに〜な…。so は so beautiful a sunset の語順になる。"
    },
    {
     "t": "mc",
     "en": "Write down the phone number now, (   ) you'll forget it.",
     "q": "(   ) に入る語は？",
     "ch": [
      "or",
      "and",
      "but",
      "so"
     ],
     "a": 0,
     "ex": "命令文＋or ～＝…しなさい、さもないと〜。and だと「そうすれば」で意味が合わない。"
    },
    {
     "t": "mc",
     "en": "A: I have a terrible headache. B: (   ) You should rest.",
     "q": "自然な応答は？",
     "ch": [
      "That's too bad.",
      "Sounds like fun.",
      "Here you are.",
      "I'm glad to hear that."
     ],
     "a": 0,
     "ex": "体調が悪い相手には That's too bad.（お気の毒に）と気づかう。"
    },
    {
     "t": "mc",
     "q": "英文: Ryo wanted to join the soccer team, but practice was every morning at six. Because he lives far from school, he chose the art club instead. 質問: Why didn't Ryo join the soccer team?",
     "ch": [
      "Morning practice was too early for him.",
      "He was not good at playing soccer at all.",
      "The art club had more members.",
      "His parents told him to study more."
     ],
     "a": 0,
     "ex": "practice was every morning at six と he lives far from school から、朝練が早すぎたとわかる。"
    },
    {
     "t": "mc",
     "en": "I'm not sure, but he (   ) be at the library now. He often studies there.",
     "q": "(   ) に入る語は？",
     "ch": [
      "may",
      "need",
      "has",
      "is"
     ],
     "a": 0,
     "ex": "may＋原形＝〜かもしれない。I'm not sure が手がかり。"
    },
    {
     "t": "mc",
     "en": "I had trouble (   ) the station because the map was old.",
     "q": "(   ) に入る語は？",
     "ch": [
      "finding",
      "to find",
      "to be found",
      "found"
     ],
     "a": 0,
     "ex": "have trouble＋〜ing＝〜するのに苦労する。"
    }
   ]
  },
  "pre2plus": {
   "vocab": [
    {
     "t": "mc",
     "en": "The city plans to (   ) the old station building instead of tearing it down.",
     "q": "(   ) に入る語は？",
     "ch": [
      "preserve",
      "persuade",
      "perform",
      "pronounce"
     ],
     "a": 0,
     "ex": "preserve＝保存する。instead of tearing it down（取り壊さずに）が手がかり。"
    },
    {
     "t": "fill",
     "q": "「知識」を英語で（k で始まる）。",
     "a": "knowledge",
     "ex": "knowledge＝知識。動詞 know の名詞形。"
    },
    {
     "t": "mc",
     "en": "The price of vegetables can (   ) a lot depending on the weather.",
     "q": "(   ) に入る語は？",
     "ch": [
      "vary",
      "apologize",
      "graduate",
      "breathe"
     ],
     "a": 0,
     "ex": "vary＝変わる・さまざまである。depending on ～（〜によって）とよく一緒に使う。"
    },
    {
     "t": "mc",
     "en": "The museum has a large (   ) of old coins from around the world.",
     "q": "(   ) に入る語は？",
     "ch": [
      "collection",
      "connection",
      "direction",
      "conversation"
     ],
     "a": 0,
     "ex": "collection＝収集品・コレクション。a collection of ～。"
    },
    {
     "t": "fill",
     "q": "「解決策」を英語で（s で始まる）。",
     "a": "solution",
     "ex": "solution＝解決策。a solution to the problem。"
    },
    {
     "t": "mc",
     "en": "Plastic waste is a serious (   ) to sea animals.",
     "q": "(   ) に入る語は？",
     "ch": [
      "threat",
      "treat",
      "throat",
      "thunder"
     ],
     "a": 0,
     "ex": "threat＝脅威。a threat to ～＝〜にとっての脅威。"
    },
    {
     "t": "mc",
     "en": "The city decided to (   ) smoking in all of its parks.",
     "q": "(   ) に入る語は？",
     "ch": [
      "ban",
      "borrow",
      "breathe",
      "boil"
     ],
     "a": 0,
     "ex": "ban＝禁止する。"
    },
    {
     "t": "fill",
     "q": "「利点・長所」を英語で（a で始まる）。",
     "a": "advantage",
     "ex": "advantage＝利点・長所（⇔ disadvantage）。"
    },
    {
     "t": "mc",
     "en": "The two brothers look so (   ) that people often mix them up.",
     "q": "(   ) に入る語は？",
     "ch": [
      "similar",
      "familiar",
      "popular",
      "regular"
     ],
     "a": 0,
     "ex": "similar＝似ている。mix them up（取りちがえる）が手がかり。"
    },
    {
     "t": "mc",
     "en": "The scientist (   ) an experiment to test her idea.",
     "q": "(   ) に入る語は？",
     "ch": [
      "conducted",
      "connected",
      "confused",
      "complained"
     ],
     "a": 0,
     "ex": "conduct an experiment＝実験を行う。"
    },
    {
     "t": "mc",
     "en": "The store will (   ) its opening hours in December so that more people can shop at night.",
     "q": "(   ) に入る語は？",
     "ch": [
      "extend",
      "expect",
      "explode",
      "express"
     ],
     "a": 0,
     "ex": "extend＝延長する。夜も買い物できるように営業時間をのばす。"
    },
    {
     "t": "fill",
     "q": "「割合・パーセンテージ」を英語で（p で始まる）。",
     "a": "percentage",
     "ac": [
      "percent",
      "proportion"
     ],
     "ex": "percentage＝割合。percent・proportion も可。"
    },
    {
     "t": "mc",
     "en": "The teacher asked us to (   ) the two graphs and find the differences.",
     "q": "(   ) に入る語は？",
     "ch": [
      "compare",
      "compete",
      "complain",
      "compose"
     ],
     "a": 0,
     "ex": "compare＝比べる。find the differences（ちがいを見つける）が手がかり。"
    },
    {
     "t": "mc",
     "en": "There is not enough (   ) to prove that he took the money.",
     "q": "(   ) に入る語は？",
     "ch": [
      "evidence",
      "audience",
      "experience",
      "entrance"
     ],
     "a": 0,
     "ex": "evidence＝証拠。prove（証明する）が手がかり。"
    },
    {
     "t": "fill",
     "q": "「不足」を英語で（s で始まる）。",
     "a": "shortage",
     "ac": [
      "scarcity"
     ],
     "ex": "shortage＝不足。a water shortage＝水不足。形容詞 short から。"
    },
    {
     "t": "mc",
     "en": "This medicine is very (   ) — my headache was gone in ten minutes.",
     "q": "(   ) に入る語は？",
     "ch": [
      "effective",
      "expensive",
      "embarrassed",
      "electric"
     ],
     "a": 0,
     "ex": "effective＝効果的な。すぐ頭痛が消えた＝よく効く。"
    }
   ],
   "grammar": [
    {
     "t": "mc",
     "en": "This is the village (   ) my father grew up.",
     "q": "(   ) に入る語は？",
     "ch": [
      "where",
      "which",
      "what",
      "whose"
     ],
     "a": 0,
     "ex": "場所を説明する関係副詞 where。あとに完全な文（my father grew up）が続く。"
    },
    {
     "t": "mc",
     "en": "I (   ) for an hour when the bus finally came.",
     "q": "(   ) に入る語は？",
     "ch": [
      "had been waiting",
      "have been waiting",
      "am waiting",
      "will wait"
     ],
     "a": 0,
     "ex": "過去のある時点（バスが来た時）まで続いていた動作 → 過去完了進行形 had been ～ing。"
    },
    {
     "t": "mc",
     "en": "I remember (   ) this temple when I was a child.",
     "q": "(   ) に入る語は？",
     "ch": [
      "visiting",
      "to visit",
      "to be visited",
      "visit"
     ],
     "a": 0,
     "ex": "remember＋動名詞＝〜したことを覚えている（remember to do は「忘れずに〜する」）。"
    },
    {
     "t": "mc",
     "en": "I saw a man (   ) the street while the light was still red.",
     "q": "(   ) に入る語は？",
     "ch": [
      "crossing",
      "to cross",
      "crosses",
      "to crossing"
     ],
     "a": 0,
     "ex": "see＋人＋現在分詞＝人が〜しているのを見る。to不定詞や動詞の現在形は置けない。"
    },
    {
     "t": "mc",
     "en": "She had her bicycle (   ) at the shop yesterday.",
     "q": "(   ) に入る語は？",
     "ch": [
      "repaired",
      "repair",
      "to repair",
      "repairing"
     ],
     "a": 0,
     "ex": "have＋物＋過去分詞＝物を〜してもらう。"
    },
    {
     "t": "mc",
     "en": "If it (   ) not been for your advice, I would have failed.",
     "q": "(   ) に入る語は？",
     "ch": [
      "had",
      "has",
      "were",
      "would"
     ],
     "a": 0,
     "ex": "If it had not been for ～＝もし〜がなかったら（仮定法過去完了）。"
    },
    {
     "t": "mc",
     "en": "He is the student (   ) painting won the first prize.",
     "q": "(   ) に入る語は？",
     "ch": [
      "whose",
      "whom",
      "which",
      "what"
     ],
     "a": 0,
     "ex": "所有を表す関係代名詞 whose＋名詞（その生徒の絵）。"
    },
    {
     "t": "mc",
     "en": "I (   ) have brought an umbrella. I'm completely wet now.",
     "q": "(   ) に入る語は？",
     "ch": [
      "should",
      "must",
      "will",
      "need not"
     ],
     "a": 0,
     "ex": "should have＋過去分詞＝〜すべきだったのに（しなかった）。今ずぶぬれ＝かさを持ってこなかったことを後悔している。"
    },
    {
     "t": "mc",
     "en": "This library has three times (   ) books as our school library.",
     "q": "(   ) に入る語は？",
     "ch": [
      "as many",
      "as much",
      "more than",
      "so many"
     ],
     "a": 0,
     "ex": "倍数＋as many＋複数名詞＋as ～＝〜の…倍の数の。books は数えられるので many。"
    },
    {
     "t": "mc",
     "en": "It is no use (   ) about the past.",
     "q": "(   ) に入る語は？",
     "ch": [
      "worrying",
      "to worrying",
      "worry",
      "worried"
     ],
     "a": 0,
     "ex": "It is no use＋動名詞＝〜してもむだだ。"
    },
    {
     "t": "mc",
     "en": "The teacher told us (   ) our phones during the test.",
     "q": "(   ) に入る語は？",
     "ch": [
      "not to use",
      "to not using",
      "don't use",
      "not using"
     ],
     "a": 0,
     "ex": "tell＋人＋not to do＝人に〜しないように言う。not は to の前。"
    },
    {
     "t": "mc",
     "en": "The man (   ) to the principal is our new coach.",
     "q": "(   ) に入る語は？",
     "ch": [
      "talking",
      "talked",
      "talks",
      "is talking"
     ],
     "a": 0,
     "ex": "現在分詞が後ろから名詞を説明：the man talking to ～＝〜と話している男の人。文の動詞は is。"
    }
   ],
   "technique": [
    {
     "t": "mc",
     "en": "A: Do you think high school students should do volunteer work? B: (   )",
     "q": "【準2+ 聞く/話す】意見を求められた応答は？",
     "ch": [
      "Yes. It teaches them about society.",
      "No, I didn't go to the volunteer center last week.",
      "It starts at nine tomorrow morning at the station.",
      "Thank you. I'd love another cup of tea."
     ],
     "a": 0,
     "ex": "Do you think ～? には Yes/No＋理由で答える。"
    },
    {
     "t": "mc",
     "q": "【準2+ 読む】長文: A town in the mountains started a bus service that runs only when residents call for it. As a result, fuel costs dropped by half. 質問: What happened after the service started?",
     "ch": [
      "The town spent less on fuel.",
      "More residents bought their own cars.",
      "The buses began to run every ten minutes.",
      "The town stopped all of its bus services."
     ],
     "a": 0,
     "ex": "fuel costs dropped by half＝燃料費が半分に減った＝spent less on fuel。"
    },
    {
     "t": "mc",
     "q": "【準2+ 聞く】A: I'd like to borrow this DVD, please. B: I'm sorry, but you have three books that are overdue. You need to return them first. 質問: What does A have to do before borrowing the DVD?",
     "ch": [
      "Bring back some books.",
      "Pay for the DVD at the front desk.",
      "Buy three new books for the library.",
      "Show a student card to the librarian."
     ],
     "a": 0,
     "ex": "You need to return them first＝まず本を返す＝bring back。overdue＝返却期限を過ぎた。"
    },
    {
     "t": "mc",
     "q": "【準2+ 書く】意見文で、2つ目の理由を述べ始めるときに適切な表現は？",
     "ch": [
      "In addition, …",
      "In conclusion, …",
      "For these reasons, …",
      "In my opinion, …"
     ],
     "a": 0,
     "ex": "In addition＝さらに（理由の追加）。In conclusion と For these reasons は結論、In my opinion は意見の導入。"
    },
    {
     "t": "mc",
     "en": "A: I can't decide which club to join this year. B: (   )",
     "q": "【準2+ 聞く/話す】自然な応答は？",
     "ch": [
      "Why don't you visit a few first?",
      "Yes, I joined the tennis club three years ago, too.",
      "No, the club room is not on the third floor.",
      "It was a really exciting game last night."
     ],
     "a": 0,
     "ex": "迷っている相手に Why don't you ～?（〜してみたら？）と提案する応答。"
    },
    {
     "t": "mc",
     "q": "【準2+ 読む】長文: Many convenience stores now sell food that must be eaten soon at a lower price so that less of it is thrown away. 質問: Why do the stores lower the price of some food?",
     "ch": [
      "To reduce food waste.",
      "To attract more tourists from abroad.",
      "To sell newer food at a higher price.",
      "To close the stores earlier at night."
     ],
     "a": 0,
     "ex": "so that less of it is thrown away（目的）＝捨てられる量を減らす＝reduce food waste。"
    },
    {
     "t": "mc",
     "q": "【準2+ 聞く】A: How was the concert last night? B: The music was great, but we sat so far from the stage that I could hardly see the singer. 質問: What was B's problem?",
     "ch": [
      "The seats were too far away.",
      "The music was too loud to enjoy.",
      "The singer did not come to the concert.",
      "The tickets were sold out before B arrived."
     ],
     "a": 0,
     "ex": "so far from the stage that I could hardly see＝席が遠すぎてほとんど見えなかった。音楽は great と言っている。"
    },
    {
     "t": "mc",
     "en": "A: What do you think about using AI for homework? B: (   )",
     "q": "【準2+ 聞く/話す】意見を述べる応答は？",
     "ch": [
      "It's useful, but we still need to think for ourselves.",
      "Yes, I finished all of my homework before dinner yesterday.",
      "My homework is in the blue bag by the classroom door.",
      "No, thank you. I already have two of them at home."
     ],
     "a": 0,
     "ex": "長所を認めつつ注意点も述べる、両面からの意見。"
    },
    {
     "t": "mc",
     "q": "【準2+ 読む】長文: According to a survey, students who eat breakfast every day tend to get better grades. However, about one in five students said they often skip it. 質問: What did about 20 percent of the students say?",
     "ch": [
      "They often go without breakfast.",
      "They get better grades than other students.",
      "They eat breakfast with their families every day.",
      "They do not like answering surveys at school."
     ],
     "a": 0,
     "ex": "one in five＝5人に1人＝20%。skip it＝朝食を抜く＝go without breakfast。"
    },
    {
     "t": "mc",
     "q": "【準2+ 書く】「町にもっと図書館を作るべきか」の意見文。具体例を挙げる文として適切なのは？",
     "ch": [
      "For example, students could study there after school.",
      "However, I do not think that this is a good idea.",
      "In conclusion, I agree with this opinion for two reasons.",
      "I think so, and I have two reasons to support my opinion."
     ],
     "a": 0,
     "ex": "For example＝たとえば（具体例の導入）。他は反対・結論・意見の表明の文。"
    }
   ],
   "practice": [
    {
     "t": "mc",
     "en": "The match will be played (   ) of the weather, so bring a raincoat.",
     "q": "(   ) に入る語は？",
     "ch": [
      "regardless",
      "according",
      "although",
      "despite"
     ],
     "a": 0,
     "ex": "regardless of＝〜に関係なく。despite は of をつけずに使う。"
    },
    {
     "t": "mc",
     "en": "It was careless (   ) you to leave the door unlocked.",
     "q": "(   ) に入る語は？",
     "ch": [
      "of",
      "for",
      "with",
      "about"
     ],
     "a": 0,
     "ex": "It is＋人の性質を表す形容詞（careless, kind など）＋of 人 to do。"
    },
    {
     "t": "mc",
     "en": "Our teacher (   ) us to read at least one English book during the summer vacation.",
     "q": "(   ) に入る語は？",
     "ch": [
      "advised",
      "suggested",
      "explained",
      "said"
     ],
     "a": 0,
     "ex": "advise＋人＋to do＝人に〜するよう勧める。suggest・explain・say はこの形をとらない。"
    },
    {
     "t": "mc",
     "en": "The teacher pointed (   ) several mistakes in my essay.",
     "q": "(   ) に入る語は？",
     "ch": [
      "out",
      "off",
      "away",
      "over"
     ],
     "a": 0,
     "ex": "point out＝〜を指摘する。"
    },
    {
     "t": "mc",
     "q": "英文: The school festival was moved from September to November because the gym was being repaired. 質問: Why was the festival held later than usual?",
     "ch": [
      "The gym could not be used.",
      "Too many students were sick in September.",
      "The weather is usually better in November.",
      "The teachers were busy with exams."
     ],
     "a": 0,
     "ex": "because the gym was being repaired＝体育館が修理中だった＝使えなかった。"
    },
    {
     "t": "mc",
     "en": "The new stadium is still (   ) construction and will open next spring.",
     "q": "(   ) に入る語は？",
     "ch": [
      "under",
      "below",
      "beneath",
      "during"
     ],
     "a": 0,
     "ex": "under construction＝建設中。"
    },
    {
     "t": "mc",
     "en": "He went to bed without (   ) his teeth.",
     "q": "(   ) に入る語は？",
     "ch": [
      "brushing",
      "to brush",
      "brushed",
      "being brushed"
     ],
     "a": 0,
     "ex": "前置詞 without のあとは動名詞＝〜しないで。"
    },
    {
     "t": "mc",
     "en": "This smartphone is superior (   ) the old model in battery life.",
     "q": "(   ) に入る語は？",
     "ch": [
      "to",
      "than",
      "from",
      "over"
     ],
     "a": 0,
     "ex": "be superior to＝〜よりすぐれている。than ではなく to を使う。"
    },
    {
     "t": "mc",
     "en": "This novel is so interesting that it is worth (   ) twice.",
     "q": "(   ) に入る語は？",
     "ch": [
      "reading",
      "to read",
      "read",
      "to be read"
     ],
     "a": 0,
     "ex": "be worth＋動名詞＝〜する価値がある。"
    },
    {
     "t": "mc",
     "q": "英文: Ms. Tanaka started bringing her own bottle to work, and she now spends half as much on drinks as before. 質問: How has Ms. Tanaka's spending on drinks changed?",
     "ch": [
      "It has dropped by fifty percent.",
      "It has doubled since last year.",
      "It has stayed about the same.",
      "It has risen a little each month."
     ],
     "a": 0,
     "ex": "half as much as before＝以前の半分＝50%減った。"
    }
   ]
  }
 }
};
