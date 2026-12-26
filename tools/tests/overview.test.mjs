/* tools/tests/overview.test.mjs ─ score_gas.gs の「タイピングの受け口」と「生徒のようす」を Node 上で動かして確かめる。
   GAS は手で貼って再デプロイするので、貼る前にここで挙動を確認できるようにしてある。
   使い方: node tools/tests/overview.test.mjs                                        */
import { loadGas } from "./gasmock.mjs";
let pass=0,fail=0; const ok=(c,m)=>{ c?pass++:(fail++,console.log("  ✗ "+m)); };
const G=loadGas(); G.realDates();
const bars=(v)=>new Array(10).fill(v);

console.log("— タイピング：届く・上書き・下げない —");
let r=G.call({kind:"typing", cls:"3", num:"7", rows:[{course:"c1", shape:"daichi", area:300, played:2, bars:[80,70,90,60,0,0,0,0,0,0], runs:4, god:""}]});
ok(r.result==="ok" && r.rows===1 && r.typing===1, "1行入る "+JSON.stringify(r));
let t=G.dump("タイピング");
ok(t.length===2 && t[0][3]==="コース" && t[1][3]==="c1" && t[1][4]==="台地" && t[1][5]===300, "タブ「タイピング」に見出しと1行 "+JSON.stringify(t[1]));
r=G.call({kind:"typing", cls:"3", num:"7", rows:[{course:"c1", shape:"tou", area:520, played:3, bars:bars(52), runs:9, god:""},{course:"c2", shape:"daichi", area:120, played:1, bars:[70,50,0,0,0,0,0,0,0,0], runs:1}]});
t=G.dump("タイピング");
ok(r.rows===2 && t.length===3 && t[1][5]===520 && t[1][4]==="台地に立つ塔" && t[2][3]==="c2", "同じコースは上書き、別コースは足す（"+t.length+"行）");
r=G.call({kind:"typing", cls:"3", num:"7", rows:[{course:"c1", shape:"daichi", area:200, played:2, bars:bars(20), runs:2}]});
t=G.dump("タイピング");
ok(r.rows===0 && t[1][5]===520, "★別の端末から小さい面積が来ても、広いほうを残す（"+t[1][5]+"）");
r=G.call({kind:"typing", cls:"3", num:"7", rows:[{course:"=HACK()", shape:"daichi", area:1},{course:"c3", shape:"なぞ", area:1},{course:"c3", shape:"ziggurat", area:99999, played:9, bars:bars(999), runs:1, god:41.26}]});
t=G.dump("タイピング");
ok(r.rows===1 && t.length===4 && t[3][5]===1000 && t[3][6]===5 && t[3][7]===100 && t[3][18]===41.3, "形のおかしい行は入れない・数は上限で止める "+JSON.stringify(t[3]));
r=G.call({kind:"typing", cls:"", num:"7", rows:[{course:"c1", shape:"daichi", area:1}]});
ok(r.result==="error", "学年が無ければ断る");
G.call({kind:"typing", cls:"2", num:"7", rows:[{course:"c1", shape:"daichi", area:111, played:1, bars:bars(11), runs:1}]});

console.log("— タイピング：ゴッド最速は速いほうを残す（jigaku-37〜） —");
{ const T=(o)=>G.call({kind:"typing", cls:"1", num:"5", rows:[Object.assign({course:"c1", shape:"ziggurat", played:5, bars:bars(90), runs:3},o)]});
  const godOf=()=>{ const l=G.call({action:"overview", cls:"1"}).list.find(x=>String(x.num)==="5"); return l.typing.c1; };
  T({area:900, god:30.5}); ok(godOf().god===30.5, "はじめの最速が入る "+JSON.stringify(godOf()));
  T({area:950, god:40});   ok(godOf().god===30.5 && godOf().area===950, "面積が上の別端末がおそい最速でも、前の速いほうが残る "+JSON.stringify(godOf()));
  T({area:960, god:""});   ok(godOf().god===30.5 && godOf().area===960, "空が来ても数字が残る "+JSON.stringify(godOf()));
  T({area:100, god:20.2}); ok(godOf().god===20.2 && godOf().area===960, "面積が小さくて残す行でも、速い最速だけは入る "+JSON.stringify(godOf()));
  T({area:100, god:25});   ok(godOf().god===20.2, "面積が小さく最速もおそいなら何も変わらない");
  T({area:970, god:12.3}); ok(godOf().god===12.3 && godOf().area===970, "速くなれば入れかわる");
}

