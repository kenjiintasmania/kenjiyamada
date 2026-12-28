/* tools/tests/kikaku.test.mjs ─ STEAM探求の「企画書」を Node 上で動かして確かめる（2026-12-28）。
   ① tane/core.js の企画書の段（1文のつなぎ方・案を足す・GO・AIに貼る文）
   ② score_gas.gs の受け口（kind:"kikaku"）と、先生ページ用の読み出し（action:"kikaku"）
   ③ tane/send.js（古い受け側には送らない・届いたものだけ送信ずみ・前の人の企画書は送らない）
   GAS は手で貼って再デプロイするので、貼る前にここで挙動を確認できるようにしてある。本物のシートにはさわらない。
   使い方: node tools/tests/kikaku.test.mjs                                        */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { loadGas } from "./gasmock.mjs";
const require = createRequire(import.meta.url);
const C = require("../../tane/core.js");
let pass=0,fail=0; const ok=(c,m)=>{ c?pass++:(fail++,console.log("  ✗ "+m)); };

console.log("— 企画書の段：4つのらんを1文につなぐ（AIは使わない） —");
{
  const s=C.kkSample();
  ok(s.text==="学区の小学生に向けて、ゲーム業界人へのインタビュー報告を、公開授業（中学生からのメディアリテラシー授業）で、小学校の先生も助かる、ありがたがるクオリティで出す。", "見本の1文 "+s.text);
  ok(s.keys.length===3 && !C.kkMissing(s), "見本はキーワード3こで、送れる形");
  const j=(who,what,how,quality)=>C.kkJoin({keys:["a","b"],who,what,how,quality});
  ok(j("お年寄りに","スマホの使い方を","ポスターで。","プロ並み")==="お年寄りに向けて、スマホの使い方を、ポスターで、プロ並みのクオリティで出す。", "自分で付けた「に」「を」「で」「。」は二重にしない "+j("お年寄りに","スマホの使い方を","ポスターで。","プロ並み"));
  ok(j("1年生","部活紹介","動画として","高いレベルで")==="1年生に向けて、部活紹介を、動画として、高いレベルで出す。", "「として」「レベル」はそのまま "+j("1年生","部活紹介","動画として","高いレベルで"));
  ok(j("クラスのみんなへ","犬の気持ち","公開授業する","先生も助かる")==="クラスのみんなに向けて、犬の気持ちを、公開授業する形で、先生も助かるクオリティで出す。", "動詞で終わる手法は「形で」 "+j("クラスのみんなへ","犬の気持ち","公開授業する","先生も助かる"));
  ok(j("a","b","c","")==="" && j("","b","c","d")==="", "らんが空なら1文は作らない");
  ok(C.kkMissing({keys:["a"],who:"x",what:"x",how:"x",quality:"x"})==="keys" && C.kkMissing({keys:["a","b"],who:"x",what:"",how:"x",quality:"x"})==="what", "足りない所を言う（キーワードは2こから）");
  ok(C.kkKeys(["ゲーム","ｹﾞｰﾑ","仕事","小学生","四つめ"]).length<=3 && C.kkKeys(["犬","犬","ねこ"]).join("|")==="犬|ねこ", "キーワードは3こまで・同じ言葉は1つ");
  ok(C.kkForm({keys:["a","b"],who:"あ\nい\tう  え",what:"x".repeat(99)}).who==="あ い う え" && C.kkForm({what:"x".repeat(99)}).what.length===60, "改行は空白に・長さは上限で切る");
}

