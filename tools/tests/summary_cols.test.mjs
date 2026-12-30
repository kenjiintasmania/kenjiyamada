/* tools/tests/summary_cols.test.mjs ─ 「成績まとめ」の列そろえ（jigaku-39〜）を Node 上で確かめる。
   ① 列を足していないとき：前の版（git の HEAD~ ではなく、下で渡す「前の版の中身」）と同じ送信を流して、
      全部のタブが1マスもちがわないこと。
   ② 固定の列を末尾に足したとき：古い自学の数字が新しい列に残らないこと（送った子も、ほかの子も）。
   ③ そのとき、もとの列の数字が1つも失われないこと。
   ④ 自学の送信が先に来ても同じこと。 ⑤ 控えが無いときは何も動かさないこと。 ⑥ ロックが取れないとき。
   使い方: node tools/tests/summary_cols.test.mjs
          前の版と見くらべるには: git show <前の版>:tools/score_gas.gs > /tmp/old.gs してから
          OLD_GAS=/tmp/old.gs node tools/tests/summary_cols.test.mjs                                   */
import { readFileSync, existsSync } from "node:fs";
import { loadGas } from "./gasmock.mjs";
let pass=0,fail=0; const ok=(c,m)=>{ c?pass++:(fail++,console.log("  ✗ "+m)); };
const SRC=readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
const SUM="成績まとめ";

/* 固定の列を末尾に足した版を作る（SUMMARY_COLS のさいごの列のうしろに入れる） */
function withExtraCols(src, cols){
  const re=/(\{key:"m_c2_232",\s*head:"模試_232",\s*max:true\})(\s*\];)/;
  if(!re.test(src)) throw new Error("SUMMARY_COLS の末尾が見つからない（テストを直してください）");
  return src.replace(re, (m,a,b)=> a + cols.map(c=>',\n  {key:"'+c.key+'", head:"'+c.head+'", max:'+c.max+'}').join("") + b);
}
/* 日時は走らせるたびに変わるので、見くらべるときは目じるしに置きかえる */
const norm=(tab)=> tab==null ? null : tab.map(row=>row.map(x=> x instanceof Date ? "<日時>" : x));
const trimRow=(row)=>{ const r=row.slice(); while(r.length && (r[r.length-1]===""||r[r.length-1]==null)) r.pop(); return r; };
const same=(A,B)=>{ if(A==null||B==null) return A===B;
  const n=Math.max(A.length,B.length);
  for(let i=0;i<n;i++){ if(JSON.stringify(trimRow(A[i]||[]))!==JSON.stringify(trimRow(B[i]||[]))) return false; }
  return true; };

