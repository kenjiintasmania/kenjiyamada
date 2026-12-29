/* assets/entries.js ─ トップ画面の入口を1枚にまとめた表（2026-12-28）
 * ------------------------------------------------------------------
 * トップ画面（index.html）の4つの表示（メイン／難易度順／まずはここから／おすすめカリキュラム）は、
 * ぜんぶこの表から描く。新しいページを足すときは、ENTRIES に1行足すだけでよい（4つの表示すべてに出る）。
 * 描くところは assets/topview.js。ここにあるのは表と、表を引く小さな関数だけ（画面を持たない）。
 * テストは tools/tests/top_entries.test.mjs。
 *
 * ■ 1行の中身
 *   id     … しるし。assets/school.js の hide に書くと、その導入先では出なくなる。
 *   href   … 行き先（今までのトップと同じ URL）。
 *   e・t・d … 絵文字・名前・ひとこと説明。
 *   skill  … メイン表示でどの段に出すか。read 読む／listen 聞く／write 書く／speak 話す／base 土台（単語・文法）／my いちばん下のボタン。
 *   also   … もう1つの段にも出すとき（[{skill, t, d}]）。行き先は同じ。
 *   lv     … 難易度順でどの級の行に出すか。"any"＝どの級でも／["4","3"]＝その級／"each"＝7級〜2級のぜんぶの行（級ごとの入口がある）。
 *   lvHref … lv が "each" のとき、級ごとの行き先。{lv} の所に級のしるしが入る（lvMap があれば、それで読みかえる）。
 *   lvCols … 難易度順で、skill とちがう列にも出すとき（[{skill, t}]）。
 *   added  … そのページを足した日（git の記録から）。新しい順に「新しく入ったもの」に出る。
 *   trend  … true の1つが、メイン表示のいちばん上の「おすすめ」に出る。
 *   cat    … 前のトップの分類のしるし（c-words など）。school.js の hide に分類のしるしが書いてあっても、今までどおり外れるように残してある。
 *   hideBy … id・cat のほかに、このしるしが hide にあっても外す（前のトップで同じしるしを使っていた近道）。
 *   bar    … タイルの左の色。
 *
 * ■ 仮の値（先生の返事で変える所）
 *   ・各入口の skill と lv の割りふり。
 *   ・START（まずはここから）の5つの文言。順番は先生が決めた（2026-12-28）。
 *
 * ■ 小学生に関わる所の言葉（2026-12-28・先生の依頼。3回の直しをまとめた今の決まり）
 *   1回目「小学生に関わるところはひらがな多めに。全部ひらがなだと逆に読みにくいので小1〜2漢字だけ採用」
 *   2回目「中学生には逆に読みにくい　ルビにして」（難易度順の説明文と、上の「難易度順」のボタン）
 *   3回目「「ぶんきくんれん」「ひんし」これらもルビでいこう　ひらがなばかりになるよりいい」
 *   ・対象は、難易度順の説明文と 7級・6級の行（LEVELS の kid:true）、まずはここから（START と、その表示の説明・灯の言葉）、はじめての人の入口。
 *   ・小1〜2の漢字（KANJI12。学年別漢字配当表の 第1学年 80字・第2学年 160字）は、そのまま。
 *   ・それより上の漢字が入る語のうち、漢語・用語・名前（分岐訓練、品詞、英検、級、単語、場面 など）は、漢字にルビ。やさしい言葉は ひらがな（仮）。
 *   ・ルビの書き方は ｜語《よみ》。画面に出す所は assets/ruby.js の Ruby.html() を通す（assets/topview.js の rb()）。
 *   ・ルビの外に KANJI12 に無い漢字が残っていないこと、ルビが要る語にだけ付いていることは、試験で見る（kidBad）。
 *   ・入口の名前は、その場所での見せ方だけを変える（kt）。メイン表示や5級より上の行の名前（t）、行き先、記録のキーは変えない。
 *   ・7級・6級の行と まずはここから は、言葉の区切りに空白を入れる（仮）。難易度順の説明文は、空白なしの ふつうの文。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TopEntries = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  /* メイン表示の段。上から 読む・聞く・書く・話す、5段目が土台。 */
  var SKILLS = [
    { id: "read", name: "読む", e: "📖", lead: "読み物・英検・模試・読解", bar: "#3157c8" },
    { id: "listen", name: "聞く", e: "🎧", lead: "耳でつかむ・試合を聞く", bar: "#7a4fd0" },
    { id: "write", name: "書く", e: "✏️", lead: "打つ・ならべる・文を組む", bar: "#2a8a80" },
    { id: "speak", name: "話す", e: "🗣️", lead: "AIを相手に声で話す", bar: "#c0621b" },
    { id: "base", name: "土台（単語・文法）", e: "🧱", lead: "4つの技能をささえる単語と文法", bar: "#6b6f78" }
  ];
  var FOUR = ["read", "listen", "write", "speak"];

  /* 難易度順の行。読み物の本だな（yomimono/core.js の SHELVES）と同じ級・同じ学年のめやす。 */
  var LEVELS = [
    { id: "7", name: "7級", sub: "小学校中学年くらい", kid: true, kname: "7｜級《きゅう》", ksub: "小学校 中学年くらい" },
    { id: "6", name: "6級", sub: "小学校高学年くらい", kid: true, kname: "6｜級《きゅう》", ksub: "小学校 高学年くらい" },
    { id: "5", name: "5級", sub: "中学1年くらい" },
    { id: "4", name: "4級", sub: "中学2年くらい" },
    { id: "3", name: "3級", sub: "中学3年くらい" },
    { id: "p2", name: "準2級", sub: "高校1〜2年くらい" },
    { id: "p2p", name: "準2級プラス", sub: "高校2年くらい" },
    { id: "2", name: "2級", sub: "高校3年くらい" }
  ];

  var EIKEN_LV = { p2: "pre2", p2p: "pre2plus" };
  var KAIWA_LV = { "7": "K7", "6": "K6", "5": "L1", "4": "L2", "3": "L3", p2: "L4", p2p: "L5", "2": "L6" };

  var ENTRIES = [
    /* ---- 読む ---- */
    { id: "yomimono", href: "yomimono/index.html", e: "📚", t: "読み物の本だな", kt: "読みものの 本だな", d: "楽しむための読み物。級ごとの段。点はつきません",
      skill: "read", also: [{ skill: "listen", t: "耳から読む（読み物の本だな）", d: "本を耳で聞いて、どっちの話かを2択でつかむ" }],
      lv: "each", lvHref: "yomimono/index.html#lv={lv}", lvCols: [{ skill: "listen", t: "耳から読む" }],
      added: "2026-12-27", cat: "c-test", bar: "#3157c8" },
    { id: "eiken", href: "eiken/index.html", e: "🎯", t: "英検", kt: "｜英検《えいけん》", d: "英検対策のドリル（7〜2級）。級判定・4技能・長文",
      skill: "read", lv: "each", lvHref: "eiken/index.html?g={lv}", lvMap: EIKEN_LV, added: "2026-06-19", bar: "#c23b22" },
    { id: "mogi", href: "mogi/index.html", e: "📝", t: "模擬テスト", d: "中2・中3の習熟度テスト対策。自動採点",
      skill: "read", lv: ["4", "3"], added: "2026-06-19", cat: "c-test", bar: "#3157c8" },
    { id: "okayama", href: "mogi/okayama.html", e: "🏫", t: "入試模試", d: "県立入試スタイル（満点は模試ごとにちがう）",
      skill: "read", lv: ["3"], added: "2026-06-26", cat: "c-test", bar: "#3157c8" },
    { id: "dojo", href: "dojo/index.html", e: "🥋", t: "読解道場", d: "テクを学ぶ→スキルを鍛える→県模試で実践",
      skill: "read", lv: ["3"], added: "2026-07-17", cat: "c-test", bar: "#2e8b57" },

    /* ---- 聞く ---- */
    { id: "listening", href: "listening/index.html", e: "🎧", t: "音の道場", d: "疑似リスニング・スピーキング（音声ファイル不要）",
      skill: "listen", lv: "any", added: "2026-08-21", cat: "c-talk", bar: "#7a4fd0" },
    { id: "vote", href: "vote/index.html", e: "🗳️", t: "ディベート投票", d: "試合を聞いて、10の観点でえらんで投票",
      skill: "listen", lv: "any", added: "2026-12-09", cat: "c-talk", bar: "#4a6fe0" },
    { id: "vote_happyo", href: "vote/happyo.html", e: "🗳️", t: "ディベート投票（発表のみ）", d: "スライドなしの試合用。6つの観点でえらんで投票",
      skill: "listen", lv: "any", added: "2026-12-22", cat: "c-talk", bar: "#4a6fe0" },

    /* ---- 書く ---- */
    { id: "typing", href: "typing/index.html", e: "⌨️", t: "高速例文タイピング", d: "例文を2分ずつ打って、はやさと正確さでピラミッドをつくる（3コース）",
      skill: "write", lv: "any", added: "2026-12-22", cat: "c-words", trend: true, bar: "#2a8a80" },
    { id: "bunki", href: "bunki/index.html", e: "🔀", t: "分岐訓練", d: "言いたいことを英語の形にする順番の練習。第1分岐「＝ か V か」から",
      skill: "write", lv: ["5", "4", "3"], added: "2026-12-26", cat: "c-words", bar: "#2a8a80" },
    { id: "gojun", href: "gojun/index.html", e: "🧱", t: "語順文法テスト", d: "主語｜助動詞｜動詞｜目的語…の箱にうめる。えらぶ／じぶんで打つ",
      skill: "write", lv: ["5", "4", "3"], added: "2026-09-02", cat: "c-words", bar: "#6a50b8" },
    { id: "challenge", href: "challenge/index.html", e: "⚡", t: "挑戦モード", d: "単語50問・並べ替え英作文・英検二次プロンプト（練習専用）",
      skill: "write", lv: ["4", "3"], added: "2026-06-26", cat: "c-words", bar: "#c23b22" },

    /* ---- 話す ---- */
    { id: "kaiwa", href: "kaiwa/index.html", e: "🗣️", t: "AI会話", d: "ウォーミングアップ・世界交流・ディベート音読と実践。AIを相手に声で話す",
      skill: "speak", lv: "any", added: "2026-12-08", cat: "c-talk", bar: "#4a6fe0" },
    { id: "bamen", href: "kaiwa/bamen.html", e: "🎭", t: "場面で会話", kt: "｜場面《ばめん》で 会話", d: "場面カードをえらんで、AIと会話。級ごとの8段",
      skill: "speak", lv: "each", lvHref: "kaiwa/bamen.html?lv={lv}", lvMap: KAIWA_LV,
      added: "2026-12-22", cat: "c-talk", hideBy: ["kaiwa"], bar: "#b0318f" },
    { id: "presenter", href: "kaiwa/presenter.html", e: "🎤", t: "プレゼンターモード", d: "メモをもとに、AIに向かって発表する",
      skill: "speak", lv: "any", added: "2026-12-24", cat: "c-talk", hideBy: ["kaiwa"], bar: "#8a5a2b" },
    { id: "aimode", href: "aimode/index.html", e: "🧭", t: "AI練習メニュー", d: "討論・探求・プレゼン練習。探究カルテと発表カルテもここから",
      skill: "speak", lv: "any", added: "2026-09-01", cat: "c-talk", bar: "#4a6fe0" },
    { id: "tane", href: "tane/index.html", e: "🌱", t: "STEAM探求", d: "AIといろいろな話題を話して、自分の「もっと知りたい」をワードクラウドにする",
      skill: "speak", lv: "any", added: "2026-12-22", cat: "c-talk", bar: "#2e8b57" },

    /* ---- 土台（単語・文法） ---- */
    { id: "words", href: "words/index.html", e: "📕", t: "単語アプリ", d: "品詞ごとに練習（基本編＋拡張編・合計2000語）",
      skill: "base", lv: "any", added: "2026-06-19", cat: "c-words", bar: "#2a8a80" },
    { id: "m-words", href: "mastery/index.html", e: "⏱️", t: "2000語 到達度テスト", d: "先生が受付を開けている間だけ。100語×20セット",
      skill: "base", lv: "any", added: "2026-09-15", cat: "c-mastery", bar: "#6b6f78" },
    { id: "m-idiom", href: "mastery/idiom.html", e: "🧩", t: "熟語200語 到達度テスト", d: "受付中だけ。20連語×10セット",
      skill: "base", lv: "any", added: "2026-10-05", cat: "c-mastery", bar: "#6b6f78" },
    { id: "m-katsuyo", href: "mastery/katsuyo.html", e: "🔄", t: "活用編 到達度テスト", d: "受付中だけ。動詞150語＋形容詞50語の3形",
      skill: "base", lv: "any", added: "2026-10-09", cat: "c-mastery", bar: "#6b6f78" },
    { id: "m-gram", href: "mastery/gram.html", e: "🧱", t: "全文法 到達度テスト", d: "受付中だけ。33項目×5文を7つの箱にえらんで入れる",
      skill: "base", lv: "any", added: "2026-09-16", cat: "c-mastery", bar: "#6b6f78" },
    { id: "m-gram2", href: "mastery/gram2.html", e: "⌨️", t: "全文法 到達度テスト 上級編", d: "受付中だけ。同じ33項目×5文を自分で打つ",
      skill: "base", lv: "any", added: "2026-10-05", cat: "c-mastery", bar: "#6b6f78" },
    { id: "jigaku", href: "jigaku/index.html", e: "📔", t: "自学マイページ", d: "自分でまとめた単語リストからAIに出題させて、自分で採点する",
      skill: "base", lv: "any", added: "2026-08-20", bar: "#0f766e" },
    { id: "manabi", href: "manabi/index.html", e: "📗", t: "学びの教科書", d: "勉強の仕方の勉強。8章の短い話と、場面の問題（どこにも送りません）",
      skill: "base", lv: "any", added: "2026-12-28", bar: "#a5720b" },

    /* ---- いちばん下のボタン（どの表示でも出る） ---- */
    { id: "me", href: "me/index.html", e: "📊", t: "マイページ（成績まとめ）", d: "これまでの記録をまとめて確認・先生に送信",
      skill: "my", lv: "any", added: "2026-06-20" },
    { id: "hyoka", href: "hyoka/index.html", e: "📐", t: "英検の評価ページ", d: "級別問題は「読む・聞く」の推定値、AI会話は二次試験突破のめやす（このアプリ内の推定）",
      skill: "my", lv: "any", added: "2026-12-22" }
  ];

  /* まずはここから：入口を5つにしぼり、順番は固定（先生が決めた 2026-12-28）。
     id は ENTRIES の行。href はその中の入口（無ければ行の href）。lamp は「できた所の灯」をどの記録で見るか（assets/topview.js の LAMPS）。 */
  /* まずはここから の5つ。小学生も読む所なので、ひらがな多め（漢字は KANJI12 だけ）。前の言葉は ARCHITECTURE.md に残してある。 */
  var START = [
    { id: "typing", href: "typing/index.html?course=c1", t: "タイピングの コース1", d: "見たまま うつ ところから。ゆびが ｜英語《えいご》に なれる", lamp: "typing" },
    { id: "words", t: "｜単語《たんご》の ｜基本編《きほんへん》", d: "ひらいたら 「｜基本編《きほんへん》」を えらぶ。｜品詞《ひんし》ごとに 少しずつ", lamp: "words" },
    { id: "bunki", t: "｜分岐訓練《ぶんきくんれん》の ｜第《だい》1｜分岐《ぶんき》", d: "「＝ か V か」。｜英語《えいご》の 文は、ここから きまる", lamp: "bunki" },
    { id: "yomimono", href: "yomimono/index.html#lv=7", t: "読みもの 7｜級《きゅう》の 「耳から読む」", d: "7｜級《きゅう》の 本を ひらいて 「耳から読む」。聞いて、どっちの 話かを えらぶ", lamp: "mimi7" },
    { id: "bamen", href: "kaiwa/bamen.html?lv=K7", t: "｜場面《ばめん》で 会話の 1｜段《だん》目", d: "いちばん やさしい ｜段《だん》で、AIと ｜英語《えいご》で 話してみる", lamp: "bamen" }
  ];

  /* 学年別漢字配当表（文部科学省・小学校学習指導要領 国語 別表）の 第1学年 80字 と 第2学年 160字。
     2026-12-28 に文部科学省のページ（平成10年告示の版）から写した。字数は試験で数えている。 */
  var KANJI1 = "一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六";
  var KANJI2 = "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話";
  var KANJI12 = KANJI1 + KANJI2;
  /* 文字列の中の、KANJI12 に無い漢字を返す（空なら、小学生向けの所に置いてよい）。 */
  function kidBad(text) {
    var out = [], m = String(text == null ? "" : text).match(/[\u3005\u3400-\u4dbf\u4e00-\u9fff]/g) || [];
    for (var i = 0; i < m.length; i++) if (KANJI12.indexOf(m[i]) < 0 && out.indexOf(m[i]) < 0) out.push(m[i]);
    return out;
  }

  function byId(id) { for (var i = 0; i < ENTRIES.length; i++) if (ENTRIES[i].id === id) return ENTRIES[i]; return null; }

  /* その導入先で出すか（school.js の hide）。id・前の分類のしるし・hideBy のどれかが hide にあれば出さない。 */
  function shown(e, hide) {
    hide = hide || [];
    if (hide.indexOf(e.id) >= 0) return false;
    if (e.cat && hide.indexOf(e.cat) >= 0) return false;
    for (var i = 0; i < (e.hideBy || []).length; i++) if (hide.indexOf(e.hideBy[i]) >= 0) return false;
    return true;
  }
  function visible(hide) { return ENTRIES.filter(function (e) { return shown(e, hide); }); }

  /* 級ごとの行き先。級ごとの入口が無い行は、いつもの href。 */
  function hrefFor(e, lv) {
    if (!lv || e.lv !== "each" || !e.lvHref) return e.href;
    return e.lvHref.replace("{lv}", (e.lvMap && e.lvMap[lv]) || lv);
  }
  /* その行が、その級の行に出るか。 */
  function inLevel(e, lv) {
    if (e.lv === "each") return true;
    return Array.isArray(e.lv) && e.lv.indexOf(lv) >= 0;
  }
  /* 新しい順。同じ日は表の上にあるものが先。 */
  function newest(list, n) {
    var a = list.filter(function (e) { return !!e.added; }).map(function (e, i) { return { e: e, i: i }; });
    a.sort(function (x, y) { return x.e.added < y.e.added ? 1 : (x.e.added > y.e.added ? -1 : x.i - y.i); });
    return a.slice(0, n).map(function (x) { return x.e; });
  }

  return { SKILLS: SKILLS, FOUR: FOUR, LEVELS: LEVELS, ENTRIES: ENTRIES, START: START,
    KANJI1: KANJI1, KANJI2: KANJI2, KANJI12: KANJI12, kidBad: kidBad,
    byId: byId, shown: shown, visible: visible, hrefFor: hrefFor, inLevel: inLevel, newest: newest };
});