console.log("— 企画書の段：案は足すだけ。GOは生徒がおした日時を付けるだけ —");
{
  const S={ sessions:[], proj:{ "犬":{ goal:"", steps:{}, toi:{ qs:["なぜ犬はほえる？","",""], pick:0, final:"" } } } };
  const f1={keys:["犬","気持ち"],who:"犬をかっている人",what:"犬がほえる理由のまとめ",how:"ポスター",quality:"かい主がすぐためせる"};
  let r=C.kkAdd(S,{keys:["犬"],who:"x",what:"x",how:"x",quality:"x"},1000);
  ok(!r.ok && r.why==="keys" && !S.kikaku, "キーワード1こでは案にならない（記録も変えない）");
  r=C.kkAdd(S,f1,1798430000000);
  ok(r.ok && r.draft.no===1 && S.kikaku.drafts.length===1 && S.kikaku.drafts[0].text===C.kkJoin(f1), "第1案ができる");
  ok(JSON.stringify(S.kikaku.form.keys)===JSON.stringify(f1.keys) && S.kikaku.form.who===f1.who, "次のらんに、いまの案が入る");
  r=C.kkAdd(S,f1,1798430001000);
  ok(!r.ok && r.why==="same" && S.kikaku.drafts.length===1, "同じ内容は、第2案にしない");
  ok(C.kkSetGo({sessions:[]},5)===false, "案が無いうちは、GOを付けられない");
  r=C.kkAdd(S,Object.assign({},f1,{who:"はじめて犬をかう小学生"}),1798430002000);
  ok(r.ok && r.draft.no===2 && S.kikaku.drafts[0].who==="犬をかっている人" && S.kikaku.drafts[1].who==="はじめて犬をかう小学生", "第2案を足しても、第1案は変わらない");
  ok(C.kkSetGo(S,1798430003000)===true && S.kikaku.go.no===2 && S.kikaku.go.ts===1798430003000, "GOは、いちばん新しい案に付く");
  ok(C.kkSetGo(S,1798439999000)===false && S.kikaku.go.ts===1798430003000, "一度付けたGOの日時は、変わらない");
  r=C.kkAdd(S,Object.assign({},f1,{how:"ポスターと動画"}),1798430004000);
  ok(r.ok && r.draft.no===3 && C.kkOf(S).go.no===2, "GOのあとに第3案を足しても、GOは第2案のまま");
  ok(S.proj["犬"].toi.qs[0]==="なぜ犬はほえる？", "書いてあった問いは、消えない");
  ok(C.kkOf({kikaku:{drafts:[null,{ts:1,keys:["a"],who:"x"},{ts:5,keys:["a","b"],who:"w",what:"x",how:"y",quality:"z"}],go:{no:9,ts:7}}}).drafts.length===1
     && C.kkOf({kikaku:{drafts:"x",go:{no:1,ts:5}}}).go===null && C.kkOf(null).drafts.length===0, "形のこわれた記録は、読める分だけ読む");
  const t=C.kkText(S.kikaku.drafts[1]);
  ok(/^【企画書】第2案　\d+年\d+月\d+日\nキーワード：犬／気持ち\nひとことで：/.test(t) && /どれくらいのクオリティで：かい主がすぐためせる$/.test(t), "企画書の文字の形 "+t.split("\n")[0]);
  const p=C.kkPrompt(S.kikaku.drafts[1]);
  ok(p.indexOf(t.replace(/^【企画書】/,""))>0 && /企画書を、あなたが書きなおさない/.test(p) && /質問は1回に1つだけ/.test(p) && /点もつけない/.test(p) && /第3案/.test(p) && p.indexOf(C.SAFETY.replace(/\n$/,""))>0,
     "AIに貼る文：企画書が入り、書きなおさない・質問は1つ・点をつけない・安全の決まり");
  ok(!/タネ|地図|マインドマップ/.test(p), "AIに貼る文に、使わない呼び名が無い");
  const d=C.demoState(), k=C.kkOf(d), ch=C.kkChoices(C.summarize(d),d);
  ok(k.drafts.length===2 && k.go===null, "見本の記録に、企画書が2案（GOはまだ）");
  ok(k.form.who===k.drafts[1].who && k.form.keys.join("|")===k.drafts[1].keys.join("|"), "書きかけが空なら、らんには いちばん新しい案が入る");
  ok(C.kkOf({kikaku:{drafts:d.kikaku.drafts,form:{keys:[],who:"書きかけ",what:"",how:"",quality:""}}}).form.who==="書きかけ", "書きかけがあれば、それを出す");
  ok(ch.topics.some(x=>x.w==="アリの行列") && ch.words.length>0 && !ch.words.some(w=>ch.topics.some(t2=>t2.w===w.w)), "キーワードの候補＝話題と、自分が言った言葉（重ならない）");
}

