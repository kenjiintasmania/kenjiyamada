/****************************************************************************
 * score_gas_trial.gs — 【試用版・実証用】成績受信スクリプト（Google Apps Script）
 *
 *   ★このファイルは tools/score_gas.gs から自動生成しています。
 *     直接編集せず、本体を直してから  node tools/make_trial_gas.mjs  で作り直してください。
 *     （ただし下の TRIAL_SPREADSHEET_ID は貼り替えて使います）
 *
 * 生徒用との違いは3つだけです：
 *   ・書き込み先が「実証用スプレッドシート」（生徒用IDは書き込み禁止＝安全弁つき）
 *   ・版が trial-… なので /admin の表示で取り違えない
 *   ・疎通確認用の ping に応答する（trial/ の「接続テスト」ボタンが使います）
 *
 * 先生の手順（詳しくは trial/SETUP.md）：
 *   1. 実証用の空スプレッドシートを新規作成し、URL の /d/【ここ】/edit をコピー。
 *   2. ［拡張機能］→［Apps Script］を開き、このファイルの全文を貼り付け。
 *   3. 下の TRIAL_SPREADSHEET_ID にコピーしたIDを貼る。
 *      合言葉は既定のままでよい。変えるなら実証用ブックの「設定」タブに
 *      A列「合言葉」・B列「その値」の行を足す（コードは触らない）。
 *   4. ［デプロイ］→［新しいデプロイ］→ 種類「ウェブアプリ」
 *      アクセスできるユーザー＝「全員」でデプロイし、/exec のURLをコピー。
 *   5. そのURLを assets/school.js の trial.gas（summary と eiken の両方）に貼る。
 ****************************************************************************/


var SUMMARY_SHEET = "成績まとめ";       // (B) 1人1行の集約タブ
var EIKEN_SHEET   = "英検テスト履歴";   // (A) 英検の1回ごとの追記タブ

/* ===== 書き込み先スプレッドシート =====
 * ★IDを直書きしておくと、スクリプトが「単独プロジェクト」（スプレッドシートに
 *   紐づいていない＝拡張機能メニューに自作メニューが出ない型）でも、必ず正しい
 *   シートに書き込めます。これが /admin の「？取得できません」「保存できませんでした」
 *   の主因――getActiveSpreadsheet() が null を返し getSS() が例外を投げる――を
 *   根本から防ぎます。コピペし直してもこの行が残れば毎回確実に動きます。
 *   別のブックに変えるときは下のIDだけ置きかえてください。
 *   シートのURL: https://docs.google.com/spreadsheets/d/【この部分がID】/edit   */
/* ★実証用スプレッドシートのIDをここに貼る（生徒用とは必ず別のブック）。
 *   シートのURL: https://docs.google.com/spreadsheets/d/【この部分がID】/edit         */
var TRIAL_SPREADSHEET_ID = "";

/* 生徒用ブックのID。ここへの書き込みは禁止する（取り違え防止の安全弁）。 */
var STUDENT_SPREADSHEET_ID = "1x3jpH6zynyl-9Pw14XxvoNpza0N17vsLhKgky5dXNJs";

var SPREADSHEET_ID = TRIAL_SPREADSHEET_ID;
function getSS(){
  // 安全弁1：未設定なら、紐づいたブックへ勝手に書かずに止める。
  //   （getActiveSpreadsheet() に落ちると、コピー元＝生徒用ブックに書く事故が起こりうる）
  if (!TRIAL_SPREADSHEET_ID)
    throw new Error("実証用スプレッドシートIDが未設定です。TRIAL_SPREADSHEET_ID に実証用ブックのIDを貼ってください。");
  // 安全弁2：生徒用ブックと同じIDなら、絶対に書かない。
  if (TRIAL_SPREADSHEET_ID === STUDENT_SPREADSHEET_ID)
    throw new Error("実証用IDが生徒用ブックと同じです。実証は必ず別ブックに分けてください。");
  return SpreadsheetApp.openById(TRIAL_SPREADSHEET_ID);
}


/* ===== (C) 自学ログ：自学マイページ（jigaku/）から1回ごとに追記 ===== */
function handleJigaku(d){
  // 「範囲」ではなく「リスト」。出題の根拠は生徒が自分で作った単語リストであって、
  // 教科書の単元名ではない（教科書は学年・地域で変わるため単元名は根拠にならない）。
  var header = ["日時","学年","番号","名前","レーン","リスト名","作り方","リスト語数",
                "問題数","正解数","正答率(%)","プロンプト版","リスト外の語","まちがえた語","クリアした語",
                "強調数","的中数"];
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var sh = getSheet(JIGAKU_SHEET, header);
  sh.getRange(1,1,1,header.length).setValues([header]);
  sh.appendRow([
    new Date(), cls, num, d.name||"",
    d.lane||"", d.unit||"", d.src||"", numOrBlank(d.listN),
    numOrBlank(d.total), numOrBlank(d.ok), numOrBlank(d.pct),
    d.promptV||"", numOrBlank(d.notDb),
    String(d.weak||"").slice(0, 500),
    String(d.okw||"").slice(0, 1200),
    numOrBlank(d.mark), numOrBlank(d.hit)
  ]);
  // 成績まとめ側のユニット別クリア語数を更新。ここで失敗しても記録は残す。
  try{ rebuildJigakuUnits(); }catch(e){}
  return {result:"ok"};
}

/* ===== (C2) ふりかえり：自学のあとに生徒が書く（jigaku/furikaeri.html・jigaku-26〜） =====
 * 1回＝1行。学習ポートフォリオの元データ。「学年＋番号」で 成績まとめ・自学ログ とつき合わせられる。
 * ・やったこと／勉強法 は「／」区切り（アプリの選択肢の文字そのまま＋自由記述）。
 * ・合っていたか は ◎ ○ △ の1文字。
 * ・生徒はこのシートを開かない（入力はアプリだけ）。
 * jigaku-27：こまっていること・AIのアドバイス・⚠️ の列を末尾に足した（前の列の並びは変えない）。
 *   ⚠️ は「先生が先に読む行」の印。生徒が書いた文だけを見て決める（AIの文は見ない：AIは見出しに
 *   「こまっていること」と書くので、見ると全部に印がつく）。
 *     🚨（行が赤）   … FURIKAERI_STRONG の語がある（いじめ・なやみ・つらい など）
 *     ⚠️（行が黄色） … 「こまっていること」に何か書いてある／△ が2回つづいた／FURIKAERI_MILD の語がある
 *   ★語の一致で拾うだけなので、書き方しだいで漏れるし、冗談でも立つ。見守りの代わりにはならない。 */
