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
 * ■ 形
 *   PHASES … 横軸（左から右へ、時間の順）。
 *   LANES  … 縦軸（上から）。
 *   BOXES  … 枠。lane と phase で置き場所が決まる（1マスに1つ）。
 *     t      … 枠の名前（枠の上の線にのる）。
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
    /* ---- 英語（枠の名前は5つとも先生の言葉） ---- */
    { lane: "eigo", phase: "pre",   t: "アプリ理解", tSrc: "honnin", itemsSrc: "kari",
      items: ["先生が4つの表示と診断をさわる", "記録の届き方を知る"], stages: [] },
    { lane: "eigo", phase: "intro", t: "操作指導", tSrc: "honnin", itemsSrc: "kari",
      items: ["学年と番号の入力", "診断か「まずはここから」", "マイページの見方"], stages: ["modes", "tools", "goal", "eigo_start"] },
    { lane: "eigo", phase: "run",   t: "伴走役", tSrc: "honnin", itemsSrc: "honnin",
      items: ["見守り", "実況する"], stages: [] },
    { lane: "eigo", phase: "mid",   t: "中間発表", tSrc: "honnin", itemsSrc: "kari",
      items: ["クラスの中で短く英語で話す", "プレゼンターモードで練習"], stages: ["midterm"] },
    { lane: "eigo", phase: "goal",  t: "最終発表", tSrc: "honnin", itemsSrc: "kari",
      items: ["英語でプレゼンする"], stages: [] },

    /* ---- 探求（枠の名前も中身も仮） ---- */
    { lane: "tankyu", phase: "pre",   t: "探求理解", tSrc: "kari", itemsSrc: "kari",
      items: ["先生がタネさがしを自分でやってみる", "AIと話すときの約束を確かめる"], stages: [] },
    { lane: "tankyu", phase: "intro", t: "タネさがし", tSrc: "kari", itemsSrc: "kari",
      items: ["なぜ学ぶかを話す", "好きなことと関心のないことから", "ことばの雲を作る"], stages: ["literacy", "english_ai", "enjoy", "tane_start"] },
    { lane: "tankyu", phase: "run",   t: "伴走役", tSrc: "kari", itemsSrc: "kari",
      items: ["地図を見せ合う", "問いに育てる", "答えは言わない"], stages: ["share", "choose", "question", "inquire"] },
    { lane: "tankyu", phase: "mid",   t: "中間発表", tSrc: "kari", itemsSrc: "kari",
      items: ["問いと途中の形を見せる", "日本語でよい"], stages: ["midterm"] },
    { lane: "tankyu", phase: "goal",  t: "成果", tSrc: "kari", itemsSrc: "kari",
      items: ["発表、論文、地域貢献のどれかに出す"], stages: ["exit"] }
  ];

  function boxAt(laneId, phaseId) {
    for (var i = 0; i < BOXES.length; i++) if (BOXES[i].lane === laneId && BOXES[i].phase === phaseId) return BOXES[i];
    return null;
  }
  /* 枠のしるし："" ＝ぜんぶ先生の言葉 ／ "仮" ＝名前も中身も仮 ／ "中身は仮" ＝名前は先生の言葉、中身が仮。 */
  function kariOf(b) { return b.tSrc !== "honnin" ? "仮" : b.itemsSrc !== "honnin" ? "中身は仮" : ""; }

  return { PHASES: PHASES, LANES: LANES, BOXES: BOXES, boxAt: boxAt, kariOf: kariOf };
});