/* いろいろな送信を、決まった順で流す（成績まとめに書く道すじを ひととおり通る） */
function play(G){
  G.realDates();
  G.call({action:"gate", pin:"PIN", exam:"m2000", open:true});
  G.call({action:"gate", pin:"PIN", exam:"mgram", open:true});
  G.call({kind:"summary", cls:"3", num:"7",  name:"テスト 太郎", w_all:812, w_goal:300, w_katsuyo:120, m_best:78, m_done:5, m_c2_232:66, e_full:4.6, e_full_label:"3級", e_full_n:3, e_full_pass:2, sv_c2:40, sv_c2_n:2});
  G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", w_all:40, m_best:55});
  G.call({kind:"summary", cls:"2", num:"7",  name:"べつの学年", w_all:999, m_c2_232:91});
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"7",  name:"テスト 太郎", unit:"Unit 1", src:"打ち込み", listN:60, ok:48, total:60, pct:80, okw:"a,b,c"});
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"12", name:"テスト 花子", unit:"Unit 1", src:"打ち込み", listN:60, ok:33, total:60, pct:55});
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"12", name:"テスト 花子", unit:"Unit 2", src:"打ち込み", listN:20, ok:17, total:20, pct:85});
  G.call({kind:"jigaku", lane:"文法", cls:"2", num:"7",  name:"べつの学年", unit:"不定詞", src:"AI", listN:10, ok:9, total:10, pct:90});
  G.call({kind:"jigaku", lane:"単語", cls:"1", num:"3",  name:"まとめ無し", unit:"Unit 3", src:"打ち込み", listN:10, ok:7, total:10, pct:70});   // マイページ未送信の子
  G.call({kind:"mastery", exam:"m2000", cls:"3", num:"7",  name:"テスト 太郎", round:1, set:1, correct:90, asked:100, sec:300, ver:"t"});
  G.call({kind:"mastery", exam:"m2000", cls:"3", num:"7",  name:"テスト 太郎", round:1, set:2, correct:100, asked:100, sec:280, ver:"t"});
  G.call({kind:"mastery", exam:"mgram", cls:"3", num:"21", name:"到達度だけ", round:1, set:1, correct:5, asked:5, sec:30, ver:"t"});
  G.rebuildMasteryBoard();
  G.call({cls:"3", num:"7", name:"テスト 太郎", grade:"3", mode:"full", score:20, total:30, pct:67, pass:"合格"});   // 英検（kind なし）
  G.call({kind:"summary", cls:"3", num:"7",  name:"テスト 太郎", w_all:700, m_best:90, m_done:6, e_full_label:"準2級"});   // 2回目：下がる数・上がる数・文字の入れかえ
  G.call({kind:"summary", cls:"3", num:"12", name:"", w_all:"", m_best:""});                                              // 空で送る
  G.call({action:"mastery_reset", pin:"PIN", cls:"3", num:"7", name:"テスト 太郎", exam:"m2000", from:1, to:1});
  G.call({kind:"summary", cls:"1", num:"3",  name:"まとめ無し", w_all:5});
  G.rebuildMasteryTotals();
  G.rebuildJigakuUnits();
  G.call({action:"overview", pin:"PIN", kind:"admin", cls:"3"});
}

console.log("— ① 列を足していないとき：前の版と1マスもちがわない —");
{
  const oldPath=process.env.OLD_GAS;
  if(oldPath && existsSync(oldPath)){
    const A=loadGas({src:readFileSync(oldPath,"utf8")}), B=loadGas();
    play(A); play(B);
    const tabs=Array.from(new Set(A.sheets().concat(B.sheets())));
    let cells=0;
    for(const t of tabs){
      const a=norm(A.dump(t)), b=norm(B.dump(t));
      ok(same(a,b), "タブ「"+t+"」が前の版と同じ");
      if(a) a.forEach(r=>{ cells+=trimRow(r).length; });
    }
    ok(tabs.indexOf(SUM)>=0 && A.dump(SUM).length>=6, "成績まとめに行がある（"+(A.dump(SUM)||[]).length+"行）");
    ok(!B.sheet(SUM).inserted, "列は1つもはさまれていない");
    console.log("  見くらべたタブ "+tabs.length+" 個・中身のあるマス "+cells+" 個");
  } else {
    console.log("  （OLD_GAS が無いので飛ばす。前の版と見くらべるときだけ使う）");
  }
  // 前の版が無くても：同じ中身を2回流せば同じになる・列ははさまれない・控えが入る
  const B=loadGas(); play(B);
  ok(!B.sheet(SUM).inserted, "列を足していなければ、列ははさまれない");
  const n=B.dump(SUM)[0].indexOf("模試_232")+1;
  ok(new RegExp("固定列数="+n+"（").test(B.sheet(SUM).getRange(1,1).getNote()), "A1 のメモに固定の列の数（"+n+"）が控えてある："+B.sheet(SUM).getRange(1,1).getNote());
}

/* 「前の版で動いていたシート」を、列を足した版に引きつがせる */
function carryOver(Gold, src){
  const G=loadGas({src});
  const from=Gold.__SS, to=G.__SS;
  for(const name of Object.keys(from.sheets)){
    const s=to.insertSheet(name), o=from.sheets[name];
    s.v=o.v.map(r=>r.slice()); s.notes=Object.assign({}, o.notes);
  }
  G.realDates();
  return G;
}
const NEW1=[{key:"m_new", head:"模試_新", max:true}];
const colOf=(tab,head)=>tab[0].indexOf(head);
const rowOf=(tab,cls,num)=>tab.findIndex((r,i)=>i>0 && String(r[1])===cls && String(r[2])===num);

