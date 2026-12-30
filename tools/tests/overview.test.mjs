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
  const godOf=()=>{ const l=G.call({action:"overview", pin:"PIN", cls:"1"}).list.find(x=>String(x.num)==="5"); return l.typing.c1; };
  T({area:900, god:30.5}); ok(godOf().god===30.5, "はじめの最速が入る "+JSON.stringify(godOf()));
  T({area:950, god:40});   ok(godOf().god===30.5 && godOf().area===950, "面積が上の別端末がおそい最速でも、前の速いほうが残る "+JSON.stringify(godOf()));
  T({area:960, god:""});   ok(godOf().god===30.5 && godOf().area===960, "空が来ても数字が残る "+JSON.stringify(godOf()));
  T({area:100, god:20.2}); ok(godOf().god===20.2 && godOf().area===960, "面積が小さくて残す行でも、速い最速だけは入る "+JSON.stringify(godOf()));
  T({area:100, god:25});   ok(godOf().god===20.2, "面積が小さく最速もおそいなら何も変わらない");
  T({area:970, god:12.3}); ok(godOf().god===12.3 && godOf().area===970, "速くなれば入れかわる");
}

console.log("— タイピング：「＝ か V か」の3列（jigaku-40〜） —");
{ const T=(o)=>G.call({kind:"typing", cls:"1", num:"9", rows:[Object.assign({course:"c1", shape:"daichi", played:1, bars:bars(40), runs:2, area:80},o)]});
  const of=()=>{ const l=G.call({action:"overview", pin:"PIN", cls:"1"}).list.find(x=>String(x.num)==="9"); return l.typing.c1; };
  let q=T({}); ok(q.typing===1 && q.eqv===1 && of().eqv===null, "＝V が来ていなければ空のまま。返事に eqv:1 "+JSON.stringify(of()));
  const hd=G.dump("タイピング")[0];
  ok(hd.length===22 && hd[18]==="ゴッド最速(秒)" && hd[19]==="えらぶ(＝V)はやさ" && hd[21]==="えらぶ(＝V)回数", "見出しは右はしに3列足すだけ（ゴッド最速は19列目のまま）"+JSON.stringify(hd.slice(17)));
  T({eqv:{sp:60, ap:80, runs:1}});            ok(of().eqv.sp===60 && of().eqv.ap===80 && of().eqv.runs===1, "＝V が入る "+JSON.stringify(of().eqv));
  T({area:90});                               ok(of().area===90 && of().eqv && of().eqv.sp===60, "★＝V 無しで行を書きかえても、前の ＝V は残る "+JSON.stringify(of()));
  T({eqv:{sp:30, ap:50, runs:4}});            ok(of().eqv.sp===60 && of().eqv.ap===80 && of().eqv.runs===4, "点の合計が小さい組は入れない。回数は多いほう "+JSON.stringify(of().eqv));
  T({area:10, eqv:{sp:90, ap:100, runs:2}});  ok(of().area===90 && of().eqv.sp===90 && of().eqv.ap===100 && of().eqv.runs===4, "面積が小さくて残す行でも、＝V は広がれば入る "+JSON.stringify(of()));
  T({area:10, eqv:{sp:999, ap:-5, runs:"x"}});ok(of().eqv.sp===90 && of().eqv.ap===100, "おかしな数は 0〜100 に止めてからくらべる "+JSON.stringify(of().eqv));
  G.call({kind:"typing", cls:"1", num:"10", rows:[{course:"c1", shape:"none", area:0, played:0, bars:bars(0), runs:0, eqv:{sp:55, ap:60, runs:1}}]});
  const only=G.call({action:"overview", pin:"PIN", cls:"1"}).list.find(x=>String(x.num)==="10");
  ok(only && only.typing.c1.eqv.sp===55 && only.typing.c1.played===0, "＝V だけやった人の行も入る "+JSON.stringify(only&&only.typing.c1));
  const five=G.call({action:"overview", pin:"PIN", cls:"1"}).list.find(x=>String(x.num)==="5");
  ok(five.typing.c1.god===12.3 && five.typing.c1.eqv===null, "前からある行（ゴッド最速）はそのまま "+JSON.stringify(five.typing.c1));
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
r=G.call({action:"overview", pin:"PIN", kind:"admin", cls:"3"});
ok(r.result==="ok" && r.ver==="jigaku-49" && r.list.length===2, "3年の2人だけ返る "+JSON.stringify(r.list.map(x=>x.num)));
ok(!/テスト|太郎|花子/.test(JSON.stringify(r)), "★名前は返さない");
const a=r.list.find(x=>x.num==="7"), b=r.list.find(x=>x.num==="12");
ok(a.sum.w_all===812 && a.sum.m_best===78 && a.sum.e_full===4.6 && a.sum.e_full_n===3, "成績まとめの数 "+JSON.stringify(a.sum));
ok(a.kaiwa.n===3 && a.kaiwa.w===178 && a.kaiwa.modes.bamen===2 && a.kaiwa.modes.debate===1 && a.kaiwa.bamen.L2===1 && a.kaiwa.bamen.L1===1, "AI会話：回数・語数・場面の段（送りなおしは1回）"+JSON.stringify(a.kaiwa));
ok(a.talk7===78, "この7日の会話の語数（20日前は入れない）："+a.talk7);
ok(a.typing.c1.area===520 && a.typing.c1.shape==="tou" && a.typing.c3.shape==="ziggurat" && a.typing.c1.bars.length===10, "タイピング：コースごと "+JSON.stringify(a.typing.c1));
ok(b.study7===30 && b.last>=d(1), "日々の記録：この7日の問題数 "+b.study7+"／さいごの日 "+b.last);
ok(b.kaiwa.n===0 && Object.keys(b.typing).length===0, "やっていないものは 0 と空");
console.log("— 意見スピーチ・作文：1回＝1行。同じ回は足さない。ほかのタブに書かない（jigaku-41〜） —");
{ const row=(o)=>Object.assign({t:1798360000000, input:"type", topic:"学校に制服は必要か", sum:"制服は朝の時間を節約できるので必要だ。", claim:"We need school uniforms.",
    g:5, s:4, k:4, n:6, w:46, parts:"主張・理由・具体例・しめ", items:["[数字] 20 minutes","[自分の体験] I choosed clothes for 20 minutes last Sunday."],
    lines:["[A] I think we need school uniforms.","[B] I have two reason."]},o||{});
  const others=()=>JSON.stringify(G.sheets().filter(n=>n!=="意見スピーチ・作文").map(n=>[n,G.dump(n)]));
  const b4=others();
  let q=G.call({kind:"iken", cls:"3", num:"7", rows:[row()]});
  ok(q.result==="ok" && q.rows===1 && JSON.stringify(q.got)==='["1798360000000"]', "1行入って、記録IDが got で返る "+JSON.stringify(q));
  let s=G.dump("意見スピーチ・作文");
  ok(s.length===2 && s[0].join("|")==="日時|学年|番号|入れ方|お題|主張の要約|文法|構造|主張|文の数|英語の語数|構造の内わけ|具体の内わけ|主張の文|自分の文|記録ID|受信日時", "見出し17列 "+JSON.stringify(s[0]));
  ok(s[1][1]===3 && s[1][2]===7 && s[1][3]==="打つ" && s[1][4]==="学校に制服は必要か" && s[1][5]==="制服は朝の時間を節約できるので必要だ。" && s[1][6]===5 && s[1][7]===4 && s[1][8]===4 && s[1][9]===6 && s[1][10]===46, "数は、そのまま入る "+JSON.stringify(s[1].slice(1,11)));
  ok(s[1][11]==="主張・理由・具体例・しめ" && /20 minutes\n\[自分の体験\]/.test(s[1][12]) && s[1][13]==="We need school uniforms." && s[1][14]==="1. [A] I think we need school uniforms.\n2. [B] I have two reason." && s[1][15]==="'1798360000000", "内わけと自分の文 "+JSON.stringify(s[1].slice(11,16)));
  q=G.call({kind:"iken", cls:"3", num:"7", rows:[row(), row({t:1798360100000, input:"voice", g:1.5, s:2, k:0, n:3, w:10})]});
  s=G.dump("意見スピーチ・作文");
  ok(q.rows===1 && q.got.length===2 && s.length===3 && s[2][3]==="声" && s[2][6]===1.5, "同じ回は足さず、新しい回だけ足す。声は「声」、0.5 きざみも入る "+JSON.stringify(q));
  q=G.call({kind:"iken", cls:"3", num:"8", rows:[row()]});
  ok(q.rows===1 && G.dump("意見スピーチ・作文").length===4, "別の人の同じ記録IDは、別の行");
  q=G.call({kind:"iken", cls:"3", num:"7", rows:[row({t:1798360200000, input:"なぞ"}), row({t:"", input:"type"}), row({t:1798360300000, topic:"=HACK()", sum:"+1", g:999, s:9, k:-1, lines:["=X()"]})]});
  s=G.dump("意見スピーチ・作文");
  ok(q.rows===1 && s.length===5 && s[4][4]==="'=HACK()" && s[4][5]==="'+1" && s[4][6]==="" && s[4][7]==="" && s[4][8]==="" && s[4][14]==="1. =X()", "形のおかしい行は入れない。式は文字にする。はみ出た数は空にする "+JSON.stringify(s[4].slice(3,9)));
  ok(G.call({kind:"iken", cls:"", num:"7", rows:[row()]}).result==="error", "学年が無ければ断る");
  q=G.call({kind:"iken", cls:"3", num:"7", rows:[]});
  ok(q.result==="ok" && q.rows===0 && q.got.length===0, "空で来たら、何もしない");
  ok(b4===others(), "★ほかのタブは、どれも変わらない");
}

console.log("— 読み物の本だな：1人・1冊で1行。空いているらんにだけ入れる。ほかのタブに書かない（jigaku-42〜） —");
{ const Y="読み物";
  const bk=(o)=>Object.assign({id:"7-1", grade:"7級", vol:1, title:"Kakitaro 1: The Persimmon Boy", words:139, ja:"オオカミが本を読むのがおもしろかった", jaAt:1798370000000, en:"", enAt:0, enWords:0}, o||{});
  const others=()=>JSON.stringify(G.sheets().filter(n=>n!==Y).map(n=>[n,G.dump(n)]));
  const b4=others();
  let q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk()]});
  ok(q.result==="ok" && q.rows===1 && q.yomimono===1 && JSON.stringify(q.got)==='["7-1:ja"]', "日本語だけの本が1行入って、got で返る "+JSON.stringify(q));
  let s=G.dump(Y);
  ok(s.length===2 && s[0].slice(0,13).join("|")==="更新日時|学年|番号|級|巻|題|本文の語数|日本語の感想|日本語の日時|英語の感想|英語の日時|英語の語数|読破", "前からある見出し13列は、場所も名前もそのまま "+JSON.stringify(s[0]));
  ok(s[0].length===19 && s[0].slice(13).join("|")==="耳でつかめた数|耳の問題数|耳で聞いた回数|耳：はじめて最後まで|耳：いちばん新しい回|耳が先" && s[1].slice(13).join("")==="" && q.ears===1, "耳の6列は右はし（jigaku-43〜）。耳の数が無い本は空のまま "+JSON.stringify(s[0].slice(13)));
  ok(s[1][1]===3 && s[1][2]===7 && s[1][3]==="7級" && s[1][4]===1 && s[1][5]==="Kakitaro 1: The Persimmon Boy" && s[1][6]===139 && s[1][7]==="オオカミが本を読むのがおもしろかった"
     && s[1][8] instanceof Date && s[1][8].getTime()===1798370000000 && s[1][9]==="" && s[1][10]==="" && s[1][11]==="" && s[1][12]==="", "中身は、そのまま入る。英語のらんは空 "+JSON.stringify(s[1]));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk()]});
  ok(q.rows===0 && JSON.stringify(q.got)==='["7-1:ja"]' && G.dump(Y).length===2, "同じものがもう一度来ても、足さない "+JSON.stringify(q));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk({ja:"書きかえようとする別の感想", jaAt:1798379999999, en:"The wolf likes books.", enAt:1798371000000, enWords:4})]});
  s=G.dump(Y);
  ok(q.rows===1 && JSON.stringify(q.got)==='["7-1:ja","7-1:en"]' && s.length===2 && s[1][7]==="オオカミが本を読むのがおもしろかった" && s[1][8].getTime()===1798370000000
     && s[1][9]==="The wolf likes books." && s[1][10].getTime()===1798371000000 && s[1][11]===4 && s[1][12]==="✓", "★英語は同じ行の空いているらんへ。入っている日本語は書きかえない。読破の印がつく "+JSON.stringify(s[1].slice(7)));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk({ja:"x", en:"y z w"})]});
  ok(q.rows===0 && JSON.stringify(G.dump(Y))===JSON.stringify(s), "両方入った行は、もう変わらない");
  // まとめて届く（受け側が新しくなる前に読んだぶん）。英語が先の本、別の級、準1級と1級。
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[
    bk(),
    bk({id:"7-2", vol:2, title:"Kakitaro 2", words:129, ja:"", jaAt:0, en:"The dango was bad.", enAt:1798372000000, enWords:4}),
    bk({id:"p2p-1", grade:"x", title:"Cat Moon 1", words:498, ja:"トラではなくネコだった", jaAt:1798373000000, en:"He became a small cat.", enAt:1798373100000, enWords:5}),
    bk({id:"p1-1", title:"The Office of Original Stories", words:867}),
    bk({id:"1-1", title:"Endings Mended", words:927})]});
  s=G.dump(Y);
  ok(q.rows===4 && s.length===6 && JSON.stringify(q.got)==='["7-1:ja","7-1:en","7-2:en","p2p-1:ja","p2p-1:en","p1-1:ja","1-1:ja"]', "まとめて来たら、新しい本だけ足す "+JSON.stringify(q));
  ok(s[2][3]==="7級" && s[2][4]===2 && s[2][7]==="" && s[2][8]==="" && s[2][9]==="The dango was bad." && s[2][12]==="" && s[3][3]==="準2級プラス" && s[3][12]==="✓" && s[4][3]==="準1級" && s[5][3]==="1級", "英語が先の本は日本語のらんが空。級の名前は受け側が付ける "+JSON.stringify(s.slice(2).map(x=>[x[3],x[4],x[12]])));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk({id:"7-2", vol:2, ja:"だんごがまずくておこったのがおもしろい", jaAt:1798374000000})]});
  s=G.dump(Y);
  ok(q.rows===1 && s.length===6 && s[2][7]==="だんごがまずくておこったのがおもしろい" && s[2][9]==="The dango was bad." && s[2][12]==="✓" && JSON.stringify(q.got)==='["7-2:ja","7-2:en"]', "あとから日本語が届いたら、同じ行に入る "+JSON.stringify(s[2].slice(7)));
  q=G.call({kind:"yomimono", cls:"3", num:"8", rows:[bk()]});
  ok(q.rows===1 && G.dump(Y).length===7, "別の人の同じ本は、別の行");
  q=G.call({kind:"yomimono", cls:"3", num:"9", rows:[bk({id:"8-1"}), bk({id:"7-4"}), bk({id:"p1-2"}), bk({id:"=X()"}), bk({ja:"", en:""}), bk({id:"6-1"}), bk({id:"6-1", ja:"2回め"}),
    bk({id:"5-1", title:"=HACK()", words:99999, ja:"+1 おもしろい", en:"=SUM(A1) is fun", enAt:"なぞ", enWords:-3})]});
  s=G.dump(Y);
  ok(q.rows===2 && s.length===9 && JSON.stringify(q.got)==='["6-1:ja","5-1:ja","5-1:en"]', "形のおかしい行・空の行・同じ本の2つめは入れない "+JSON.stringify(q));
  ok(s[8][5]==="'=HACK()" && s[8][6]==="" && s[8][7]==="'+1 おもしろい" && s[8][9]==="'=SUM(A1) is fun" && s[8][10] instanceof Date && s[8][11]==="", "式は文字にする。はみ出た数は空にする。日時がおかしければ受信の時刻 "+JSON.stringify(s[8].slice(5)));
  // 耳から読む（2択）の数（jigaku-43〜）。同じ行の右はしの6列だけを見る。
  const ear=(o)=>Object.assign({id:"7-1", title:"Kakitaro 1: The Persimmon Boy", words:139, ja:"", jaAt:0, en:"", enAt:0, enWords:0, mn:9, mq:13, mc:1, mAt:1798380000000, mLa:1798380000000, mf:0}, o||{});
  const row1=JSON.stringify(G.dump(Y)[1].slice(1,13));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear()]});
  s=G.dump(Y);
  ok(q.rows===1 && q.ears===1 && JSON.stringify(q.got)==='["7-1:ja","7-1:en","7-1:ear"]' && s.length===9 && JSON.stringify(s[1].slice(1,13))===row1
     && s[1][13]===9 && s[1][14]===13 && s[1][15]===1 && s[1][16].getTime()===1798380000000 && s[1][17].getTime()===1798380000000 && s[1][18]==="", "★耳の数は、感想の入っている行の右へ。感想の12列は1字も変わらない "+JSON.stringify(s[1].slice(13)));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear()]});
  ok(q.rows===0 && JSON.stringify(G.dump(Y))===JSON.stringify(s), "同じ数がもう一度来ても、何も変えない");
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({mn:5, mc:2, mAt:1798370000000, mLa:1798381000000, mf:1})]});
  s=G.dump(Y);
  ok(q.rows===1 && s[1][13]===9 && s[1][15]===2 && s[1][16].getTime()===1798380000000 && s[1][17].getTime()===1798381000000 && s[1][18]==="", "★少ない数が来ても へらない。回数と新しい回だけ進む。はじめての時刻と「耳が先」は書きかえない "+JSON.stringify(s[1].slice(13)));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({mn:13, mc:3, mLa:1798382000000})]});
  ok(G.dump(Y)[1][13]===13 && G.dump(Y)[1][15]===3, "多い数が来たら、ふえる");
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({mn:14, mq:20, mc:4, mLa:1798383000000})]});
  s=G.dump(Y);
  ok(s[1][13]===13 && s[1][14]===13 && s[1][15]===4, "問題数が変わったときは、割合の高いほうを残す（13/13 ＞ 14/20） "+JSON.stringify(s[1].slice(13,16)));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({id:"4-1", title:"Run, Melon! 1", words:300, mn:20, mq:20, mc:1, mf:1})]});
  s=G.dump(Y);
  ok(q.rows===1 && s.length===10 && JSON.stringify(q.got)==='["4-1:ear"]' && s[9][3]==="4級" && s[9][7]==="" && s[9][9]==="" && s[9][12]==="" && s[9][13]===20 && s[9][18]==="✓", "耳だけの本は、感想のらんが空の新しい行。耳が先の印 "+JSON.stringify(s[9].slice(12)));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk({id:"4-1", title:"Run, Melon! 1", words:300, ja:"メロンが走るのがおもしろい", jaAt:1798384000000})]});
  s=G.dump(Y);
  ok(q.rows===1 && s.length===10 && s[9][7]==="メロンが走るのがおもしろい" && s[9][13]===20 && JSON.stringify(q.got)==='["4-1:ja","4-1:ear"]', "あとから感想が届いたら、同じ行に入る。耳の数はそのまま");
  const b6=JSON.stringify(G.dump(Y));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({id:"3-1", mn:30, mq:20}), ear({id:"3-2", mn:-1}), ear({id:"3-3", mq:0}), ear({id:"5-2", mq:999}), ear({id:"5-3", mn:"=1+1", mq:"x"}), ear({id:"6-2", mn:2.5})]});
  ok(q.rows===0 && q.got.length===0 && JSON.stringify(G.dump(Y))===b6, "形のおかしい耳の数（数が問題数より多い・負・0問・大きすぎ・式・小数）は、入れない "+JSON.stringify(q));
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[ear({id:"2-1", mc:"なぞ", mAt:"なぞ", mLa:5})]});
  s=G.dump(Y);
  ok(q.rows===1 && s[10][15]===1 && s[10][16] instanceof Date && s[10][17] instanceof Date && s[10][17].getTime()>=s[10][16].getTime(), "回数や時刻がおかしければ、1回・受信の時刻にする "+JSON.stringify(s[10].slice(13)));
  ok(b4===others(), "★耳の数を入れても、ほかのタブは、どれも変わらない");
  ok(G.call({kind:"yomimono", cls:"", num:"7", rows:[bk()]}).result==="error", "学年が無ければ断る");
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[]});
  ok(q.result==="ok" && q.rows===0 && q.yomimono===1 && q.got.length===0, "空で来たら、何もしない");
  const b5=JSON.stringify(G.dump(Y)); G.setBusy(true);
  q=G.call({kind:"yomimono", cls:"3", num:"7", rows:[bk({id:"4-1"})]}); G.setBusy(false);
  ok(q.result==="busy" && b5===JSON.stringify(G.dump(Y)), "混んでいるときは書かずに busy を返す");
  ok(b4===others(), "★ほかのタブは、どれも変わらない");
}

r=G.call({action:"overview", pin:"PIN", kind:"admin", cls:""});
ok(r.result==="error", "学年が無ければ断る");
const before=JSON.stringify(G.sheets().map(n=>G.dump(n)));
G.call({action:"overview", pin:"PIN", kind:"admin", cls:"3"});
ok(before===JSON.stringify(G.sheets().map(n=>G.dump(n))), "★読むだけ（どのタブも変わらない）");

console.log(`\n${fail?"✗":"✓"} overview: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