console.log("— 受け口（kind:\"kikaku\"）：タブ「企画書」に、1つの案で1行。書きかえない —");
const G=loadGas(); G.realDates();
const D=(no,ts,o)=>Object.assign({no,ts,keys:["ゲーム","仕事"],who:"学区の小学生",what:"インタビュー報告",how:"公開授業",quality:"先生も助かる",text:"学区の小学生に向けて、…で出す。"},o||{});
const T1=1798430000000, T2=1798433600000, T3=1798437200000;
{
  let r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1)], go:null});
  ok(r.result==="ok" && r.kikaku===1 && r.rows===1 && r.got.join()===String(T1) && r.go===0 && r.ver===undefined, "第1案が入る "+JSON.stringify(r));
  let t=G.dump("企画書");
  ok(t.length===2 && t[0].join("|")==="受信日時|学年|番号|案|書いた日時|キーワード|誰に向けて|どういう内容を|どんな手法で|どれくらいのクオリティで|ひとことで|GOの日時|案ID", "見出し13列 "+t[0].join("|"));
  ok(t[1][1]===2 && t[1][2]===7 && t[1][3]===1 && t[1][4] instanceof Date && t[1][4].getTime()===T1 && t[1][5]==="ゲーム／仕事" && t[1][6]==="学区の小学生" && t[1][11]==="" && t[1][12]===T1, "1行の中身 "+JSON.stringify(t[1]));
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1,{who:"書きかえたい"}),D(2,T2,{who:"学区の小学4年生"})], go:null});
  t=G.dump("企画書");
  ok(r.rows===1 && r.got.length===2 && t.length===3 && t[1][6]==="学区の小学生" && t[2][3]===2 && t[2][6]==="学区の小学4年生", "同じ案は書きかえない・第2案は下に足す");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], go:{no:2, ts:T3, dts:T2}});
  t=G.dump("企画書");
  ok(r.result==="ok" && r.go===T3 && r.rows===0 && t[2][11] instanceof Date && t[2][11].getTime()===T3 && t[1][11]==="", "GOの日時は、その案の行にだけ入る");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], go:{no:2, ts:T3+999000, dts:T2}});
  t=G.dump("企画書");
  ok(r.go===T3+999000 && t[2][11].getTime()===T3, "入っているGOの日時は、書きかえない");
  r=G.call({kind:"kikaku", cls:"2", num:"8", drafts:[], go:{no:1, ts:T3, dts:T1}});
  ok(r.go===0 && G.dump("企画書").length===3, "ほかの人の案には、GOを付けられない");
  r=G.call({kind:"kikaku", cls:"2", num:"8", drafts:[D(1,T1+5,{keys:["=HACK()","+1"],who:"=1+1",what:"@x",how:"-y",quality:"ふつう\nの行",text:"=SUM(A1)"}),D(2,0),D(0,T2+5),D(3,T3+5,{how:""}),D(1,"x")], go:null});
  t=G.dump("企画書");
  ok(r.rows===1 && t.length===4 && t[3][5]==="'=HACK()／+1" && t[3][6]==="'=1+1" && t[3][7]==="'@x" && t[3][8]==="'-y" && t[3][9]==="ふつう の行" && t[3][10]==="'=SUM(A1)", "式になる文字は ' を付ける・形のおかしい案は入れない "+JSON.stringify(t[3]));
  ok(G.call({kind:"kikaku", cls:"", num:"7", drafts:[D(1,T1)]}).result==="error" && G.call({kind:"kikaku", cls:"2", num:"", drafts:[D(1,T1)]}).result==="error", "学年か番号が無ければ断る");
  r=G.call({kind:"kikaku", cls:"2", num:"9"});
  ok(r.result==="ok" && r.rows===0 && G.dump("企画書").length===4, "送るものが無ければ、何もしない");
  G.setBusy(true); r=G.call({kind:"kikaku", cls:"2", num:"9", drafts:[D(1,T1+9)]}); G.setBusy(false);
  ok(r.result==="busy" && G.dump("企画書").length===4, "混んでいるときは busy（入れない）");
  G.call({kind:"kikaku", cls:"3", num:"1", drafts:[D(1,T1+11,{keys:["ゲーム","健康"]})], go:null});
  ok(G.sheets().join("|")==="企画書", "作るタブは「企画書」だけ（ほかのタブにさわらない） "+G.sheets().join("|"));
}