console.log("— ② 固定の列を末尾に足したとき：古い自学の数字が新しい列に残らない —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM));
  const W=before[0].indexOf("模試_232")+1;                 // 固定の列の数
  ok(before[0][W]==="自学_U1", "足す前：固定の列のすぐ右は自学の列（"+before[0][W]+"）");
  const r7=rowOf(before,"3","7"), r12=rowOf(before,"3","12");
  ok(before[r7][W]===3 || before[r7][W]===48, "足す前：その位置に自学の数字が入っている（"+before[r7][W]+"）");

  const G=carryOver(A, withExtraCols(SRC, NEW1));
  let r=G.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", w_all:820, m_new:30});
  ok(r.result==="ok", "列を足した版で送信できる "+JSON.stringify(r).slice(0,80));
  let t=norm(G.dump(SUM));
  const cNew=colOf(t,"模試_新");
  ok(cNew===W, "新しい列は固定の列の末尾（"+(cNew+1)+"列め）");
  ok(t[rowOf(t,"3","7")][cNew]===30, "★送った点 30 がそのまま入る（前の版は自学の数字が勝って残った）："+t[rowOf(t,"3","7")][cNew]);
  ok(t[rowOf(t,"3","12")][cNew]==="", "★送っていない子の新しい列は空（"+JSON.stringify(t[rowOf(t,"3","12")][cNew])+"）");
  ok(t.slice(1).every((row,i)=> i+1===rowOf(t,"3","7") || row[cNew]===""), "★ほかの全員の新しい列も空");
  ok(G.sheet(SUM).inserted===1, "空の列を1つだけはさんだ");

  console.log("— ③ そのとき、もとの数字は1つも失われない —");
  let lost=0, moved=0;
  for(let i=1;i<before.length;i++){
    const k=rowOf(t, String(before[i][1]), String(before[i][2]));
    for(let j=0;j<before[i].length;j++){
      const head=before[0][j]; if(head==="") continue;
      if(i===r7 && (head==="更新日時"||head==="単語_合計")) continue;   // いま送った子の、送った列
      const jj=(j<W)? j : j+1;                                            // 自学の列は1つ右へ
      if(t[0][jj]!==head) lost++;
      else if(JSON.stringify(t[k][jj])!==JSON.stringify(before[i][j])) lost++;
      if(j>=W) moved++;
    }
  }
  ok(lost===0, "もとのマスは全部そのまま（見出しごと右へずれただけ）。ちがい "+lost+" 個／ずれたマス "+moved+" 個");
  ok(t[rowOf(t,"3","12")][colOf(t,"自学_U1")]===before[r12][W], "自学の数字は「自学_U1」の見出しの下に残っている");

  // 2人めの送信：もう1回はさんだりしない／前の値は新しい列どうしで引きつぐ
  G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", m_new:44});
  G.call({kind:"summary", cls:"3", num:"7",  name:"テスト 太郎", m_new:10});
  t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1, "2回めからは列をはさまない");
  ok(t[rowOf(t,"3","12")][cNew]===44 && t[rowOf(t,"3","7")][cNew]===30, "新しい列どうしでは、これまでどおり大きいほうが残る（44・30）");

  // 自学の作りなおしのあと：自学の列は固定の列の右に並びなおす
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"7", name:"テスト 太郎", unit:"Unit 2", src:"打ち込み", listN:20, ok:11, total:20, pct:55});
  t=norm(G.dump(SUM));
  ok(t[0][cNew+1]==="自学_U1" && t[rowOf(t,"3","7")][cNew]===30, "自学を作りなおしても、新しい列の点は残る／自学の列はその右");
  ok(t[rowOf(t,"3","12")][colOf(t,"自学_U1")]===before[r12][W], "自学の数字は自学ログから作りなおされて同じ");
}

