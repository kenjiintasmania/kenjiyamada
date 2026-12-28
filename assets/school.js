/* assets/school.js ─ 導入先（学校・自治体）ごとの設定
 * ------------------------------------------------------------------
 * ★導入先ごとに変えるのは、このファイルだけ。
 *   画面・教材・判定・集計（ほかの全部のファイル）は、どの導入先でも同じものを使う。
 *   同じコードを別の導入先に出すときは、このファイルだけを差しかえる。
 *
 * 読みこむ順：school.js → site.js → 各画面（各ページの <script> はこの順に並べてある）。
 * このファイルが読めなかったときは、送信先が空になり「送信しない」側にたおれる
 * （よその導入先のシートに記録が入ることは、構造上おこらない）。
 *
 * まだここに入っていないもの：
 *   ・aimode/（探究モード）の送信先 … 別スレッドの持ち物で、各画面に直書きのまま。移設のときにここへ移す。
 *   ・先生用の合言葉 … 画面には無い。受け側（GAS）のスプレッドシート「設定」タブにある。
 * ------------------------------------------------------------------ */
window.SCHOOL = {
  id: "school",                 // 導入先のしるし（英数字）
  title: "英語学習アプリ",       // トップ画面の見出し
  owner: "山田先生",            // ブラウザのタブに出す名前（空なら出さない）

  /* 生徒が画面で選ぶ「学年」の選択肢＝受付（ロック）と記録の単位。
     1学年1クラスの学校は学年の数字、複数組の学校は "2-1" のような組の値にする（値は文字列ならなんでもよい）。 */
  classes: ["1", "2", "3"],

  /* データの受け側（成績・テスト・記録が届く先）。いまは Google Apps Script の /exec のURL。
     summary … マイページ・模試・到達度テスト・自学・AI会話・投票 ほか ／ eiken … 英検アプリ（同じURLでよい）。 */
  gas: {
    summary: "https://script.google.com/macros/s/AKfycbzJ2HThmRaf6Okkj682KOlxULwv_uQEtrdwbxCFyqOB5w8yKHa5bRpB9VTCEU3R2bCt/exec",
    eiken:   "https://script.google.com/macros/s/AKfycbzJ2HThmRaf6Okkj682KOlxULwv_uQEtrdwbxCFyqOB5w8yKHa5bRpB9VTCEU3R2bCt/exec"
  },

  /* 実証（試用版）モード：URLに ?site=aso を付けて開いたときだけ使う、別の受け側。
     ここが空のままなら、実証モードでは送信しない（生徒用の受け側には絶対に入らない）。
     手順は trial/SETUP.md。 */
  trial: {
    label: "麻生情報システム 実証",
    classes: ["1", "2", "3"],
    gas: {
      summary: "https://script.google.com/macros/s/AKfycbyKM0YO4nJJbmql__uBVRXiaKKbDY7-wAK03xZo_Jjez6tCBTgsKnMYPkvtj3BcZd0IAg/exec",
      eiken:   "https://script.google.com/macros/s/AKfycbyKM0YO4nJJbmql__uBVRXiaKKbDY7-wAK03xZo_Jjez6tCBTgsKnMYPkvtj3BcZd0IAg/exec",
      aimode:  ""               // 探究モード（aimode/）の実証用。空なら実証モードでは送信しない
    }
  },

  /* トップ画面に出さないメニュー（index.html の data-id）。例：["okayama", "vote"] */
  hide: [],

  /* STEAM探求（tane/）の中間発表（全員がスピーチ）の言葉。導入先（自治体）の要望で変える所。
     "en" … 英語 ／ "ja" … 日本語 ／ "choose" … 生徒が英語か日本語かをえらぶ。
     いまは "en"（前回の導入先の要望）。ここを変えると、中間発表案のらんと、聞き手役のAIに貼る文が変わる。
     どれにしても、プレゼンターモード（英語の発表の練習）への入口は、全員に出る。 */
  speech: { lang: "en" }
};