console.log("— 先生ページ用の読み出し（action:\"kikaku\"）：読むだけ。学年ごと、番号ごと —");
{
  const before=JSON.stringify(G.dump("企画書"));
  let r=G.call({action:"kikaku", kind:"admin", cls:"2"});
  ok(r.result==="ok" && r.ver==="jigaku-44" && r.kikaku===1 && r.list.length===2 && r.list.map(x=>x.num).join()==="7,8", "2年の2人が番号順に返る "+JSON.stringify(r.list.map(x=>x.num)));
  const s7=r.list[0];
  ok(s7.drafts.length===2 && s7.drafts[0].no===1 && s7.drafts[1].no===2 && s7.drafts[0].go===0 && s7.drafts[1].go===T3 && s7.drafts[1].ts===T2, "7番：第1案・第2案と、GOの日時");
  ok(s7.drafts[0].keys.join("|")==="ゲーム|仕事" && s7.drafts[1].who==="学区の小学4年生" && s7.drafts[0].text.length>0, "企画書の中身が返る");
  ok(!JSON.stringify(r).match(/name|氏名|なまえ/), "名前は返さない");
  ok(r.list[1].drafts[0].who==="=1+1" && r.list[1].drafts[0].keys[0]==="=HACK()", "' を付けた文字は、外して返す");
  ok(JSON.stringify(G.dump("企画書"))===before && G.sheets().join("|")==="企画書", "読み出しは、どのタブにも書かない");
  ok(G.call({action:"kikaku", kind:"admin", cls:"1"}).list.length===0 && G.call({action:"kikaku", kind:"admin", cls:""}).result==="error", "企画書の無い学年は空・学年が無ければ断る");
  const G0=loadGas();
  r=G0.call({action:"kikaku", kind:"admin", cls:"2"});
  ok(r.result==="ok" && r.list.length===0 && G0.sheets().length===0, "タブがまだ無くても、空で返す（タブを作らない）");
  const src=readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
  const old=loadGas({src:src.replace(/\n\s*if \(data\.action === "kikaku"\)[^\n]*/,"").replace(/\n\s*if \(data\.kind === "kikaku"\)[^\n]*/,"")});
  ok(/未知の kind/.test(old.call({action:"kikaku", kind:"admin", cls:"2"}).message||"") && /未知の kind/.test(old.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1)]}).message||"") && old.sheets().length===0,
     "前の版の受け側は「未知の kind」で止まる（どのタブにも入らない）");
  ok(!/kikaku_approve|承認を返|ねり直しボタン/.test(src.replace(/承認を返す口も無い|承認や差しもどしを書きこむ口は無い/g,"")), "承認を返す受け口は無い");
}