console.log("— ④ 自学の送信が先に来ても同じ —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM)); const W=before[0].indexOf("模試_232")+1;
  const G=carryOver(A, withExtraCols(SRC, NEW1));
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"7", name:"テスト 太郎", unit:"Unit 2", src:"打ち込み", listN:20, ok:11, total:20, pct:55});
  let t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1 && t[0][W]==="" && t[0][W+1]==="自学_U1", "自学が先でも、空の列を1つはさむ（見出しは次のマイページ送信で入る）");
  ok(t.slice(1).every(row=>row[W]===""), "★新しい列の位置は全員 空");
  G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", m_new:25});
  t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1 && t[0][W]==="模試_新" && t[rowOf(t,"3","12")][W]===25, "そのあとの送信で見出しと点が入る（はさむのは1回だけ）");
}

console.log("— 到達度の道すじ（リセット・全員ぶん入れなおし）が先に来ても同じ —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM)); const W=before[0].indexOf("模試_232")+1;
  let G=carryOver(A, withExtraCols(SRC, NEW1));
  G.call({action:"mastery_reset", pin:"PIN", cls:"3", num:"7", name:"テスト 太郎", exam:"mgram", from:1, to:1});
  let t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1 && t[0][W]==="模試_新" && t.slice(1).every(row=>row[W]==="") && t[0][W+1]==="自学_U1", "リセットが先：はさむ・新しい列は空");
  G=carryOver(A, withExtraCols(SRC, NEW1));
  G.rebuildMasteryTotals();
  t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1 && t[0][W]==="模試_新" && t.slice(1).every(row=>row[W]==="") && t[0][W+1]==="自学_U1", "全員ぶん入れなおしが先：はさむ・新しい列は空");
  ok(t[rowOf(t,"3","7")][colOf(t,"到達度2000_合計")]===before[rowOf(before,"3","7")][colOf(before,"到達度2000_合計")], "到達度の合計点はもとのまま");
}

console.log("— 2つ足したとき —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM)); const W=before[0].indexOf("模試_232")+1;
  const G=carryOver(A, withExtraCols(SRC, [{key:"m_new", head:"模試_新", max:true},{key:"x_memo", head:"メモ_新", max:false}]));
  G.call({kind:"summary", cls:"2", num:"7", name:"べつの学年", m_new:12});
  const t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===2 && t[0][W]==="模試_新" && t[0][W+1]==="メモ_新" && t[0][W+2]==="自学_U1", "2列はさむ："+t[0].slice(W,W+3).join("／"));
  ok(t[rowOf(t,"2","7")][W]===12 && t.slice(1).every(row=>row[W+1]===""), "点は入り、文字の列は全員 空（古い数字が文字の列に残らない）");
}

console.log("— ⑤ 控えが無いときは、何も動かさない —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM)); const W=before[0].indexOf("模試_232")+1;
  const G=carryOver(A, withExtraCols(SRC, NEW1));
  G.sheet(SUM).notes={};                                   // 先生が A1 のメモを消した・前の版のまま列を足した
  G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", w_all:41});
  const t=norm(G.dump(SUM));
  ok(!G.sheet(SUM).inserted, "控えが無ければ列ははさまない（前の版と同じ動き）");
  ok(/固定列数=72/.test(G.sheet(SUM).getRange(1,1).getNote()), "いまの数を控える："+G.sheet(SUM).getRange(1,1).getNote());
  ok(t.length===before.length, "行はふえも へりもしない");
}
{
  // 先生が A1 に自分のメモを書いていても、消さずに控えの行だけ足す
  const G=loadGas();
  G.call({kind:"summary", cls:"3", num:"1", name:"a", w_all:1});
  G.sheet(SUM).notes={"1,1":"先生のメモ：3年は2学期から"};
  G.call({kind:"summary", cls:"3", num:"1", name:"a", w_all:2});
  const note=G.sheet(SUM).getRange(1,1).getNote();
  ok(/先生のメモ：3年は2学期から/.test(note) && /固定列数=\d+/.test(note), "先生のメモは残したまま、控えを足す："+note.replace(/\n/g," ／ "));
}