var FURIKAERI_STRONG = ["いじめ","イジメ","虐め","なやみ","なやむ","なやん","悩","つらい","辛い","しんどい","くるしい","苦しい","死"];
var FURIKAERI_MILD   = ["無理","むり","やる気が出ない","やる気がない","やる気がでない","やめたい","いやだ","嫌だ"];
function furikaeriFlag_(d, prevFit){
  // 「必死」「死語」など、心配のいらない言い方は先に消してから見る
  var body = [d.did, d.learned, d.how, d.why, d.next, d.worry].join("\n").replace(/必死|死語|死守/g, "");
  var hit = function(list){ return list.filter(function(w){ return body.indexOf(w) >= 0; }); };
  var strong = hit(FURIKAERI_STRONG), why = [];
  if (strong.length) why.push("ことば：" + strong.join("・"));
  if (String(d.worry||"").trim()) why.push("こまっていることに記入あり");
  if (String(d.fit||"") === "△" && prevFit === "△") why.push("△が2回つづいた");
  var mild = hit(FURIKAERI_MILD);
  if (mild.length) why.push("ことば：" + mild.join("・"));
  return { mark: strong.length ? "🚨" : (why.length ? "⚠️" : ""), why: why.join("／") };
}
function handleFurikaeri(d){
  var header = ["日時","学年","番号","名前","やったこと","時間(分)","学んだこと","勉強法","合っていたか","理由","次にやること",
                "こまっていること","AIのアドバイス","⚠️","⚠️の理由"];
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var sh = getSheet(FURIKAERI_SHEET, header);
  sh.getRange(1,1,1,header.length).setValues([header]);
  var cut = function(v, n){ return String(v==null?"":v).slice(0, n); };
  // ★先頭が = + - @ の文字列は式として動いてしまうので、' を付けて文字のまま入れる。
  var txt = function(v, n){ var s = cut(v, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  // この生徒の1つ前の「合っていたか」（△が続いているかを見るため）
  var prevFit = "", last = sh.getLastRow();
  if (last >= 2){
    var prev = sh.getRange(2, 1, last-1, 9).getValues();
    for (var i = prev.length-1; i >= 0; i--){
      if (String(prev[i][1]).trim() === cls && String(prev[i][2]).trim() === num){ prevFit = String(prev[i][8]).trim(); break; }
    }
  }
  var f = furikaeriFlag_(d, prevFit);
  sh.appendRow([
    new Date(), cls, num, txt(d.name, 40),
    txt(d.did, 300), numOrBlank(d.min), txt(d.learned, 600),
    txt(d.how, 300), txt(d.fit, 2), txt(d.why, 400), txt(d.next, 400),
    txt(d.worry, 600), txt(d.ai, 1500), f.mark, f.why
  ]);
  if (f.mark){
    var r = sh.getLastRow();
    sh.getRange(r, 1, 1, header.length).setBackground(f.mark === "🚨" ? "#f4c7c3" : "#fff2cc");
    sh.getRange(r, 14, 1, 2).setFontColor("#cc0000").setFontWeight("bold");
  }
  return {result:"ok"};
}

/* ===== (C3) 日々の記録：各アプリの「日ごとの控え」（assets/daylog.js・jigaku-28〜） =====
 * 1人・1日・1アプリで1行。合計や最高点では分からない「この1週間に何をどれだけやって、何が伸びたか」の元データ。
 * ・アプリは、終わった日の分（きのうまで）だけを、ページを開いたときにまとめて送る＝ここは書き足すだけ。
 * ・1人が同じ日に2台の端末を使うと、同じ日・同じアプリの行が2つになる。集計するときに足す。
 * ・入るのは数だけ（名前も、答えた中身も来ない）。時間は入れていない（先生の判断：量と伸びを見る）。
 *   新しくできた数＝初めて正解できた語、または これまでの最高点・最高正解数からの伸び。
 *   再確認の数／残っていた数＝7日以上前にできた語をもう一度答えた数と、そのうち正解した数（単語アプリだけ）。 */
var DAYLOG_SHEET = "日々の記録";
var DAYLOG_TAIL = 20000;   // 読む行数の上限。数える活動が増えて1日の行数がふえたので、5000から上げた（jigaku-48）
function handleDaylog(d){
  // 「送信ID」（jigaku-32〜）：同じまとまりを送りなおしても2回入らないように、アプリが1回の送信ごとに付ける番号。
  // 2026-12-17 の点検で、同じ日・同じ数の行が2回入っていた（返事が届かず送りなおした）。それを入口で止める。
  var header = ["日付","学年","番号","アプリ","問題数","正解数","新しくできた数","再確認の数","残っていた数","受信日時","送信ID"];
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号がありません"};
  var rows = (d.rows && d.rows.length) ? d.rows : [];
  if (!rows.length) return {result:"ok", rows:0, sid:1};
  var sid = String(d.sid||"").replace(/[^0-9A-Za-z_-]/g,"").slice(0,40);
  var now = new Date(), out = [];
  for (var i=0; i<rows.length && out.length<400; i++){
    var r = rows[i] || {}, day = String(r.d||"").trim(), app = String(r.app||"").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^[A-Za-z0-9_]{1,24}$/.test(app)) continue;   // 形のおかしい行は入れない
    out.push([day, cls, num, app, numOrBlank(r.q)||0, numOrBlank(r.ok)||0, numOrBlank(r.nw)||0,
              numOrBlank(r.rv)||0, numOrBlank(r.rk)||0, now, sid ? "'" + sid : ""]);
  }
  if (!out.length) return {result:"ok", rows:0, sid:1};
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(DAYLOG_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    var last = sh.getLastRow();
    // この生徒の、もう入っている行（新しいほうから3000行だけ見る）
    var seen = {};
    if (last >= 2){
      var from = Math.max(2, last - 2999), old = sh.getRange(from, 1, last - from + 1, header.length).getValues();
      for (var k=0; k<old.length; k++){
        if (String(old[k][1]).trim() !== cls || String(old[k][2]).trim() !== num) continue;
        seen[daylogKey_(old[k])] = 1;
      }
    }
    var fresh = [];
    for (var j=0; j<out.length; j++){
      var key = daylogKey_(out[j]);
      if (seen[key]) continue;          // 送りなおし（同じ送信ID）／古い版の二重送信（まったく同じ数）
      seen[key] = 1; fresh.push(out[j]);
    }
    if (!fresh.length) return {result:"ok", rows:0, sid:1};
    if (sh.getMaxRows() < last + fresh.length) sh.insertRowsAfter(sh.getMaxRows(), last + fresh.length - sh.getMaxRows());
    // 日付は文字のまま入れる（シートが日付に変えると、あとで週ごとに数えるときに型がそろわない）
    sh.getRange(last+1, 1, fresh.length, 1).setNumberFormat("@");
    sh.getRange(last+1, 1, fresh.length, header.length).setValues(fresh);
    return {result:"ok", rows:fresh.length, sid:1};
  } finally { lock.releaseLock(); }
}
/* 日々の記録の1行を見分けるかぎ。送信IDがあれば「送信ID＋日付＋アプリ」、
   無ければ（jigaku-31 までの行）「日付＋アプリ＋5つの数」。番号ごとに使う。 */
function daylogKey_(row){
  var day = row[0] instanceof Date ? Utilities.formatDate(row[0], "Asia/Tokyo", "yyyy-MM-dd") : String(row[0]).trim();
  var sid = String(row[10]==null?"":row[10]).replace(/^'/,"").trim(), app = String(row[3]).trim();
  if (sid) return "S|" + sid + "|" + day + "|" + app;
  return "E|" + day + "|" + app + "|" + [4,5,6,7,8].map(function(c){ return Number(row[c])||0; }).join(",");
}

/* ===== (A2) 自学ログ ▶ 成績まとめ「ユニット別クリア語数」 ===== *
 * 各生徒について「そのユニットで、これまでに正解できた語が何語あるか」を出す。
 *   ・同じリストを何回やっても、同じ語は1語として数える（延べではなく実数）。
 *   ・1つのユニットをいくつかのリストに分けても合算される。
 *   ・「クリアした語」が無い古い記録は、その単元の正解数の最大値で代用する。
 * 列は 成績まとめ の固定列（＝単語_活用まで）の右に、ユニット順で自動生成する。
 * 固定列は SUMMARY_COLS の幅までしか読み書きしないので、既存の集計とはぶつからない。 */

// リスト名からユニットを取り出す。教科書によって Unit / Lesson が違うので両方拾う。
function jigakuUnitKey(name){
  var s = String(name||"").trim();
  if (!s) return "その他";
  // ★Unit と Lesson は同じ列にまとめる。教科書によって呼び名がちがうだけで、
  //   生徒にとっては同じ単元だから。呼び名を選ばせていた頃は、同じ単元が
  //   U3 と L3 の2列に割れて表が増えた。アプリは "Unit N-M" で統一して送るように
  //   なったが、それ以前の "Lesson N-M" の記録も、ここで同じ列に寄せる。
  var m = s.match(/(?:unit|lesson|ユニット|レッスン)\s*[-.．_]?\s*(\d{1,2})/i)
       || s.match(/(?:^|[^a-z])[ul]\s*[-.．_]?\s*(\d{1,2})/i);
  if (m) return "U" + Number(m[1]);
  return "その他";
}
function jigakuUnitOrder(k){
  if (k === "その他") return 99999;
  var n = Number(String(k).slice(1)) || 0;
  return (k.charAt(0) === "U" ? 0 : 1000) + n;
}
// 「Picture Book」と「picture book.」を同じ語として数えるための正規化。
function jigakuNormWord(w){
  return String(w||"").toLowerCase().trim()
    .replace(/[.,!?;:"'’“”（）()]/g, "").replace(/[-_\/]/g, " ")
    .replace(/\s+/g, " ").trim();
}

function rebuildJigakuUnits(){
  var ss = getSS();
  var lg = ss.getSheetByName(JIGAKU_SHEET);
  if (!lg || lg.getLastRow() < 2) return 0;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return 0;   // 取れなければ次の送信でやり直す
  try{
    var sm = getSheet(SUMMARY_SHEET, SUMMARY_COLS.map(function(c){return c.head;}));
    alignSummaryCols_(sm, true);   // 固定の列が足されていたら、先に空の列をはさむ（jigaku-39〜。ここはロックの中）

    var vals = lg.getRange(1,1,lg.getLastRow(), lg.getLastColumn()).getValues();
    var C = {};
    vals[0].forEach(function(h,i){ C[String(h).trim()] = i; });
    var iCls=C["学年"], iNum=C["番号"], iName=C["名前"], iList=C["リスト名"],
        iOk=C["正解数"], iWords=C["クリアした語"], iLane=C["レーン"], iPct=C["正答率(%)"];
    if (iCls == null || iNum == null) return 0;

    var byStudent = {}, unitSet = {}, gramSet = {};
    for (var r=1; r<vals.length; r++){
      var row = vals[r];
      var cls = String(row[iCls]).trim(), num = String(row[iNum]).trim();
      if (!cls || !num) continue;
      var key = cls + " / " + num;
      var st = byStudent[key] || (byStudent[key] = {name:"", units:{}, gram:{}});
      if (iName != null && String(row[iName]).trim()) st.name = String(row[iName]).trim();

      // 単語レーン以外（文法・本文…）は「語の実数」ではなく「その項目の最高正答率」で見る。
      // 単語の語数集計に混ぜると、項目名が「その他」に落ちて数字が汚れる。
      var lane = (iLane == null) ? "" : String(row[iLane]).trim();
      if (lane && lane !== "単語"){
        var g = lane + "_" + (String(iList == null ? "" : row[iList]).trim() || "（項目なし）");
        gramSet[g] = true;
        var pct = toNum(iPct == null ? null : row[iPct]);
        if (pct != null && pct > (st.gram[g] || 0)) st.gram[g] = pct;
        continue;
      }

      var u = jigakuUnitKey(iList == null ? "" : row[iList]);
      unitSet[u] = true;
      var slot = st.units[u] || (st.units[u] = {seen:{}, n:0, fallback:0});
      var words = (iWords == null) ? "" : String(row[iWords]||"");
      if (words){
        words.split(/[,、]/).forEach(function(w){
          var k = jigakuNormWord(w);
          if (k && !slot.seen[k]){ slot.seen[k]=1; slot.n++; }
        });
      } else {
        var ok = toNum(iOk == null ? null : row[iOk]);
        if (ok != null && ok > slot.fallback) slot.fallback = ok;
      }
    }

    var units = Object.keys(unitSet).sort(function(a,b){
      return jigakuUnitOrder(a) - jigakuUnitOrder(b); });
    var grams = Object.keys(gramSet).sort();
    var heads = units.map(function(u){ return "自学_" + u; })
          .concat(grams);
    if (!heads.length) return 0;

    var base = SUMMARY_COLS.length;              // 固定列の右端＝単語_活用
    var need = base + heads.length;
    if (sm.getMaxColumns() < need)
      sm.insertColumnsAfter(sm.getMaxColumns(), need - sm.getMaxColumns());

    // 自学の列だけ一度まっさらにする（ユニットが減ったときの消し忘れ防止）
    var wipe = Math.max(sm.getLastColumn(), need) - base;
    if (wipe > 0) sm.getRange(1, base+1, sm.getMaxRows(), wipe).clearContent();
    sm.getRange(1, base+1, 1, heads.length).setValues([heads]);

    // 成績まとめに行が無い生徒（自学だけやった子）は行を作る
    var lastRow = sm.getLastRow();
    var rowOf = {};
    if (lastRow >= 2)
      sm.getRange(2,2,lastRow-1,2).getValues().forEach(function(p,i){
        rowOf[String(p[0]).trim() + " / " + String(p[1]).trim()] = i+2; });
    Object.keys(byStudent).forEach(function(k){
      if (rowOf[k]) return;
      var p = k.split(" / ");
      var blank = SUMMARY_COLS.map(function(){ return ""; });
      blank[0] = new Date(); blank[1] = p[0]; blank[2] = p[1]; blank[3] = byStudent[k].name || "";
      sm.appendRow(blank);
      rowOf[k] = sm.getLastRow();
    });

    lastRow = sm.getLastRow();
    if (lastRow < 2) return heads.length;
    var ids = sm.getRange(2,2,lastRow-1,2).getValues();
    var out = ids.map(function(p){
      var st = byStudent[String(p[0]).trim() + " / " + String(p[1]).trim()];
      return units.map(function(u){
        if (!st || !st.units[u]) return "";
        var slot = st.units[u];
        return Math.max(slot.n, slot.fallback) || "";
      }).concat(grams.map(function(g){
        return (st && st.gram[g] != null) ? st.gram[g] : "";
      }));
    });
    sm.getRange(2, base+1, out.length, heads.length).setValues(out);
    return heads.length;
  } finally {
    lock.releaseLock();
  }
}

// メニューから手で回すとき用（件数をトーストで返す）
function rebuildJigakuUnitsMenu(){
  var n = 0;
  try{ n = rebuildJigakuUnits(); }
  catch(e){ toastMsg("集計に失敗しました：" + e.message); return; }
  toastMsg(n ? ("ユニット別クリア語数を更新しました（" + n + "ユニット）。")
             : "自学ログにまだ集計できる記録がありません。");
}

/* ===== (B) 成績まとめ：列の定義 ===== *
 * key   … 送信ペイロードのキー
 * head  … スプレッドシートの見出し
 * max   … true なら「これまでの最大値」を保持（記録は下がらない）。
 *          false は毎回「最新の値」で上書き（直近の状態・氏名など）。       */
var SUMMARY_COLS = [
  {key:"_ts",            head:"更新日時",       max:false},
  {key:"cls",            head:"学年",           max:false},
  {key:"num",            head:"番号",           max:false},
  {key:"name",           head:"名前",           max:false},
  // --- 単語（打ち込めた単語数） ---
  {key:"w_all",          head:"単語_合計",      max:true},
  {key:"w_goal",         head:"単語_目標",      max:false},
  {key:"w_basic",        head:"単語_基本編",    max:true},
  {key:"w_ext",          head:"単語_拡張編",    max:true},
  {key:"w_g1",           head:"単語_1年",       max:true},
  {key:"w_g2",           head:"単語_2年",       max:true},
  {key:"w_g3",           head:"単語_3年",       max:true},
  // --- 模試（各回ベスト・100点満点）※見出しは3桁コード。列の位置は従来と同じ（データ無傷） ---
  {key:"m_c2_1",         head:"模試_211",       max:true},
  {key:"m_c2_2",         head:"模試_212",       max:true},
  {key:"m_c2_3",         head:"模試_213",       max:true},
  {key:"m_c3_1",         head:"模試_321",       max:true},
  {key:"m_c3_2",         head:"模試_322",       max:true},
  {key:"m_c3_3",         head:"模試_324",       max:true},   // 旧 中3第3回（chu3_3）＝コード324
  {key:"m_c3_4",         head:"模試_323",       max:true},   // 旧 中3第4回（chu3_4）＝コード323
  {key:"m_best",         head:"模試_最高点",    max:true},
  {key:"m_done",         head:"模試_挑戦回数",  max:true},
  // --- 英検（レベル目安） ---
  {key:"e_full",         head:"英検_本番Lv",    max:true},
  {key:"e_full_label",   head:"英検_目安",      max:false},
  {key:"e_quick",        head:"英検_クイックLv",max:true},
  {key:"e_avg",          head:"英検_平均Lv",    max:false},
  {key:"e_recent_grade", head:"英検_直近級",    max:false},
  {key:"e_recent_pct",   head:"英検_直近正答率",max:false},
  {key:"e_recent_pass",  head:"英検_直近合否",  max:false},
  // 習熟度 単語テスト（80%以上のみ送信＝正式点／挑戦回数）
  {key:"sv_c2",     head:"習熟度単語_中2",          max:true},
  {key:"sv_c2_n",   head:"習熟度単語_中2_回数",      max:true},
  {key:"sv_c3",     head:"習熟度単語_中3第2回",       max:true},
  {key:"sv_c3_n",   head:"習熟度単語_中3第2回_回数",   max:true},
  {key:"sv_c3_3",   head:"習熟度単語_中3第3回",       max:true},
  {key:"sv_c3_3_n", head:"習熟度単語_中3第3回_回数",   max:true},
  // --- 新作模試（★必ず末尾に追加＝途中に挟むと既存データが列ズレするため） ---
  {key:"m_c2_a1",   head:"模試_214",   max:true},
  {key:"m_331",     head:"模試_331",   max:true},
  {key:"m_332",     head:"模試_332",   max:true},
  // --- 岡山県スタイル模試（回ごとのベスト・案B） ---
  {key:"m_ok1",     head:"模試_岡山1",  max:true},
  {key:"m_ok2",     head:"模試_岡山2",  max:true},
  {key:"m_ok3",     head:"模試_岡山3",  max:true},
  {key:"m_ok4",     head:"模試_岡山4",  max:true},
  {key:"m_ok5",     head:"模試_岡山5",  max:true},
  {key:"m_ok6",     head:"模試_岡山6",  max:true},
  {key:"m_ok7",     head:"模試_岡山7",  max:true},
  {key:"m_ok8",     head:"模試_岡山8",  max:true},
  {key:"m_ok9",     head:"模試_岡山9",  max:true},
  {key:"m_ok10",    head:"模試_岡山10", max:true},
  // --- 活用編（動詞の変化形/形容詞の比較・1語形=1点・全600点） ---
  {key:"w_katsuyo", head:"単語_活用",   max:true},
  // --- ここから jigaku-8 で追加（341/342 と福岡①がマイページ・シートに載っていなかった） ---
  {key:"m_341",     head:"模試_341",    max:true},
  {key:"m_342",     head:"模試_342",    max:true},
  {key:"m_fk1",     head:"模試_福岡1",  max:true},  // 福岡は60点満点。模試_最高点とは別ものとして見る
  /* --- ここから jigaku-11 で追加：到達度テストの合計点 ---
     「到達度テスト」タブはクリア順に増えるので、番号がバラバラに並ぶ。
     1人1行の成績まとめ側に合計点を出しておけば、並べかえずに見られる。
     合計＝**セットごとの最高点の足しあげ**（同じセットを何度やっても二重に足さない）。
       例）セット1の1回目90点／2回目89点／セット2の1回目100点 → 90+100＝190点
     入れるのは handleMastery（1セット記録するたび）。マイページからの送信では
     この2つを送らないので、buildRow がこれまでの値をそのまま残す。 */
  {key:"mt2000",    head:"到達度2000語_合計", max:false},
  {key:"mtgram",    head:"到達度文法_合計",   max:false},
  /* --- jigaku-13 で追加：中2 231（2学期末）。
     ★必ず末尾に足すこと。途中に入れると、先に足した列が1つずつ右へずれて
       いままでの数字が別の見出しの下に入ってしまう。 */
  {key:"m_c2_231",  head:"模試_231",        max:true},
  {key:"m_351",     head:"模試_351",        max:true},
  {key:"m_352",     head:"模試_352",        max:true},
  {key:"m_fk2",     head:"模試_福岡2",  max:true},
  {key:"m_fk3",     head:"模試_福岡3",  max:true},
  {key:"m_fk4",     head:"模試_福岡4",  max:true},
  {key:"m_fk5",     head:"模試_福岡5",  max:true},
  {key:"m_fk6",     head:"模試_福岡6",  max:true},
  {key:"m_fk7",     head:"模試_福岡7",  max:true},
  {key:"m_fk8",     head:"模試_福岡8",  max:true},
  {key:"m_fk9",     head:"模試_福岡9",  max:true},
  {key:"m_fk10",     head:"模試_福岡10",  max:true},
  /* --- jigaku-20 で追加：到達度テストが4本になった（全文法 上級編＝打つ／熟語200語）。
     mt2000・mtgram と同じく受け口が計算する列（アプリは送らない）。★必ず末尾。 */
  {key:"mtgram2",   head:"到達度文法上級_合計", max:false},
  {key:"mtidiom",   head:"到達度熟語_合計",     max:false},
  /* --- jigaku-21 で追加：活用編 到達度テスト（動詞の変化形・形容詞の比較・600点）。★必ず末尾。 */
  {key:"mtkatsu",   head:"到達度活用_合計",     max:false},
  /* --- jigaku-23 で追加：英検フルモードの受験回数（先生指示 2026-10-26「クリア数を記録できるように」）。★必ず末尾。 */
  {key:"e_full_n",    head:"英検_フル回数",   max:true},
  {key:"e_full_pass", head:"英検_フル合格数", max:true},
  {key:"e_full_by",   head:"英検_フル級別",   max:false},
  /* --- jigaku-24 で追加：中2 習熟度テスト対策 232（2学期末・231と同じ範囲）。★必ず末尾。
     （当時は貼ったあとに clearNewMockCol232() を1回だけ実行する約束だった。その関数は jigaku-38 で外した。下の注を参照） */
  {key:"m_c2_232",  head:"模試_232",        max:true}
];

/* ★jigaku-38（2026-12-26）：ここにあった「1回だけ実行」の関数
   （clearNewSummaryCols / clearMasteryTotalCols / clearNewMockCol231 / clearNewMockCol232 と、
   その中身の clearSummaryCols_）を外した。走らせると「成績まとめ」の列の中身が消えるため。
   覚え書き：固定列を末尾に足すと、その位置には前まで「自学_◯◯」が入っていたので、
   見出しは新しくなっても数字が古い自学の値のまま残る（max 列だと古い大きな数が勝ちつづける）。
   → jigaku-39 で、列を足したときは空の列をはさむ形にした（下の alignSummaryCols_ を参照）。 */

/* ★jigaku-39（2026-12-26）：固定の列を足したときに、古い数字が新しい列の値として残らないようにする。
 *   「成績まとめ」は、固定の列（SUMMARY_COLS）の右に、自学ログから毎回作りなおす列（自学_◯◯ など）が並ぶ。
 *   固定の列を末尾に1つ足すと、その位置にはそれまで自学の列があった。前の版は位置だけを見ていたので、
 *   見出しだけが新しくなり、自学の数字が新しい列の「これまでの値」として残った（最大値の列だと勝ちつづける）。
 *   手元の模型で再現：送っていない新しい列に 48 が入り、本当の点 30 を送っても 48 のまま。
 *
 *   直しかた：
 *   ・固定の列がいくつあるかを、シート自身に控える（「成績まとめ」A1 のメモに「固定列数=71」）。
 *   ・コードの列の数が控えより多いとき＝列を足したとき。足したぶんの位置に、新しい見出しとはちがう見出しの列が
 *     あれば、そこに**空の列をはさむ**。もとの列は見出しごと右へずれるだけで、消さないし上書きもしない
 *     （ずれた自学の列は、次に自学の記録が届いたとき、これまでどおり自学ログから作りなおされる）。
 *   ・控えが無いとき（この版を貼って最初の1回・メモを消したとき）は、いまの数を控えるだけで何も動かさない。
 *   ・控えのほうが多いとき（コードから列を減らしたとき）も、控えを直すだけで何も動かさない。
 *   ・見出しの文字を変えただけのとき（数は同じ）は、これまでどおり位置で引きつぐ。
 *   ・迷ったら動かさない：足したぶんの位置に、もう新しい見出しが1つでもあれば、はさまない。
 *   ・列をはさむのはロックを取れたときだけ。取れなかった送信は、足したぶんの列には今回さわらない
 *     （見出しも数字も書かない。数字はマイページが毎回送ってくるので、次の送信で入る）。
 *   ・読むだけの所（先生用ページの「生徒のようす」など）は列をそろえない。列を足して貼ってから、
 *     最初の送信が届くまでのあいだだけ、足した列に自学の数字が見えることがある（シートは書きかえない）。
 *   ★列を足すのは、これまでどおり **必ず末尾**。まん中に足すと、この仕組みでも守れない。 */
var SUMMARY_NOTE_KEY = "固定列数=";
function summaryPrevWidth_(sh){
  var m = String(sh.getRange(1,1).getNote() || "").match(/固定列数=(\d+)/);
  return m ? Number(m[1]) : null;
}
function setSummaryWidthNote_(sh, w){
  var cell = sh.getRange(1,1), cur = String(cell.getNote() || "");
  var line = SUMMARY_NOTE_KEY + w + "（受け側の控えです。消したり書きかえたりしないでください）";
  // 先生が A1 に自分のメモを書いていたら、それは残して、控えの行だけを足す／入れかえる
  var out = /固定列数=\d+[^\n]*/.test(cur) ? cur.replace(/固定列数=\d+[^\n]*/, line)
                                            : (cur ? cur + "\n" + line : line);
  cell.setNote(out);
}
/* 使ってよい固定列の数を返す（ふつうは SUMMARY_COLS.length）。
   haveLock=true は、呼ぶ側がもうロックを持っているとき（中で取りなおさない・放さない）。 */
function alignSummaryCols_(sh, haveLock){
  var width = SUMMARY_COLS.length;
  var prev = summaryPrevWidth_(sh);
  if (prev === width) return width;                                   // いつもはここで終わり
  if (prev == null){ setSummaryWidthNote_(sh, width); return width; }  // 控えが無い：控えるだけ
  if (prev > width){ setSummaryWidthNote_(sh, width); return width; } // 列が減った：控えを直すだけで、何も動かさない
  var lock = null;
  if (!haveLock){
    lock = LockService.getScriptLock();
    if (!lock.tryLock(8000)) return prev;                             // 今回は足したぶんにさわらない
  }
  try{
    prev = summaryPrevWidth_(sh);                                     // ロックを取ったあとで読みなおす
    if (prev == null || prev >= width) return width;                  // ほかの送信がもう済ませた
    var lastCol = sh.getLastColumn();
    if (prev >= 4 && lastCol > prev){
      var n = Math.min(lastCol, width) - prev;
      var old = sh.getRange(1, prev+1, 1, n).getValues()[0];
      var other = 0, same = 0;
      for (var i=0;i<n;i++){
        var h = String(old[i] == null ? "" : old[i]).trim();
        if (h === "") continue;
        if (h === SUMMARY_COLS[prev+i].head) same++; else other++;
      }
      if (other > 0 && same === 0) sh.insertColumnsBefore(prev+1, width - prev);
    }
    setSummaryWidthNote_(sh, width);
    return width;
  } finally { if (lock) lock.releaseLock(); }
}
/* 「成績まとめ」を開いて、列をそろえ、見出しを書く。width＝今回 読み書きしてよい固定列の数。 */
function summarySheet_(haveLock){
  var header = SUMMARY_COLS.map(function(c){return c.head;});
  var sh = getSheet(SUMMARY_SHEET, header);
  var w = alignSummaryCols_(sh, haveLock);
  // 既存ヘッダが古い場合に備え、毎回ヘッダを最新定義に整える
  sh.getRange(1,1,1,w).setValues([header.slice(0, w)]);
  return {sh:sh, width:w, header:header};
}

/* ===== 単元テスト（先生がゲートを開けた時だけ受験・記録） ===== *
 * 合言葉（PIN）：管理ページ（/admin/）でスタート/ストップを押すときに使います。
 * ★下の TEACHER_PIN は書きかえなくてよい（jigaku-16〜）。
 *   以前は「貼るたびに自分の合言葉へ直す」約束だったが、直し忘れると /admin に記憶した
 *   合言葉と食いちがい、スタートが「合言葉が違います」で止まる（2026-09 授業中）。
 *   学校ごとに変えたいときは、コードではなくスプレッドシートの「設定」タブに
 *     A列「合言葉」／B列「その値」 の行を足す（行はどこでもよい・空なら既定値のまま）。
 *   jigaku-49〜：この行は「受付の管理」（admin/index.html）の「合言葉を変える」欄が書く（setPin_）。
 *   実証先（別ブック・別GAS）も、自分の「設定」タブに書けば自分の合言葉になる。      */
var TEACHER_PIN = "TRIALPIN";   // 実証用の既定の合言葉。変えるなら「設定」タブに「合言葉」行を足す（貼りなおしても消えない）
var UNIT_SHEET = "単元管理";        // ゲート状態（開/閉・セッション）。先生が見える化用も兼ねる
var UNIT_LOG   = "単元テスト記録";  // 提出を1回ずつ別枠で記録
var FURIKAERI_SHEET = "ふりかえり"; // 自学のふりかえり（jigaku/furikaeri.html）から1回ごとに追記
var JIGAKU_SHEET = "自学ログ";      // 自学マイページ（jigaku/）から1回ごとに追記
// 単元テスト扱いにする試験ID（exam.html?id=… と一致）→ 表示名。複数登録可。
var UNIT_EXAMS = {
  "c2u1": "中2 単元テスト①",
  "c2u2": "中2 単元テスト②",
  "c2u3": "中2 単元テスト③",
  "c3u1": "中3 単元テスト①",
  "c3u2": "中3 単元テスト②",
  "c3u3": "中3 単元テスト③",
  "c3u4": "中3 単元テスト④",
  "c3u5": "中3 単元テスト⑤",
  "c3u6": "中3 単元テスト⑥",
  "c3u7": "中3 単元テスト⑦",
  "c3u8": "中3 単元テスト⑧",
  "c3u9": "中3 単元テスト⑨",
  // jigaku-25：模試と連動した単元テスト（同じ構成・文法、単語だけ入れかえ）。先生指示 2026-11-11
  "c2u231": "中2 単元テスト231",
  "c2u232": "中2 単元テスト232",
  "c3u351": "中3 単元テスト351",
  "c3u352": "中3 単元テスト352",
  // 到達度テスト（ノンストップ・時間制限なし・何周でも）。1回で終わらせず、
  // 次のコマでロックを開け直せば続きから再開する。記録は「到達度テスト」タブへ。
  "m2000": "2000語 到達度テスト",
  "mgram": "全文法 到達度テスト",
  "mgram2": "全文法 到達度テスト 上級編（打つ）",   // jigaku-20：えらぶ編と同じ155文を自分で打つ
  "midiom": "熟語200語 到達度テスト",               // jigaku-20：20連語×10セット（軸の動詞ごと）
  "mkatsu": "活用編 到達度テスト"                   // jigaku-21：動詞150×3形＋形容詞50×3形＝600語形・8セット
};
var MASTERY_EXAMS = { "m2000":1, "mgram":1, "mgram2":1, "midiom":1, "mkatsu":1 };   // 単元テストとは記録の作法が違う試験
var MASTERY_LOG = "到達度テスト";
// デプロイ確認用の版番号。/admin に表示され、新版が反映されたか一目で分かります。
var GAS_VERSION = "trial-jigaku-49";   // 実証版であることが /admin 上部で分かるようにする   // ★"jigaku" を含むと自学ログ対応。アプリ側が送信可否の判定に使う
var SETTINGS_SHEET = "設定";   // 学習方針などの保存（A2=項目, B2=値）
/* 合言葉を変える（jigaku-49〜）。今の合言葉が合っているときだけ、「設定」タブの「合言葉」行の B列を書きかえる
   （行が無ければ足す）。ほかの行は触らない。"0123" が 123 にならないように、書式を文字にしてから入れる。
   返事とログに合言葉は入れない。 */
function setPin_(data){
  var next = String(data.newpin == null ? "" : data.newpin).trim();
  if (!next) return {result:"error", message:"新しい合言葉が空です"};
  if (/^[='+]/.test(next)) return {result:"error", message:"合言葉の先頭に = + ' は使えません"};
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(12000)) return {result:"error", busy:true, message:"混みあっています。少し待ってもう一度おしてください"};
  try{
    if (!pinOK_(data)) return {result:"error", message:"今の合言葉が違います"};
    var sh = getSheet(SETTINGS_SHEET, ["設定項目","値"]);
    var r = settingRow_(sh, "合言葉");
    if (r < 0){ sh.appendRow(["合言葉", ""]); r = settingRow_(sh, "合言葉"); }
    sh.getRange(r, 2).setNumberFormat("@").setValue(next);
    if (String(teacherPin_()) !== next) return {result:"error", message:"書きこめませんでした。「設定」タブを確かめてください"};
    return {result:"ok", changed:true};
  } finally { lock.releaseLock(); }
}

/* いま有効な合言葉。「設定」タブの「合言葉」行（B列が空でない）が優先、無ければ TEACHER_PIN。 */
function teacherPin_(){
  try{
    var sh = getSS().getSheetByName(SETTINGS_SHEET);
    if (sh && sh.getLastRow() >= 2){
      var v = sh.getRange(2,1,sh.getLastRow()-1,2).getValues();
      for (var i=0;i<v.length;i++)
        if (String(v[i][0]).trim() === "合言葉" && String(v[i][1]).trim() !== "") return v[i][1];
    }
  }catch(e){}
  return TEACHER_PIN;
}
/* 合言葉の突き合わせ。★セルに "0123" と打つとシートが数 123 にしてしまうので、
   セルが数のときは数としても比べる（"0123" と打った先生を締め出さない）。 */
function pinOK_(data){
  var pin = String(data.pin||"").trim(), cell = teacherPin_();
  if (pin === "") return false;
  if (typeof cell === "number") return Number(pin) === cell || pin === String(cell);
  return pin === String(cell).trim();
}

function doGet(e){
  return ContentService
    .createTextOutput(JSON.stringify({result:"ok", message:"score_gas alive", ver:GAS_VERSION}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e){
  try{
    _mlog = null;   // 到達度テストの記録の控えは1回の実行のあいだだけ（masteryLog_ 参照）
    var data = {};
    if (e && e.postData && e.postData.contents){
      data = JSON.parse(e.postData.contents);
    }
    if (data.action === "ping"){
      // 接続テスト：書き込みは一切せず、設定の妥当性だけを返す。
      var ready = !!TRIAL_SPREADSHEET_ID && TRIAL_SPREADSHEET_ID !== STUDENT_SPREADSHEET_ID;
      var name = "";
      if (ready){ try { name = SpreadsheetApp.openById(TRIAL_SPREADSHEET_ID).getName(); }
                  catch(e2){ ready = false; name = "開けません: " + String(e2); } }
      return json({result: ready ? "ok" : "error", ver:GAS_VERSION, trial:true,
                   sheet:name, message: ready ? "実証用シートに接続できました" :
                   "TRIAL_SPREADSHEET_ID を確認してください（未設定／生徒用と同じ／権限なし）"});
    }
    if (data.action === "status"){ var st=gateStatus(data.exam, data.cls); st.ver=GAS_VERSION; return json(st); }
    /* 管理画面：全試験を1回で。★kind:"admin" を添えて送らせるのは、この action を知らない
       旧版に届いたとき「未知の kind」で止まるようにするため（kind 無しだと英検タブに空行が入る）。 */
    if (data.action === "status_all") return json(gateStatusAll());
    if (data.action === "mastery_reset") return json(masteryReset(data));
    if (data.action === "gate"){ var gs=setGate(data); gs.ver=GAS_VERSION; return json(gs); }
    if (data.action === "policy")    return json({result:"ok", policy:getPolicy(), ver:GAS_VERSION});
    if (data.action === "setpolicy"){ var ps=setPolicy(data); ps.ver=GAS_VERSION; return json(ps); }
    if (data.action === "buildcorr"){
      if (!pinOK_(data)) return json({result:"error", message:"合言葉(PIN)が違います", ver:GAS_VERSION});
      return json({result:"ok", message:buildCorrelationTab(), ver:GAS_VERSION});
    }
    if (data.action === "progress") return json(masteryProgress(data));
    if (data.action === "setpin"){ var sp=setPin_(data); sp.ver=GAS_VERSION; return json(sp); }   // 合言葉を変える（admin/index.html・jigaku-49〜）
    if (data.action === "voteresult"){ var vr=voteResult_(data); vr.ver=GAS_VERSION; return json(vr); }   // ディベート投票の集計（vote/result.html）
    /* 番号ごとの数や、生徒が書いた文を返す3つは、合言葉が要る（jigaku-47〜）。このアドレスは公開のコードに書いてあるので。 */
    if ((data.action === "race7" || data.action === "overview" || data.action === "kikaku") && !pinOK_(data))
      return json({result:"error", message:"合言葉(PIN)が違います", ver:GAS_VERSION});
    if (data.action === "race7"){ var rc=race7_(data); rc.ver=GAS_VERSION; return json(rc); }   // この7日間レース（admin/race.html）
    if (data.action === "overview"){ var ov=overview_(data); ov.ver=GAS_VERSION; return json(ov); }   // 生徒のようす（admin/seito.html・jigaku-35〜）
    if (data.action === "kikaku"){ var kl=kikakuList_(data); kl.ver=GAS_VERSION; return json(kl); }   // 企画書・発表案と段階の一覧（admin/kikaku.html・jigaku-45〜。発表案は jigaku-46〜。読むだけ）
    if (data.kind === "mastery")  return json(handleMastery(data));
    if (data.kind === "unittest") return json(handleUnitTest(data));
    if (data.kind === "jigaku")   return json(handleJigaku(data));
    if (data.kind === "furikaeri") return json(handleFurikaeri(data));
    if (data.kind === "daylog")   return json(handleDaylog(data));   // 日ごとの控え（assets/daylog.js）
    if (data.kind === "talk5")    return json(handleTalk5(data));
    if (data.kind === "vote")     return json(handleVote(data));    // ディベート投票（vote/）
    if (data.kind === "typing")   return json(handleTyping(data));  // 高速例文タイピングの「いまの形」（typing/send.js・jigaku-35〜）
    if (data.kind === "iken")     return json(handleIken(data));    // 意見スピーチ・作文（bunki/ の実践 第三段階・jigaku-41〜）
    if (data.kind === "yomimono") return json(handleYomimono(data));   // 読み物の本だな（yomimono/send.js・jigaku-42〜。耳から読むの数は jigaku-43〜）
    if (data.kind === "kikaku")   return json(handleKikaku(data));   // STEAM探求の企画書と段階の日付（tane/send.js・jigaku-45〜）と、中間発表案・最終発表案（jigaku-46〜）
    if (data.kind === "kaiwa")    return json(handleKaiwa(data));   // AI会話（kaiwa/）   // 5分チャレンジ（talk5/）
    if (data.kind === "summary"){
      handleSummary(data);
      return json({result:"ok", policy:getPolicy()});   // マイページのコメント用に方針を返す
    }
    // ★未知の kind を英検タブに落とさない。旧版では kind の綴り違いや新機能の先行送信が
    //   「英検テスト履歴」に空行を作っていた。kind 無し＝英検、が従来からの約束。
    if (data.kind) return json({result:"error", message:"未知の kind: "+data.kind, ver:GAS_VERSION});
    handleEiken(data);   // kind 無し＝英検の1回ごと（従来どおり）
    return json({result:"ok"});
  } catch(err){
    return json({result:"error", message:String(err)});
  }
}

function json(obj){
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(name, header){
  var ss = getSS();
  var sh = ss.getSheetByName(name);
  if (!sh){
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0){
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  // ★重要：列定義を増やした直後、既存タブのグリッド列数がヘッダより少ないと
  //   getRange(1,1,1,header.length) が範囲外例外を投げて全送信が止まる。
  //   （getRange/setValues はグリッドを自動拡張しない。自動拡張は appendRow のみ）
  //   → 足りない分だけ右端に列を自動追加してから返す（足りていれば何もしない）。
  if (sh.getMaxColumns() < header.length)
    sh.insertColumnsAfter(sh.getMaxColumns(), header.length - sh.getMaxColumns());
  return sh;
}

/* ===== (A) 英検：1回ごとに追記 ===== */
function handleEiken(d){
  var header = ["日時","学年","番号","名前","版","級","モード","得点","満点","正答率","合否"];
  var sh = getSheet(EIKEN_SHEET, header);
  sh.getRange(1,1,1,header.length).setValues([header]); // 既存ヘッダ(組→学年)も毎回そろえる
  sh.appendRow([
    new Date(),
    d.cls||"", d.num||"", d.name||"", d.ver||"",
    d.grade||"", d.mode||"",
    numOrBlank(d.score), numOrBlank(d.total), numOrBlank(d.pct),
    d.pass||""
  ]);
}

/* ===== (B) 成績まとめ：1人1行で upsert ===== */
function handleSummary(d){
  d._ts = new Date();
  // 開く・列をそろえる・見出しを書く（jigaku-39〜。列を足したときに古い数字を引きつがないため）
  var S = summarySheet_(false), sh = S.sh;

  var key = String(d.cls||"").trim() + " / " + String(d.num||"").trim();
  var lastRow = sh.getLastRow();
  var rowIndex = -1;
  if (lastRow >= 2){
    // 「学年 / 番号」で既存行を検索（2列＝学年,3列＝番号）
    var ids = sh.getRange(2,2,lastRow-1,2).getValues(); // [学年,番号] × n
    for (var i=0;i<ids.length;i++){
      var k = String(ids[i][0]).trim() + " / " + String(ids[i][1]).trim();
      if (k === key){ rowIndex = i+2; break; }
    }
  }

  var width = S.width;   // ふつうは SUMMARY_COLS.length。列を足した直後にロックが取れなかったときだけ、前の数
  if (rowIndex < 0){
    // 新規：そのまま1行追加
    sh.appendRow(buildRow(d, null).slice(0, width));
  } else {
    var cur = sh.getRange(rowIndex,1,1,width).getValues()[0];
    sh.getRange(rowIndex,1,1,width).setValues([buildRow(d, cur).slice(0, width)]);
  }
}

// d=今回の値, cur=既存行（無ければ null）。列定義に従って1行ぶんの配列を作る。
function buildRow(d, cur){
  return SUMMARY_COLS.map(function(c, idx){
    var incoming = d[c.key];
    var old = cur ? cur[idx] : null;
    if (c.max){
      var ni = toNum(incoming), no = toNum(old);
      if (ni == null) return (no==null? "" : no);   // 今回が空なら従来値を維持
      if (no == null) return ni;
      return Math.max(ni, no);                        // 記録は下げない
    } else {
      // 最新で上書き。ただし今回が空（未入力）なら従来値を残す。
      if (incoming === undefined || incoming === null || incoming === "")
        return (old==null? "" : old);
      return incoming;
    }
  });
}

function toNum(v){
  if (v === null || v === undefined || v === "") return null;
  var n = Number(v);
  return isNaN(n) ? null : n;
}
function numOrBlank(v){ var n=toNum(v); return n==null? "" : n; }

/* ===================== 単元テスト：ゲート制御 ===================== *
 * 単元管理シート列：A=試験ID B=タイトル C=状態(開/閉) D=セッション E=開始時刻 F=提出数 */
/* ★受付の単位は「試験 × 学年」（jigaku-18・先生指示「他校でも使うなら学年ごとにロックを外す方法が必要」）。
   G列「学年」が空の行＝**全学年**（旧来の行そのまま）。学年ごとの行は、その学年で初めてスタートしたときに増える。
   生徒の受付判定：その学年の行が「開」**または**全学年の行が「開」。全学年はマスタースイッチで、
   全学年が開いているあいだは学年ごとの操作を断る（どちらが効いているか迷わないため）。
   学年の値は生徒画面の「学年」の選択肢そのもの（他校では「2-1」のような組の値でもよい）。 */
var UNIT_HEADER = ["試験ID","タイトル","状態","セッション","開始時刻","提出数","学年"];
function unitSheetEnsured(){
  var sh = getSheet(UNIT_SHEET, UNIT_HEADER);
  if (sh.getMaxColumns() < UNIT_HEADER.length) sh.insertColumnsAfter(sh.getMaxColumns(), UNIT_HEADER.length - sh.getMaxColumns());
  sh.getRange(1,1,1,UNIT_HEADER.length).setValues([UNIT_HEADER]);
  var last = sh.getLastRow(), have = {};
  if (last >= 2){
    var v = sh.getRange(2,1,last-1,7).getValues();
    for (var i=0;i<v.length;i++) if (String(v[i][6]||"").trim()==="") have[String(v[i][0]).trim()] = true;
  }
  for (var ex in UNIT_EXAMS){ if (!have[ex]) sh.appendRow([ex, UNIT_EXAMS[ex], "閉", "", "", 0, ""]); }
  return sh;
}
/* 行を探す。cls="" が全学年の行。 */
function findUnitRow(sh, exam, cls){
  cls = String(cls||"").trim();
  var last = sh.getLastRow(); if (last < 2) return -1;
  var v = sh.getRange(2,1,last-1,7).getValues();
  for (var i=0;i<v.length;i++){
    if (String(v[i][0]).trim()===exam && String(v[i][6]||"").trim()===cls) return i+2;
  }
  return -1;
}
function unitRowState_(row){
  return {open:(String(row[2]).trim()==="開"), session:String(row[3]||""), opened_at:row[4]||"",
          submissions:Number(row[5])||0, cls:String(row[6]||"").trim()};
}
/* 全行を読んで、試験ごとに {all:行, by:{学年:行}} にまとめる（status_all と gateStatus が共用） */
function unitRowsMap_(sh){
  var map = {};
  if (sh.getLastRow() >= 2){
    var v = sh.getRange(2,1,sh.getLastRow()-1,7).getValues();
    for (var i=0;i<v.length;i++){
      var ex = String(v[i][0]).trim(); if (!ex) continue;
      var st = unitRowState_(v[i]); st.row = i+2;
      var m = map[ex] = map[ex] || {all:null, by:{}};
      if (st.cls === "") m.all = st; else m.by[st.cls] = st;
    }
  }
  return map;
}
/* ある学年から見た実効の状態。全学年が開ならそれ（scope:"all"）、でなければその学年の行（scope:"cls"）。 */
function effectiveGate_(m, cls, exam){
  var title = UNIT_EXAMS[exam] || "";
  if (!m || (!m.all && !m.by[cls])) return {result:"ok", open:false, exam:exam, title:title, session:"", never:true};
  var all = m.all, own = cls ? m.by[cls] : null;
  if (all && all.open)
    return {result:"ok", open:true, scope:"all", exam:exam, title:title, session:all.session, opened_at:all.opened_at,
            submissions:all.submissions, row:all.row, ownOpen:!!(own && own.open)};
  if (own)
    return {result:"ok", open:own.open, scope:"cls", exam:exam, title:title, session:own.session, opened_at:own.opened_at,
            submissions:own.submissions, row:own.row, ownOpen:own.open};
  return {result:"ok", open:false, scope:"all", exam:exam, title:title, session:(all?all.session:""),
          submissions:(all?all.submissions:0), row:(all?all.row:-1), ownOpen:false, never:!all};
}
/* 状態の読み取り（ポーリング用・書き込みなし）
 * ★「分からなかった」を open:false で返してはいけない（jigaku-11 で修正）。
 *   以前は シートが無い／行が見つからない／読めなかった のどれでも
 *   {result:"ok", open:false} を返していた。生徒の画面も管理画面も、これを
 *   「先生が閉じた」と受け取ってロックするので、先生がスプレッドシートを
 *   編集している最中などに 受付中とロック中がチカチカ入れかわり、授業が止まった。
 *   読めなかったときは result:"error" を返す＝アプリ側はいまの状態を保つ。 */
function gateStatus(exam, cls){
  var title = UNIT_EXAMS[exam] || "";
  cls = String(cls||"").trim();
  if (!exam || !UNIT_EXAMS[exam])
    return {result:"error", message:"未知の試験IDです", exam:exam||"", title:title};
  try{
    var sh = getSS().getSheetByName(UNIT_SHEET);
    if (!sh) return {result:"error", message:"「"+UNIT_SHEET+"」シートが見つかりません", exam:exam, title:title};
    // 行がまだ無い＝一度も開いたことがない。これは本当に「閉」（never）。cls 無し＝旧ページ＝全学年の行で判定。
    var st = effectiveGate_(unitRowsMap_(sh)[exam], cls, exam);
    st.cls = cls;
    return st;
  }catch(e){
    return {result:"error", message:"いま読めませんでした（"+e.message+"）", exam:exam, title:title};
  }
}
/* 全試験の状態を1回で返す（管理画面用）。以前は9試験×5秒ごと＝9回の呼び出しで、
   生徒の記録送信と同じ入口に並ぶので、それだけで混みあいの一因になっていた。 */
function gateStatusAll(){
  var out = {result:"ok", ver:GAS_VERSION, exams:{}};
  try{
    var sh = getSS().getSheetByName(UNIT_SHEET);
    if (!sh) return {result:"error", ver:GAS_VERSION, message:"「"+UNIT_SHEET+"」シートが見つかりません"};
    var map = unitRowsMap_(sh);
    for (var ex in UNIT_EXAMS){
      var m = map[ex], all = effectiveGate_(m, "", ex);   // 全学年（旧来と同じ意味＝open/session/submissions）
      all.by = {};
      if (m) for (var c in m.by){
        var e2 = effectiveGate_(m, c, ex);
        all.by[c] = {open:e2.open, scope:e2.scope, ownOpen:e2.ownOpen, session:e2.session, submissions:e2.submissions};
      }
      out.exams[ex] = all;
    }
  }catch(e){
    return {result:"error", ver:GAS_VERSION, message:"いま読めませんでした（"+e.message+"）"};
  }
  return out;
}
// スタート/ストップ（PIN必須）
function setGate(data){
  if (!pinOK_(data)) return {result:"error", message:"合言葉(PIN)が違います"};
  var exam = data.exam;
  if (!exam || !UNIT_EXAMS[exam]) return {result:"error", message:"未知の試験IDです"};
  /* ★waitLock は取れないと例外を投げ、管理画面には「Exception: Lock timeout…」の生の文だけが
     届いていた（しかも画面のいちばん下に）。取れなければ busy を返し、管理画面が自分で押しなおす。 */
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(12000))
    return {result:"error", busy:true,
            message:"いま生徒の記録が混みあっていて、切りかえが入れませんでした。数秒おいてもう一度押してください"};
  try{
    var sh = unitSheetEnsured();
    var cls = String(data.cls||"").trim();              // "" ＝ 全学年（マスター）
    var allR = findUnitRow(sh, exam, "");
    var allOpen = allR > 0 && String(sh.getRange(allR,3).getValue()).trim() === "開";
    if (cls && allOpen)
      return {result:"error", message:"全学年で開いています。学年ごとに操作するには、先に全学年をストップしてください", exam:exam, cls:cls};
    var r = findUnitRow(sh, exam, cls);
    if (r < 0){ sh.appendRow([exam, UNIT_EXAMS[exam], "閉", "", "", 0, cls]); r = sh.getLastRow(); }
    if (data.open){
      /* ★すでに開いているなら、何もせずいまの状態を返す。
         先生が2台のPCで管理画面を開いて両方でスタートを押すと、押すたびに
         セッションが作り直され、受験中の生徒が単元テストの提出で
         「受付が切り替わりました」で弾かれ、提出数も0に戻っていた。
         開け直したいときは、いったんストップしてからスタートする。 */
      var cur = sh.getRange(r,3,1,4).getValues()[0];
      if (String(cur[0]).trim() === "開" && cur[1]){
        return {result:"ok", open:true, exam:exam, cls:cls, title:UNIT_EXAMS[exam],
                session:String(cur[1]), submissions:Number(cur[3])||0, already:true,
                message:"すでに受付中です（セッションはそのまま）"};
      }
      var session = "S" + Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd-HHmmss") + (cls ? "-" + cls : "");
      sh.getRange(r,3,1,4).setValues([["開", session, new Date(), 0]]);
      return {result:"ok", open:true, exam:exam, cls:cls, title:UNIT_EXAMS[exam], session:session, submissions:0};
    } else {
      sh.getRange(r,3).setValue("閉");
      // 全学年のストップは、その試験の学年ごとの行もぜんぶ閉じる（「ストップ＝全部止まる」を守る）
      if (!cls){
        var last = sh.getLastRow();
        if (last >= 2){
          var v = sh.getRange(2,1,last-1,7).getValues();
          for (var i=0;i<v.length;i++)
            if (String(v[i][0]).trim()===exam && String(v[i][6]||"").trim()!=="" && String(v[i][2]).trim()==="開")
              sh.getRange(i+2,3).setValue("閉");
        }
      }
      return {result:"ok", open:false, exam:exam, cls:cls, title:UNIT_EXAMS[exam], session:String(sh.getRange(r,4).getValue()||"")};
    }
  } finally { lock.releaseLock(); }
}

/* ===================== 到達度テスト：1セットごとに記録 ===================== *
 * 単元テストとの違い：
 *   ・1人1回ではない。1セット終わるごとに1行増える（20セットで1周）
 *   ・途中で終わってよい。次にゲートが開いたとき、続きのセットから再開する
 *   ・「どこまで行ったか」の正はこのシート。端末（localStorage）は保険でしかない
 *     （端末を変えても、キャッシュを消しても続きから戻れるようにするため）
 * 列：A=日時 B=セッション C=試験 D=学年 E=番号 F=名前 G=周回 H=セット
 *     I=正解数 J=問題数 K=経過秒 L=CPM M=版                                   */
function masteryHeader(){
  // 「何回目」は全体の周ではなく、そのセット（項目）を何度やったか。
  // セットを生徒が自由に選べる以上、全体の周という数えかたは成り立たないため。
  return ["日時","セッション","試験","学年","番号","名前","何回目","セット",
          "正解数","問題数","経過秒","CPM","版"];
}
function handleMastery(d){
  var exam = d.exam;
  if (!exam || !MASTERY_EXAMS[exam]) return {result:"error", message:"未知の試験IDです"};
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  /* ★ロックは短く待って、だめなら busy（生徒の画面は記録を端末にためて送りなおす）。
     15秒ずつ順番待ちをさせると、待っている実行が積み上がって先生の切りかえまで入れなくなる。 */
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var st = gateStatus(exam, cls);
    /* ★閉じていても断らずに受け取り、セッション欄を「受付外」にする（jigaku-18）。
       断って端末にためると、別の端末で開いた子の記録がその端末に取り残される
       （2026-09-29 3年生1人のセット1〜8がシートに無かった）。先生はシートで印を見て判断できる。 */
    var late = !st.open;
    var sh = getSheet(MASTERY_LOG, masteryHeader());
    sh.getRange(1,1,1,masteryHeader().length).setValues([masteryHeader()]);
    var round = Math.max(1, Number(d.round)||1), set = Math.max(1, Number(d.set)||1);
    // 同じ周・同じセットの二重送信だけは弾く（通信のやり直しで2行になるのを防ぐ）。
    // ★リセット行より前の記録は見ない＝リセット後の「1回目」を弾かない。
    var rows = masteryLog_().rows;
    for (var i=0;i<rows.length;i++){
      if (rows[i].exam===exam && rows[i].cls===cls && rows[i].num===num &&
          rows[i].round===round && rows[i].set===set)
        return {result:"dup", message:"このセットは記録ずみです", round:round, set:set};
    }
    var sec = Number(d.sec)||0, correct = Number(d.correct)||0;
    var cpm = sec>0 ? Math.round(correct / (sec/60) * 10)/10 : "";
    sh.appendRow([ new Date(), (late ? "受付外" : st.session), exam, cls, num, d.name||"",
                   round, set, correct, numOrBlank(d.asked), sec, cpm, d.ver||"" ]);
    _mlog = null;
    /* ★成績まとめ・到達度まとめの書きなおしは、ここではしない（jigaku-15）。
       1セットごとに記録全体を3回読み・並べかえまでしていたので、そのあいだロックを
       数秒ずつ握りつづけ、40人が一斉に記録すると順番待ちがあふれた。
       その結果、先生の「スタート」（setGate もロックが要る）が入れず、
       管理画面が動かなくなった（2026-09-27 授業中）。
       まとめはメニュー「🏅 到達度まとめ…を作りなおす」でまとめて作る。
       生徒の画面は自分の合計を自分で計算して出すので、ここで書かなくても困らない。 */
    return {result:"ok", late:late, message:(late ? "記録しました（受付時間外）" : "記録しました"), round:round, set:set, cpm:cpm};
  } finally { lock.releaseLock(); }
}
/* ===================== 到達度テスト：記録の読みかた（リセット対応・jigaku-16） ===================== *
 * 「到達度テスト」タブは追記しかしない（行を消さない＝あとから調べられる・戻せる）。
 * やり直しは**リセット行**を足して表す：何回目=0、セット="1〜10"（範囲）か "全"、版="reset"。
 *   手で足すときは セット欄に「1〜10」（波線）か「全」と書く。「1-10」と打つとシートが日付にしてしまい、効かない。
 * その行より**前の日時**の、その範囲のセットの記録は、無かったものとして読む。
 *   ・先生の指示で前半をやり直させたいとき（最初の100語の一覧を別画面に出したまま受けていた等）に
 *     生徒のマイページ「設定」から足す（2026-09 先生指示）
 *   ・もとに戻したいときは、リセット行を消して 🏅 を押すだけ
 * ★端末の控えを消すだけでは戻ってしまう（画面はサーバーと端末の「どちらかにあれば」拾う）ので、
 *   正はここ。読みかたは1本にして、続きの位置／二重送信の判定／合計点／到達度まとめ の全部が通る。
 * 列：A=日時 B=セッション C=試験 D=学年 E=番号 F=名前 G=何回目 H=セット I=正解数 J=問題数 K=経過秒 L=CPM M=版 */
var MASTERY_RESET_VER = "reset";
var _mlog = null;   // 1回の実行のあいだだけの控え（作りなおしで40人ぶん読みなおさないため）
function masteryResetRange_(s){
  s = String(s||"").trim();
  if (s === "全" || s === "all") return {from:1, to:1e9};
  var m = s.match(/^(\d+)\s*[-〜~～]\s*(\d+)$/);
  if (m) return {from:Number(m[1]), to:Number(m[2])};
  var n = Number(s); if (n > 0) return {from:n, to:n};
  return null;
}
function masteryTime_(x){
  var t = (x instanceof Date) ? x.getTime() : new Date(x).getTime();
  return isNaN(t) ? 0 : t;
}
/* a は b より後か。日時が両方読めればそれで、読めない行があればシートの行順で比べる
   （日時の列を文字で打ちなおした行があっても、リセットが効かなくならないように）。 */
function masteryAfter_(a, b){ return (a.at && b.at) ? a.at > b.at : a.row > b.row; }
function masteryLog_(){
  if (_mlog) return _mlog;
  var out = { rows:[], resets:{} };   // resets["試験|学年|番号"] = [{from,to,at}]
  var sh = getSS().getSheetByName(MASTERY_LOG);
  if (!sh || sh.getLastRow() < 2) return (_mlog = out);
  var v = sh.getRange(2,1,sh.getLastRow()-1,13).getValues();
  var recs = [];
  for (var i=0;i<v.length;i++){
    var r = v[i], exam = String(r[2]).trim();
    if (!MASTERY_EXAMS[exam]) continue;
    var cls = String(r[3]).trim(), num = String(r[4]).trim();
    if (!cls || !num) continue;
    var key = exam + "|" + cls + "|" + num, at = masteryTime_(r[0]);
    if (String(r[12]).trim() === MASTERY_RESET_VER){
      var rg = masteryResetRange_(r[7]);
      if (rg) (out.resets[key] = out.resets[key] || []).push({from:rg.from, to:rg.to, at:at, row:i+2});
      continue;
    }
    recs.push({key:key, exam:exam, cls:cls, num:num, name:String(r[5]||""), at:at, row:i+2, session:String(r[1]||""),
               round:Number(r[6])||0, set:Number(r[7])||0, correct:Number(r[8])||0,
               asked:r[9], sec:Number(r[10])||0, cpm:Number(r[11])||0});
  }
  for (var j=0;j<recs.length;j++){
    var rc = recs[j], rs = out.resets[rc.key], dead = false;
    if (rs) for (var k=0;k<rs.length;k++)
      if (masteryAfter_(rs[k], rc) && rc.set >= rs[k].from && rc.set <= rs[k].to){ dead = true; break; }
    if (!dead) out.rows.push(rc);
  }
  return (_mlog = out);
}
/* マイページ「設定」から：行を消さずにリセット行を足す（上の注のとおり）。
   d: {exam:試験ID（m2000・mgram・mgram2・midiom・mkatsu）|"all", from, to} か {all:true}。返す key は足した行の日時（ms）で、
   端末はこれを控えて「同じリセットを二度当てない」。 */
function masteryReset(d){
  /* ★先生の合言葉が要る（jigaku-17）。マイページは誰でも開けて学年・番号も自己申告なので、
     合言葉なしだと他の子の記録を消せてしまう（先生「ゆくゆくはパスワード設定しないと他人に消されちゃう」）。 */
  if (!pinOK_(d)) return {result:"error", message:"合言葉(PIN)が違います（先生が入力してください）"};
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var exams = (d.exam === "all") ? Object.keys(MASTERY_EXAMS) : [String(d.exam||"")];
  for (var i=0;i<exams.length;i++) if (!MASTERY_EXAMS[exams[i]]) return {result:"error", message:"未知の試験IDです"};
  var from = Math.max(1, Number(d.from)||1), to = Number(d.to)||0;
  if (!d.all && (!to || to < from)) return {result:"error", message:"リセットする範囲がおかしいです"};
  var range = d.all ? "全" : (from + "〜" + to);   // ★"1-10" は日付に化けることがあるので波線で書く
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {result:"busy", message:"いま混みあっています。10秒ほどおいて、もう一度押してください"};
  try{
    var sh = getSheet(MASTERY_LOG, masteryHeader());
    sh.getRange(1,1,1,masteryHeader().length).setValues([masteryHeader()]);
    var now = new Date();
    for (var j=0;j<exams.length;j++)
      sh.appendRow([now, "", exams[j], cls, num, d.name||"", 0, range, "", "", "", "", MASTERY_RESET_VER]);
    _mlog = null;
    // 端末に返す key は、シートから読みなおした日時にする（書いた値と読んだ値がmsで食いちがうことがある）
    var key = masteryTime_(sh.getRange(sh.getLastRow(),1).getValue()) || now.getTime();
    // この子の合計点・到達度まとめは、その場で入れなおす（先生がシートを開いて確かめるため。
    // 記録のたびにはやめた重い処理だが、リセットは1人にまれにしか起きない）
    try{ updateMasterySummary(cls, num, d.name||""); updateMasteryBoard(cls, num, d.name||""); }catch(e){}
    return {result:"ok", key:key, exams:exams, from:from, to:(d.all ? 1e9 : to), range:range,
            message:"リセットしました"};
  } finally { lock.releaseLock(); }
}
/* 続きの位置を返す。端末ではなくここが正。resets は端末の控えを同じところまで消すため。 */
function masteryProgress(d){
  var exam = d.exam;
  if (!exam || !MASTERY_EXAMS[exam]) return {result:"error", message:"未知の試験IDです"};
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  var out = {result:"ok", exam:exam, round:1, set:1, done:0, correct:0, sets:{}, resets:[]};
  if (!cls || !num) return out;
  var log = masteryLog_(), key = exam + "|" + cls + "|" + num;
  out.resets = (log.resets[key] || []).map(function(r){ return {from:r.from, to:r.to, key:r.at}; });
  var maxR = 0, maxS = 0;
  for (var i=0;i<log.rows.length;i++){
    var rc = log.rows[i];
    if (rc.key !== key) continue;
    out.done++; out.correct += rc.correct;
    out.sets[rc.round+"-"+rc.set] = {correct:rc.correct, sec:rc.sec, cpm:rc.cpm};
    if (rc.round > maxR || (rc.round === maxR && rc.set > maxS)){ maxR = rc.round; maxS = rc.set; }
  }
  if (maxR){ out.round = maxR; out.set = maxS + 1; }   // 次にやるセット
  return out;
}


/* ===================== 到達度テスト：合計点を成績まとめへ ===================== *
 * 「到達度テスト」タブはクリア順に増えるので、番号がバラバラに並ぶ（先生が手で並べかえ
 * たくなるのはこのため。※ただし授業中の並べかえはおすすめしない → gateStatus の注を参照）。
 * 1人1行の成績まとめ側に合計点を出しておけば、並べかえずにその場で読める。
 *
 * 合計＝**セットごとの最高点の足しあげ**。同じセットを何度やっても二重に足さない。
 *   例）セット1の1回目90点／セット1の2回目89点／セット2の1回目100点 → 90 + 100 ＝ 190点
 * アプリの画面に出ている「最高点の合計」と同じ数になる。 */
var MASTERY_SUM_COL = [ {exam:"m2000", key:"mt2000"}, {exam:"mgram", key:"mtgram"},
                        {exam:"mgram2", key:"mtgram2"}, {exam:"midiom", key:"mtidiom"},
                        {exam:"mkatsu", key:"mtkatsu"} ];
function summaryColIndex_(key){
  for (var i=0;i<SUMMARY_COLS.length;i++) if (SUMMARY_COLS[i].key === key) return i;
  return -1;
}
function masteryTotals(cls, num){
  var out = {}; for (var k in MASTERY_EXAMS) out[k] = 0;
  var st = masteryStats(cls, num);
  for (var ex in st){ var b = st[ex].best; for (var s in b) out[ex] += b[s]; }
  return out;
}
/* その子の合計点を書きなおす。成績まとめに行が無ければ作る
   （マイページから一度も送っていない＝到達度テストしかやっていない子のため）。 */
function updateMasterySummary(cls, num, name){
  var S = summarySheet_(true), sh = S.sh;   // masteryReset のロックの中から呼ばれる
  var key = String(cls).trim() + " / " + String(num).trim();
  var last = sh.getLastRow(), rowIndex = -1;
  if (last >= 2){
    var ids = sh.getRange(2,2,last-1,2).getValues();
    for (var i=0;i<ids.length;i++)
      if (String(ids[i][0]).trim() + " / " + String(ids[i][1]).trim() === key){ rowIndex = i+2; break; }
  }
  if (rowIndex < 0){
    var blank = SUMMARY_COLS.map(function(){ return ""; });
    blank[0] = new Date(); blank[1] = String(cls).trim(); blank[2] = String(num).trim(); blank[3] = name || "";
    sh.appendRow(blank);
    rowIndex = sh.getLastRow();
  }
  var t = masteryTotals(cls, num);
  MASTERY_SUM_COL.forEach(function(m){
    var i = summaryColIndex_(m.key);
    if (i >= 0 && i < S.width) sh.getRange(rowIndex, i+1).setValue(t[m.exam] || 0);
  });
  return t;
}
/* 全員ぶん入れなおす（メニューから。行を消した・手で直した あとの立て直し用）。
   ★1人ずつ updateMasterySummary を呼ぶと、1人あたり読み書きが6回ほど走って人数ぶん待たされた
   （先生「処理も重く」2026-10-07）。ここでは 名簿を1回読み、無い子の行を1回で足し、
   合計点の列を列ごとに1回で書く＝人数に関係なく十数回の読み書きで終わる。 */
function rebuildMasteryTotals(){
  _mlog = null;
  var lg = getSS().getSheetByName(MASTERY_LOG);
  if (!lg || lg.getLastRow() < 2) return "到達度テストの記録がありません";
  var v = lg.getRange(2,4,lg.getLastRow()-1,3).getValues();   // 学年,番号,名前（リセット行の子も含めて入れなおす）
  var seen = {}, order = [], name = {};
  for (var i=0;i<v.length;i++){
    var cls = String(v[i][0]).trim(), num = String(v[i][1]).trim();
    if (!cls || !num) continue;
    var k = cls + " / " + num;
    if (!seen[k]){ seen[k] = {cls:cls, num:num}; order.push(k); }
    if (v[i][2]) name[k] = String(v[i][2]);
  }
  if (!order.length) return "到達度テストの記録がありません";
  var S = summarySheet_(false), sh = S.sh, header = S.header;
  // いまある行（学年/番号 → 行番号）
  var last = sh.getLastRow(), rowOf = {};
  if (last >= 2){
    var ids = sh.getRange(2,2,last-1,2).getValues();
    for (var r=0;r<ids.length;r++) rowOf[String(ids[r][0]).trim() + " / " + String(ids[r][1]).trim()] = r+2;
  }
  // 無い子（マイページから一度も送っていない＝到達度テストしかやっていない子）の行を1回で足す
  var add = [];
  order.forEach(function(k){
    if (rowOf[k]) return;
    var blank = SUMMARY_COLS.map(function(){ return ""; });
    blank[0] = new Date(); blank[1] = seen[k].cls; blank[2] = seen[k].num; blank[3] = name[k] || "";
    add.push(blank); rowOf[k] = last + add.length;
  });
  if (add.length) sh.getRange(last+1, 1, add.length, header.length).setValues(add);
  // 合計点：列ごとに読んで、該当の行だけ入れかえて、1回で書く
  var n = sh.getLastRow() - 1, totals = {};
  order.forEach(function(k){ totals[k] = masteryTotals(seen[k].cls, seen[k].num); });
  MASTERY_SUM_COL.forEach(function(m){
    var ci = summaryColIndex_(m.key); if (ci < 0 || ci >= S.width) return;
    var col = sh.getRange(2, ci+1, n, 1).getValues();
    order.forEach(function(k){ col[rowOf[k]-2][0] = totals[k][m.exam] || 0; });
    sh.getRange(2, ci+1, n, 1).setValues(col);
  });
  var msg = order.length + "人ぶんの合計点を入れなおしました";
  try{ SpreadsheetApp.getActive().toast(msg); }catch(e){}
  return msg;
}


/* ===================== 到達度まとめ（1人1行・名簿順） ===================== *
 * 「到達度テスト」タブはクリア順に増えるので、1人が何行にも出る。
 * このタブは **1人1行**。学年▶番号の名簿順に並ぶので、そのまま上から読める。
 *   合計点   … セットごとの最高点の足しあげ（同じセットを何度やっても二重に足さない）
 *   最高CPM  … いちばん速かった回の CPM
 *   平均CPM  … 記録した回の CPM の平均
 * ※CPMはセット間で比べられない（セット1は平均4.3字・セット20は11.4字で打鍵量が3倍ちがう）。
 *   平均CPMは「その子がどのくらいの速さで打つ子か」の目安として見ること。 */
var MASTERY_BOARD = "到達度まとめ";
function masteryBoardHeader(){
  // jigaku-20 で 10列→16列（文法上級・熟語 の3列ずつを「更新」の前に）。jigaku-21 で 19列（活用）。
  // 古い並びの行が残っていたら updateMasteryBoard が全員ぶん作りなおす。
  return ["学年","番号","名前",
          "2000語 合計点","2000語 最高CPM","2000語 平均CPM",
          "文法 合計点","文法 最高CPM","文法 平均CPM",
          "文法上級 合計点","文法上級 最高CPM","文法上級 平均CPM",
          "熟語 合計点","熟語 最高CPM","熟語 平均CPM",
          "活用 合計点","活用 最高CPM","活用 平均CPM","更新"];
}
function masteryStats(cls, num){
  var out = {};
  for (var k in MASTERY_EXAMS) out[k] = { best:{}, cpm:[] };
  var rows = masteryLog_().rows;   // リセット行より前の記録は入っていない
  cls = String(cls).trim(); num = String(num).trim();
  for (var i=0;i<rows.length;i++){
    var rc = rows[i];
    if (rc.cls !== cls || rc.num !== num || !out[rc.exam]) continue;
    if (rc.set && (out[rc.exam].best[rc.set] == null || rc.correct > out[rc.exam].best[rc.set]))
      out[rc.exam].best[rc.set] = rc.correct;
    if (rc.cpm > 0) out[rc.exam].cpm.push(rc.cpm);
  }
  return out;
}
function masteryBoardRow_(cls, num, name){
  var st = masteryStats(cls, num);
  function agg(ex){
    var b = (st[ex]||{}).best || {}, cs = (st[ex]||{}).cpm || [];
    var sum = 0; for (var k in b) sum += b[k];
    var max = 0, tot = 0;
    for (var i=0;i<cs.length;i++){ if (cs[i] > max) max = cs[i]; tot += cs[i]; }
    var avg = cs.length ? Math.round(tot / cs.length * 10) / 10 : "";
    return [sum, max || "", avg];
  }
  var n = Number(num); var g = Number(cls);
  return [isNaN(g)?cls:g, isNaN(n)?num:n, name||""]
         .concat(agg("m2000")).concat(agg("mgram")).concat(agg("mgram2")).concat(agg("midiom"))
         .concat(agg("mkatsu")).concat([new Date()]);
}
/* その子の行を入れなおして、名簿順（学年▶番号）に並べかえる。 */
function updateMasteryBoard(cls, num, name){
  var head = masteryBoardHeader();
  var sh = getSheet(MASTERY_BOARD, head);
  /* ★列が増えた版（jigaku-20：10列→16列）に貼りかえた直後は、古い並びの行が残っている。
     見出しがいまの定義とちがっていたら、その1行だけ直さず全員ぶん作りなおす
     （古い行は「更新」の日時が「文法上級 合計点」の列に残り、読みちがえるため）。 */
  var lastCol = sh.getLastColumn(), oldHead = [];
  if (lastCol){ var h0 = sh.getRange(1,1,1,lastCol).getValues()[0];
    for (var c=0;c<h0.length;c++) if (String(h0[c]) !== "") oldHead.push(String(h0[c])); }
  if (sh.getLastRow() > 1 && oldHead.length && oldHead.join("\t") !== head.join("\t")){
    rebuildMasteryBoardRows_();
    return masteryBoardRow_(cls, num, name);
  }
  sh.getRange(1,1,1,head.length).setValues([head]);
  var last = sh.getLastRow(), r = -1;
  if (last >= 2){
    var ids = sh.getRange(2,1,last-1,2).getValues();
    for (var i=0;i<ids.length;i++)
      if (String(ids[i][0]).trim() === String(cls).trim() &&
          String(ids[i][1]).trim() === String(num).trim()){ r = i+2; break; }
  }
  var row = masteryBoardRow_(cls, num, name);
  if (r < 0){ sh.appendRow(row); r = sh.getLastRow(); }
  else {
    // 名前は、あとから空で来ても消さない
    if (!row[2]) row[2] = sh.getRange(r,3).getValue();
    sh.getRange(r,1,1,head.length).setValues([row]);
  }
  var n = sh.getLastRow() - 1;
  if (n > 1) sh.getRange(2,1,n,head.length)
               .sort([{column:1, ascending:true}, {column:2, ascending:true}]);
  return row;
}
/* 全員ぶん作りなおす（メニューから）。行を消した・手で直した あとの立て直し用。 */
function rebuildMasteryBoard(){
  var n = rebuildMasteryBoardRows_();
  if (n < 0) return "到達度テストの記録がありません";
  // 成績まとめの合計点の列も、ここでいっしょに入れなおす（記録のたびには書かなくなったため）
  try{ rebuildMasteryTotals(); }catch(e){}
  var msg = n + "人ぶんを名簿順に並べました（" + MASTERY_BOARD + "・成績まとめの合計点も更新）";
  try{ SpreadsheetApp.getActive().toast(msg); }catch(e){}
  return msg;
}
/* 到達度まとめの行だけを、記録から全員ぶん作りなおす（成績まとめの合計点はさわらない）。
   戻り：並べた人数。記録が無ければ -1。 */
function rebuildMasteryBoardRows_(){
  _mlog = null;
  var sh = getSS().getSheetByName(MASTERY_LOG);
  if (!sh || sh.getLastRow() < 2) return -1;
  var v = sh.getRange(2,4,sh.getLastRow()-1,3).getValues();   // 学年,番号,名前
  var name = {}, seen = {}, order = [];
  for (var i=0;i<v.length;i++){
    var cls = String(v[i][0]).trim(), num = String(v[i][1]).trim();
    if (!cls || !num) continue;
    var k = cls + " / " + num;
    if (!seen[k]){ seen[k] = 1; order.push([cls, num]); }   // 名前が空でも1人1行（以前は名前が空だと2行になった）
    if (v[i][2]) name[k] = String(v[i][2]);                 // いちばん新しい名前を採る
    else name[k] = name[k] || "";
  }
  var head = masteryBoardHeader();
  var bd = getSheet(MASTERY_BOARD, head);
  if (bd.getLastRow() > 1) bd.getRange(2,1,bd.getLastRow()-1,Math.max(bd.getLastColumn(),head.length)).clearContent();
  bd.getRange(1,1,1,head.length).setValues([head]);
  var rows = [];
  for (var j=0;j<order.length;j++)
    rows.push(masteryBoardRow_(order[j][0], order[j][1], name[order[j][0]+" / "+order[j][1]]));
  if (rows.length){
    bd.getRange(2,1,rows.length,head.length).setValues(rows);
    if (rows.length > 1) bd.getRange(2,1,rows.length,head.length)
                           .sort([{column:1, ascending:true}, {column:2, ascending:true}]);
  }
  return rows.length;
}

/* ===================== 単元テストまとめ（1人1行・名簿順） ===================== *
 * 先生指示 2026-10-20「単元テスト一覧を名簿順に出してほしい（成績表につかう）」。
 * 「単元テスト記録」は提出順に1回1行なので成績表には写しにくい。このタブは **1人1行**・学年▶番号順・
 * 試験ごとに1列（得点）。同じ試験を2回以上出した子は**いちばん新しい提出**を採り、備考に「c3u1×2」と回数を残す
 * （どちらを成績にするかは先生が判断できるように）。名簿は 単元テスト記録 と 成績まとめ の両方から集めるので、
 * 1本も出していない子も空欄の行で出る（未受験が見える）。メニュー「📋 単元テストまとめ…を作りなおす」で作る。 */
var UNIT_BOARD = "単元テストまとめ";
function unitBoardExams_(){ var out=[]; for (var k in UNIT_EXAMS) if (!MASTERY_EXAMS[k]) out.push(k); return out; }
function unitBoardHeader(){
  var h = ["学年","番号","名前"];
  unitBoardExams_().forEach(function(k){ h.push(UNIT_EXAMS[k]); });
  return h.concat(["受験数","平均","備考","更新"]);
}
function rebuildUnitBoard(){
  var exams = unitBoardExams_(), people = {}, order = [];
  function person(cls, num, name){
    cls = String(cls||"").trim(); num = String(num||"").trim();
    if (!cls || !num) return null;
    var k = cls + " / " + num;
    if (!people[k]){ people[k] = {cls:cls, num:num, name:"", score:{}, count:{}}; order.push(k); }
    if (name) people[k].name = String(name);
    return people[k];
  }
  // 名簿：成績まとめ（マイページから送った子）＋ 単元テスト記録（出した子）
  var sm = getSS().getSheetByName(SUMMARY_SHEET);
  if (sm && sm.getLastRow() >= 2){
    var ids = sm.getRange(2,2,sm.getLastRow()-1,3).getValues();   // 学年,番号,名前
    for (var a=0;a<ids.length;a++) person(ids[a][0], ids[a][1], ids[a][2]);
  }
  var lg = getSS().getSheetByName(UNIT_LOG);
  if (lg && lg.getLastRow() >= 2){
    var v = lg.getRange(2,1,lg.getLastRow()-1,10).getValues();   // 提出日時,セッション,試験,学年,番号,名前,得点,…
    for (var i=0;i<v.length;i++){
      var exam = String(v[i][2]).trim();
      if (exams.indexOf(exam) < 0) continue;
      var p = person(v[i][3], v[i][4], v[i][5]); if (!p) continue;
      var sc = Number(v[i][6]); if (isNaN(sc) || String(v[i][6]).trim()==="") continue;
      var t = masteryTime_(v[i][0]) || 0;              // 日時が読めない行は、あとの行ほど新しいとみなす
      if (!p.score[exam] || t >= p.score[exam].t) p.score[exam] = {s:sc, t:t};
      p.count[exam] = (p.count[exam]||0) + 1;
    }
  }
  if (!order.length) return "単元テストの記録がありません";
  var head = unitBoardHeader(), rows = [];
  order.forEach(function(k){
    var p = people[k], g = Number(p.cls), n = Number(p.num);
    var row = [isNaN(g)?p.cls:g, isNaN(n)?p.num:n, p.name], sum = 0, cnt = 0, note = [];
    exams.forEach(function(ex){
      var sc = p.score[ex];
      row.push(sc ? sc.s : "");
      if (sc){ sum += sc.s; cnt++; }
      if ((p.count[ex]||0) > 1) note.push(ex + "×" + p.count[ex]);
    });
    row.push(cnt, cnt ? Math.round(sum/cnt*10)/10 : "", note.join(" "), new Date());
    rows.push(row);
  });
  var sh = getSheet(UNIT_BOARD, head);
  if (sh.getLastRow() > 1) sh.getRange(2,1,sh.getLastRow()-1,Math.max(sh.getLastColumn(),head.length)).clearContent();
  sh.getRange(1,1,1,head.length).setValues([head]);
  sh.getRange(2,1,rows.length,head.length).setValues(rows);
  if (rows.length > 1) sh.getRange(2,1,rows.length,head.length).sort([{column:1, ascending:true}, {column:2, ascending:true}]);
  var msg = rows.length + "人ぶんを名簿順に並べました（" + UNIT_BOARD + "）";
  try{ SpreadsheetApp.getActive().toast(msg); }catch(e){}
  return msg;
}

/* ===================== 単元テスト：提出（開いてる時のみ・1人1回） ===================== */
function handleUnitTest(d){
  var exam = d.exam;
  if (!exam || !UNIT_EXAMS[exam]) return {result:"error", message:"未知の試験IDです"};
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {result:"busy", message:"いま混みあっています。もう一度「提出」を押してね"};
  try{
    var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
    if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
    var st = gateStatus(exam, cls);
    if (!st.open) return {result:"locked", message:"いまは受付していません"};
    if (d.session && String(d.session) !== String(st.session))
      return {result:"locked", message:"受付が切り替わりました。もう一度ひらいてね"};
    var session = st.session;
    var log = getSheet(UNIT_LOG, ["提出日時","セッション","試験","学年","番号","名前","得点","満点","正答率(%)","版"]);
    // 同一セッション・同一試験で同じ生徒は1回だけ
    var last = log.getLastRow();
    if (last >= 2){
      var rows = log.getRange(2,2,last-1,4).getValues(); // セッション,試験,学年,番号
      for (var i=0;i<rows.length;i++){
        if (String(rows[i][0])===session && String(rows[i][1])===exam &&
            String(rows[i][2]).trim()===cls && String(rows[i][3]).trim()===num){
          return {result:"dup", message:"もう提出ずみです"};
        }
      }
    }
    log.appendRow([ new Date(), session, exam, cls, num, d.name||"",
      numOrBlank(d.score), numOrBlank(d.total), numOrBlank(d.pct), d.ver||"" ]);
    // 提出数は、いま効いている行（全学年で開いていれば全学年の行、学年ごとならその行）に足す
    var ush = unitSheetEnsured(), r = (st.row > 0) ? st.row : findUnitRow(ush, exam, "");
    if (r > 0){ var c = ush.getRange(r,6); c.setValue((Number(c.getValue())||0)+1); }
    return {result:"ok", message:"提出しました"};
  } finally { lock.releaseLock(); }
}

/* ★jigaku-38（2026-12-26）：ここにあった refreshData()（と、その中身の resetSheet）を外した。
   走らせると「成績まとめ」「英検テスト履歴」「単元テスト記録」「単元管理」の記録がすべて消えるため。 */

/* ===================== 学習方針（マイページのコメント用） ===================== *
 * 「設定」シートの A列「学習方針」の行の B列に方針コードを保存。管理ページ(/admin)から設定します。
 * ★行番号を決め打ちしない（jigaku-16）：以前は A2/B2 に直書きしていたので、先生が「合言葉」の行を
 *   2行目に書くと、方針を保存したとたんに上書きされて合言葉が既定に戻った。項目名で行を探す。 */
function settingRow_(sh, name){
  var last = sh.getLastRow();
  if (last >= 2){
    var v = sh.getRange(2,1,last-1,1).getValues();
    for (var i=0;i<v.length;i++) if (String(v[i][0]).trim() === name) return i+2;
  }
  return -1;
}
function getPolicy(){
  var sh = getSS().getSheetByName(SETTINGS_SHEET);
  if (!sh) return "";
  var r = settingRow_(sh, "学習方針");
  return r > 0 ? String(sh.getRange(r,2).getValue() || "") : "";
}
function setPolicy(data){
  if (!pinOK_(data)) return {result:"error", message:"合言葉(PIN)が違います"};
  var sh = getSheet(SETTINGS_SHEET, ["設定項目","値"]);
  var r = settingRow_(sh, "学習方針");
  if (r < 0){ sh.appendRow(["学習方針", String(data.policy||"")]); }
  else sh.getRange(r,2).setValue(String(data.policy||""));
  return {result:"ok", policy:String(data.policy||"")};
}

/* ===================== スプレッドシート用ボタン（メニュー） ===================== *
 * シートを開くと上部に「📊 成績ツール」メニューが出ます（このスクリプトがシートに
 * ひも付いている場合）。出ないときは Apps Script エディタで onOpen を1回実行してください。 */
var CLASS_SIZE = { "2": 40, "3": 40 };   // ★各学年の人数（番号の最大）。クラスに合わせて変更してください。

function onOpen(){
  var ui = SpreadsheetApp.getUi();
  var unitMenu = ui.createMenu("📝 単元テスト 未提出者")
    .addItem("中2 単元テスト①", "um_c2u1")
    .addItem("中2 単元テスト②", "um_c2u2")
    .addItem("中3 単元テスト①", "um_c3u1")
    .addItem("中3 単元テスト②", "um_c3u2")
    .addSeparator()
    .addItem("中2 単元テスト231", "um_c2u231")
    .addItem("中2 単元テスト232", "um_c2u232")
    .addItem("中3 単元テスト351", "um_c3u351")
    .addItem("中3 単元テスト352", "um_c3u352");
  ui.createMenu("📊 成績ツール")
    .addItem("🔢 学年▶番号で並べかえ", "sortSummary")
    .addSeparator()
    .addItem("🟠 2年 未投稿者（マイページ送信）", "missing2")
    .addItem("🔵 3年 未投稿者（マイページ送信）", "missing3")
    .addSeparator()
    .addItem("🔗 AI×成績 相関タブを作成/更新", "buildCorrelationTab")
    .addItem("🔤 自学ログ▶ユニット別クリア語数を更新", "rebuildJigakuUnitsMenu")
    .addItem("🎯 到達度テスト▶合計点を入れなおす", "rebuildMasteryTotals")
    .addItem("🏅 到達度まとめ（1人1行・名簿順）を作りなおす", "rebuildMasteryBoard")
    .addItem("📋 単元テストまとめ（1人1行・名簿順・成績表用）を作りなおす", "rebuildUnitBoard")
    .addSeparator()
    .addSubMenu(unitMenu)
    .addToUi();
}
function missing2(){ listMissing(2); }
function missing3(){ listMissing(3); }
function um_c2u1(){ listMissingUnit("c2u1"); }
function um_c2u2(){ listMissingUnit("c2u2"); }
function um_c3u1(){ listMissingUnit("c3u1"); }
function um_c3u2(){ listMissingUnit("c3u2"); }
function um_c2u231(){ listMissingUnit("c2u231"); }
function um_c2u232(){ listMissingUnit("c2u232"); }
function um_c3u351(){ listMissingUnit("c3u351"); }
function um_c3u352(){ listMissingUnit("c3u352"); }

// 成績まとめを 学年(昇順)▶番号(昇順) で並べかえ（番号は数値順）
function sortSummary(){
  var sh = getSS().getSheetByName(SUMMARY_SHEET);
  if (!sh || sh.getLastRow() < 3){ toastMsg("並べかえる成績がまだありません。"); return; }
  var last = sh.getLastRow(), width = sh.getLastColumn();
  var rng = sh.getRange(2, 1, last - 1, width);
  var data = rng.getValues();
  data.sort(function(a, b){
    var ga = sortKey(a[1]), gb = sortKey(b[1]);   // 2列目＝学年
    if (ga !== gb) return ga - gb;
    return sortKey(a[2]) - sortKey(b[2]);          // 3列目＝番号
  });
  rng.setValues(data);
  toastMsg("学年▶番号で並べかえました（" + (last - 1) + "件）。");
}
function sortKey(v){ var n = toNum(v); return (n == null) ? 1e9 : n; }   // 数値以外は末尾へ
function toastMsg(m){ try{ getSS().toast(m, "成績ツール", 4); }catch(e){} }

// 指定学年の未投稿者（成績まとめに番号が無い人）を計算
function computeMissing(grade){
  var g = String(grade);
  var sh = getSS().getSheetByName(SUMMARY_SHEET);
  var sub = {};
  if (sh && sh.getLastRow() >= 2){
    var v = sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues();   // [学年, 番号]
    for (var i = 0; i < v.length; i++){
      if (String(v[i][0]).trim() === g){ var n = toNum(v[i][1]); if (n != null) sub[n] = true; }
    }
  }
  var maxN = CLASS_SIZE[g] || 40, miss = [];
  for (var k = 1; k <= maxN; k++){ if (!sub[k]) miss.push(k); }
  var cnt = 0; for (var s in sub) cnt++;
  return { grade: g, max: maxN, submitted: cnt, missing: miss };
}
function listMissing(grade){
  var r = computeMissing(grade);
  var ui = SpreadsheetApp.getUi();
  ui.alert(r.grade + "年 未投稿者",
    r.grade + "年（番号 1〜" + r.max + "）\n投稿ずみ：" + r.submitted + "人　／　未投稿：" + r.missing.length + "人\n\n" +
    "未投稿の番号：\n" + (r.missing.length ? r.missing.join(", ") : "なし（全員投稿ずみ！）"),
    ui.ButtonSet.OK);
}

// 単元テストの未提出者（現在＝直近のセッションで、単元テスト記録に番号が無い人）を計算
function computeMissingUnit(examId){
  var title = UNIT_EXAMS[examId] || examId;
  var ush = getSS().getSheetByName(UNIT_SHEET);
  var session = "", state = "";
  if (ush && ush.getLastRow() >= 2){
    var rows = ush.getRange(2, 1, ush.getLastRow() - 1, 4).getValues();   // 試験ID,タイトル,状態,セッション
    for (var i = 0; i < rows.length; i++){
      if (String(rows[i][0]).trim() === examId){ state = String(rows[i][2]); session = String(rows[i][3]); break; }
    }
  }
  var g = examId.charAt(1);   // c2u1→"2", c3u2→"3"
  var sub = {};
  if (session){
    var log = getSS().getSheetByName(UNIT_LOG);
    if (log && log.getLastRow() >= 2){
      var v = log.getRange(2, 2, log.getLastRow() - 1, 4).getValues();   // セッション,試験,学年,番号
      for (var j = 0; j < v.length; j++){
        if (String(v[j][0]) === session && String(v[j][1]) === examId){
          var n = toNum(v[j][3]); if (n != null) sub[n] = true;
        }
      }
    }
  }
  var maxN = CLASS_SIZE[g] || 40, miss = [];
  for (var k = 1; k <= maxN; k++){ if (!sub[k]) miss.push(k); }
  var cnt = 0; for (var s in sub) cnt++;
  return { exam: examId, title: title, grade: g, session: session, state: state,
           max: maxN, submitted: cnt, missing: miss, started: !!session };
}
function listMissingUnit(examId){
  var r = computeMissingUnit(examId);
  var ui = SpreadsheetApp.getUi();
  if (!r.started){ ui.alert(r.title, "この単元テストはまだ一度も開始されていません。", ui.ButtonSet.OK); return; }
  ui.alert(r.title + " 未提出者",
    r.title + "（" + r.grade + "年・番号 1〜" + r.max + "）\n受付状態：" + (r.state === "開" ? "受付中" : "終了") +
    "\nセッション：" + r.session + "\n\n提出ずみ：" + r.submitted + "人　／　未提出：" + r.missing.length + "人\n\n" +
    "未提出の番号：\n" + (r.missing.length ? r.missing.join(", ") : "なし（全員提出ずみ！）"),
    ui.ButtonSet.OK);
}

/* ===================== AI×成績 相関タブ（成績ツールから1クリックで自動生成） ===================== *
 * 「成績まとめ」（1人1行）に、AImodeログ（学年＋番号で集計）を横付けした「相関」シートを作る。
 * 押すたびに最新化。タブ名（2026-12-26 時点の本番は「AIログ」＝log_gas の既定 TAB。「AImodeログ」は古い名前）に依存せず、
 * 「AI活用レベル(推定)」列の有無で自動検出するので、改名・二重タブでも追従します。手動の数式入力も不要。
 * ※ log_gas とは「学年・番号・レベル座標・AI活用レベル(推定)」の“列見出し名”で受け渡す契約。       */
var CORR_SHEET = "相関";
// 収集タブを列ヘッダで検出（タブ名に非依存）。移行中などで該当タブが複数あるときは、
// データ行が最多のものを採用し、同数なら既知名（AImodeログ→AIログ）を優先＝常に本物を選ぶ。
function findAiLogSheet(ss){
  var shs = ss.getSheets(), best=null, bestScore=-1;
  var PREFER = {"AImodeログ":2, "AIログ":1};
  for (var i=0;i<shs.length;i++){
    var lc = shs[i].getLastColumn(); if (lc < 1) continue;
    var h = shs[i].getRange(1,1,1,lc).getValues()[0], hit=false;
    for (var j=0;j<h.length;j++){ if (String(h[j]).trim() === "AI活用レベル(推定)"){ hit=true; break; } }
    if (!hit) continue;
    var rows  = Math.max(0, shs[i].getLastRow()-1);                     // ヘッダ除くデータ行数
    var score = rows*10 + (PREFER[String(shs[i].getName()).trim()]||0); // 行数優先・同数なら既知名
    if (score > bestScore){ bestScore=score; best=shs[i]; }
  }
  return best;
}
function buildCorrelationTab(){
  var ss = getSS();
  var sum = ss.getSheetByName(SUMMARY_SHEET);
  if (!sum || sum.getLastRow() < 2){ toastMsg("成績まとめにデータがありません。"); return; }

  // 成績まとめ：ヘッダ名→列番号（GAS更新で列が増減してもズレない）
  var sH = sum.getRange(1,1,1,sum.getLastColumn()).getValues()[0];
  var col    = function(name){ for (var i=0;i<sH.length;i++) if (String(sH[i]).trim()===name) return i; return -1; };
  var colPre = function(pre){  for (var i=0;i<sH.length;i++) if (String(sH[i]).indexOf(pre)===0) return i; return -1; };
  var cY=col("学年"), cN=col("番号"), cNm=col("名前"),
      cW=col("単語_合計"), cMo=col("模試_最高点"), cEi=col("英検_平均Lv"), cSh=colPre("習熟度単語_中3");
  var sData = sum.getRange(2,1,sum.getLastRow()-1,sum.getLastColumn()).getValues();

  // AImodeログ：学年|番号 で集計（セッション数・最新レベル座標・最新AI活用レベル・議論+探求回数）
  var ai = findAiLogSheet(ss), agg = {}, aiFound = !!ai;
  if (ai && ai.getLastRow() >= 2){
    var aH = ai.getRange(1,1,1,ai.getLastColumn()).getValues()[0];
    var ac = function(name){ for (var i=0;i<aH.length;i++) if (String(aH[i]).trim()===name) return i; return -1; };
    var aY=ac("学年"), aN=ac("番号"), aLv=ac("レベル座標"), aAI=ac("AI活用レベル(推定)");
    var aData = ai.getRange(2,1,ai.getLastRow()-1,ai.getLastColumn()).getValues();
    for (var r=0;r<aData.length;r++){
      var y=String(aData[r][aY]).trim(), n=String(aData[r][aN]).trim(); if(!y||!n) continue;
      var k=y+"|"+n, o=agg[k]||{s:0,lv:"",ai:"",deep:0};
      o.s++;
      var lv = aLv>=0?aData[r][aLv]:""; if(lv!==""&&lv!=null) o.lv=lv;
      var al = aAI>=0?String(aData[r][aAI]).trim():"";  if(al) o.ai=al;
      if(al==="議論"||al==="探求") o.deep++;
      agg[k]=o;
    }
  }

  // 成績×AImode を結合
  var head=["学年","番号","名前","単語数","模試最高","英検平均Lv","習熟中3","AIセッション","最新レベル座標","最新AI活用Lv","議論+探求回数"];
  var body=[];
  for (var i=0;i<sData.length;i++){
    var row=sData[i], y=String(row[cY]).trim(), n=String(row[cN]).trim(); if(!y||!n) continue;
    var a=agg[y+"|"+n]||{s:0,lv:"",ai:"",deep:0};
    body.push([ row[cY], row[cN], cNm>=0?row[cNm]:"",
      cW>=0?row[cW]:"", cMo>=0?row[cMo]:"", cEi>=0?row[cEi]:"", cSh>=0?row[cSh]:"",
      a.s, a.lv, a.ai, a.deep ]);
  }
  body.sort(function(p,q){ var a=sortKey(p[0]),b=sortKey(q[0]); return a!==b?a-b:sortKey(p[1])-sortKey(q[1]); });

  // 書き込み（押すたび全消し→再生成）
  var sh = ss.getSheetByName(CORR_SHEET) || ss.insertSheet(CORR_SHEET);
  sh.clear();
  var out=[head].concat(body);
  sh.getRange(1,1,out.length,head.length).setValues(out);
  sh.setFrozenRows(1);
  // 相関係数（参考・右側）— データが2人以上そろうと数値が出る
  var last=out.length;
  sh.getRange(1, head.length+2, 4, 2).setValues([
    ["相関係数（参考）",""],
    ["模試最高 × AIセッション",      "=IFERROR(CORREL(E2:E"+last+",H2:H"+last+"),\"データ不足\")"],
    ["英検平均Lv × 最新レベル座標",   "=IFERROR(CORREL(F2:F"+last+",I2:I"+last+"),\"データ不足\")"],
    ["単語数 × AIセッション",        "=IFERROR(CORREL(D2:D"+last+",H2:H"+last+"),\"データ不足\")"]
  ]);
  var msg = "相関タブを更新しました（"+body.length+"人"+(aiFound?"":"／AImodeログ未検出＝AI列は空")+"）";
  try{ ss.toast(msg, "成績ツール", 6); }catch(e){}   // Webアプリ実行時はUIが無いので握りつぶす
  return msg;
}

/* ===== AI会話：kaiwa/ のモード（ウォーミングアップ・グアテマラ交流・ディベート例文音読・ディベート実践）・jigaku-29〜 =====
 * 生徒が、AIが最後に出したまとまりをアプリに貼る → アプリが数を読み取って、1回＝1行でここへ送る。
 * ・タブ「AI会話」は自動で作られる。ほかのタブには書かない。名前の列は無い（「学年＋番号」でつき合わせる）。
 * ・アプリは未送信の回をまとめて送る。返事が届かずに同じ回がもう一度来ても、記録IDが同じ行は足さない。
 * ・通じた度は「音声入力の字がお手本とどれだけ同じだったか」。発音の点ではない。
 * ・jigaku-30〜：ウォーミングアップ（お題ごとに言えた表現の数＝ポイント）。列「ポイント」は右はしに足した（前からある行をずらさないため）。
 *   入れた回・もう入っていた回の記録IDを got で返す。アプリは got にある回だけを送信ずみにする。
 * ・jigaku-34〜：場面で会話（kaiwa/bamen.html）。列は足していない。テーマ＝場面の題、むずかしさ＝L1〜L4、
 *   結果＝「ミッション2/3」（できたミッションの数。勝ち負けではない）、発言数・英語の語数・質問の数・自分の発言 は会話の2つと同じ。
 * ・jigaku-36〜：プレゼンターモード（kaiwa/presenter.html）。列は足していない。テーマ＝発表のテーマ、結果＝「伝わったこと2つ」（点や勝ち負けではない）、
 *   ジャッジの講評の列＝AIに伝わったこと と メモの語。発言数・英語の語数・質問の数・自分の発言 は会話のモードと同じ。 */
var KAIWA_SHEET = "AI会話";
var KAIWA_MODES = { warmup:"ウォーミングアップ", guatemala:"グアテマラ交流", ondoku:"ディベート例文音読", debate:"ディベート実践", bamen:"場面で会話", presenter:"プレゼンターモード" };
function handleKaiwa(d){
  var header = ["日時","学年","番号","モード","テーマ","むずかしさ","結果","発言数","英語の語数","質問の数","why","because",
                "通じた度(50)","各文の通じた度","ジャッジの講評","自分の発言","記録ID","受信日時","ポイント"];
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var rows = (d.rows && d.rows.length) ? d.rows : [];
  if (!rows.length) return {result:"ok", rows:0, got:[]};
  // ★先頭が = + - @ の文字列は式として動いてしまうので、' を付けて文字のまま入れる。
  var txt = function(v, n){ var s = String(v==null?"":v).slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  var n0 = function(v){ var x = numOrBlank(v); return x === "" ? "" : x; };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(KAIWA_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    // この生徒の、もう入っている記録ID（新しいほうから400行だけ見る）
    var seen = {}, last = sh.getLastRow(), from = Math.max(2, last - 399);
    if (last >= 2){
      var old = sh.getRange(from, 1, last - from + 1, header.length).getValues();
      for (var i=0; i<old.length; i++){
        if (String(old[i][1]).trim() === cls && String(old[i][2]).trim() === num) seen[String(old[i][16])] = 1;
      }
    }
    var now = new Date(), out = [], got = [];
    for (var k=0; k<rows.length && out.length<60; k++){
      var r = rows[k] || {}, mode = KAIWA_MODES[String(r.mode||"")], id = String(r.t||"").replace(/[^0-9]/g,"").slice(0,16);
      if (!mode || !id) continue;
      if (seen[id]){ got.push(id); continue; }
      seen[id] = 1; got.push(id);
      var when = new Date(Number(id)); if (isNaN(when.getTime()) || when.getFullYear() < 2024) when = now;
      var talk = (r.mode === "guatemala" || r.mode === "debate" || r.mode === "bamen" || r.mode === "presenter");
      var per = (r.per && r.per.length) ? r.per.map(function(v, j){ return (j+1) + "=" + (v==null ? "–" : v); }).join(" ") : "";
      var lines = (r.lines && r.lines.length) ? r.lines.map(function(x, j){ return (j+1) + ". " + String(x); }).join("\n") : "";
      out.push([when, numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num),
        mode, txt(r.theme, 80), txt(r.level, 10), txt(r.res, 10),
        talk ? n0(r.n) : "", n0(r.w), talk ? n0(r.qs) : "",
        r.mode === "debate" ? n0(r.why) : "", r.mode === "debate" ? n0(r.bec) : "",
        r.mode === "ondoku" ? n0(r.score) : "", txt(per, 80), txt(r.note, 500), txt(lines, 4000), "'" + id, now,
        r.mode === "warmup" ? n0(r.pt) : ""]);
    }
    if (!out.length) return {result:"ok", rows:0, got:got};
    last = sh.getLastRow();
    if (sh.getMaxRows() < last + out.length) sh.insertRowsAfter(sh.getMaxRows(), last + out.length - sh.getMaxRows());
    sh.getRange(last+1, 1, out.length, header.length).setValues(out);
    return {result:"ok", rows:out.length, got:got};
  } finally { lock.releaseLock(); }
}

/* ===== 意見スピーチ・作文：bunki/ の「実践 第三段階」（自分の意見を AI に話す・書く）・jigaku-41〜 =====
 * 生徒が、答えの決まっていないお題に自分の意見を言い、AIモードが最後に出したまとまりをアプリに貼る
 * → アプリ（bunki/core.js の ikenParse）が数えて、1回＝1行でここへ送る。
 * ・タブ「意見スピーチ・作文」は自動で作られる。ほかのタブには書かない・読まない。名前の列は無い（「学年＋番号」でつき合わせる）。
 * ・3つの数は、どれも足した数（引き算をしない。合計や掛け算の列は作らない）。
 *     文法＝正しい形の文 1・伝わった文 0.5（声は、どの文も 0.5）／構造＝主張・理由・具体例・しめ のうち入っていた数（0〜4）／
 *     主張＝数字・固有の名前・自分の体験・反対側への一言 の数。
 * ・声と打つは、列「入れ方」で分かれる。
 * ・アプリは未送信の回をまとめて送る。同じ回がもう一度来ても、記録IDが同じ行は足さない。
 *   入れた回・もう入っていた回の記録IDを got で返す。アプリは got にある回だけを送信ずみにする（AI会話と同じ作法）。 */
var IKEN_SHEET = "意見スピーチ・作文";
var IKEN_INPUTS = { voice:"声", type:"打つ" };
function handleIken(d){
  var header = ["日時","学年","番号","入れ方","お題","主張の要約","文法","構造","主張","文の数","英語の語数",
                "構造の内わけ","具体の内わけ","主張の文","自分の文","記録ID","受信日時"];
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var rows = (d.rows && d.rows.length) ? d.rows : [];
  if (!rows.length) return {result:"ok", rows:0, got:[]};
  // ★先頭が = + - @ の文字列は式として動いてしまうので、' を付けて文字のまま入れる。
  var txt = function(v, n){ var s = String(v==null?"":v).slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  var n0 = function(v, max){ var x = numOrBlank(v); return (x === "" || x < 0 || x > max) ? "" : x; };
  var list = function(v, n){ return (v && v.length) ? Array.prototype.slice.call(v, 0, n).map(function(x){ return String(x); }) : []; };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(IKEN_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    // この生徒の、もう入っている記録ID（新しいほうから400行だけ見る）
    var seen = {}, last = sh.getLastRow(), from = Math.max(2, last - 399);
    if (last >= 2){
      var old = sh.getRange(from, 1, last - from + 1, header.length).getValues();
      for (var i=0; i<old.length; i++){
        if (String(old[i][1]).trim() === cls && String(old[i][2]).trim() === num) seen[String(old[i][15]).replace(/^'/, "")] = 1;   // シートは ' を落として文字で持つ。' が残っていても同じに読む
      }
    }
    var now = new Date(), out = [], got = [];
    for (var k=0; k<rows.length && out.length<60; k++){
      var r = rows[k] || {}, how = IKEN_INPUTS[String(r.input||"")], id = String(r.t||"").replace(/[^0-9]/g,"").slice(0,16);
      if (!how || !id) continue;
      if (seen[id]){ got.push(id); continue; }
      seen[id] = 1; got.push(id);
      var when = new Date(Number(id)); if (isNaN(when.getTime()) || when.getFullYear() < 2024) when = now;
      var lines = list(r.lines, 40).map(function(x, j){ return (j+1) + ". " + x; }).join("\n");
      out.push([when, numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num),
        how, txt(r.topic, 80), txt(r.sum, 200), n0(r.g, 40), n0(r.s, 4), n0(r.k, 40), n0(r.n, 40), n0(r.w, 2000),
        txt(r.parts, 40), txt(list(r.items, 40).join("\n"), 2000), txt(r.claim, 300), txt(lines, 4000), "'" + id, now]);
    }
    if (!out.length) return {result:"ok", rows:0, got:got};
    last = sh.getLastRow();
    if (sh.getMaxRows() < last + out.length) sh.insertRowsAfter(sh.getMaxRows(), last + out.length - sh.getMaxRows());
    sh.getRange(last+1, 1, out.length, header.length).setValues(out);
    return {result:"ok", rows:out.length, got:got};
  } finally { lock.releaseLock(); }
}

/* ===== 読み物の本だな：yomimono/（英検の級に合わせた26冊・jigaku-42〜） =====
 * 生徒が本を読んで、日本語と英語でひとこと感想を打つ。通った感想を、アプリ（yomimono/send.js）が送る。
 * ・タブ「読み物」は自動で作られる。ほかのタブには書かない・読まない。名前の列は無い（「学年＋番号」でつき合わせる）。
 * ・1人・1冊で1行。日本語だけ言えた本は、あとで英語が届いたときに、同じ行の空いているらんへ入れる（逆も同じ）。
 *   ★もう入っている感想と日時は、書きかえない（空いているらんにだけ入れる）。点・減点の列は無い。
 * ・アプリは、端末にたまっている記録をまとめて送る。受け側がこの版になる前に読んだぶんも、ここで入る。
 *   同じものがもう一度来ても、何も足さない。
 * ・このタブに入っている感想を、「本のしるし:ja」「本のしるし:en」（7-1:ja など）の形で got に返す。
 *   アプリは got にあるものだけを送信ずみにする（意見スピーチ・作文と同じ作法）。
 * ・本のしるしは 級-巻（7-1、p2-3、p2p-1、p1-1、1-1 など）。形のおかしい行は入れない。級の名前は、ここで付ける。
 * ★耳から読む（2択）の数（jigaku-43〜・2026-12-28）：同じタブの右はしに6列足した。前からある13列は、場所も中身も動かさない。
 *   「耳でつかめた数」「耳の問題数」「耳で聞いた回数」「耳：はじめて最後まで」「耳：いちばん新しい回」「耳が先」。
 *   ・アプリは、最後まで聞いた本の 数(mn)・問題数(mq)・回数(mc)・時刻(mAt, mLa)・耳が先(mf) を、感想と同じ行にのせて送る。
 *     感想がまだ無い本（耳だけ）も、1行になる（感想のらんは空）。あとで感想が届いたら、同じ行に入る。
 *   ・点は引かない。数は、多いほうを残す（へらない）。回数も多いほう。「はじめて最後まで」と「耳が先」は、入ったら書きかえない。
 *     問題数が前とちがうとき（本の2択を足した・直した）は、割合の高いほうを残す。
 *   ・耳の数が入っている本を「本のしるし:ear」（7-1:ear など）で got に返す。返事には ears:1 を付ける（アプリが、受け側が新しいかを見る）。 */
var YOMI_SHEET = "読み物";
var YOMI_GRADES = { "7":"7級", "6":"6級", "5":"5級", "4":"4級", "3":"3級", "p2":"準2級", "p2p":"準2級プラス", "2":"2級", "p1":"準1級", "1":"1級" };
function handleYomimono(d){
  var header = ["更新日時","学年","番号","級","巻","題","本文の語数","日本語の感想","日本語の日時","英語の感想","英語の日時","英語の語数","読破"];
  var JA = 7, EN = 9, DONE = 12;   // 0から数えた列の番号（日本語の感想／英語の感想／読破）
  var EAR = header.length;         // 耳の6列は、前からある13列の右（0から数えて13〜18）
  header = header.concat(["耳でつかめた数","耳の問題数","耳で聞いた回数","耳：はじめて最後まで","耳：いちばん新しい回","耳が先"]);
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var rows = (d.rows && d.rows.length) ? d.rows : [];
  if (!rows.length) return {result:"ok", rows:0, yomimono:1, ears:1, got:[]};
  // ★先頭が = + - @ の文字列は式として動いてしまうので、' を付けて文字のまま入れる。
  var txt = function(v, n){ var s = String(v==null?"":v).replace(/^\s+|\s+$/g, "").slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  var n0 = function(v, max){ var x = numOrBlank(v); return (x === "" || x < 0 || x > max) ? "" : x; };
  var filled = function(v){ return v !== "" && v != null; };
  /* 耳の数：問題数 1〜80、つかめた数 0〜問題数、回数 1〜999。形のおかしいものは、耳のぶんだけ入れない。 */
  var earOf = function(r){
    var q = n0(r.mq, 80), n = n0(r.mn, 80), c = n0(r.mc, 999);
    if (q === "" || q < 1 || n === "" || n > q || q !== Math.floor(q) || n !== Math.floor(n)) return null;
    return {n:n, q:q, c:(c === "" || c < 1) ? 1 : Math.floor(c), at:r.mAt, la:r.mLa, f:!!r.mf};
  };
  var ms = function(v){ return (v instanceof Date) ? v.getTime() : 0; };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(YOMI_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    // この生徒の、もう入っている行（級と巻で見分ける）
    var last = sh.getLastRow(), at = {}, old = [];
    if (last >= 2){
      old = sh.getRange(2, 1, last-1, header.length).getValues();
      for (var i=0; i<old.length; i++){
        if (String(old[i][1]).trim() === cls && String(old[i][2]).trim() === num){
          var ok0 = String(old[i][3]).trim() + "|" + String(old[i][4]).trim();
          if (at[ok0] === undefined) at[ok0] = i;   // 同じ本の行が2つあったら、上のほうだけを見る
        }
      }
    }
    var now = new Date(), add = [], got = [], n = 0;
    var when = function(v){ var t = new Date(Number(v)); return (!v || isNaN(t.getTime()) || t.getFullYear() < 2024) ? now : t; };
    for (var k=0; k<rows.length && k<40; k++){
      var r = rows[k] || {}, m = /^(7|6|5|4|3|p2p|p2|2|p1|1)-([1-3])$/.exec(String(r.id||""));
      if (!m) continue;
      var vol = Number(m[2]);
      if ((m[1] === "p1" || m[1] === "1") && vol !== 1) continue;        // 準1級と1級は、1冊だけ
      var id = m[0], gname = YOMI_GRADES[m[1]], key = gname + "|" + vol;
      var ja = txt(r.ja, 400), en = txt(r.en, 400), ear = earOf(r);
      if (!ja && !en && !ear) continue;
      if (at[key] === -1) continue;                                        // 同じ本が2回来たら、先のほうだけ
      if (at[key] !== undefined){
        var cur = old[at[key]], rowNo = at[key] + 2, hasJa = filled(cur[JA]), hasEn = filled(cur[EN]), ch = false;
        if (ja && !hasJa){ sh.getRange(rowNo, JA+1, 1, 2).setValues([[ja, when(r.jaAt)]]); cur[JA] = ja; hasJa = true; ch = true; }
        if (en && !hasEn){ sh.getRange(rowNo, EN+1, 1, 3).setValues([[en, when(r.enAt), n0(r.enWords, 400)]]); cur[EN] = en; hasEn = true; ch = true; }
        var hasEar = filled(cur[EAR+1]);
        if (ear){
          /* 耳の6列だけを見る。数は多いほう（問題数がちがえば割合の高いほう）、回数は多いほう、新しい回は あとのほう。
             「はじめて最後まで」と「耳が先」は、入っていたら書きかえない。 */
          var e0 = cur.slice(EAR, EAR+6), e1 = e0.slice();
          if (!hasEar){
            var t1 = when(ear.at), t2 = when(ear.la);
            e1 = [ear.n, ear.q, ear.c, t1, (t2.getTime() < t1.getTime()) ? t1 : t2, ear.f ? "✓" : ""];
          } else {
            var cn = Number(e0[0]) || 0, cq = Number(e0[1]) || 1, cc = Number(e0[2]) || 1;
            if (ear.q === cq ? ear.n > cn : (ear.n / ear.q > cn / cq)){ e1[0] = ear.n; e1[1] = ear.q; }
            if (ear.c > cc) e1[2] = ear.c;
            if (!filled(e0[3])) e1[3] = when(ear.at);
            var la1 = when(ear.la);
            if (!filled(e0[4]) || la1.getTime() > ms(e0[4])) e1[4] = la1;
          }
          var same = true;
          for (var x=0; x<6; x++){ if ((e0[x] instanceof Date ? e0[x].getTime() : e0[x]) !== (e1[x] instanceof Date ? e1[x].getTime() : e1[x])) same = false; }
          if (!same){
            sh.getRange(rowNo, EAR+1, 1, 6).setValues([e1]);
            for (var y=0; y<6; y++) cur[EAR+y] = e1[y];
            ch = true;
          }
          hasEar = true;
        }
        if (ch){
          sh.getRange(rowNo, 1).setValue(now);
          if (hasJa && hasEn) sh.getRange(rowNo, DONE+1).setValue("✓");
          n++;
        }
        if (hasJa) got.push(id + ":ja");
        if (hasEn) got.push(id + ":en");
        if (hasEar) got.push(id + ":ear");
        at[key] = -1;
      } else {
        at[key] = -1;
        add.push([now, numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num),
          gname, vol, txt(r.title, 80), n0(r.words, 5000),
          ja, ja ? when(r.jaAt) : "", en, en ? when(r.enAt) : "", en ? n0(r.enWords, 400) : "", (ja && en) ? "✓" : ""]
          .concat(ear ? (function(){ var t1 = when(ear.at), t2 = when(ear.la); return [ear.n, ear.q, ear.c, t1, (t2.getTime() < t1.getTime()) ? t1 : t2, ear.f ? "✓" : ""]; })() : ["","","","","",""]));
        if (ja) got.push(id + ":ja");
        if (en) got.push(id + ":en");
        if (ear) got.push(id + ":ear");
        n++;
      }
    }
    if (add.length){
      last = sh.getLastRow();
      if (sh.getMaxRows() < last + add.length) sh.insertRowsAfter(sh.getMaxRows(), last + add.length - sh.getMaxRows());
      sh.getRange(last+1, 1, add.length, header.length).setValues(add);
    }
    return {result:"ok", rows:n, yomimono:1, ears:1, got:got};
  } finally { lock.releaseLock(); }
}

/* ===== ディベート投票：vote/（jigaku-31〜） =====
 * 去年のスプレッドシート「ディベート＆自学シート」の投票（タブ 4️⃣PvsP）をアプリにしたもの。
 * 聞いている生徒が、10の観点ごとに「賛成派がよかった／反対派がよかった／いい勝負」をえらんで送る。
 * ・タブ「ディベート投票」は自動で作られる。1人・1試合で1行。同じ日・同じ試合をもう一度送ると、その行を書きかえる（投票しなおし）。
 * ・名前の列は無い（「学年＋番号」でつき合わせる）。
 * ・集計（action:"voteresult"）は合言葉なしで読める（先生指示 2026-12-14「教員ページを共有することはない・学校ごとの設定で困る」）。返すのは票の数だけで、名前も番号も返さない。
 *   結果ページの場所は生徒に教えない（noindex）。ほかの先生用の操作（受付・方針・リセットなど）の合言葉はそのまま。
 * ・勝ち負けは去年と同じ数え方：全員の「賛成が◯」の数 と「反対が◯」の数 をくらべる。「いい勝負」はどちらにも足さない。 */
var VOTE_SHEET = "ディベート投票";
var VOTE_ITEMS = ["声が大きい","英語がスムーズ","ジェスチャー","文字が大きい","データが見やすい","理由が多い","理由に納得","前半戦（主張）","後半戦（反論）","言い返せている"];
var VOTE_MARK = { a:"賛成", b:"反対", t:"いい勝負" };
function voteHeader_(){ return ["日付","学年","番号","試合"].concat(VOTE_ITEMS, ["賛成合計","反対合計","いい勝負","受信日時"]); }
function voteToday_(){ return Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy-MM-dd"); }
function voteDay_(v){   // シートの日付のセル → "yyyy-MM-dd"（文字で入れているが、日付に変わっていても読めるように）
  if (v instanceof Date) return Utilities.formatDate(v, "Asia/Tokyo", "yyyy-MM-dd");
  return String(v==null?"":v).trim();
}
function handleVote(d){
  var header = voteHeader_();
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim(), match = Math.floor(Number(d.match));
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  if (!(match >= 1 && match <= 30)) return {result:"error", message:"試合をえらんでね"};
  var v = (d.v && d.v.length) ? d.v : [], marks = [], a = 0, b = 0, t = 0;
  for (var i=0; i<VOTE_ITEMS.length; i++){
    var k = String(v[i]||""), m = VOTE_MARK[k] || "";
    marks.push(m);
    if (k === "a") a++; else if (k === "b") b++; else if (k === "t") t++;
  }
  if (a + b + t === 0) return {result:"error", message:"1つはえらんでから送ろう"};
  var day = voteToday_();
  var row = [day, numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num), match]
    .concat(marks, [a, b, t, new Date()]);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。もう一度おしてね"};
  try{
    var sh = getSheet(VOTE_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    // 同じ日・同じ人・同じ試合の行があれば書きかえる（新しいほうから800行だけ見る）
    var last = sh.getLastRow(), at = 0, from = Math.max(2, last - 799);
    if (last >= 2){
      var old = sh.getRange(from, 1, last - from + 1, 4).getValues();
      for (var r=old.length-1; r>=0; r--){
        if (voteDay_(old[r][0]) === day && String(old[r][1]).trim() === cls && String(old[r][2]).trim() === num && Number(old[r][3]) === match){ at = from + r; break; }
      }
    }
    var to = at || (last + 1);
    if (sh.getMaxRows() < to) sh.insertRowsAfter(sh.getMaxRows(), to - sh.getMaxRows());
    sh.getRange(to, 1, 1, 1).setNumberFormat("@");   // 日付は文字のまま（あとで日ごとに数えるときに型がそろう）
    sh.getRange(to, 1, 1, header.length).setValues([row]);
    return {result:"ok", a:a, b:b, t:t, updated: !!at};
  } finally { lock.releaseLock(); }
}
/* 集計：その日・その学年の、試合ごとの票。合言葉は要らない（2026-12-14〜。票の数だけを返す）。 */
function voteResult_(d){
  var cls = String(d.cls||"").trim();
  if (!cls) return {result:"error", message:"学年をえらんでください"};
  var day = /^\d{4}-\d{2}-\d{2}$/.test(String(d.date||"")) ? String(d.date) : voteToday_();
  var out = {result:"ok", date:day, cls:cls, matches:{}};
  var sh = getSS().getSheetByName(VOTE_SHEET);
  if (!sh || sh.getLastRow() < 2) return out;
  var last = sh.getLastRow(), from = Math.max(2, last - 2999), n = VOTE_ITEMS.length;
  var rows = sh.getRange(from, 1, last - from + 1, 4 + n).getValues();
  for (var r=0; r<rows.length; r++){
    if (voteDay_(rows[r][0]) !== day || String(rows[r][1]).trim() !== cls) continue;
    var key = String(Number(rows[r][3])||0), mt = out.matches[key];
    if (!mt){ mt = out.matches[key] = {n:0, a:0, b:0, t:0, items:[]}; for (var i=0; i<n; i++) mt.items.push([0,0,0]); }
    mt.n++;
    for (var j=0; j<n; j++){
      var c = String(rows[r][4+j]).trim();
      if (c === "賛成"){ mt.items[j][0]++; mt.a++; } else if (c === "反対"){ mt.items[j][1]++; mt.b++; } else if (c === "いい勝負"){ mt.items[j][2]++; mt.t++; }
    }
  }
  return out;
}

/* ===== この7日間レース：admin/race.html（先生指示 2026-12-15） =====
 * 先生がスクリーンに映す、学年ごとの「この7日間に積んだ量」。読むだけで、どのタブにも書かない。
 * ・会話＝タブ「AI会話」の「英語の語数」（グアテマラ交流・ディベート実践に入る数。音読とウォーミングアップには語数が無い＝先生の判断「英語の語数のまま」）。
 * ・学習＝タブ「日々の記録」の「問題数」（生徒の画面の「この7日間」と同じ）。2026-12-30〜は、タイピングや分岐訓練などの分もここに入る（assets/daylog.js）。
 * ・形＝タブ「タイピング」の「形」（コースのうち、いちばん高いもの。7日に区切らない、いまの形）。jigaku-48〜・2026-12-30 先生の依頼。
 *   タイピングの行しか無い番号も出す。
 * ・返すのは番号と数だけ（名前は返さない）。合言葉が要る（jigaku-47〜）。
 * ・7日より前にしか記録が無い番号も、0 として返す（全員を番号で出すため。名簿は見ていないので、一度も記録の無い番号は出ない）。 */
/* AI会話の1行 → 英語の語数（生徒の画面のグラフ・「この7日間」と同じ数え方。kaiwa/kaiwa.js の recWords）。
   jigaku-31 までは、ウォーミングアップと例文音読の行に語数を入れていなかったので、空のときはここで数える。
   ・ウォーミングアップ＝「自分の発言」に書いた表現の語数（1つの表現は少なくとも1語。書き出しが無い回はポイント＝語数）
   ・例文音読＝お手本の語数 × 通じた度（文ごとの点があれば文ごと） */
var ONDOKU_WORDS = {"学校の制服は必要か":[5,6,4,9,5,9,8,5,9,4],"都会と田舎、どちらがいいか":[8,6,4,9,7,9,8,5,9,4],
  "AIで宿題をするのは、ありか、なしか":[7,8,4,8,7,11,8,5,11,4],"宿題は必要か":[4,5,4,8,8,8,8,5,8,4],
  "学校にスマホを持ってきてよいか":[6,9,4,8,7,8,8,5,12,4]};   // kaiwa.js の THEMES から（例文を変えたら作りなおす）
function kaiwaWords_(row){
  var w = row[8];
  if (w !== "" && w != null) return Number(w) || 0;
  var mode = String(row[3]).trim(), cw = function(t){ return (String(t).replace(/\(name\)/gi," ").match(/[A-Za-z][A-Za-z'’-]*/g) || []).length; };
  if (mode === "ウォーミングアップ"){
    var n = 0;
    String(row[15]==null?"":row[15]).split("\n").forEach(function(line){
      var m = line.match(/（(\d+)）(?:：(.*))?$/); if (!m) return;
      var seen = {}, items = String(m[2]||"").split(/[\/／]/).map(function(x){ return x.replace(/[「」"“”]/g,"").trim(); }).filter(function(x){
        if (!x || /^[（(]?\s*(なし|無し|none|[-ー—―…・.]+)\s*[)）]?$/i.test(x)) return false;
        var k = x.toLowerCase().replace(/[^a-z0-9぀-ヿ一-鿿]/g, ""); if (!k || seen[k]) return false; seen[k] = 1; return true; });
      if (!items.length){ n += Number(m[1])||0; return; }
      items.forEach(function(x){ n += Math.max(1, cw(x)); });
    });
    return n;
  }
  if (mode === "ディベート例文音読"){
    var L = ONDOKU_WORDS[String(row[4]).trim()], sc = Number(row[12])||0, per = {}, all = true, x = 0, tot = 0, k;
    String(row[13]==null?"":row[13]).replace(/(\d+)=([0-5])/g, function(_, i, v){ per[Number(i)] = Number(v); return ""; });
    if (L){ for (k=0; k<L.length; k++){ if (per[k+1] == null) all = false; else x += L[k] * per[k+1] / 5; tot += L[k]; } }
    else { var c = 0; for (var t in ONDOKU_WORDS){ ONDOKU_WORDS[t].forEach(function(v){ tot += v; }); c++; } tot /= c; all = false; }
    return Math.round(all ? x : tot * sc / 50);
  }
  return 0;
}

function race7_(d){
  var cls = String(d.cls||"").trim();
  if (!cls) return {result:"error", message:"学年をえらんでください"};
  var tz = "Asia/Tokyo", days = [], idx = {}, now = new Date();
  for (var i=6; i>=0; i--){
    var k = Utilities.formatDate(new Date(now.getTime() - i*86400000), tz, "yyyy-MM-dd");
    idx[k] = days.length; days.push(k);
  }
  var who = {};
  var slot = function(num){
    num = String(num==null?"":num).trim(); if (!num) return null;
    if (!who[num]) who[num] = {talk:[0,0,0,0,0,0,0], study:[0,0,0,0,0,0,0]};
    return who[num];
  };
  var dayOf = function(v){
    if (v instanceof Date) return Utilities.formatDate(v, tz, "yyyy-MM-dd");
    var m = String(v==null?"":v).trim().match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    return m ? m[1] + "-" + ("0"+m[2]).slice(-2) + "-" + ("0"+m[3]).slice(-2) : "";
  };
  var read = function(name, cols, key, valueOf, keyOf, max){
    var sh = getSS().getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    var last = sh.getLastRow(), from = Math.max(2, last - (max || 5000) + 1), seen = {};
    var rows = sh.getRange(from, 1, last - from + 1, Math.min(cols, sh.getMaxColumns())).getValues();
    for (var r=0; r<rows.length; r++){
      if (String(rows[r][1]).trim() !== cls) continue;
      var s = slot(rows[r][2]); if (!s) continue;
      var di = idx[dayOf(rows[r][0])]; if (di === undefined) continue;
      if (keyOf){ var k = String(rows[r][2]).trim() + "|" + keyOf(rows[r]); if (seen[k]) continue; seen[k] = 1; }   // 二重に入った行は1回
      var v = Number(valueOf(rows[r])); if (isFinite(v) && v > 0) s[key][di] += Math.round(v);
    }
  };
  read(DAYLOG_SHEET, 11, "study", function(row){ return row[4]; }, daylogKey_, DAYLOG_TAIL);   // 問題数（生徒の画面の「この7日間」と同じ・2026-12-17 先生指示）
  read(KAIWA_SHEET, 19, "talk", kaiwaWords_);                                      // 英語の語数（空なら記録から数える）
  // タイピングのいまの形（1人・1コースで1行。いちばん高い形を1つ返す）
  var ty = getSS().getSheetByName(TYPING_SHEET);
  if (ty && ty.getLastRow() >= 2){
    var rank = ["none","daichi","tou","pyramid","ziggurat"], trows = ty.getRange(2, 1, ty.getLastRow() - 1, Math.min(5, ty.getMaxColumns())).getValues();
    for (var t=0; t<trows.length; t++){
      if (String(trows[t][1]).trim() !== cls) continue;
      var name = String(trows[t][4]).trim(), at = -1;
      for (var j=0; j<rank.length; j++) if (TYPING_SHAPES[rank[j]] === name) at = j;
      if (at < 1) continue;   // 「まだ土地だけ」は出さない
      var w = slot(trows[t][2]); if (!w) continue;
      if (w.shapeAt === undefined || at > w.shapeAt){ w.shapeAt = at; w.shape = rank[at]; }
    }
  }
  var list = [];
  for (var n in who){ var one = {num:n, talk:who[n].talk, study:who[n].study}; if (who[n].shape) one.shape = who[n].shape; list.push(one); }
  return {result:"ok", cls:cls, days:days, list:list};
}

/* ===== 高速例文タイピング：typing/send.js から「いまの形」のまとめ（jigaku-35〜） =====
 * タイピングの記録は端末にしか無かったので、先生用の一覧（admin/seito.html）に出すために足した（2026-12-23 先生の依頼）。
 * ・タブ「タイピング」は自動で作られる。ほかのタブには書かない（成績まとめの列は足していない）。
 * ・1人・1コースで1行。届くたびにその行を書きかえる。ただし、別の端末から小さい面積が届いても、大きいほうを残す（記録は下げない）。
 * ・ゴッド最速の列だけは、行を書きかえるときも残すときも「速いほう（秒の小さいほう）」を残す。空と数字なら数字（jigaku-37〜・2026-12-25 先生の依頼）。
 *   それまでは、別の端末から届くと前の端末の最速が消え、面積が小さくて残す行に来た速い最速は入らなかった。
 * ・名前の列は無い（「学年＋番号」でつき合わせる）。打った中身は来ない。入るのは形・面積・バーの点・回数だけ。
 * ・バーの点は 0〜100（はやさは 60WPM で100）。面積は10本のバーの合計（満点1000）。
 * ・jigaku-40〜（2026-12-26）：「＝ か V か」（えらんでから打つ練習）のぶんを、右はしに3列足した（えらぶはやさの点・正確さの点・回数）。
 *   行に eqv:{sp, ap, runs} が付いて来たときだけ入れる。来なければ、前の値をそのまま残す（消さない）。
 *   はやさの点＋正確さの点が大きいほうの組を残し、回数は多いほうを残す（面積の大小で行を残すときも、この3列は別に見る）。
 *   受けとれる版だと分かるように、返事に eqv:1 を付ける（typing/send.js が見る）。ゴッド最速の列の場所（19列目）は動かしていない。 */
var TYPING_SHEET = "タイピング";
var TYPING_SHAPES = { none:"まだ土地だけ", daichi:"台地", tou:"台地に立つ塔", pyramid:"ピラミッド", ziggurat:"ジッグラト" };
function typingHeader_(){
  var h = ["更新日時","学年","番号","コース","形","面積(1000)","できたフェイズ数"];
  for (var p=1; p<=5; p++) h.push("P"+p+"はやさ", "P"+p+"正確さ");
  return h.concat(["挑戦回数","ゴッド最速(秒)","えらぶ(＝V)はやさ","えらぶ(＝V)正確さ","えらぶ(＝V)回数"]);   // ★足すのは必ず右はし（overview_ が列の番号で読む）
}
var TYPING_GOD_COL = 18, TYPING_EQV_COL = 19;   // 0から数えた列の番号（ゴッド最速／＝V の3列の先頭）
function handleTyping(d){
  var header = typingHeader_();
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号がありません"};
  var rows = (d.rows && d.rows.length) ? d.rows : [];
  if (!rows.length) return {result:"ok", rows:0, typing:1, eqv:1};
  var clamp = function(v, hi){ var n = Number(v); return isFinite(n) ? Math.max(0, Math.min(hi, Math.round(n))) : 0; };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(TYPING_SHEET, header);
    sh.getRange(1,1,1,header.length).setValues([header]);
    var last = sh.getLastRow(), at = {}, old = [];
    if (last >= 2){
      old = sh.getRange(2, 1, last-1, header.length).getValues();
      for (var i=0; i<old.length; i++){
        if (String(old[i][1]).trim() === cls && String(old[i][2]).trim() === num) at[String(old[i][3]).trim()] = i;
      }
    }
    var now = new Date(), add = [], n = 0;
    for (var k=0; k<rows.length && k<12; k++){
      var r = rows[k] || {}, course = String(r.course||"").trim(), shape = TYPING_SHAPES[String(r.shape||"")];
      if (!/^[A-Za-z0-9_-]{1,24}$/.test(course) || !shape) continue;      // 形のおかしい行は入れない
      var bars = [], b = (r.bars && r.bars.length) ? r.bars : [];
      for (var j=0; j<10; j++) bars.push(clamp(b[j], 100));
      var god = Number(r.god);
      var ev = (r.eqv && typeof r.eqv === "object") ? [clamp(r.eqv.sp, 100), clamp(r.eqv.ap, 100), clamp(r.eqv.runs, 99999)] : null;   // 「＝ か V か」。来ていなければ null
      var row = [now, numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num),
                 course, shape, clamp(r.area, 1000), clamp(r.played, 5)].concat(bars, [clamp(r.runs, 99999), (isFinite(god) && god > 0) ? Math.round(god*10)/10 : ""], ev || ["","",""]);
      if (at[course] === -1) continue;                                      // 同じコースが2回来たら、先のほうだけ
      if (at[course] !== undefined){
        var cur = old[at[course]], gi = TYPING_GOD_COL, ei = TYPING_EQV_COL;
        var og = Number(cur[gi]), ng = Number(row[gi]);                     // ゴッド最速：速いほうを残す（空は 0 になるので「無い」あつかい）
        var best = (og > 0 && ng > 0) ? Math.min(og, ng) : (og > 0 ? og : (ng > 0 ? ng : ""));
        // ＝V の3列：前の値があれば、点の合計が大きいほうの組を残す。回数は多いほう。今回来ていなければ、前の値のまま。
        var oe = (cur[ei] === "" && cur[ei+1] === "" && cur[ei+2] === "") ? null : [Number(cur[ei])||0, Number(cur[ei+1])||0, Number(cur[ei+2])||0];
        var keep = !ev ? oe : !oe ? ev : ((ev[0]+ev[1] >= oe[0]+oe[1]) ? [ev[0], ev[1], Math.max(ev[2], oe[2])] : [oe[0], oe[1], Math.max(ev[2], oe[2])]);
        var eqvCells = keep || ["","",""];
        if ((Number(cur[5])||0) > row[5]){                                  // 前のほうが広い＝行はそのまま残す。最速と ＝V だけ、変わっていれば入れる
          if (best !== "" && !(og > 0 && og <= best)) sh.getRange(at[course]+2, gi+1).setValue(best);
          if (keep && (!oe || keep[0] !== oe[0] || keep[1] !== oe[1] || keep[2] !== oe[2])) sh.getRange(at[course]+2, ei+1, 1, 3).setValues([keep]);
          continue;
        }
        row[gi] = best; row[ei] = eqvCells[0]; row[ei+1] = eqvCells[1]; row[ei+2] = eqvCells[2];
        sh.getRange(at[course]+2, 1, 1, header.length).setValues([row]);
      } else { at[course] = -1; add.push(row); }
      n++;
    }
    if (add.length){
      last = sh.getLastRow();
      if (sh.getMaxRows() < last + add.length) sh.insertRowsAfter(sh.getMaxRows(), last + add.length - sh.getMaxRows());
      sh.getRange(last+1, 1, add.length, header.length).setValues(add);
    }
    return {result:"ok", rows:n, typing:1, eqv:1};
  } finally { lock.releaseLock(); }
}

/* ===== 生徒のようす：admin/seito.html（jigaku-35〜） =====
 * 先生が「どの生徒が、どれを、どれぐらいやっているか」を1枚で見るための読み出し（2026-12-23 先生の依頼）。
 * ・読むだけ。どのタブにも書かない。
 * ・学年ごとに、番号でまとめて返す。名前は返さない（この7日間レースと同じ考え方）。合言葉が要る（jigaku-47〜）。
 * ・材料：成績まとめ（単語・模試・英検・到達度）／AI会話（回数・語数・場面で会話の段）／日々の記録（問題数・さいごの日）／タイピング。
 * ・AI会話は新しいほうから5000行、日々の記録は DAYLOG_TAIL 行だけ見る（この7日間レースと同じ）。
 * ・順位や、ほかの人とのくらべは作らない。ならべ方は画面にまかせる。 */
function overview_(d){
  var cls = String(d.cls||"").trim();
  if (!cls) return {result:"error", message:"学年をえらんでください"};
  var tz = "Asia/Tokyo", ss = getSS(), now = new Date(), week = {};
  for (var i=0; i<7; i++) week[Utilities.formatDate(new Date(now.getTime() - i*86400000), tz, "yyyy-MM-dd")] = 1;
  var who = {};
  var slot = function(num){
    num = String(num==null?"":num).trim(); if (!num) return null;
    if (!who[num]) who[num] = {num:num, last:"", study7:0, talk7:0, sum:null, kaiwa:{n:0, w:0, modes:{}, bamen:{}}, typing:{}};
    return who[num];
  };
  var dayOf = function(v){
    if (v instanceof Date) return Utilities.formatDate(v, tz, "yyyy-MM-dd");
    var m = String(v==null?"":v).trim().match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    return m ? m[1] + "-" + ("0"+m[2]).slice(-2) + "-" + ("0"+m[3]).slice(-2) : "";
  };
  var seenDay = function(s, day){ if (day && day > s.last) s.last = day; };
  var tail = function(name, cols, max){
    var sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return [];
    var last = sh.getLastRow(), from = max ? Math.max(2, last - max + 1) : 2;
    return sh.getRange(from, 1, last - from + 1, Math.min(cols, sh.getMaxColumns())).getValues();
  };
  var r, rows, s, day;

  // 成績まとめ（1人1行）
  var want = ["w_all","w_katsuyo","m_best","m_done","e_full","e_full_n","e_full_pass","mt2000","mtgram"], ix = {};
  want.forEach(function(k){ ix[k] = summaryColIndex_(k); });
  rows = tail(SUMMARY_SHEET, SUMMARY_COLS.length, 0);
  for (r=0; r<rows.length; r++){
    if (String(rows[r][1]).trim() !== cls) continue;
    s = slot(rows[r][2]); if (!s) continue;
    var o = {};
    want.forEach(function(k){ var v = ix[k] >= 0 ? toNum(rows[r][ix[k]]) : null; if (v != null) o[k] = v; });
    s.sum = o; seenDay(s, dayOf(rows[r][0]));
  }

  // AI会話（1回1行）
  var modeId = {}; for (var mk in KAIWA_MODES) modeId[KAIWA_MODES[mk]] = mk;
  rows = tail(KAIWA_SHEET, 19, 5000);
  var seenId = {};
  for (r=0; r<rows.length; r++){
    if (String(rows[r][1]).trim() !== cls) continue;
    s = slot(rows[r][2]); if (!s) continue;
    var id = s.num + "|" + String(rows[r][16]==null?"":rows[r][16]).replace(/^'/,"").trim();
    if (rows[r][16] !== "" && rows[r][16] != null){ if (seenId[id]) continue; seenId[id] = 1; }   // 二重に入った行は1回
    var mode = modeId[String(rows[r][3]).trim()] || "other", w = Number(kaiwaWords_(rows[r])) || 0;
    day = dayOf(rows[r][0]);
    s.kaiwa.n++; s.kaiwa.w += Math.round(w);
    s.kaiwa.modes[mode] = (s.kaiwa.modes[mode] || 0) + 1;
    if (mode === "bamen"){ var lv = String(rows[r][5]).trim(); if (/^[A-Za-z0-9]{1,4}$/.test(lv)) s.kaiwa.bamen[lv] = (s.kaiwa.bamen[lv] || 0) + 1; }
    if (week[day]) s.talk7 += Math.round(w);
    seenDay(s, day);
  }

  // 日々の記録（1人・1日・1アプリで1行）
  rows = tail(DAYLOG_SHEET, 11, DAYLOG_TAIL);
  var seenLog = {};
  for (r=0; r<rows.length; r++){
    if (String(rows[r][1]).trim() !== cls) continue;
    s = slot(rows[r][2]); if (!s) continue;
    var lk = s.num + "|" + daylogKey_(rows[r]); if (seenLog[lk]) continue; seenLog[lk] = 1;
    day = dayOf(rows[r][0]);
    var q = Number(rows[r][4]); if (week[day] && isFinite(q) && q > 0) s.study7 += Math.round(q);
    seenDay(s, day);
  }

  // タイピング（1人・1コースで1行）
  rows = tail(TYPING_SHEET, typingHeader_().length, 0);
  var shapeId = {}; for (var sk in TYPING_SHAPES) shapeId[TYPING_SHAPES[sk]] = sk;
  for (r=0; r<rows.length; r++){
    if (String(rows[r][1]).trim() !== cls) continue;
    s = slot(rows[r][2]); if (!s) continue;
    var course = String(rows[r][3]).trim(); if (!course) continue;
    var bars = []; for (var b=0; b<10; b++) bars.push(Number(rows[r][7+b]) || 0);
    s.typing[course] = {shape: shapeId[String(rows[r][4]).trim()] || "none", area: Number(rows[r][5]) || 0, played: Number(rows[r][6]) || 0,
                        bars: bars, runs: Number(rows[r][17]) || 0, god: Number(rows[r][TYPING_GOD_COL]) || 0,
                        eqv: (rows[r].length > TYPING_EQV_COL + 2 && rows[r][TYPING_EQV_COL] !== "" && rows[r][TYPING_EQV_COL] != null)   // 「＝ か V か」（jigaku-40〜）。やっていなければ null
                          ? {sp: Number(rows[r][TYPING_EQV_COL]) || 0, ap: Number(rows[r][TYPING_EQV_COL+1]) || 0, runs: Number(rows[r][TYPING_EQV_COL+2]) || 0} : null};
    seenDay(s, dayOf(rows[r][0]));
  }

  var list = [];
  for (var n in who) list.push(who[n]);
  return {result:"ok", cls:cls, today:Utilities.formatDate(now, tz, "yyyy-MM-dd"), list:list};
}

/* ===== 5分チャレンジ：talk5/ から、ふりかえり1回＝1行で追記 =====
 * ・タブ「5分チャレンジ」は自動で作られる。ほかのタブには書かない。
 * ・名前の列は無い（アプリが名前を集めていない）。「学年＋番号」で 成績まとめ・★★★ とつき合わせる。
 * ・会話の中身は受け取らない。入るのは点と種類だけ。
 * ・アプリは返事（ok / busy / error）を読んで画面に出す。busy のときはアプリが自分で送りなおす。
 * ・ping:1 は先生用の確認（talk5/?check）。行を足さずに返すだけ。
 * ・GAS_VERSION は上げていない（/admin の版チェックにさわらないため）。 */
var TALK5_SHEET = "5分チャレンジ";
function handleTalk5(d){
  var header = ["日時","学年","番号","総合(20)","質問パターン数","質問パターン点(10)","質問した回数",
                "リアクション数","リアクション点(4)","中身のある文","文の点(6)","単語数","ターン数",
                "使った質問パターン","使ったリアクション","カタカナで言った語","自分の文ブロック","版"];
  if (d.ping) return {result:"ok", talk5:"ready"};
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  // ★先頭が = + - @ の文字列は式として動いてしまうので、' を付けて文字のまま入れる。
  var txt = function(v){ var s = String(v==null?"":v).slice(0, 300); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var sh = getSheet(TALK5_SHEET, header);
    sh.appendRow([
      new Date(), numOrBlank(cls) === "" ? cls : numOrBlank(cls), numOrBlank(num) === "" ? num : numOrBlank(num),
      numOrBlank(d.total), numOrBlank(d.qKinds), numOrBlank(d.qPts), numOrBlank(d.qCount),
      numOrBlank(d.rKinds), numOrBlank(d.rPts), numOrBlank(d.sents), numOrBlank(d.sPts),
      numOrBlank(d.words), numOrBlank(d.turns),
      txt(d.pats), txt(d.reacts), txt(d.kana), txt(d.block), txt(d.ver)
    ]);
    return {result:"ok"};
  } finally { lock.releaseLock(); }
}

/* ===== 企画書・発表案と段階の日付：STEAM探求（tane/send.js・jigaku-45〜。発表案は jigaku-46〜・2026-12-28 先生の依頼） =====
 * 生徒が STEAM探求のページで書いた企画書と発表案、生徒が実際にやったことの日付を受けとる。
 * ■ タブ「企画書」：1つの案で1行。
 *   列：受信日時／学年／番号／案／書いた日時／キーワード／誰に向けて／どういう内容を／どんな手法で／どれくらいのクオリティで／ひとことで／案ID
 *   ・案は足すだけ。もう入っている案（同じ学年・番号・案ID）は、書きかえない。同じものがもう一度来ても、何も足さない。
 *     案ID＝生徒の端末でその案を書いた時刻（ミリ秒）。端末の記録を消して第1案から書きなおした人は、新しい行として下に足される。
 *   ・「ひとことで」は、アプリが4つのらんをつないだ1文（AIは使っていない）。点・評価・順位の列は無い。
 * ■ タブ「STEAM探求の記録」：1人で1行。段階の日付だけ。
 *   列：更新日時／学年／番号／種さがし／活動開始／活動開始のときの案／中間発表案完成／最終発表案完成
 *   ・種さがし＝ワードクラウドに、はじめて記録を入れた日時（日付だけが来る。AIと話した中身は来ない）。
 *     活動開始＝生徒が自分でおした日時。中間発表案完成・最終発表案完成＝発表案をはじめて送った日時
 *     （前の版の「できた」ボタンでおしてあった日時は、そのまま。書きかえない）。
 *   ・空いているらんに日時を入れるだけ。もう入っているらんは、書きかえない。記録の無い段階は、空らんのまま。
 * ■ タブ「発表案」（jigaku-46〜）：1回の発表案で1行。中間発表案（行き先がどれでも、全員がスピーチ）と、最終発表案。
 *   列：受信日時／学年／番号／種類／回／送った日時／行き先／もとの企画書（案）／ひとことで／やったこと／分かったこと／のこり／
 *       発表の言葉／出る場／中間発表から強くした所／結果／次にやる人へ／案ID
 *   ・中間発表案＝ひとことで（企画書の1文）＋行き先 が「はじめ」、やったこと・分かったこと が「なか」、のこり が「おわり」。
 *     最終発表案＝つたえるの人は 出る場・発表の言葉・中間発表から強くした所。つくる・とどけるの人は 結果・次にやる人へ。使わないらんは空らん。
 *   ・足すだけ。もう入っているもの（同じ学年・番号・種類・案ID）は、書きかえない。案ID＝生徒の端末で送った時刻（ミリ秒）。
 *   ・点・評価・順位の列は無い。承認の列も無い。
 * ■ 先生のGOサインは、言葉や紙などで出す。アプリも、この受け口も、判定しないし、記録もしない。GOの列は無い。承認を返す口も無い
 *   （先生の直し 2026-12-28：記録として言えるのは、生徒が実際にやったこと・記録にあることだけ）。
 * ・どのタブも自動で作られる。ほかのタブには書かない。名前の列は無い（「学年＋番号」でつき合わせる）。
 * ・入っている案を、案ID で got に返す。入っている発表案は、案ID で gotPlans に返す（plans:1 が付く）。段階の日付は、いまシートに入っている時刻を marks に返す。アプリは、返ってきたものだけを送信ずみにする。
 * ・先頭が = + - @ の文字列は、' を付けて文字のまま入れる。 */
var KIKAKU_SHEET = "企画書";
var KIKAKU_HEADER = ["受信日時","学年","番号","案","書いた日時","キーワード","誰に向けて","どういう内容を","どんな手法で","どれくらいのクオリティで","ひとことで","案ID"];
var STEAMLOG_SHEET = "STEAM探求の記録";
var STEAMLOG_HEADER = ["更新日時","学年","番号","種さがし","活動開始","活動開始のときの案","中間発表案完成","最終発表案完成"];
var STEAMLOG_COL = {tane:3, start:4, startNo:5, mid:6, fin:7};   // 0から数えた列の番号
var HAPPYO_SHEET = "発表案";
var HAPPYO_HEADER = ["受信日時","学年","番号","種類","回","送った日時","行き先","もとの企画書（案）","ひとことで","やったこと","分かったこと","のこり","発表の言葉","出る場","中間発表から強くした所","結果","次にやる人へ","案ID"];
var HAPPYO_KIND = {mid:"中間発表案", fin:"最終発表案"};
var HAPPYO_GOAL = {make:"つくる", tell:"つたえる", send:"とどける"};
var HAPPYO_LANG = {en:"英語", ja:"日本語", both:"英語と日本語"};
function happyoKey_(map, label){ for (var k in map) if (map[k] === label) return k; return ""; }
function kikakuMs_(v){ if (v instanceof Date) return v.getTime(); var x = Number(v); return (x > 0) ? Math.floor(x) : 0; }
function handleKikaku(d){
  var header = KIKAKU_HEADER, ID = 11;   // 0から数えた列の番号（案ID）
  var cls = String(d.cls||"").trim(), num = String(d.num||"").trim();
  if (!cls || !num) return {result:"error", message:"学年と番号を入れてね"};
  var drafts = (d.drafts && d.drafts.length) ? d.drafts : [];
  /* 時刻（ミリ秒）：2024年より前・2100年より先・数でないものは、受けとらない（端末の時計が少しずれていても受けとる）。 */
  var stamp = function(v){ var x = Math.floor(Number(v)); return (x > 1704067200000 && x < 4102444800000) ? x : 0; };
  var mk = (d.marks && typeof d.marks === "object") ? d.marks : {};
  var want = {tane:stamp(mk.tane), start:stamp(mk.start), mid:stamp(mk.mid), fin:stamp(mk.fin)};
  var anyMark = !!(want.tane || want.start || want.mid || want.fin);
  var plans = (d.plans && d.plans.length) ? d.plans : [];
  if (!drafts.length && !anyMark && !plans.length) return {result:"ok", kikaku:1, rows:0, got:[], marks:{}, plans:1, gotPlans:[]};
  var txt = function(v, n){ var s = String(v==null?"":v).replace(/[\r\n\t]+/g, " ").replace(/^\s+|\s+$/g, "").slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  var asCell = function(v){ return numOrBlank(v) === "" ? v : numOrBlank(v); };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return {result:"busy", message:"いま混みあっています。あとで送りなおします"};
  try{
    var now = new Date(), got = [], n = 0;
    if (drafts.length){
      var sh = getSheet(KIKAKU_SHEET, header);
      sh.getRange(1,1,1,header.length).setValues([header]);
      // この生徒の、もう入っている案（案ID で見分ける）。at[案ID]＝シートの行番号
      var last = sh.getLastRow(), at = {}, add = [];
      if (last >= 2){
        var old = sh.getRange(2, 1, last-1, header.length).getValues();
        for (var i=0; i<old.length; i++){
          if (String(old[i][1]).trim() === cls && String(old[i][2]).trim() === num){
            var id0 = String(Math.floor(Number(old[i][ID])) || "");
            if (id0 && at[id0] === undefined) at[id0] = i + 2;
          }
        }
      }
      for (var k=0; k<drafts.length && k<30; k++){
        var r = drafts[k] || {}, ts = stamp(r.ts), no = Math.floor(Number(r.no));
        if (!ts || !(no >= 1 && no <= 99)) continue;
        if (at[String(ts)] !== undefined){ got.push(ts); continue; }      // もう入っている案は、書きかえない
        var keys = [];
        (r.keys && r.keys.length ? r.keys : []).forEach(function(w){   // キーワードは、つないでから1つのらんに入れる（' を付けるのは、つないだあと）
          w = String(w==null?"":w).replace(/[\r\n\t]+/g, " ").replace(/^\s+|\s+$/g, "").slice(0, 14).replace(/／/g, "/");
          if (w && keys.length < 3) keys.push(w); });
        var who = txt(r.who, 40), what = txt(r.what, 60), how = txt(r.how, 60), q = txt(r.quality, 60);
        if (!who || !what || !how || !q) continue;                          // 4つのらんがそろっていない案は、入れない
        var keyCell = keys.join("／");
        add.push([now, asCell(cls), asCell(num), no, new Date(ts), /^[=+\-@]/.test(keyCell) ? "'" + keyCell : keyCell, who, what, how, q, txt(r.text, 300), ts]);
        at[String(ts)] = last + add.length;
        got.push(ts); n++;
      }
      if (add.length) sh.getRange(last+1, 1, add.length, header.length).setValues(add);
    }
    // 発表案：1回で1行。足すだけ（もう入っているものは、書きかえない）。
    var gotPlans = [];
    if (plans.length){
      var PH = HAPPYO_HEADER, PID = 17, ps = getSheet(HAPPYO_SHEET, PH);
      ps.getRange(1,1,1,PH.length).setValues([PH]);
      var pl = ps.getLastRow(), pat = {}, padd = [];
      if (pl >= 2){
        var pold = ps.getRange(2, 1, pl-1, PH.length).getValues();
        for (var pi=0; pi<pold.length; pi++){
          if (String(pold[pi][1]).trim() === cls && String(pold[pi][2]).trim() === num){
            var pid0 = String(Math.floor(Number(pold[pi][PID])) || "");
            if (pid0) pat[String(pold[pi][3]) + "/" + pid0] = 1;
          }
        }
      }
      for (var pk=0; pk<plans.length && pk<20; pk++){
        var pr = plans[pk] || {}, pts = stamp(pr.ts), pver = Math.floor(Number(pr.ver)), pno = Math.floor(Number(pr.no));
        var kindL = HAPPYO_KIND[String(pr.kind)], goalL = HAPPYO_GOAL[String(pr.goal)];
        if (!pts || !kindL || !goalL || !(pver >= 1 && pver <= 99)) continue;
        if (pat[kindL + "/" + pts]){ gotPlans.push(pts); continue; }          // もう入っているものは、書きかえない
        var one = txt(pr.one, 300), did = "", found = "", rest = "", langL = "", place = "", stronger = "", result = "", next = "";
        if (!one) continue;
        if (pr.kind === "mid"){
          did = txt(pr.did, 80); found = txt(pr.found, 80); rest = txt(pr.rest, 80);
          langL = (pr.lang === "en" || pr.lang === "ja") ? HAPPYO_LANG[pr.lang] : "";
          if (!did || !found || !rest || !langL) continue;                     // らんがそろっていないものは、入れない
        } else if (pr.goal === "tell"){
          place = txt(pr.place, 60); stronger = txt(pr.stronger, 80); langL = HAPPYO_LANG[String(pr.lang)] || "";
          if (!place || !stronger || !langL) continue;
        } else {
          result = txt(pr.result, 80); next = txt(pr.next, 80);
          if (!result || !next) continue;
        }
        padd.push([now, asCell(cls), asCell(num), kindL, pver, new Date(pts), goalL, (pno >= 1 && pno <= 99) ? pno : "", one, did, found, rest, langL, place, stronger, result, next, pts]);
        pat[kindL + "/" + pts] = 1;
        gotPlans.push(pts);
      }
      if (padd.length) ps.getRange(pl+1, 1, padd.length, PH.length).setValues(padd);
    }
    // 段階の日付：1人1行。空いているらんに入れるだけ（もう入っているらんは、そのまま）。
    var back = {};
    if (anyMark){
      var H = STEAMLOG_HEADER, C = STEAMLOG_COL, lg = getSheet(STEAMLOG_SHEET, H);
      lg.getRange(1,1,1,H.length).setValues([H]);
      var ll = lg.getLastRow(), rowNo = 0, cur = null;
      if (ll >= 2){
        var lv = lg.getRange(2, 1, ll-1, H.length).getValues();
        for (var j=0; j<lv.length; j++){
          if (String(lv[j][1]).trim() === cls && String(lv[j][2]).trim() === num){ rowNo = j + 2; cur = lv[j]; break; }
        }
      }
      if (!cur){ cur = [now, asCell(cls), asCell(num), "", "", "", "", ""]; rowNo = ll + 1; }
      var changed = (rowNo === ll + 1);
      ["tane","start","mid","fin"].forEach(function(m){
        var have = cur[C[m]];
        if (want[m] && (have === "" || have == null)){
          cur[C[m]] = new Date(want[m]); changed = true;
          if (m === "start"){ var sn = Math.floor(Number(mk.startNo)); if (sn >= 1 && sn <= 99) cur[C.startNo] = sn; }
        }
      });
      if (changed){ cur[0] = now; lg.getRange(rowNo, 1, 1, H.length).setValues([cur]); }
      ["tane","start","mid","fin"].forEach(function(m){ back[m] = kikakuMs_(cur[C[m]]); });
    }
    return {result:"ok", kikaku:1, rows:n, got:got, marks:back, plans:1, gotPlans:gotPlans};
  } finally { lock.releaseLock(); }
}

/* ===== 企画書・発表案と段階の一覧：admin/kikaku.html（jigaku-45〜。発表案は jigaku-46〜） =====
 * 先生が、学年ごとに「記録にある段階とその日付・企画書と発表案の中身」を見るための読み出し。
 * ・読むだけ。どのタブにも書かない。合言葉が要る（jigaku-47〜。生徒のようす・この7日間レースと同じ入り方）。
 * ・番号でまとめて返す。名前は返さない（タブに名前の列は無い）。返すのは、生徒が書いた企画書の文、発表案（plans）の文と、段階の日付。
 *   記録の無い段階は 0 で返す（画面では空らんにする）。GOは記録していないので、返さない。
 * ・新しいほうから5000行だけ見る。順位や、ほかの人とのくらべは作らない。ならべ方は画面にまかせる。
 * ・承認や差しもどしを書きこむ口は無い（先生のGOは、言葉や紙などで出す）。 */
function kikakuList_(d){
  var cls = String(d.cls||"").trim();
  if (!cls) return {result:"error", message:"学年をえらんでください"};
  var ss = getSS(), sh = ss.getSheetByName(KIKAKU_SHEET), lg = ss.getSheetByName(STEAMLOG_SHEET), hp = ss.getSheetByName(HAPPYO_SHEET), who = {}, list = [];
  var one = function(num){ if (!who[num]){ who[num] = {num:num, drafts:[], plans:[], tane:0, start:0, startNo:0, mid:0, fin:0}; list.push(who[num]); } return who[num]; };
  var str = function(v){ return String(v==null?"":v).replace(/^'/, ""); };
  if (sh && sh.getLastRow() >= 2){
    var last = sh.getLastRow(), from = Math.max(2, last - 5000 + 1);
    var rows = sh.getRange(from, 1, last - from + 1, Math.min(KIKAKU_HEADER.length, sh.getMaxColumns())).getValues();
    for (var i=0; i<rows.length; i++){
      var r = rows[i];
      if (String(r[1]).trim() !== cls) continue;
      var num = String(r[2]==null?"":r[2]).trim(); if (!num) continue;
      one(num).drafts.push({ no:Math.floor(Number(r[3])) || 0, ts:kikakuMs_(r[11]) || kikakuMs_(r[4]),
        keys:str(r[5]).split("／").filter(function(w){ return w; }),
        who:str(r[6]), what:str(r[7]), how:str(r[8]), quality:str(r[9]), text:str(r[10]) });
    }
  }
  if (lg && lg.getLastRow() >= 2){
    var ll = lg.getLastRow(), lf = Math.max(2, ll - 5000 + 1), C = STEAMLOG_COL;
    var lv = lg.getRange(lf, 1, ll - lf + 1, Math.min(STEAMLOG_HEADER.length, lg.getMaxColumns())).getValues();
    for (var j=0; j<lv.length; j++){
      var q = lv[j];
      if (String(q[1]).trim() !== cls) continue;
      var n2 = String(q[2]==null?"":q[2]).trim(); if (!n2) continue;
      var w = one(n2);
      ["tane","start","mid","fin"].forEach(function(m){ if (!w[m]) w[m] = kikakuMs_(q[C[m]]); });
      if (!w.startNo) w.startNo = Math.floor(Number(q[C.startNo])) || 0;
    }
  }
  if (hp && hp.getLastRow() >= 2){
    var hl = hp.getLastRow(), hf = Math.max(2, hl - 5000 + 1);
    var hv = hp.getRange(hf, 1, hl - hf + 1, Math.min(HAPPYO_HEADER.length, hp.getMaxColumns())).getValues();
    for (var h=0; h<hv.length; h++){
      var x = hv[h];
      if (String(x[1]).trim() !== cls) continue;
      var n3 = String(x[2]==null?"":x[2]).trim(), kd = happyoKey_(HAPPYO_KIND, String(x[3])); if (!n3 || !kd) continue;
      one(n3).plans.push({ kind:kd, ver:Math.floor(Number(x[4])) || 0, ts:kikakuMs_(x[17]) || kikakuMs_(x[5]),
        goal:happyoKey_(HAPPYO_GOAL, String(x[6])), no:Math.floor(Number(x[7])) || 0, one:str(x[8]),
        did:str(x[9]), found:str(x[10]), rest:str(x[11]), lang:happyoKey_(HAPPYO_LANG, String(x[12])),
        place:str(x[13]), stronger:str(x[14]), result:str(x[15]), next:str(x[16]) });
    }
  }
  list.forEach(function(s){ s.drafts.sort(function(a, b){ return a.ts - b.ts; }); s.plans.sort(function(a, b){ return a.ts - b.ts; }); });
  list.sort(function(a, b){ var x = Number(a.num), y = Number(b.num); return (isNaN(x) || isNaN(y)) ? (a.num < b.num ? -1 : 1) : x - y; });
  return {result:"ok", kikaku:1, cls:cls, list:list};
}