console.log("— tane/send.js：古い受け側には送らない・届いたものだけ送信ずみ —");
{
  const sendSrc=readFileSync(new URL("../../tane/send.js", import.meta.url), "utf8");
  /* 端末の模型：localStorage と fetch。server(obj) が返事を作る。 */
  const device=(server, opt={})=>{
    const store=Object.assign({}, opt.ls||{}), calls=[];
    const win={ TaneCore:C, SITE:{ isTrial:!!opt.trial, gasFor:()=> "https://gas.test/exec", tag:(p)=>p } };
    const localStorage={ getItem:(k)=> (k in store ? store[k] : null), setItem:(k,v)=>{ store[k]=String(v); }, removeItem:(k)=>{ delete store[k]; } };
    const fetch=(url,init)=>{ const body=JSON.parse(init.body); calls.push(body); const res=server(body);
      return res==="down" ? Promise.reject(new Error("net")) : Promise.resolve({ text:()=>Promise.resolve(JSON.stringify(res)) }); };
    new Function("window","localStorage","fetch","location","document","SITE", sendSrc)(win, localStorage, fetch, {search:opt.search||""}, undefined, win.SITE);
    return { S:win.TaneSend, store, calls, set:(k,v)=>{ store[k]=typeof v==="string"?v:JSON.stringify(v); } };
  };
  const state=(n,go)=>{ const S={sessions:[]}; for(let i=0;i<n;i++) C.kkAdd(S,{keys:["犬","気持ち"],who:"人"+i,what:"まとめ",how:"ポスター",quality:"ためせる"},T1+i*1000); if(go) C.kkSetGo(S,T3); return S; };
  const gas=loadGas();
  const live=(b)=>gas.call(b);
  const oldSrv=(b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-43"} : {result:"error", message:"未知の kind: "+b.kind, ver:"jigaku-43"};

  let d=device(live,{ls:{tane_v1:JSON.stringify(state(2)), mado_year:"2", mado_num:"０７"}});
  ok(d.S.status()==="yet", "送る前は yet");
  let v=await d.S.flush();
  ok(v==="ok" && d.calls.length===2 && d.calls[0].action==="policy" && d.calls[1].kind==="kikaku" && d.calls[1].num==="7" && d.calls[1].drafts.length===2 && d.calls[1].go===null, "版を聞いてから、2案をまとめて送る（番号は半角・頭の0なし）");
  ok(d.S.status()==="ok" && gas.dump("企画書").length===3, "届いたら ok。シートに2行");
  v=await d.S.flush(); ok(v==="ok" && d.calls.length===2, "届いたあとは、もう送らない");
  d.set("tane_v1", state(3,true)); v=await d.S.flush();
  ok(v==="ok" && d.calls.length===3 && d.calls[2].drafts.length===1 && d.calls[2].drafts[0].no===3 && d.calls[2].go.no===3 && d.calls[2].go.dts===T1+2000, "足した第3案とGOだけを送る（版はもう聞かない）");
  ok(gas.dump("企画書").length===4 && gas.dump("企画書")[3][11] instanceof Date, "シートに第3案とGOの日時");
  ok(!("name" in d.calls[2]) && Object.keys(d.calls[2]).sort().join()==="cls,drafts,go,kind,num", "送るのは 学年・番号・案・GO だけ（名前は送らない） "+Object.keys(d.calls[2]).join());

  d=device(oldSrv,{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  v=await d.S.flush();
  ok(v==="old" && d.calls.length===1 && d.calls[0].action==="policy" && d.S.status()==="old", "受け側が jigaku-43 のうちは、企画書を1つも送らない");
  v=await d.S.flush(); ok(v==="old" && d.calls.length===1, "分かったばかりのうちは、聞きなおさない（10分おく）");

  d=device(live,{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2"}});
  ok(await d.S.flush()==="noid" && d.calls.length===0 && d.S.status()==="noid", "番号が無い端末は送らない");
  d=device(live,{ls:{mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="none" && d.calls.length===0, "企画書が無ければ送らない");
  d=device(live,{trial:true, ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="trial" && d.calls.length===0, "実証モードでは送らない");
  d=device(live,{search:"?mihon=1", ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="mihon" && d.calls.length===0, "見本では送らない");
  d=device(()=>"down",{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="fail" && d.S.status()==="yet", "つながらないときは fail（送信ずみにしない）");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-44"} : {result:"busy"},{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="fail" && d.S.status()==="yet", "busy のときも送信ずみにしない");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-44"} : {result:"ok", kikaku:1, got:[], go:0},{ls:{tane_v1:JSON.stringify(state(1,true)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="part" && d.S.status()==="yet", "受け側が「入っている」と返さなかった案は、送信ずみにしない");

  console.log("— tane/send.js：1台を何人かで使うとき（前の人の企画書は送らない） —");
  const g2=loadGas();
  d=device((b)=>g2.call(b),{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  await d.S.flush();
  d.set("mado_num","8");
  ok(d.S.other() && d.S.other().owner==="2/7" && d.S.other().who==="2/8" && d.S.status()==="other", "番号が変わったら other");
  const nBefore=d.calls.length; v=await d.S.flush();
  ok(v==="other" && d.calls.length===nBefore && g2.dump("企画書").length===2, "前の人の企画書を、いまの番号で送らない");
  v=await d.S.same();
  ok(v==="ok" && g2.dump("企画書").length===3 && g2.dump("企画書")[2][2]===8 && d.S.status()==="ok", "「同じ人です」をおすと、いまの番号で送る");
  d.S.forget(); ok(!("tane_kikaku_sent_v1" in d.store) && !("tane_kikaku_owner_v1" in d.store), "記録を消したときは、控えも消す");
}

console.log(fail ? `\n企画書: ${pass} OK / ${fail} NG` : `\n企画書: ${pass} OK`);
process.exit(fail ? 1 : 0);