console.log("— 見出しの文字を変えただけ（数は同じ）なら、これまでどおり位置で引きつぐ —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM));
  const G=carryOver(A, SRC.replace(/head:"模試_232"/,'head:"模試_232（中2）"'));
  G.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", m_c2_232:10});
  const t=norm(G.dump(SUM));
  const c=colOf(t,"模試_232（中2）");
  ok(!G.sheet(SUM).inserted && c===colOf(before,"模試_232") && t[rowOf(t,"3","7")][c]===66, "列ははさまない・前の点 66 を引きつぐ（"+t[rowOf(t,"3","7")][c]+"）");
}

console.log("— 列を減らしたときは、何も動かさない —");
{
  const A=loadGas({src:withExtraCols(SRC, NEW1)}); play(A);
  const before=norm(A.dump(SUM));
  const G=carryOver(A, SRC);
  G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", w_all:41});
  const t=norm(G.dump(SUM));
  ok(!G.sheet(SUM).inserted && t.length===before.length && /固定列数=71/.test(G.sheet(SUM).getRange(1,1).getNote()), "列ははさまない・控えは今の数に直す："+G.sheet(SUM).getRange(1,1).getNote());
  // そのあと、まちがいに気づいて 72列の版を貼りなおした：消えていない列は、はさまずにそのまま使う
  const H=carryOver(G, withExtraCols(SRC, NEW1));
  const W=before[0].indexOf("模試_232")+1;
  const keep=before[rowOf(before,"3","7")][W];
  H.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", w_all:1});
  const u=norm(H.dump(SUM));
  ok(!H.sheet(SUM).inserted && u[0][W]==="模試_新" && u[rowOf(u,"3","7")][W]===keep, "貼りなおし：同じ見出しの列が残っていれば、はさまず前の値を引きつぐ（"+keep+"）");
}

console.log("— ⑥ ロックが取れないとき：足したぶんの列には、今回はさわらない —");
{
  const A=loadGas(); play(A);
  const before=norm(A.dump(SUM)); const W=before[0].indexOf("模試_232")+1;
  const G=carryOver(A, withExtraCols(SRC, NEW1));
  G.setBusy(true);
  const r=G.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", w_all:900, m_new:30});
  let t=norm(G.dump(SUM));
  ok(r.result==="ok" && !G.sheet(SUM).inserted && t[0][W]==="自学_U1", "列ははさまず、72列めの見出しも自学のまま");
  ok(t[rowOf(t,"3","7")][colOf(t,"単語_合計")]===900 && t[rowOf(t,"3","7")][W]===before[rowOf(before,"3","7")][W], "もとの列は書く・72列めの自学の数字はそのまま");
  G.setBusy(false);
  G.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", w_all:900, m_new:30});
  t=norm(G.dump(SUM));
  ok(G.sheet(SUM).inserted===1 && t[0][W]==="模試_新" && t[rowOf(t,"3","7")][W]===30, "ロックが取れた次の送信で、はさんで点が入る");
}

console.log("— まっさらなシートから（タブが無い） —");
{
  const G=loadGas({src:withExtraCols(SRC, NEW1)}); G.realDates();
  G.call({kind:"jigaku", lane:"単語", cls:"3", num:"7", name:"a", unit:"Unit 1", src:"打ち込み", listN:10, ok:8, total:10, pct:80});
  G.call({kind:"summary", cls:"3", num:"7", name:"a", m_new:5});
  const t=norm(G.dump(SUM));
  ok(!G.sheet(SUM).inserted && t[0][colOf(t,"模試_新")+1]==="自学_U1" && t[1][colOf(t,"模試_新")]===5, "はさまない・点が入る");
}

console.log("\n"+(fail?"✗":"✓")+" summary_cols: "+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