console.log("— 生徒のようす：学年ごと・番号ごと・名前なし —");
G.call({kind:"summary", cls:"3", num:"7", name:"テスト 太郎", w_all:812, w_katsuyo:120, m_best:78, m_done:5, e_full:4.6, e_full_n:3, e_full_pass:2});
G.call({kind:"summary", cls:"3", num:"12", name:"テスト 花子", w_all:40});
G.call({kind:"summary", cls:"2", num:"7", name:"べつの学年", w_all:999});
const now=Date.now();
G.call({kind:"kaiwa", cls:"3", num:"7", rows:[
  {t:now-3600000, mode:"bamen", theme:"道案内", level:"L2", res:"", n:6, w:48, qs:2, lines:["a"]},
  {t:now-7200000, mode:"bamen", theme:"買い物", level:"L1", res:"", n:5, w:30, qs:1, lines:["a"]},
  {t:now-20*86400000, mode:"debate", theme:"x", level:"", res:"勝ち", n:8, w:100, qs:3, why:1, bec:2, lines:["a"]}]});
G.call({kind:"kaiwa", cls:"3", num:"7", rows:[{t:now-3600000, mode:"bamen", theme:"道案内", level:"L2", res:"", n:6, w:48, qs:2, lines:["a"]}]});   // 送りなおし
const d=(n)=>{ const x=new Date(now+9*3600000-n*86400000); return x.toISOString().slice(0,10); };
G.call({kind:"daylog", cls:"3", num:"12", sid:"s1", rows:[{d:d(1), app:"words", q:30, ok:20, nw:5},{d:d(10), app:"words", q:50, ok:40, nw:9}]});
r=G.call({action:"overview", kind:"admin", cls:"3"});
ok(r.result==="ok" && r.ver==="jigaku-38" && r.list.length===2, "3年の2人だけ返る "+JSON.stringify(r.list.map(x=>x.num)));
ok(!/テスト|太郎|花子/.test(JSON.stringify(r)), "★名前は返さない");
const a=r.list.find(x=>x.num==="7"), b=r.list.find(x=>x.num==="12");
ok(a.sum.w_all===812 && a.sum.m_best===78 && a.sum.e_full===4.6 && a.sum.e_full_n===3, "成績まとめの数 "+JSON.stringify(a.sum));
ok(a.kaiwa.n===3 && a.kaiwa.w===178 && a.kaiwa.modes.bamen===2 && a.kaiwa.modes.debate===1 && a.kaiwa.bamen.L2===1 && a.kaiwa.bamen.L1===1, "AI会話：回数・語数・場面の段（送りなおしは1回）"+JSON.stringify(a.kaiwa));
ok(a.talk7===78, "この7日の会話の語数（20日前は入れない）："+a.talk7);
ok(a.typing.c1.area===520 && a.typing.c1.shape==="tou" && a.typing.c3.shape==="ziggurat" && a.typing.c1.bars.length===10, "タイピング：コースごと "+JSON.stringify(a.typing.c1));
ok(b.study7===30 && b.last>=d(1), "日々の記録：この7日の問題数 "+b.study7+"／さいごの日 "+b.last);
ok(b.kaiwa.n===0 && Object.keys(b.typing).length===0, "やっていないものは 0 と空");
r=G.call({action:"overview", kind:"admin", cls:""});
ok(r.result==="error", "学年が無ければ断る");
const before=JSON.stringify(G.sheets().map(n=>G.dump(n)));
G.call({action:"overview", kind:"admin", cls:"3"});
ok(before===JSON.stringify(G.sheets().map(n=>G.dump(n))), "★読むだけ（どのタブも変わらない）");

console.log(`\n${fail?"✗":"✓"} overview: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
