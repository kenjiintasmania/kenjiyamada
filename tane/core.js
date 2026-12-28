/* tane/core.js ─ STEAM探求（もとの名前は「探求のタネさがし」）の「数えかた」と「文づくり」（画面を持たない部分）
 * ------------------------------------------------------------------
 * 画面（tane/index.html）とテスト（tools/tests/tane_core.test.mjs）の両方から使う。
 *
 * ■ 先生が決めたこと（2026-12-22）
 *   ・AIが、本人の関心事と一切関係ないことも混ぜて話題に出す。
 *     どこで本当の意味で探求が始まるか（対話の往復がくり返されるか）を見る。
 *   ・それを図で表示し、生徒が自分の方向性を俯瞰する。
 *     （2026-12-28 先生の直し：図は1つ。まん中が「わたし」、まわりが話題、その外がその話題で言った言葉、を線でつないだ図で、
 *       名前は「ワードクラウド」。言葉は、言った回数が多いほど大きく出す。言葉だけをならべた図は、やめた）
 *     好きなことでも意外なことでも、自由に選んでよい。
 *   ・そこで初めて、具体物をつくるのか、人に伝えるのか、世界に発信するのかを、生徒が自分で決める。
 *   ・AIは答えを言わない（探究カルテ aimode/mypage.html のプロンプトと同じ考え）。
 *   ・減点方式は使わない。順位や、人とくらべる表示は出さない。
 *
 * ■ このページの受け取り方（探究カルテ・AI会話と同じ形）
 *   アプリがプロンプトを作る → 生徒が外のAIに貼って話す → 「まとめ」と言う
 *   → AIが出した【タネの記録】を貼りもどす → アプリが〈 〉の中（生徒の言葉）だけを数え直す。
 *   AIの感想や評価は読まない。AIには、どの話題が生徒の書いたものかを教えない（話題リストは番号だけ）。
 *
 * ■ 仮の値（先生の返事で変える所。すべて RULES と POOL と GOALS にまとめてある）
 *   ・好きなことは1〜3こ、まぜる話題は3こ。
 *   ・「火がついた」＝1回の対話の中で、その話題について生徒が3回以上しゃべった。
 *   ・「問い」＝生徒の言葉に ？ か「なぜ・どうして・なんで・どうやって」が入っている。
 *   ・ワードクラウドに入れるのは生徒の言葉だけ（AIの言葉は入れない）。
 *   ・ワードクラウドに出す言葉は、話題ごとに多く言った順。火がついた話題は5こまで、ほかの話題は3こまで（RULES.wordsLit／wordsPlain）。
 *     置く場所が無い言葉は出さない（重ねない）。字の大きさは 1回＝12、1回ふえるごとに＋3、5回以上は24（RULES.wordFs…）。
 *     ほかの言葉の回数では変わらない（＝あとから小さくならない）。
 *   ・道筋はゴールごとに5段。段は自分で「できた」をおす（アプリは判定しない）。
 *   ・記録はこの端末の中（tane_v1）。先生に送るのは、企画書の段の企画書と、段階の日付（種さがしをした日・活動開始・中間発表案完成・最終発表案完成）だけ（tane/send.js）。ワードクラウドの記録・問い・行き先のメモは送らない。
 *   ・対話は日本語（探究カルテと同じ）。
 *   ・道具の使い方や書き方の決まり（手順）は、聞かれたらAIが教えてよい。問いの答えは言わない。
 *
 * ■ 問いに育てる段（2026-12-28 追加。先生の「やってみて」で作った。中身は仮）
 *   ・話題をえらんだあと、その話題について問いを3つ書き、1つえらぶ（RULES.toiN）。1つだけ書いても進める。
 *   ・AIに貼る文（toiPrompt）：AIは問いの答えも、しぼった問いの文も出さない。調べられる大きさにしぼる質問だけを、1回に1つ返す。
 *   ・AIと話したあとの問いは、生徒が自分で書きなおす（書かなくてもよい）。点はつけない。数えない。
 *   ・問いは proj[話題].toi に入れる（この端末の中だけ）。書かなくても、行き先（つくる／つたえる／とどける）はえらべる。
 *
 * ■ 企画書の段（2026-12-28 先生の依頼。画面では「問いに育てる段」と置きかえた。問いの記録 proj[話題].toi は消さない）
 *   先生の言葉：「ワードクラウド▶キーワードを２～３こピックアップする▶それを入力し「誰に向けて」「どういう内容を」「どんな手法で」
 *     「どれくらいクオリティで」出すかという入力欄を出す▶…打ち込んで送信すると、企画書が自動作成され、マイページと先生ページに届く」
 *     「その第一案を送信したとて、本人も担任もそのまま「採用」とするわけではなく、そこからブラッシュアップするために
 *       再び企画書を添付したブラッシュアップ用AIモードでブレストする　その後、企画書ページの２つ目のデータとして送信」
 *     「システムとしての承認は却下」（先生は言葉や紙などで GO を出す。アプリは判定しない）
 *   先生の直し（2026-12-28 午後）：「GOはまだ　となぜわかる？　承認ボタン廃止だろ？　記録として言えるのは　種さがし　第１案提出　第２案提出
 *     活動開始　中間発表案完成　最終発表案完成　など生徒が実際にやった/記録にあることだけだろう」
 *     → アプリは GO を記録しない（「GOをもらった」のボタンはやめた）。のこすのは、生徒が実際にやったことの日付だけ。
 *       記録の無い段階は、空らん（「まだ」「未」とは書かない）。
 *   ・企画書は tane_v1 の kikaku に入れる：{ drafts:[{no, ts, keys[], who, what, how, quality, text}], start:{no, ts}|null, mid:{ts}|null, fin:{ts}|null, form:{…書きかけ} }。
 *     案は足すだけ（前の案は書きかえない・消さない）。1文（text）は、アプリが4つのらんをつないで作る（AIは使わない）。
 *   ・AIに貼る文（kkPrompt）：AIは企画書を書きなおさない。質問を1回に1つするだけ。
 *   ・仮の値：キーワードは2〜3こ、らんの長さ、1文のつなぎ方、見本、AIに貼る文（すべて下の「企画書の段」にまとめてある）。
 *
 * ■ 発表案の段（2026-12-28 先生の依頼「この形で作る」。活動開始のあとに開く）
 *   先生の言葉：「「つくる、つたえる、とどける」＝３Dプリンタなどの形にして地域に届ける、スピーチ発表で伝える、論文投稿で世界に届ける」
 *     「注意したいのは中間発表では全員が（英語）スピーチするということ　英語でするかどうかは、前回の桂川町の要望であって、
 *       次に採用される自治体は違うかもしれないということと　それでも論文やスピーチでは英語ができたほうがいいこと
 *       中間発表と最終成果がスピーチとして共通している人は、楽なのではなく、大会に実際に出たり英語で発表したりすることになるため、
 *       言葉だけでも強いというもう１つ上のクオリティが求められるということをはっきりさせておきたい」
 *     同じ日の先生の直し：「「つたえる」は、中間発表と同じ形ですが、だからこそ大会に実際に出たり、英語で発表したりするなど挑戦してみましょう。」
 *       「決まってるわけではないし、ここまで最初から強く言う必要はない」→ 画面・AIに貼る文・マニュアルの「つたえる」の文は、言い切らず、すすめる言い方にした。
 *   ・中間発表案：行き先がどれでも、全員がスピーチの案を作る。企画書のいちばん新しい案と行き先に、
 *     「やったこと」「分かったこと」「のこり」を足し、アプリが はじめ・なか・おわり の骨組みに組む（AIは使わない）。
 *   ・最終発表案：つたえるの人は「出る場」「発表の言葉」「中間発表から強くした所」。つくる・とどけるの人は「結果」「次にやる人へ」
 *     （中間のスピーチは通る点で、成果そのものは形や論文）。
 *   ・送った日が「中間発表案完成」「最終発表案完成」の記録。前の版の「できた」ボタンでおしてあった日付は、そのまま読む（書きかえない）。
 *     発表案は足すだけ（1回目、2回目…）。聞き手役のAIと話したあと、直して送りなおせる。完成の日は、はじめて送った日のまま。
 *   ・発表の言葉は、導入先ごとの設定（assets/school.js の speech.lang："en"｜"ja"｜"choose"）。いまは英語。
 *   ・聞き手役のAIに貼る文（hpPrompt）：AIは聞く人の立場で、質問を1つずつ返すだけ。書きなおさない。答えや案を出さない。
 *     つたえるの人には、実物やスライドなしで伝わるかを聞く。
 *   ・記録は tane_v1 の kikaku に足す：plans:{ mid:[{ts, goal, no, one, did, found, rest, lang}], fin:[{ts, goal, no, one, …}] }、hpForm:{mid, fin}（書きかけ）。
 *   ・仮の値：らんの長さ（80字・出る場は60字）、骨組みへの組み方、送りなおせる回数（hpMax）、最終発表案の「発表の言葉」のえらび方、AIに貼る文。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TaneCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var RULES = {
    likeMax: 3,        // 生徒が書く「好きなこと・気になること」の数（1〜3）
    mixN: 3,           // アプリがまぜる話題の数
    litTurns: 3,       // 1回の対話で、この回数以上しゃべった話題＝火がついた
    quoteMax: 60,      // 1つの発言として読む長さ（文字）
    titleMax: 14,      // 話題の名前の長さ（文字）
    mapTopics: 14,     // ワードクラウドに出す話題の数（多いときは、よく話した順）
    wordsLit: 5,       // ワードクラウドで、火がついた話題のまわりに出す言葉の数（多く言った順）
    wordsPlain: 3,     // ワードクラウドで、そのほかの話題のまわりに出す言葉の数
    wordFsMin: 12,     // 言葉の字の大きさ：1回だけ言った言葉
    wordFsStep: 3,     // 言った回数が1回ふえるごとに、大きくするぶん
    wordFsMax: 24,     // 言葉の字の大きさの上限（5回以上は同じ）
    cloudWords: 70,    // cloud()（話題をまたいだ言葉の数）が返す語の数。画面では使っていない
    toiN: 3,           // 「問いに育てる」で書く問いの数
    toiMax: 60,        // 問い1つの長さ（文字）
    kkKeysMin: 2,      // 企画書：えらぶキーワードの数（2〜3こ）
    kkKeysMax: 3,
    kkDrafts: 30,      // 企画書：残す案の数の上限（第30案まで）
    hpMax: 10          // 発表案：中間・最終それぞれ、送りなおせる回数の上限（10回目まで）
  };

  /* まぜる話題のもと。分野がかたよらないよう、分野ごとに分けてある（1回の対話では、ちがう分野から1つずつ）。 */
  var POOL = [
    { cat: "生きもの", items: ["アリの行列", "深海の生きもの", "カビとキノコ", "渡り鳥の地図", "虫の目に見える世界", "絶滅した動物"] },
    { cat: "からだ", items: ["ねむりと夢", "痛みの感じ方", "においと記憶", "あくびがうつる", "利き手", "時間の感じ方"] },
    { cat: "もののしくみ", items: ["橋が落ちないわけ", "信号の色", "道具のかたち", "渋滞のはじまり", "紙の折り方", "かげの長さ"] },
    { cat: "社会", items: ["お金が紙であること", "ルールを決める人", "うわさの広がり方", "ゴミのゆくえ", "行列にならぶ気持ち", "給食のこんだて"] },
    { cat: "ことば", items: ["方言", "名前のつけ方", "色の名前", "ことわざ", "通じない言葉", "くせ字"] },
    { cat: "数と形", items: ["0という数", "じゃんけんの勝ち方", "地図のゆがみ", "ハチの巣の形", "くじ引きの順番", "カレンダーのずれ"] },
    { cat: "芸術", items: ["音楽で泣くこと", "まねとオリジナル", "笑いのつぼ", "まちの音", "古い建物", "絵の中の光"] },
    { cat: "地球と空", items: ["雲の形", "水のゆくえ", "石の年れい", "星の色", "風の通り道", "砂浜の砂"] }
  ];

  /* ---------- 文字のそろえ ---------- */
  function zen2han(s) {
    return String(s == null ? "" : s).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
  }
  function cleanTitle(s) {
    var t = String(s == null ? "" : s).replace(/[\r\n\t]/g, " ").replace(/[｜|〈〉「」【】*#]/g, "").replace(/\s+/g, " ").trim();
    return t.slice(0, RULES.titleMax);
  }
  function sameTitle(a, b) {
    var x = cleanTitle(a).replace(/\s/g, ""), y = cleanTitle(b).replace(/\s/g, "");
    return !!x && !!y && (x === y || x.indexOf(y) >= 0 || y.indexOf(x) >= 0);
  }

  /* ---------- まぜる話題をえらぶ ----------
     ちがう分野から1つずつ。生徒が書いた言葉と2文字以上かさなる話題と、この端末でもう出した話題は、あとまわしにする。 */
  function pickMix(likes, used, n, rnd) {
    rnd = rnd || Math.random; n = n || RULES.mixN;
    var like = (likes || []).map(cleanTitle).filter(Boolean), usedSet = {};
    (used || []).forEach(function (u) { usedSet[cleanTitle(u)] = 1; });
    function near(item) {
      return like.some(function (l) {
        if (sameTitle(l, item)) return true;
        for (var i = 0; i + 2 <= l.length; i++) { if (item.indexOf(l.slice(i, i + 2)) >= 0) return true; }
        return false;
      });
    }
    var cats = shuffle(POOL.slice(), rnd), out = [], pass, c, items, ok;
    for (pass = 0; pass < 2 && out.length < n; pass++) {
      for (c = 0; c < cats.length && out.length < n; c++) {
        if (out.some(function (o) { return o.cat === cats[c].cat; })) continue;
        items = shuffle(cats[c].items.slice(), rnd);
        ok = items.filter(function (it) { return !near(it) && (pass === 1 || !usedSet[it]); });
        if (ok.length) out.push({ cat: cats[c].cat, title: ok[0] });
      }
    }
    return out.map(function (o) { return o.title; });
  }
  function shuffle(a, rnd) {
    rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* 1回の対話の「話題リスト」を作る。order＝AIに見せる順（好きなこととまぜる話題を、まぜてならべる）。 */
  function makeRound(likes, used, rnd) {
    var like = [], seen = {};
    (likes || []).forEach(function (l) { var t = cleanTitle(l); if (t && !seen[t] && like.length < RULES.likeMax) { seen[t] = 1; like.push(t); } });
    var mix = pickMix(like, used, RULES.mixN, rnd);
    var order = shuffle(like.map(function (t) { return { title: t, kind: "like" }; })
      .concat(mix.map(function (t) { return { title: t, kind: "mix" }; })), rnd);
    return { likes: like, mixes: mix, order: order };
  }

  /* ---------- 安全の決まり（仮の文。笠岡市の研修シートの文言は手元に無く、照らしていない） ----------
     対話用と道筋用の両方のプロンプトに同じ文を入れる。記録の読み取りにひびかないよう、〈 〉「 」｜ は使わない。 */
  var SAFETY = "【安全の決まり（ほかの約束より先に守る）】\n"
    + "・個人情報を聞かない。わたしが、氏名、住所、学校名、電話番号、パスワード、顔写真などを書いたら、それにはふれずに、ここには書かなくていいよと1回だけ言って、話にもどる。\n"
    + "・授業と関係のない、わたし自身のなやみが出たら、くわしく聞かない。気持ちを1文で受けとめて、先生やおうちの人など信頼できる大人に話してみてと1回だけ言って、話にもどる。\n"
    + "・命や体のきけんにかかわる話（自分や人をきずつける、きずつけられている、など）が出たら、探求の話はやめる。すぐに近くの大人（先生・おうちの人）に話すように、はっきり言う。このときは、発言の長さや、ひきとめない約束より、こちらを先にする。\n"
    + "・あなた（AI）の言うことは、まちがっていることがある。それをかくさない。わたしが、ほんとう？と聞いたら、本や先生などでたしかめる方法をいっしょに考える。\n";

  /* ---------- 「わからない」「ヒント」のときの決まり（対話用だけ。道筋用には入れない） ----------
     答えを教えない約束の、ただ1つの例外。自動のヒントは1つの話題で1回だけ。 */
  var HINT = "【ヒント（答えを教えない約束の、ただ1つの例外）】\n"
    + "・わたしが「わからない」と言ったとき、または「ヒント」と言ったときだけ、下の形で返す。このときだけは3文をこえてよい。\n"
    + "　ヒント：（いまの問いの答えを、少しだけ。1〜2文。全部は言わない）\n"
    + "　1.（この話題で追いかけられること。短い問いの形で1行）\n"
    + "　2.（同じ形で）\n"
    + "　3.（同じ形で）\n"
    + "　4.（同じ形で）\n"
    + "　ほかに：「もっと他の案」「テーマを変える」「休憩する」\n"
    + "・4つのうち、どれがよいとも言わない。\n"
    + "・わたしが番号を言ったら、それについて話を続ける。ここからは、答えを教えない約束にもどる。\n"
    + "・「もっと他の案」と言われたら、ヒントは足さずに、べつの4つを同じ形で出す。\n"
    + "・「テーマを変える」と言われたら、次の話題に行く。\n"
    + "・「休憩する」と言われたら、今回ここまでにわたしが言った言葉の中から、キーワードを一覧で出す。わたしが言っていない言葉は入れない。感想や評価は書かない。最後に、つづけるときは「つづける」、終わるときは「まとめ」と言ってね、とだけ足す。\n"
    + "・「わからない」で自動のヒントを出すのは、1つの話題で1回だけ。同じ話題でもう一度「わからない」と言われたら、何も足さずに次の話題に行く。\n"
    + "・わたしが自分から「ヒント」と言ったときは、そのたびに出してよい。ただし毎回少しだけにして、答えを全部は言わない。\n";

  /* ---------- ① 話題をまぜて話すプロンプト ---------- */
  var MARK_START = "【タネの記録】", MARK_END = "【ここまで】";
  function buildPrompt(round) {
    var list = round.order.map(function (o, i) { return (i + 1) + ". " + o.title; }).join("\n");
    return "あなたは、中学生のわたしの「探求のタネ」をいっしょにさがすパートナーです。\n"
      + "【話題リスト】（この順番で、1つずつ出す）\n" + list + "\n"
      + "【約束（必ず守る）】\n"
      + "・日本語で話す。むずかしい言葉は使わない。あなたの1回の発言は3文まで。\n"
      + "・前置きや手順の確認はしない。すぐに話題1から始める。\n"
      + "・話題は1つずつ出す。その話題の「ふしぎな場面」を1つだけ短く見せて、問いを1つだけ投げる。解説や豆知識は言わない。\n"
      + "・答えを教えない。わたしが質問しても答えは言わず、「どうやったら確かめられそう？」「きみはどう思う？」のように、考える手がかりだけ返す。例外は、下の【ヒント】のときだけ。\n"
      + "・わたしの返事がそっけないとき（「へえ」「べつに」「ふーん」など）は、ひきとめない。ヒントも出さない。すぐ次の話題に行く。\n"
      + "・わたしが自分の考えを言ったり、聞き返したりしたら、その話題を続ける。わたしが「次」と言うまで、次の話題に行かない。\n"
      + "・どの話題がよいとも言わない。ほめすぎない。話題どうしをくらべない。わたしに話題をすすめない。\n"
      + "・リストの最後まで行ったら、「もう一度話したい話題はある？」と1回だけ聞く。\n"
      + HINT
      + SAFETY
      + "【切りかえの言葉】「次」＝次の話題へ／「ヒント」＝少しだけ教えてもらう／「まとめ」＝下の記録を出す\n"
      + "【「まとめ」と言われたら】下の形だけを出す。感想・評価・おすすめは書かない。\n"
      + MARK_START + "\n"
      + "話題1｜（話題の名前）\n"
      + "〈わたしの言葉〉\n"
      + "〈わたしの言葉〉\n"
      + "話題2｜（話題の名前）\n"
      + "（リストの全部の話題を、同じ形で）\n"
      + MARK_END + "\n"
      + "・〈 〉には、その話題でわたしが実際に言った言葉を、まとめずに原文のまま、言った順に1つずつ全部入れる。長い言葉は最初の" + RULES.quoteMax + "文字まで。\n"
      + "・「次」「まとめ」「ヒント」だけの言葉、番号だけの返事、「もっと他の案」「テーマを変える」「休憩する」「つづける」のように進み方をえらんだだけの返事は入れない。あなた（AI）の言葉も、休憩のときのキーワードも入れない。\n"
      + "・わたしが何も言わなかった話題は、話題の行だけ書く。";
  }
  /* ①のプロンプトそのものを②に貼ってしまったとき（よくあるまちがい） */
  function looksLikePrompt(raw) {
    var t = String(raw || "");
    return t.indexOf("【話題リスト】") >= 0 || t.indexOf("【約束（必ず守る）】") >= 0 || t.indexOf("【「まとめ」と言われたら】") >= 0;
  }

  /* ---------- ② 貼られた【タネの記録】を読む ----------
     読むのは 話題の行 と 〈 〉（または「 」）の中だけ。AIの地の文は読まない。 */
  var NOT_QUOTES = { "わたしの言葉": 1, "原文のまま": 1, "なし": 1, "該当なし": 1, "記録なし": 1, "次": 1, "まとめ": 1,
    "ヒント": 1, "ヒント出して": 1, "ヒントだして": 1, "ヒントちょうだい": 1, "もっと他の案": 1, "もっとほかの案": 1, "他の案": 1, "ほかの案": 1,
    "テーマを変える": 1, "テーマ変える": 1, "テーマをかえる": 1, "休憩する": 1, "休憩": 1, "きゅうけいする": 1, "つづける": 1, "続ける": 1 };
  /* 番号だけ・えらんだだけの返事（「2」「2番」「3にする」など）は、発言として数えない */
  function isChoiceOnly(q) { return /^[0-9０-９]{1,2}\s*(番|ばん|つ目|つめ)?\s*(で|がいい|にする|をえらぶ|を選ぶ)?[。．.！!]*$/.test(q); }
  function extractQuotes(seg) {
    var s = String(seg), out = [], m, re1 = /〈([^〈〉]{1,200})〉/g, re2 = /「([^「」]{1,200})」/g;
    while ((m = re1.exec(s))) out.push([m.index, m[1]]);
    while ((m = re2.exec(s))) out.push([m.index, m[1]]);
    out.sort(function (a, b) { return a[0] - b[0]; });
    return out.map(function (x) { return x[1].replace(/\s+/g, " ").trim().slice(0, RULES.quoteMax); })
      .filter(function (q) { return q && !NOT_QUOTES[q.replace(/[。．.！!、]+$/, "")] && !isChoiceOnly(q); });
  }
  function parseRecord(raw, round) {
    var t = zen2han(raw || "").replace(/たねの記録/g, "タネの記録"), a = t.lastIndexOf(MARK_START.slice(1, -1)), b;
    if (a >= 0) t = t.slice(a);
    b = t.indexOf(MARK_END.slice(1, -1)); if (b >= 0) t = t.slice(0, b);
    var re = /話題\s*(\d{1,2})\s*[｜|:：]\s*([^\n〈「]*)/g, m, heads = [];
    while ((m = re.exec(t))) heads.push({ at: m.index, end: re.lastIndex, no: parseInt(m[1], 10), title: cleanTitle(m[2]) });
    var order = (round && round.order) || [], topics = [];
    heads.forEach(function (h, i) {
      var seg = t.slice(h.end, i + 1 < heads.length ? heads[i + 1].at : t.length);
      var known = order[h.no - 1], title = h.title, kind = "other";
      if (known && (!title || /話題の名前/.test(title) || sameTitle(known.title, title))) { title = known.title; kind = known.kind; }
      else { order.forEach(function (o) { if (kind === "other" && sameTitle(o.title, title)) { title = o.title; kind = o.kind; } }); }
      if (!title || /話題の名前/.test(title)) return;
      var quotes = extractQuotes(seg), dup = topics.filter(function (x) { return x.title === title; })[0];
      if (dup) dup.quotes = dup.quotes.concat(quotes); else topics.push({ title: title, kind: kind, quotes: quotes });
    });
    return { topics: topics, turns: topics.reduce(function (s, x) { return s + x.quotes.length; }, 0) };
  }

  /* ---------- 数える ---------- */
  function isQuestion(q) { return /[?？]|なぜ|どうして|なんで|どうやって/.test(String(q)); }

  var STOP = {};
  ("こと もの ため よう それ これ あれ ここ そこ どこ とき ところ さん です ます する いる ある なる ない から まで として という だけ など くらい ぐらい "
    + "本当 自分 わたし ぼく おれ きみ あなた そう どう なぜ なに 何 思う 思った 考える わかる わからない 知る いい よい でも けど だから たぶん かも みたい 感じ 気 人 ほう 中 前 後 今 次 まとめ べつに ふつう")
    .split(" ").forEach(function (w) { STOP[w] = 1; });
  /* ワードクラウドに出す語をえらぶ（2026-12-23 切れた語が出ないように直した）。
     ブラウザの単語切り（Intl.Segmenter）は、活用した動詞を「使い｜にくい」「確か｜めたら」「分｜から｜なくなる」のように
     とちゅうで切る。切れたかけらを語として出さないよう、形がそろっているものだけを通す：
       ・漢字2字以上をふくむ語（最初・行列・気持ち）、カタカナ・英字の語 … そのまま通す
       ・漢字1字＋かな … 言い切りの形（分かる・決める）か、「〜い」で後ろが切れていないもの（低い）か、
                          かな2字以上で後ろが助詞か文の終わり（左きき）だけ通す
       ・「使い｜にくい」「分かり｜やすい」は、つないで1語にする
       ・「温暖｜化」のように漢字1字のしっぽが切れていたら、つないで1語にする
       ・ひらがなだけ（4字以上）… 「〜い」で終わる語（おもしろい）か、前後が助詞・文の切れ目の語（ふしぎ）だけ通す
     迷うものは出さない側にたおす（雲の語がへることはあっても、切れた語は出さない）。 */
  var RE_KANJI = /[一-龯々]/g, RE_HIRA_ONLY = /^[ぁ-んー]+$/, RE_HIRA_HEAD = /^[ぁ-ん]/;
  var DICT_END = /[るうくすつぬむぶぐ]$/;
  var PARTICLE = { "は": 1, "が": 1, "を": 1, "も": 1, "の": 1, "に": 1, "で": 1, "と": 1, "へ": 1, "や": 1, "だ": 1, "です": 1, "な": 1, "って": 1 };
  var ADJ_NEXT = /^(の|と|けど|けれど|から|ん|って|かな|か|ね|よ|し|です|だ|ので|のに|ほど|もの|こと|とき|人|声|音)/;
  var JOIN_TAIL = { "にくい": 1, "やすい": 1, "づらい": 1 };
  function tokens(txt) {
    var out = [], used = false, s = String(txt || "");
    function ok(w) { return !(w.length < 2 || STOP[w] || /^[0-9]+$/.test(w)); }
    function push(w) {
      w = w.trim(); if (!ok(w)) return;
      if (!/[一-龯ァ-ヶA-Za-z]/.test(w) && w.length < 4) return;      // ひらがなだけの短い語は、つなぎの言葉が多いので入れない
      out.push(w);
    }
    try {
      if (typeof Intl !== "undefined" && Intl.Segmenter) {
        var seg = new Intl.Segmenter("ja", { granularity: "word" }), it = seg.segment(s)[Symbol.iterator](), r, list = [];
        while (!(r = it.next()).done) list.push({ w: r.value.segment, word: !!r.value.isWordLike });
        for (var i = 0; i < list.length; i++) {
          var cur = list[i]; if (!cur.word) continue;
          var w = cur.w.trim(), prev = list[i - 1], next = list[i + 1];
          var prevEdge = !prev || !prev.word || PARTICLE[prev.w];            // 前が文の切れ目か助詞
          var nextEdge = !next || !next.word || PARTICLE[next.w];            // 後ろが文の切れ目か助詞
          var nk = (w.match(RE_KANJI) || []).length;
          if (/^[ァ-ヶー]+$/.test(w)) {
            /* マイク｜ラ、オフ｜サイド のように、カタカナの語が途中で切れていたら、つないで1語にする */
            while (list[i + 1] && list[i + 1].word && /^[ァ-ヶー]+$/.test(list[i + 1].w)) { w += list[i + 1].w; i++; }
            push(w); continue;
          }
          if (/^[A-Za-z0-9]+$/.test(w)) { push(w); continue; }
          if (nk >= 2) {
            /* 温暖｜化、観察｜者 のように、漢字1字のしっぽが切れていたら、つないで1語にする */
            if (/^[一-龯々]+$/.test(w) && next && next.word && /^[一-龯]$/.test(next.w)) { w += next.w; i++; }
            push(w); continue;
          }
          if (nk === 1) {
            if (w.length < 2) continue;                                       // 漢字1字だけは、切れたかけらが多いので出さない
            if (next && next.word && JOIN_TAIL[next.w]) { push(w + next.w); i++; continue; }   // 使い＋にくい
            var tail = w.replace(/^[^ぁ-ん]*/, "");
            if (DICT_END.test(w)) { push(w); continue; }                      // 分かる・決める・広がる
            if (/い$/.test(w)) { if (!next || !next.word || !RE_HIRA_HEAD.test(next.w) || ADJ_NEXT.test(next.w) || /^[はがをも]$/.test(next.w)) push(w); continue; }   // 低い（使い｜ます は出さない）
            if (/ん$/.test(w) && nextEdge) { push(w); continue; }             // お母さん
            if (tail.length >= 2 && (nextEdge || !RE_HIRA_HEAD.test(next.w))) { push(w); continue; }          // 左きき
            continue;                                                         // 確か｜めたら、調べ｜て など
          }
          if (RE_HIRA_ONLY.test(w)) {
            if (w.length < 4) continue;
            if (/い$/.test(w) ? (prevEdge || !prev || !RE_HIRA_ONLY.test(prev.w)) : (prevEdge && nextEdge)) push(w);   // おもしろい／ふしぎ。なくなる は出さない
            continue;
          }
          push(w);
        }
        used = true;
      }
    } catch (e) { used = false; out = []; }
    if (!used) (s.match(/[一-龯]{2,}|[ァ-ヶー]{2,}|[A-Za-z]{2,}/g) || []).forEach(push);
    return out;
  }

  /* 記録（state）の形：{ sessions:[{ts, topics:[{title,kind,quotes[]}]}] }
     話題ごとにまとめる。数は足していくだけなので、へらない。 */
  function summarize(state) {
    var map = {}, list = [];
    ((state && state.sessions) || []).forEach(function (s, si) {
      (s.topics || []).forEach(function (tp) {
        var e = map[tp.title];
        if (!e) { e = map[tp.title] = { title: tp.title, kind: tp.kind, n: 0, q: 0, rounds: 0, best: 0, lit: false, quotes: [], last: -1 }; list.push(e); }
        if (tp.kind === "like") e.kind = "like"; else if (e.kind === "other" && tp.kind === "mix") e.kind = "mix";
        var k = (tp.quotes || []).length;
        e.n += k; e.rounds += 1; e.last = si;
        if (k > e.best) e.best = k;
        if (k >= RULES.litTurns) e.lit = true;
        (tp.quotes || []).forEach(function (qq) { if (isQuestion(qq)) e.q++; e.quotes.push(qq); });
      });
    });
    list.forEach(function (e) {
      var f = {}, ws = [];
      tokens(e.quotes.join("。")).forEach(function (w) { if (sameTitle(w, e.title)) return; if (!f[w]) { f[w] = 0; ws.push(w); } f[w]++; });
      ws.sort(function (a, b) { return f[b] - f[a]; });
      e.words = ws.slice(0, 6);
      e.wc = e.words.map(function (w) { return f[w]; });       // その話題の中で、その言葉を言った回数（words と同じならび）
    });
    return list;
  }
  /* 話題をまたいで言葉を数える：生徒の言葉だけ。kind＝その語をいちばん多く言った話題の種類（like／mix／other）。
     2026-12-28：言葉だけをならべた図をやめたので、画面では使っていない（言葉の切り方の自動チェックが使う）。 */
  function cloud(state) {
    var f = {}, arr = [];
    ((state && state.sessions) || []).forEach(function (s) {
      (s.topics || []).forEach(function (tp) {
        tokens((tp.quotes || []).join("。")).forEach(function (w) {
          if (!f[w]) { f[w] = { w: w, n: 0, like: 0, mix: 0, other: 0 }; arr.push(f[w]); }
          f[w].n++; f[w][tp.kind === "like" ? "like" : tp.kind === "mix" ? "mix" : "other"]++;
        });
      });
    });
    arr.forEach(function (x) { x.kind = x.like >= x.mix && x.like >= x.other && x.like > 0 ? "like" : (x.mix >= x.other && x.mix > 0 ? "mix" : "other"); });
    arr.sort(function (a, b) { return b.n - a.n; });
    return arr.slice(0, RULES.cloudWords);
  }

  /* ---------- ワードクラウドのならべかた（まん中＝わたし、まわり＝話題、その外＝その話題で言った言葉。線でつなぐ） ----------
     2026-12-28 先生の直し：この図ひとつを「ワードクラウド」と呼ぶ。言葉は、その話題の中で言った回数が多いほど大きい。
     言葉は、よく話した話題から順に1こずつ置いていく。丸・話題の名前・ほかの言葉と重なる場所には置かない。
     置ける場所が無ければ、その言葉は出さない（数は変えない。出す・出さないだけ）。 */
  function textW(s, fs) { var w = 0, i; s = String(s); for (i = 0; i < s.length; i++) w += s.charCodeAt(i) < 0x2000 ? fs * 0.62 : fs * 1.02; return w; }
  function wordFs(n) { n = Math.max(1, Math.floor(n) || 1); return Math.min(RULES.wordFsMax, RULES.wordFsMin + RULES.wordFsStep * (n - 1)); }
  function boxHit(a, b) { return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
  /* 図の大きさ（SVG の中の長さ）。話題が多いときは、たてにのばして、丸と言葉の置き場を作る。narrow＝せまい画面（たて長にする）。 */
  function mapSize(nTopics, narrow) {
    var n = Math.min(RULES.mapTopics, Math.max(0, nTopics | 0)), step = n > 11 ? 2 : (n > 8 ? 1 : 0);
    return narrow ? { W: 440, H: 600 + 110 * step } : { W: 760, H: 560 + 80 * step };
  }
  function layout(topics, W, H) {
    W = W || 760; H = H || 560;
    var cx = W / 2, cy = H / 2, list = topics.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, RULES.mapTopics);
    /* よく話した話題がとなりどうしにかたまらないよう、多い・少ないを交互にならべる */
    var ring = [], lo = 0, hi = list.length - 1, flip = true;
    while (lo <= hi) { ring.push(flip ? list[lo++] : list[hi--]); flip = !flip; }
    var N = ring.length || 1, wide = W / H > 1, many = N > 8, nodes = [], boxes = [];
    var rx = W / 2 - (wide ? 190 : 100), ry = H / 2 - 130;
    function free(b) { for (var j = 0; j < boxes.length; j++) if (boxHit(boxes[j], b)) return false; return true; }
    boxes.push([cx - 36, cy - 36, cx + 36, cy + 36]);                         // まん中の「わたし」
    ring.forEach(function (tp, i) {
      var ang = -Math.PI / 2 + (2 * Math.PI * i) / N;
      var r = Math.min(40, 13 + 6 * Math.sqrt(tp.n));
      /* 話題が多いときは、あまり話していない話題（1つおき）を内がわの輪に入れて、となりとの間をあける */
      var k = many && i % 2 ? 0.66 : 1;
      var x = cx + Math.cos(ang) * rx * k, y = cy + Math.sin(ang) * ry * k;
      boxes.push([x - r - 4, y - r - 4, x + r + 4, y + r + 4]);
      nodes.push({ title: tp.title, kind: tp.kind, n: tp.n, q: tp.q, lit: tp.lit, x: x, y: y, r: r, ang: ang, lx: x, ly: y, words: [] });
    });
    var order = nodes.map(function (nd, i) { return i; }).sort(function (a, b) { return nodes[b].n - nodes[a].n; });
    /* 話題の名前：上半分の丸は丸の上、下半分の丸は丸の下。ほかの丸や名前と重なるときは、反対がわ→少し横へ、の順でさがす */
    order.forEach(function (i) {
      var nd = nodes[i], lw = textW(nd.title, 13) / 2 + 4, up = nd.y <= cy + 1, c, b, lx, ly;
      var ys = up ? [nd.y - nd.r - 8, nd.y + nd.r + 17] : [nd.y + nd.r + 17, nd.y - nd.r - 8], xs = [0, -30, 30, -60, 60];
      var pick = null;
      for (c = 0; c < ys.length * xs.length && !pick; c++) {
        ly = ys[Math.floor(c / xs.length) % ys.length]; lx = Math.max(lw + 2, Math.min(W - lw - 2, nd.x + xs[c % xs.length]));
        if (ly < 16 || ly > H - 8) continue;
        b = [lx - lw, ly - 13, lx + lw, ly + 4];
        if (free(b)) pick = { lx: lx, ly: ly, b: b };
      }
      if (!pick) { lx = Math.max(lw + 2, Math.min(W - lw - 2, nd.x)); ly = ys[0]; pick = { lx: lx, ly: ly, b: [lx - lw, ly - 13, lx + lw, ly + 4] }; }
      nd.lx = pick.lx; nd.ly = pick.ly; boxes.push(pick.b);
    });
    /* 言葉を置く場所の候補：丸から外むきの扇の中。近くて、まっすぐ外むきの場所から先にためす */
    var cand = [], DA = [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5], DD = many ? [26, 46, 66, 86] : [28, 50, 72, 94, 116], k;
    DD.forEach(function (d) { DA.forEach(function (a) { cand.push({ a: a, d: d, c: d + 42 * Math.abs(a) }); }); });
    cand.sort(function (p, q) { return p.c - q.c; });
    function place(i) {
      var nd = nodes[i], tp = ring[i], lim = tp.lit ? RULES.wordsLit : (tp.n >= 1 ? RULES.wordsPlain : 0);
      if (k >= lim || !tp.words || k >= tp.words.length) return;
      var w = tp.words[k], cnt = Math.max(1, Math.floor((tp.wc && tp.wc[k]) || 1)), fs = wordFs(cnt);
      var hw = (textW(w, fs) + (cnt > 1 ? 10 : 0)) / 2 + 3, hh = fs * 0.62 + 1, c, px, py, b;
      if (hw * 2 > W - 8) return;
      for (c = 0; c < cand.length; c++) {
        px = nd.x + Math.cos(nd.ang + cand[c].a) * (nd.r + cand[c].d) * (wide ? 1.15 : 1); py = nd.y + Math.sin(nd.ang + cand[c].a) * (nd.r + cand[c].d);
        if (px < hw + 4 || px > W - hw - 4 || py < hh + 4 || py > H - hh - 4) continue;   // 図の外に出る場所は使わない
        b = [px - hw, py - hh, px + hw, py + hh];
        if (free(b)) { boxes.push(b); nd.words.push({ w: w, n: cnt, fs: fs, x: px, y: py }); return; }
      }
    }
    for (k = 0; k < Math.max(RULES.wordsLit, RULES.wordsPlain); k++) order.forEach(place);
    return { cx: cx, cy: cy, W: W, H: H, nodes: nodes };
  }

  /* ---------- ゴールと道筋（各5段・仮の値） ----------
     3本の説明文（sub）は、先生の言葉にそろえた（2026-12-28「つくる、つたえる、とどける」＝３Dプリンタなどの形にして地域に届ける、
     スピーチ発表で伝える、論文投稿で世界に届ける）。3本の名前と、各5段は変えていない。 */
  var GOALS = [
    { id: "make", icon: "🛠️", name: "つくる", sub: "3Dプリンタなどの形にして、地域に届ける", steps: [
      { t: "だれの、何のため？", d: "「だれが・どんなときに・何にこまっているか」を1文で書く。", ai: "だれが、どんなときに、何にこまっているのかを、わたしが1文で言えるようにする" },
      { t: "紙にかく", d: "形のちがう案を、紙に3つかく。", ai: "形のちがう案を3つ、わたしが紙にかけるようにする。案そのものはあなたが出さない" },
      { t: "ためしに作る（1号）", d: "紙・ダンボール・ねんどなど、手もとの材料で1つ作る。", ai: "手もとの材料で1号を作るために、どこから作るかをわたしが決められるようにする" },
      { t: "使ってもらって直す（2号）", d: "だれか1人に使ってもらい、気づいた所を1つ直す。", ai: "だれかに使ってもらって分かったことから、直す所をわたしが1つ決められるようにする" },
      { t: "仕上げて見せる", d: "3Dデータにして出力するなど、仕上げた実物を人に見せる。", ai: "仕上げの形と、だれにどう見せるかを、わたしが決められるようにする" }
    ] },
    { id: "tell", icon: "🎤", name: "つたえる", sub: "スピーチ発表で伝える", steps: [
      { t: "いちばん言いたいこと", d: "いちばん言いたいことを、1文で書く。", ai: "いちばん言いたいことを、わたしが1文で言えるようにする" },
      { t: "聞く人を決める", d: "だれに話すかを決めて、その人がまだ知らないことを書く。", ai: "聞く人はだれか、その人が知らないことは何かを、わたしが言えるようにする" },
      { t: "話の骨組み", d: "「はじめ・なか・おわり」を、3まいのメモにする。", ai: "はじめ・なか・おわりの3つに何を入れるかを、わたしが決められるようにする。文はあなたが作らない" },
      { t: "1回話してみる", d: "だれか1人の前で話して、質問を1つもらう。", ai: "1回話してもらった質問から、どこを変えるかをわたしが決められるようにする" },
      { t: "本番で話す", d: "発表の場で話す。英語で話すなら、発表カルテで練習できる。", ai: "本番の前に、聞く人から出そうな質問を、わたしが自分で3つ考えられるようにする" }
    ] },
    { id: "send", icon: "🌏", name: "とどける", sub: "論文投稿で世界に届ける", steps: [
      { t: "問いを1文に", d: "「〜は〜なのか？」の形で、問いを1文にする。", ai: "わたしの問いを、「〜は〜なのか？」の形の1文にできるようにする" },
      { t: "先に調べた人をさがす", d: "同じことを調べた人や記事を2つ見つけて、まだ分かっていない所を書く。", ai: "先に調べた人を自分でさがせるように、さがし方の手がかりだけを出す。見つけたものを読んで、まだ分かっていない所をわたしに言わせる" },
      { t: "自分でたしかめる", d: "観察・実験・アンケートなどで、自分のデータを集める。", ai: "どうやって確かめるか、何を数えたり記録したりするかを、わたしが決められるようにする" },
      { t: "書く", d: "「問い→方法→結果→考え」の順で書く。AIを使った所も書く。", ai: "問い・方法・結果・考えの順に、わたしが自分の言葉で書けるようにする。文はあなたが書かない。AIを使った所を書くことも思い出させる" },
      { t: "先生といっしょに出す", d: "出す先を先生といっしょにえらんで、送る。", ai: "出す前に、読む人が分かりにくい所はどこかを、わたしが自分で見つけられるようにする" }
    ] }
  ];
  function goalById(id) { for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === id) return GOALS[i]; return null; }

  /* 道筋の各段で使うプロンプト。問いの答えは言わない。手順（道具の使い方・書き方の決まり）は聞かれたら教えてよい（仮）。 */
  function stepPrompt(goalId, idx, topic) {
    var g = goalById(goalId); if (!g || !g.steps[idx]) return "";
    var st = g.steps[idx];
    return "あなたは、中学生のわたしの探求のパートナーです。\n"
      + "わたしのテーマ：「" + cleanTitle(topic) + "」\n"
      + "ゴール：" + g.name + "（" + g.sub + "）\n"
      + "いまの段：" + (idx + 1) + "／" + g.steps.length + "「" + st.t + "」＝" + st.d + "\n"
      + "【約束（必ず守る）】\n"
      + "・日本語で話す。むずかしい言葉は使わない。あなたの1回の発言は3文まで。前置きはしない。\n"
      + "・この段であなたがすること：" + st.ai + "。\n"
      + "・答えを教えない。テーマについての答え、アイデア、できあがりの形や文は、あなたが出さない。わたしに考えさせる質問を、1回に1つだけする。\n"
      + "・道具やソフトの使い方、書き方の決まりのような「手順」は、わたしが聞いたときだけ、短く教えてよい。\n"
      + "・わたしの考えを、よい・わるいで言わない。点もつけない。\n"
      + "・わたしが「できた」と言ったら、できたことをわたしに1文で言わせて、そこで終わる。\n"
      + SAFETY.replace(/\n$/, "");
  }

  /* ---------- 見せるための形（2026-12-28。STEAM探求のページと、マイページのワードクラウドのカードが同じ図を出すため） ---------- */
  function escXml(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* ワードクラウドを、おせない絵（SVGの中身の文字列）として出す。マイページ用。クラス名は STEAM探求のページの図と同じ。 */
  function wordSvg(w, kind) {
    return '<text class="wd ' + escXml(kind) + '" x="' + w.x + '" y="' + (w.y + w.fs * 0.35) + '" text-anchor="middle" style="font-size:' + w.fs + 'px">' + escXml(w.w)
      + (w.n > 1 ? '<tspan class="wn" dx="1" dy="-' + Math.round(w.fs * 0.3) + '">' + w.n + '</tspan>' : '') + '</text>';
  }
  function mapSvg(topics, W, H) {
    var L = layout(topics || [], W, H), e = "", n = "", shownW = 0;
    L.nodes.forEach(function (nd) {
      e += '<line class="edge" x1="' + L.cx + '" y1="' + L.cy + '" x2="' + nd.x + '" y2="' + nd.y + '"/>';
      nd.words.forEach(function (w) {
        e += '<line class="wedge" x1="' + nd.x + '" y1="' + nd.y + '" x2="' + w.x + '" y2="' + w.y + '"/>';
        n += wordSvg(w, nd.kind); shownW++;
      });
      n += '<g class="tp ' + escXml(nd.kind) + '">'
        + (nd.lit ? '<circle class="glow" cx="' + nd.x + '" cy="' + nd.y + '" r="' + (nd.r + 4) + '"/>' : '')
        + '<circle class="body" cx="' + nd.x + '" cy="' + nd.y + '" r="' + nd.r + '"/>'
        + '<text class="cnt" x="' + nd.x + '" y="' + (nd.y + 4.5) + '" text-anchor="middle">' + nd.n + '</text>'
        + '<text class="lab" x="' + nd.lx + '" y="' + nd.ly + '" text-anchor="middle">' + escXml(nd.title) + '</text></g>';
    });
    var me = '<g class="me"><circle cx="' + L.cx + '" cy="' + L.cy + '" r="30"/><text x="' + L.cx + '" y="' + (L.cy + 5) + '" text-anchor="middle">わたし</text></g>';
    return { W: L.W, H: L.H, shown: L.nodes.length, total: (topics || []).length, words: shownW, inner: '<g>' + e + '</g><g>' + n + '</g>' + me };
  }

  /* ---------- 問いに育てる段（2026-12-28） ----------
     toi＝{ qs:["","",""], pick:-1〜2, final:"" }。qs＝生徒が書いた問い、pick＝えらんだ問いの番号、final＝AIと話したあとで書きなおした問い。
     数えない。点もつけない。形がこわれた記録（古い端末・手で書きかえた記録）は、空として読む。 */
  function cleanToi(t) {
    return String(t == null ? "" : t).replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, RULES.toiMax);
  }
  function toiOf(proj) {
    var src = (proj && proj.toi) || {}, qs = [], i, pick;
    for (i = 0; i < RULES.toiN; i++) qs.push(cleanToi(Array.isArray(src.qs) ? src.qs[i] : ""));
    pick = (typeof src.pick === "number" && src.pick >= 0 && src.pick < RULES.toiN && Math.floor(src.pick) === src.pick && qs[src.pick]) ? src.pick : -1;
    return { qs: qs, pick: pick, final: cleanToi(src.final) };
  }
  /* いまの問い＝書きなおした問いがあればそれ、なければえらんだ問い。どちらも無ければ空。 */
  function toiNow(proj) {
    var t = toiOf(proj);
    return t.final || (t.pick >= 0 ? t.qs[t.pick] : "");
  }
  /* AIに貼る文。問いが1つも書かれていなければ空（ボタンは出さない）。 */
  function toiPrompt(topic, proj) {
    var t = toiOf(proj), title = cleanTitle(topic), list = t.qs.filter(Boolean);
    if (!title || (!list.length && !t.final)) return "";
    var pick = t.pick >= 0 ? t.qs[t.pick] : (list.length === 1 ? list[0] : "");
    return "あなたは、中学生のわたしの探求のパートナーです。\n"
      + "わたしが掘りたい話題：「" + title + "」\n"
      + (list.length ? "わたしが書いた問い：\n" + list.map(function (q, i) { return (i + 1) + ". " + q; }).join("\n") + "\n" : "")
      + (pick ? "この中で、いちばん調べてみたい問い：「" + pick + "」\n"
              : (list.length ? "いちばん調べてみたい問いは、まだえらんでいない。最初に、どれにするかをわたしに聞く。\n" : ""))
      + (t.final ? "いま書きなおしている問い：「" + t.final + "」（ここから、さらにしぼりたい）\n" : "")
      + "【たのみたいこと】\n"
      + "この問いを、中学生のわたしが自分で調べたり、ためしたりできる大きさにしぼりたい。そのための質問だけをしてほしい。\n"
      + "【約束（必ず守る）】\n"
      + "・日本語で話す。むずかしい言葉は使わない。あなたの1回の発言は3文まで。前置きはしない。\n"
      + "・答えを教えない。問いの答え、答えにつながる知識や説明は、あなたが出さない。\n"
      + "・わたしの問いを、あなたが書きなおさない。しぼった問いの文も、あなたは出さない。新しい問いは、わたしが自分の言葉で書く。\n"
      + "・質問は1回に1つだけ。聞くのは、たとえば次のこと。どこの、だれの、いつの話にするか。何と何をくらべるか。何を見たり数えたりすれば分かりそうか。何日あればできそうか。家や学校にある物でできるか。\n"
      + "・わたしの問いを、よい・わるいで言わない。点もつけない。\n"
      + "・わたしが「わからない」と言ったら、答えではなく、えらべる形の質問にする（「AとBなら、どちらに近い？」のように）。\n"
      + "・質問を3回から5回したら、「いまの問いを、1文で書いてみて」と言う。わたしが書いたら、その文を一字も変えずにくり返して、「この問いでいく？ もう少ししぼる？」と聞く。\n"
      + "・わたしが「この問いでいく」と言ったら、「STEAM探求のページにもどって、4に書いておこう」と言って、そこで終わる。\n"
      + SAFETY.replace(/\n$/, "");
  }

  /* ---------- 企画書の段（2026-12-28 先生の依頼） ----------
     キーワード2〜3こ ＋ 4つのらん → アプリが1文につなぐ → 第1案。第2案からは、前の案を直して送る。案は足すだけ。
     点はつけない。くらべない。アプリは GO を判定しないし、記録もしない（先生が言葉や紙などで出す）。
     記録にのこすのは、生徒が実際にやったことの日付だけ（種さがし／第N案提出／活動開始／中間発表案完成／最終発表案完成）。 */
  var KK_FIELDS = [
    { id: "who",     label: "誰に向けて",               ruby: "｜誰《だれ》に｜向《む》けて",                 max: 40, ph: "例：学区の小学生" },
    { id: "what",    label: "どういう内容を",           ruby: "どういう｜内容《ないよう》を",               max: 60, ph: "例：ゲーム業界人へのインタビュー報告" },
    { id: "how",     label: "どんな手法で",             ruby: "どんな｜手法《しゅほう》で",                 max: 60, ph: "例：公開授業（中学生からのメディアリテラシー授業）" },
    { id: "quality", label: "どれくらいのクオリティで", ruby: "どれくらいのクオリティで",                   max: 60, ph: "例：小学校の先生も助かる、ありがたがるクオリティ" }
  ];
  function kkClean(t, max) { return String(t == null ? "" : t).replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max); }
  /* キーワード：話題の名前と同じ決まり（14字まで）。同じ言葉は1つにまとめ、3こまで。 */
  function kkKeys(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (k) {
      k = cleanTitle(k);
      if (k && out.length < RULES.kkKeysMax && !out.some(function (x) { return sameTitle(x, k); })) out.push(k);
    });
    return out;
  }
  /* 画面のらん・記録 → そろえた形 { keys, who, what, how, quality } */
  function kkForm(src) {
    src = src || {};
    var f = { keys: kkKeys(src.keys) };
    KK_FIELDS.forEach(function (d) { f[d.id] = kkClean(src[d.id], d.max); });
    return f;
  }
  /* 送れる形か。送れるなら ""、まだなら 足りない所（"keys" か らんの id）。 */
  function kkMissing(form) {
    var f = kkForm(form), i;
    if (f.keys.length < RULES.kkKeysMin) return "keys";
    for (i = 0; i < KK_FIELDS.length; i++) if (!f[KK_FIELDS[i].id]) return KK_FIELDS[i].id;
    return "";
  }
  /* 4つのらんを1文につなぐ：「{誰}に向けて、{内容}を、{手法}で、{クオリティ}で出す。」
     生徒が自分で付けた「に」「を」「で」「。」は、二重にならないように取ってからつなぐ。AIは使わない。 */
  function kkJoin(form) {
    var f = kkForm(form), cut = function (t, re) { return t.replace(/[、。．，,.\s]+$/, "").replace(re, "").replace(/[、。\s]+$/, ""); };
    var who = cut(f.who, /(に向けて|にむけて|へ向けて|に対して|のために|に|へ)$/);
    var what = cut(f.what, /を$/);
    var how = cut(f.how, /で$/);
    var q = cut(f.quality, /(で出す|でだす|で)$/);
    if (!who || !what || !how || !q) return "";
    var howPart = /(として|にして|して|って|て)$/.test(how) ? how + "、"                  // 「〜として」「〜を作って」は、そのまま
      : /[るうくすつぬむぶぐた]$/.test(how) ? how + "形で、"                                // 「公開授業する」→「公開授業する形で」
      : how + "で、";
    var qPart = /(クオリティ|レベル|くらい|ぐらい|ほど|質|出来|でき|完成度)$/.test(q) ? q
      : /[るいたなの]$/.test(q) ? q + "クオリティ"                                         // 「先生も助かる」→「先生も助かるクオリティ」
      : q + "のクオリティ";                                                                // 「プロ並み」→「プロ並みのクオリティ」
    return who + "に向けて、" + what + "を、" + howPart + qPart + "で出す。";
  }
  function kkDate(ts) {
    var d = new Date(Number(ts) || 0);
    return isNaN(d.getTime()) || !ts ? "" : d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }
  /* 記録（tane_v1 の kikaku）→ そろえた形。形がこわれた記録は、空として読む。案の番号は、ならびの順に 1 から付けなおす。 */
  /* 記録にのこす段階（先生のページに出るのは、生徒が実際にやって、記録にあるものだけ）。
     tane＝ワードクラウドに記録を入れた日／draft＝企画書の案を送った日（案ごと）／
     start＝活動開始（生徒が自分でおした日）／mid＝中間発表案完成／fin＝最終発表案完成（発表案をはじめて送った日。前の版でおした日付があれば、その日）。
     先生のGOサインは、言葉や紙などで出すもの。アプリは記録しない。 */
  var KK_MARKS = [
    { id: "start", label: "活動開始" },
    { id: "mid",   label: "中間発表案完成" },
    { id: "fin",   label: "最終発表案完成" }
  ];
  function kkStamp(v) { var x = Math.floor(Number(v)); return x > 0 ? x : 0; }
  function kkOf(state) {
    var src = (state && state.kikaku) || {}, drafts = [];
    (Array.isArray(src.drafts) ? src.drafts : []).forEach(function (d) {
      if (!d || typeof d !== "object" || drafts.length >= RULES.kkDrafts) return;
      var f = kkForm(d); if (kkMissing(f)) return;
      f.no = drafts.length + 1; f.ts = Number(d.ts) || 0; f.text = kkJoin(f);
      drafts.push(f);
    });
    /* 活動開始：案があるときだけ。どの案のときに始めたか（no）も持つ。
       （2026-12-28 の数時間だけ出ていた「GOをもらった」の記録 go は、活動開始として読む。おすと行き先の段が開く、という同じ働きだったため） */
    var st = (src.start && typeof src.start === "object") ? src.start : (src.go && typeof src.go === "object") ? src.go : null, start = null;
    if (st && kkStamp(st.ts) && drafts.length) {
      var n = Math.floor(Number(st.no) || 0);
      start = { no: (n >= 1 && n <= drafts.length) ? n : drafts.length, ts: kkStamp(st.ts) };
    }
    var one = function (v) { return (v && typeof v === "object" && kkStamp(v.ts)) ? { ts: kkStamp(v.ts) } : null; };
    /* 発表案（中間・最終）：送った順。形のこわれたものは読まない。回（ver）は、ならびの順に 1 から付けなおす。 */
    var plans = { mid: [], fin: [] }, hpForm = {};
    HP_KINDS.forEach(function (kd) {
      var list = (src.plans && Array.isArray(src.plans[kd.id])) ? src.plans[kd.id] : [];
      list.forEach(function (x) {
        if (!x || typeof x !== "object" || plans[kd.id].length >= RULES.hpMax) return;
        var p = hpPlan(kd.id, x);
        if (!p.one && drafts[p.no - 1]) p.one = drafts[p.no - 1].text;      // 1文がぬけていたら、もとにした企画書から読む
        if (!p.ts || hpMissing(p)) return;
        p.ver = plans[kd.id].length + 1; plans[kd.id].push(p);
      });
      /* 書きかけ。無いときは、いちばん新しく送った発表案を入れる（直して送りなおす所から始まる。企画書のらんと同じ）。 */
      var hf = src.hpForm && src.hpForm[kd.id];
      hpForm[kd.id] = hpFormOf(kd.id, (hf && typeof hf === "object") ? hf : plans[kd.id][plans[kd.id].length - 1]);
    });
    /* 完成の日：前の版でおした日付があれば、それ（書きかえない）。無ければ、はじめて発表案を送った日。 */
    var doneAt = function (id) { return one(src[id]) || (plans[id].length ? { ts: plans[id][0].ts } : null); };
    /* らん（書きかけ）が空で、案があるときは、いちばん新しい案を入れる（第2案からは、前の案が入った状態でひらく）。 */
    var form = kkForm(src.form);
    if (drafts.length && !form.keys.length && KK_FIELDS.every(function (d) { return !form[d.id]; })) form = kkForm(drafts[drafts.length - 1]);
    return { drafts: drafts, start: start, mid: doneAt("mid"), fin: doneAt("fin"), form: form, plans: plans, hpForm: hpForm };
  }
  /* 種さがしをした日：ワードクラウドに、はじめて記録を入れた時刻（無ければ 0）。送るのは、この日付だけ。 */
  function kkTaneTs(state) {
    var t = 0;
    ((state && state.sessions) || []).forEach(function (s) { var x = kkStamp(s && s.ts); if (x && (!t || x < t)) t = x; });
    return t;
  }
  /* 記録にある段階を、順にならべる（記録の無い段階は入れない）。
     [{ id:"tane"|"draft"|"start"|"mid"|"fin", label, ts, no? }] */
  function kkStages(state) {
    var k = kkOf(state), out = [], t = kkTaneTs(state);
    if (t) out.push({ id: "tane", label: "種さがし", ts: t });
    k.drafts.forEach(function (d) { out.push({ id: "draft", label: "第" + d.no + "案提出", ts: d.ts, no: d.no }); });
    KK_MARKS.forEach(function (m) { var v = k[m.id]; if (v) out.push({ id: m.id, label: m.label, ts: v.ts, no: v.no }); });
    return out;
  }
  function kkSame(a, b) {
    a = kkForm(a); b = kkForm(b);
    return a.keys.join("\n") === b.keys.join("\n") && KK_FIELDS.every(function (d) { return a[d.id] === b[d.id]; });
  }
  /* 案を1つ足す（第1案、第2案…）。前の案は変えない。返すのは { ok, why, draft }。
     why＝"keys"・らんの id（足りない所）／"same"（前の案と同じ）／"full"（上限）。 */
  function kkAdd(state, form, ts) {
    var k = kkOf(state), f = kkForm(form), miss = kkMissing(f);
    if (miss) return { ok: false, why: miss };
    if (k.drafts.length && kkSame(k.drafts[k.drafts.length - 1], f)) return { ok: false, why: "same" };
    if (k.drafts.length >= RULES.kkDrafts) return { ok: false, why: "full" };
    f.no = k.drafts.length + 1; f.ts = Number(ts) || Date.now(); f.text = kkJoin(f);
    k.drafts.push(f); k.form = kkForm(f);
    state.kikaku = k;
    return { ok: true, why: "", draft: f };
  }
  /* 生徒が自分でおす記録：start（活動開始）。その日時をのこすだけ。一度のこしたら変えない（足すだけ）。活動開始は、案が1つ以上あるときだけ。
     mid（中間発表案完成）・fin（最終発表案完成）は、画面では「発表案を送った日」になった（hpAdd）。
     前の版の「できた」ボタンの記録を読めるように、ここでは今までどおり受けつける（画面からは呼ばない）。 */
  function kkMark(state, id, ts) {
    var k = kkOf(state);
    if (!KK_MARKS.some(function (m) { return m.id === id; }) || k[id]) return false;
    var t = kkStamp(ts) || Date.now();
    if (id === "start") { if (!k.drafts.length) return false; k.start = { no: k.drafts.length, ts: t }; }
    else k[id] = { ts: t };
    state.kikaku = k;
    return true;
  }
  /* ---------- 発表案の段（2026-12-28 先生の依頼。活動開始のあと） ----------
     中間発表案：行き先がどれでも、全員がスピーチの案を作る。
     最終発表案：つたえるの人には、中間発表と同じ形だからこそ、大会に出る・英語で発表するなどの挑戦をすすめる
     （決まりとしては言い切らない。2026-12-28 先生の直し「決まってるわけではないし、ここまで最初から強く言う必要はない」）。
     つくる・とどけるの人の成果そのものは、形や論文。中間のスピーチは通る点。
     点はつけない。くらべない。承認の仕組みは無い。送った日が「中間発表案完成」「最終発表案完成」。 */
  var HP_KINDS = [
    { id: "mid", label: "中間発表案", done: "中間発表案完成" },
    { id: "fin", label: "最終発表案", done: "最終発表案完成" }
  ];
  function hpKind(id) { return id === "fin" ? HP_KINDS[1] : HP_KINDS[0]; }
  /* 発表の言葉。設定（assets/school.js の speech.lang）は "en"（英語）｜"ja"（日本語）｜"choose"（生徒がえらぶ）。読めないときは "en"。 */
  var HP_LANGS = [{ id: "en", label: "英語" }, { id: "ja", label: "日本語" }, { id: "both", label: "英語と日本語" }];
  function speechMode(school) {
    var v = String((school && school.speech && school.speech.lang) || "").toLowerCase();
    return (v === "ja" || v === "choose") ? v : "en";
  }
  function hpLangLabel(id) { for (var i = 0; i < HP_LANGS.length; i++) if (HP_LANGS[i].id === id) return HP_LANGS[i].label; return ""; }
  function hpLang(v, both) { v = String(v == null ? "" : v); return (v === "en" || v === "ja" || (both && v === "both")) ? v : ""; }
  /* らん。pick のあるらんは、えらぶ（打たない）。 */
  var HP_MID = [
    { id: "did",   label: "やったこと",   ruby: "やったこと",           max: 80, ph: "例：砂糖を30cm動かして、行列が新しい道になるまでの時間を3回はかった" },
    { id: "found", label: "分かったこと", ruby: "｜分《わ》かったこと", max: 80, ph: "例：3回とも、10分くらいで新しい道になった" },
    { id: "rest",  label: "のこり",       ruby: "のこり",               max: 80, ph: "例：雨の日にもためす。1分の動画にまとめる" }
  ];
  var HP_FIN_TELL = [
    { id: "place",    label: "出る場",                 ruby: "｜出《で》る｜場《ば》",                 max: 60, ph: "例：市の中学生スピーチ大会" },
    { id: "lang",     label: "発表の言葉",             ruby: "｜発表《はっぴょう》の｜言葉《ことば》", pick: true },
    { id: "stronger", label: "中間発表から強くした所", ruby: "｜中間発表《ちゅうかんはっぴょう》から｜強《つよ》くした｜所《ところ》", max: 80, ph: "例：動画を見せなくても伝わるように、行列が変わる時間を数字で言う" }
  ];
  var HP_FIN_WORK = [
    { id: "result", label: "結果",         ruby: "｜結果《けっか》",                 max: 80, ph: "例：行列をこわさずに近くで見られる、とう明な観察の道を作った" },
    { id: "next",   label: "次にやる人へ", ruby: "｜次《つぎ》にやる｜人《ひと》へ", max: 80, ph: "例：ふたのあなは小さくする。大きいとアリがにげる" }
  ];
  function hpFields(kind, goalId) { return kind === "fin" ? (goalId === "tell" ? HP_FIN_TELL : HP_FIN_WORK) : HP_MID; }
  /* 書きかけ（画面のらん）→ そろえた形。行き先を変えても書いた字がのこるように、最終発表案は両方のらんを持つ。 */
  function hpFormOf(kind, src) {
    src = src || {};
    var f = {}, add = function (x) { f[x.id] = x.pick ? hpLang(src[x.id], true) : kkClean(src[x.id], x.max); };
    if (kind === "fin") { HP_FIN_TELL.forEach(add); HP_FIN_WORK.forEach(add); }
    else { HP_MID.forEach(add); f.lang = hpLang(src.lang, false); }
    return f;
  }
  /* 発表案1つ → そろえた形。
     { kind, ts, goal, no（もとにした企画書の案の番号）, one（その企画書の1文）, …らん, lang（中間：発表の言葉 "en"｜"ja"） } */
  function hpPlan(kind, src) {
    src = src || {};
    var g = goalById(src.goal);
    var p = { kind: hpKind(kind).id, ts: kkStamp(src.ts), goal: g ? g.id : "", no: Math.max(0, Math.floor(Number(src.no)) || 0), one: kkClean(src.one, 300) };
    hpFields(p.kind, p.goal).forEach(function (x) { p[x.id] = x.pick ? hpLang(src[x.id], true) : kkClean(src[x.id], x.max); });
    if (p.kind === "mid") p.lang = hpLang(src.lang, false);
    return p;
  }
  /* 送れる形か。送れるなら ""、まだなら 足りない所（"goal"＝行き先／"draft"＝企画書／"lang"＝発表の言葉／らんの id）。 */
  function hpMissing(p) {
    if (!p || !p.goal) return "goal";
    if (!p.one) return "draft";
    var fs = hpFields(p.kind, p.goal), i;
    for (i = 0; i < fs.length; i++) if (!p[fs[i].id]) return fs[i].id;
    if (p.kind === "mid" && !p.lang) return "lang";
    return "";
  }
  function hpSame(a, b) {
    if (a.goal !== b.goal || a.one !== b.one || (a.lang || "") !== (b.lang || "")) return false;
    return hpFields(a.kind, a.goal).every(function (x) { return a[x.id] === b[x.id]; });
  }
  /* 発表案を1つ送る（足すだけ。前に送ったものは変えない）。form＝{ goal, …らん, lang }。もとにするのは、企画書のいちばん新しい案。
     返すのは { ok, why, plan }。why＝hpMissing の値／"same"（前に送ったものと同じ）／"full"（上限）。
     はじめて送った日が「完成」の日になる。前の版でおした日付があれば、それはそのまま。 */
  function hpAdd(state, kind, form, ts) {
    var k = kkOf(state), kd = hpKind(kind), d = k.drafts[k.drafts.length - 1];
    if (!d) return { ok: false, why: "draft" };
    var p = hpPlan(kd.id, form); p.no = d.no; p.one = d.text;
    var miss = hpMissing(p); if (miss) return { ok: false, why: miss };
    var list = k.plans[kd.id];
    if (list.length && hpSame(list[list.length - 1], p)) return { ok: false, why: "same" };
    if (list.length >= RULES.hpMax) return { ok: false, why: "full" };
    p.ts = kkStamp(ts) || Date.now(); p.ver = list.length + 1;
    list.push(p);
    if (!k[kd.id]) k[kd.id] = { ts: p.ts };
    var keep = hpFormOf(kd.id, k.hpForm[kd.id]);                       // 書きかけは、送ったものに合わせる（行き先がちがう方のらんは、のこす）
    hpFields(kd.id, p.goal).forEach(function (x) { keep[x.id] = p[x.id]; });
    if (kd.id === "mid") keep.lang = p.lang;
    k.hpForm[kd.id] = keep;
    state.kikaku = k;
    return { ok: true, why: "", plan: p };
  }
  /* 行き先のひとこと（「つくる（3Dプリンタなどの形にして、地域に届ける）」）。 */
  function hpGoalText(goalId) { var g = goalById(goalId); return g ? g.name + "（" + g.sub + "）" : ""; }
  /* 中間発表案の骨組み（はじめ・なか・おわり）。アプリが、らんをそのまま置くだけ（AIは使わない。文は作らない）。
     [{ h:"はじめ", sub, lines:[…] }, …] */
  function hpBones(p) {
    if (!p || p.kind !== "mid") return [];
    return [
      { h: "はじめ", sub: "だれに向けて、何をしているか", lines: [p.one, "行き先：" + hpGoalText(p.goal)] },
      { h: "なか",   sub: "ここまでにやったこと、分かったこと", lines: ["やったこと：" + p.did, "分かったこと：" + p.found] },
      { h: "おわり", sub: "これからやること", lines: ["のこり：" + p.rest] }
    ];
  }
  /* 発表案を、文字だけで（AIに貼る文用）。 */
  function hpText(p) {
    if (!p) return "";
    var kd = hpKind(p.kind), head = "【" + kd.label + "】" + (p.ver ? p.ver + "回目" : "") + (kkDate(p.ts) ? "　" + kkDate(p.ts) : "");
    if (p.kind === "mid") {
      return head + "\n" + "発表の形：スピーチ（" + hpLangLabel(p.lang) + "）\n"
        + hpBones(p).map(function (b) { return b.h + "（" + b.sub + "）\n" + b.lines.map(function (l) { return "・" + l; }).join("\n"); }).join("\n");
    }
    return head + "\n" + "企画書（第" + p.no + "案）：" + p.one + "\n" + "行き先：" + hpGoalText(p.goal) + "\n"
      + hpFields("fin", p.goal).map(function (x) { return x.label + "：" + (x.pick ? hpLangLabel(p[x.id]) : p[x.id]); }).join("\n");
  }
  /* 聞き手役の、AIに貼る文。AIは、聞く人の立場で質問を1つずつ返すだけ。書きなおさない。答えや案を出さない。
     つたえるの人には、実物やスライドが無くても伝わるかを聞く（言葉だけの発表は「挑戦したい」と書く。決まりとしては書かない）。 */
  function hpPrompt(p) {
    if (!p || hpMissing(p)) return "";
    var kd = hpKind(p.kind), tell = p.goal === "tell";
    var en = p.kind === "mid" ? p.lang === "en" : (tell && (p.lang === "en" || p.lang === "both"));
    return "あなたは、中学生のわたしの発表を聞く人の役です。\n"
      + "わたしは、探求の" + kd.label + "を作りました。" + (p.kind === "mid" ? "中間発表は、クラスの全員がスピーチでします。" : "") + "\n"
      + "【わたしの" + kd.label + "】\n"
      + hpText(p).split("\n").slice(1).join("\n") + "\n"
      + "【たのみたいこと】\n"
      + "はじめて聞く人の立場で、分からなかった所や、もっと聞きたい所を、質問してほしい。\n"
      + "【約束（必ず守る）】\n"
      + "・日本語で話す。むずかしい言葉は使わない。あなたの1回の発言は3文まで。前置きはしない。\n"
      + "・質問は1回に1つだけ。わたしが答えてから、次の質問をする。\n"
      + "・発表案を、あなたが書きなおさない。なおした文も、話す文も、かわりの案も、あなたは出さない。答えやアイデアも出さない。直すのは、わたしです。\n"
      + (en ? "・発表は英語でしますが、ここでは日本語で、中身について聞く。英語の文や訳は、あなたが作らない。\n" : "")
      + (tell ? "・わたしの行き先は「つたえる」です。実物やスライドにたよらず、言葉だけでも伝わる発表に挑戦したいです。実物やスライドが無くても伝わるか、聞いていて場面が頭にうかぶかを、聞く人の立場で質問する。\n"
              : "・わたしの行き先は「" + hpGoalText(p.goal) + "」です。" + (p.kind === "mid" ? "中間発表はスピーチでしますが、" : "") + "成果そのものは、" + (p.goal === "send" ? "論文" : "作った形") + "です。\n")
      + "・発表案を、よい・わるいで言わない。点もつけない。ほかの人の発表とくらべない。\n"
      + "・わたしが「わからない」と言ったら、答えではなく、えらべる形の質問にする（「AとBなら、どちらに近い？」のように）。\n"
      + "・質問を3回から5回したら、「直したいところを、自分の言葉で言ってみて」と言う。わたしが言ったら、その言葉を一字も変えずにくり返して、「STEAM探求のページにもどって、らんを直して送ろう」と言って、そこで終わる。\n"
      + SAFETY.replace(/\n$/, "");
  }
  /* 企画書を、文字だけで（AIに貼る文・印刷・コピー用）。 */
  function kkText(d) {
    if (!d) return "";
    return "【企画書】第" + d.no + "案" + (kkDate(d.ts) ? "　" + kkDate(d.ts) : "") + "\n"
      + "キーワード：" + d.keys.join("／") + "\n"
      + "ひとことで：" + (d.text || kkJoin(d)) + "\n"
      + KK_FIELDS.map(function (x) { return x.label + "：" + d[x.id]; }).join("\n");
  }
  /* ブラッシュアップ用の、AIに貼る文。AIは企画書を書きなおさない。質問を1回に1つするだけ。 */
  function kkPrompt(d) {
    if (!d) return "";
    var next = d.no + 1;
    return "あなたは、中学生のわたしの探求のパートナーです。\n"
      + "わたしは、探求の企画書（第" + d.no + "案）を書きました。これは決まりではなく、ここからねり直すための案です。\n"
      + "【わたしの企画書】\n"
      + kkText(d).replace(/^【企画書】/, "") + "\n"
      + "【たのみたいこと】\n"
      + "この企画書を、わたしが自分でねり直せるように、質問だけをしてほしい。\n"
      + "【約束（必ず守る）】\n"
      + "・日本語で話す。むずかしい言葉は使わない。あなたの1回の発言は3文まで。前置きはしない。\n"
      + "・企画書を、あなたが書きなおさない。なおした文も、かわりの案も、あなたは出さない。書きなおすのは、わたしです。\n"
      + "・質問は1回に1つだけ。わたしが答えてから、次の質問をする。\n"
      + "・聞くのは、たとえば次のこと。その相手は、これで本当に助かるか。相手は何にこまっていて、何を知りたいか。その内容は、自分で調べたり、聞いたり、ためしたりできるか。その手法で、相手に届くか。じゅんびに何がいるか。そのクオリティまで届くか。届いたことは、どうやって分かるか。\n"
      + "・企画書を、よい・わるいで言わない。点もつけない。ほかの人の企画とくらべない。\n"
      + "・わたしが「わからない」と言ったら、答えではなく、えらべる形の質問にする（「AとBなら、どちらに近い？」のように）。\n"
      + "・質問を3回から5回したら、「変えたいところを、自分の言葉で言ってみて」と言う。わたしが言ったら、その言葉を一字も変えずにくり返して、「これで第" + next + "案を書く？ もう少し考える？」と聞く。\n"
      + "・わたしが「書く」と言ったら、「STEAM探求のページにもどって、4のらんを直して、第" + next + "案として送ろう」と言って、そこで終わる。\n"
      + SAFETY.replace(/\n$/, "");
  }
  /* 見本（先生の例）。ボタンで開く。記録には入れない。 */
  function kkSample() {
    var f = kkForm({ keys: ["ゲーム", "仕事", "小学生"], who: "学区の小学生", what: "ゲーム業界人へのインタビュー報告",
      how: "公開授業（中学生からのメディアリテラシー授業）", quality: "小学校の先生も助かる、ありがたがるクオリティ" });
    f.no = 1; f.ts = 0; f.text = kkJoin(f);
    return f;
  }
  /* キーワードの候補：ワードクラウドの話題と、その話題で自分が言った言葉（多く言った順）。ほかに、えらんだ話題（ワードクラウドに無いもの）。 */
  function kkChoices(topics, state) {
    var names = [], words = [], cnt = {};
    (topics || []).forEach(function (t) {
      names.push({ w: t.title, kind: t.kind, lit: !!t.lit });
      (t.words || []).forEach(function (w, i) { var c = (t.wc && t.wc[i]) || 1; cnt[w] = (cnt[w] || 0) + c; });
    });
    Object.keys((state && state.proj) || {}).forEach(function (k) {
      k = cleanTitle(k);
      if (k && !names.some(function (x) { return sameTitle(x.w, k); })) names.push({ w: k, kind: "other", lit: false });
    });
    Object.keys(cnt).forEach(function (w) {
      if (cleanTitle(w) === w && !names.some(function (x) { return sameTitle(x.w, w); })) words.push({ w: w, n: cnt[w] });
    });
    words.sort(function (a, b) { return b.n - a.n; });
    return { topics: names, words: words.slice(0, 40) };
  }

  /* 道筋の進み具合。proj＝{goal, steps:{make:[{done,memo}],…}}。できた段の数は、足すだけ。 */
  function progress(proj, goalId) {
    var g = goalById(goalId), arr = (proj && proj.steps && proj.steps[goalId]) || [], done = 0;
    if (!g) return { done: 0, total: 0 };
    g.steps.forEach(function (_, i) { if (arr[i] && arr[i].done) done++; });
    return { done: done, total: g.steps.length };
  }

  /* 見本（作りものの記録）。?mihon=1 のときだけ使う。端末の記録は読まない・変えない。 */
  function demoState() {
    var d = 86400000, now = 1766400000000;
    return {
      likes: ["サッカー", "ゲーム実況", "犬"],
      sessions: [
        { ts: now - 3 * d, topics: [
          { title: "サッカー", kind: "like", quotes: ["キーパーが有利だと思う"] },
          { title: "アリの行列", kind: "mix", quotes: ["においでついていくって聞いたことある", "でも最初の1ぴきはどうやって道を決めるの？", "えさを動かしたら行列はどうなるんだろう", "明日、砂糖でためしてみたい"] },
          { title: "ゲーム実況", kind: "like", quotes: ["声がおもしろい人が人気", "うまいだけだと見ないかも"] },
          { title: "色の名前", kind: "mix", quotes: ["へえ"] },
          { title: "犬", kind: "like", quotes: ["しっぽで気持ちが分かる", "なんで人の言葉が分かるのかな", "家の犬は名前をよぶと来るけど、ごはんの音のほうが速い"] },
          { title: "橋が落ちないわけ", kind: "mix", quotes: [] }
        ] },
        { ts: now - 1 * d, topics: [
          { title: "犬", kind: "like", quotes: ["言葉じゃなくて声の高さを聞いてるのかも", "どうやって確かめたらいい？", "同じ言葉を低い声で言ってみる"] },
          { title: "うわさの広がり方", kind: "mix", quotes: ["クラスでもすぐ広がる", "だれが最初か分からなくなるのがふしぎ", "アリの行列と少しにてる？"] },
          { title: "サッカー", kind: "like", quotes: ["PKは右にける人が多い気がする"] },
          { title: "雲の形", kind: "mix", quotes: ["べつに"] },
          { title: "ゲーム実況", kind: "like", quotes: ["なんで人がやってるのを見るだけで楽しいんだろう"] },
          { title: "0という数", kind: "mix", quotes: [] }
        ] }
      ],
      pick: "アリの行列",
      proj: { "アリの行列": { toi: { qs: ["アリは、どうやって行列の道を決めるの？", "えさを動かしたら、行列はどうなる？", "雨の日もアリは行列を作る？"], pick: 1, final: "えさを30cm動かすと、アリの行列は何分で新しい道になる？" },
        goal: "make", steps: { make: [{ done: true, memo: "アリを観察したい人が、行列をこわさずに近くで見られなくてこまっている" }, { done: true, memo: "とう明な道を3つかいた" }] } } },
      kikaku: { drafts: [
        { ts: now - 1 * d + 3600000, keys: ["アリの行列", "うわさの広がり方"], who: "クラスの人", what: "アリの行列とうわさの広がり方がにているかを調べた報告", how: "実験の動画を見せる発表", quality: "見た人が自分でもためしたくなる" },
        { ts: now - 1 * d + 7200000, keys: ["アリの行列", "うわさの広がり方"], who: "理科がにがてな小学生", what: "アリの行列とうわさの広がり方がにているかを、砂糖の実験で調べた報告", how: "実験の動画を見せる発表", quality: "見た小学生が自分でもためしたくなる" }
      ], start: { no: 2, ts: now - 1 * d + 9000000 }, mid: null, fin: null,
        plans: { mid: [
          { ts: now - 3600000, goal: "make", no: 2, did: "砂糖を30cm動かして、行列が新しい道になるまでの時間を3回はかった", found: "3回とも、10分くらいで新しい道になった", rest: "雨の日にもためす。行列をこわさずに見られる道を作る", lang: "en" }
        ], fin: [] } }
    };
  }

  return {
    RULES: RULES, POOL: POOL, GOALS: GOALS, MARK_START: MARK_START, MARK_END: MARK_END,
    zen2han: zen2han, cleanTitle: cleanTitle, sameTitle: sameTitle, shuffle: shuffle,
    pickMix: pickMix, makeRound: makeRound, buildPrompt: buildPrompt, looksLikePrompt: looksLikePrompt,
    extractQuotes: extractQuotes, parseRecord: parseRecord, isQuestion: isQuestion, tokens: tokens,
    summarize: summarize, cloud: cloud, layout: layout, mapSize: mapSize, wordFs: wordFs, goalById: goalById, stepPrompt: stepPrompt, progress: progress,
    cleanToi: cleanToi, toiOf: toiOf, toiNow: toiNow, toiPrompt: toiPrompt,
    KK_FIELDS: KK_FIELDS, kkClean: kkClean, kkKeys: kkKeys, kkForm: kkForm, kkMissing: kkMissing, kkJoin: kkJoin, kkDate: kkDate, kkOf: kkOf, kkSame: kkSame,
    kkAdd: kkAdd, kkMark: kkMark, KK_MARKS: KK_MARKS, kkTaneTs: kkTaneTs, kkStages: kkStages, kkText: kkText, kkPrompt: kkPrompt, kkSample: kkSample, kkChoices: kkChoices,
    HP_KINDS: HP_KINDS, HP_LANGS: HP_LANGS, HP_MID: HP_MID, HP_FIN_TELL: HP_FIN_TELL, HP_FIN_WORK: HP_FIN_WORK,
    speechMode: speechMode, hpLangLabel: hpLangLabel, hpFields: hpFields, hpFormOf: hpFormOf, hpPlan: hpPlan, hpMissing: hpMissing,
    hpAdd: hpAdd, hpGoalText: hpGoalText, hpBones: hpBones, hpText: hpText, hpPrompt: hpPrompt,
    mapSvg: mapSvg,
    demoState: demoState, SAFETY: SAFETY, HINT: HINT
  };
});
