/* tools/tests/setpin.test.mjs ─ /admin の「合言葉を変える」（action:"setpin"・jigaku-49〜）を模型で確かめる。
   使い方: node tools/tests/setpin.test.mjs                                        */
import { loadGas } from "./gasmock.mjs";
let pass=0,fail=0; const ok=(c,m)=>{ c?pass++:(fail++,console.log("  ✗ "+m)); };
const DEF="PIN";
const set=(G,pin,newpin)=>G.call({action:"setpin", kind:"admin", pin, newpin});
const gate=(G,pin)=>G.call({action:"gate", pin, exam:"m2000", open:true}).result;

{ // 「設定」タブが無いところから
  const G=loadGas();
  let r=set(G,"wrong","abc123");
  ok(r.result==="error" && !G.dump("設定"), "今の合言葉が違えば、何も作らない "+JSON.stringify(r));
  r=set(G,DEF,"   ");
  ok(r.result==="error" && !G.dump("設定"), "空の新しい合言葉は入れない");
  r=set(G,DEF,"=1+1");
  ok(r.result==="error" && !G.dump("設定"), "式になる文字は入れない");
  r=set(G,DEF,"0123");
  ok(r.result==="ok" && r.changed===true && r.ver==="jigaku-49", "変えられる "+JSON.stringify(r));
  ok(!JSON.stringify(r).includes("0123"), "返事に合言葉が入らない");
  const t=G.dump("設定");
  ok(t.length===2 && t[1][0]==="合言葉" && t[1][1]==="0123", "行が足され、先頭の0が残る "+JSON.stringify(t));
  ok(gate(G,"0123")==="ok", "新しい合言葉で通る");
  ok(gate(G,DEF)==="error", "前の合言葉は通らない");
  r=set(G,DEF,"zzz"); ok(r.result==="error" && G.dump("設定")[1][1]==="0123", "前の合言葉では変えられない");
  r=set(G,"0123","next-pass");
  ok(r.result==="ok" && G.dump("設定").length===2 && G.dump("設定")[1][1]==="next-pass", "2回目は同じ行を書きかえる");
  ok(G.sheets().join()==="設定,単元管理" || !G.sheets().includes("英検テスト履歴"), "ほかの記録タブを作らない "+G.sheets().join());
}
{ // ほかの行がある「設定」タブ
  const G=loadGas();
  const sh=G.__SS.insertSheet("設定");
  sh.appendRow(["設定項目","値"]); sh.appendRow(["学習方針","毎日10分"]); sh.appendRow(["合言葉",""]); sh.appendRow(["メモ","x"]);
  let r=set(G,DEF,"new-one");
  ok(r.result==="ok", "B列が空の行があるとき "+JSON.stringify(r));
  ok(JSON.stringify(G.dump("設定"))===JSON.stringify([["設定項目","値"],["学習方針","毎日10分"],["合言葉","new-one"],["メモ","x"]]), "合言葉の行だけ変わる "+JSON.stringify(G.dump("設定")));
  G.setBusy(true); r=set(G,"new-one","later");
  ok(r.result==="error" && r.busy===true && G.dump("設定")[2][1]==="new-one", "混みあっているときは変えない");
}
console.log(fail? `NG ${fail} / OK ${pass}` : `OK ${pass}`); process.exit(fail?1:0);
