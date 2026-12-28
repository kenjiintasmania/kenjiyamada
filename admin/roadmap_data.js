/* admin/roadmap_data.js ─ STEAM ロードマップ（先生用・横長の図。admin/roadmap.html）の中身。直すのはこの1枚だけ。
 * ------------------------------------------------------------------
 * 先生の依頼（2026-12-28）：
 *   「やはりロードマップというページが別にほしい　横長のフローチャートのようになっていて
 *       横軸　導入前　導入期　助走期　中間期　達成期
 *     縦軸
 *     英語　アプリ理解　操作指導　伴走役　中間発表　最終発表
 *     探求
 *     みたいに右に時間軸的に進んでいって …
 *     枠の中に簡単にやることが入ってる枠を線でつなげて右に進むフローにしたい」
 *
 * 先生の直し（2026-12-28、公開した図を見て）：
 *   「ここだけ指導内容ではなく教師の立ち位置になってるから修正する　教師は常に伴走役であってここだけではないので
 *     英語の方は「自学加速期」とし、枠の中は「教師は伴走役として見守り、実況する」に変更
 *     探求の方は「種まきと水やり」とすれば、問いを育てるにつながる　中間発表は「成果を見せる」
 *     成果は「収穫」として、枠内を「スピーチ発表、論文投稿、地域貢献などの具体的な形にする」
 *     ことばの雲は訳さずワードクラウドとしたほうがわかりやすい」
 *   → 枠には「教師の立ち位置」ではなく「その時期の指導の中身」を書く。先生用のページでは「ワードクラウド」と書く。
 *
 * 先生の直し（2026-12-28、つづき）：
 *   「ロードマップは「種さがし」と漢字にするだけでいい　俺がせっかく植物に例えて流れを作ったのに、いまさらそこを変えるな
 *     ページはSTEAM探求で」
 *   → 探求・導入期の枠の名前は「種さがし」。種さがし → 種まきと水やり → 成果を見せる → 収穫 の流れは先生が作ったもの。枠の名前は変えない。
 *     生徒のページ（tane/）は「STEAM探求」と呼ぶ。
 *
 * 先生の依頼（2026-12-28、企画書の段）：
 *   「その第一案を送信したとて、本人も担任もそのまま「採用」とするわけではなく、そこからブラッシュアップする…」
 *   「何らかの方法で本人にGOサインを出せばいい　やり方を強制しないほうがいい　…システムとしての承認は却下」
 *   → 探求・助走期「種まきと水やり」の中を、「企画書の第1案」「ブラッシュアップして第2案」「GOサイン」にした。枠の名前は変えていない。
 *
 * 先生の依頼（2026-12-28、発表案の段）：
 *   「注意したいのは中間発表では全員が（英語）スピーチするということ　英語でするかどうかは、前回の桂川町の要望であって、
 *     次に採用される自治体は違うかもしれない」
 *   → 探求・中間期「成果を見せる」の中を、「全員がスピーチで中間発表」「発表の言葉は導入先で決める（いまは英語）」にした。
 *     枠の名前は変えていない。中身は仮のしるしのまま（1つ目は先生の言葉をもとにした文、2つ目は仮の文）。
 *
 * ■ 形
 *   PHASES … 横軸（左から右へ、時間の順）。
 *   LANES  … 縦軸（上から）。
 *   BOXES  … 枠。lane と phase で置き場所が決まる（1マスに1つ）。
 *     t      … 枠の名前（枠の上の線にのる）。その時期の指導の中身を書く（教師の立ち位置は書かない）。
 *     items  … 枠の中の「やること」。短く。1行に1つ。
 *     tSrc / itemsSrc … "honnin"＝先生の言葉そのまま ／ "kari"＝仮で入れた案（画面では「仮」のしるしが出る。印刷には出ない）。
 *     stages … くわしい中身がある段（admin/steam_data.js の id）。枠の下に段の番号が出て、進捗状況表のその段が開く。無ければ []。
 *
 * ■ 書かないこと
 *   AIや社会についての数字・出来事は、ここに作って書かない。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RoadData = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var PHASES = [
    { id: "pre",   name: "導入前" },
    { id: "intro", name: "導入期" },
    { id: "run",   name: "助走期" },
    { id: "mid",   name: "中間期" },
    { id: "goal",  name: "達成期" }
  ];
  var LANES = [
    { id: "eigo",   name: "英語" },
    { id: "tankyu", name: "探求" }
  ];
  var BOXES = [
    /* ---- 英語（枠の名前は5つとも先生の言葉。助走期は「伴走役」から「自学加速期」に直った） ---- */
    { lane: "eigo", phase: "pre",   t: "アプリ理解", tSrc: "honnin", itemsSrc: "kari",
      items: ["先生が4つの表示と診断をさわる", "記録の届き方を知る"], stages: [] },
    { lane: "eigo", phase: "intro", t: "操作指導", tSrc: "honnin", itemsSrc: "kari",
      items: ["学年と番号の入力", "診断か「まずはここから」", "マイページの見方"], stages: ["modes", "tools", "goal", "eigo_start"] },
    { lane: "eigo", phase: "run",   t: "自学加速期", tSrc: "honnin", itemsSrc: "honnin",
      items: ["教師は伴走役として見守り、実況する"], stages: [] },
    { lane: "eigo", phase: "mid",   t: "中間発表", tSrc: "honnin", itemsSrc: "kari",
      items: ["クラスの中で短く英語で話す", "プレゼンターモードで練習"], stages: ["midterm"] },
    { lane: "eigo", phase: "goal",  t: "最終発表", tSrc: "honnin", itemsSrc: "kari",
      items: ["英語でプレゼンする"], stages: [] },

    /* ---- 探求（導入期・助走期・中間期・達成期の枠の名前と、達成期の中身は先生の言葉。ほかは仮） ---- */
    { lane: "tankyu", phase: "pre",   t: "探求理解", tSrc: "kari", itemsSrc: "kari",
      items: ["先生がSTEAM探求を自分でやってみる", "AIと話すときの約束を確かめる"], stages: [] },
    { lane: "tankyu", phase: "intro", t: "種さがし", tSrc: "honnin", itemsSrc: "kari",
      items: ["なぜ学ぶかを話す", "好きなことと関心のないことから", "ワードクラウドを作る"], stages: ["literacy", "english_ai", "enjoy", "tane_start"] },
    { lane: "tankyu", phase: "run",   t: "種まきと水やり", tSrc: "honnin", itemsSrc: "kari",
      items: ["企画書の第1案", "ブラッシュアップして第2案", "GOサイン"], stages: ["share", "choose", "question", "inquire"] },
    { lane: "tankyu", phase: "mid",   t: "成果を見せる", tSrc: "honnin", itemsSrc: "kari",
      items: ["全員がスピーチで中間発表", "発表の言葉は導入先で決める（いまは英語）"], stages: ["midterm"] },
    { lane: "tankyu", phase: "goal",  t: "収穫", tSrc: "honnin", itemsSrc: "honnin",
      items: ["スピーチ発表、論文投稿、地域貢献などの具体的な形にする"], stages: ["exit"] }
  ];

  function boxAt(laneId, phaseId) {
    for (var i = 0; i < BOXES.length; i++) if (BOXES[i].lane === laneId && BOXES[i].phase === phaseId) return BOXES[i];
    return null;
  }
  /* 枠のしるし："" ＝ぜんぶ先生の言葉 ／ "仮" ＝名前も中身も仮 ／ "中身は仮" ＝名前は先生の言葉、中身が仮。 */
  function kariOf(b) { return b.tSrc !== "honnin" ? "仮" : b.itemsSrc !== "honnin" ? "中身は仮" : ""; }

  return { PHASES: PHASES, LANES: LANES, BOXES: BOXES, boxAt: boxAt, kariOf: kariOf };
});
