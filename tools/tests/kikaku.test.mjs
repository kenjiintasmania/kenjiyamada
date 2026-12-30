/* tools/tests/kikaku.test.mjs ─ STEAM探求の「企画書」を Node 上で動かして確かめる（2026-12-28）。
   ① tane/core.js の企画書の段（1文のつなぎ方・案を足す・生徒が自分でおす段階の記録・AIに貼る文）
   ② score_gas.gs の受け口（kind:"kikaku"。企画書と、段階の日付）と、先生ページ用の読み出し（action:"kikaku"）
   ③ tane/send.js（古い受け側には送らない・届いたものだけ送信ずみ・前の人の企画書は送らない）
   ④ 発表案の段（2026-12-28）：中間発表案（全員がスピーチ）と最終発表案。core.js の組み方、受け口のタブ「発表案」（jigaku-46〜）、
      send.js の二段の版（45 のうちは日付だけ、46 から中身）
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

console.log("— 企画書の段：案は足すだけ。のこすのは、生徒が実際にやったことの日時だけ（GOは記録しない） —");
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
  ok(C.kkMark({sessions:[]},"start",5)===false, "案が無いうちは、活動開始を記録できない");
  r=C.kkAdd(S,Object.assign({},f1,{who:"はじめて犬をかう小学生"}),1798430002000);
  ok(r.ok && r.draft.no===2 && S.kikaku.drafts[0].who==="犬をかっている人" && S.kikaku.drafts[1].who==="はじめて犬をかう小学生", "第2案を足しても、第1案は変わらない");
  ok(C.kkMark(S,"start",1798430003000)===true && S.kikaku.start.no===2 && S.kikaku.start.ts===1798430003000, "活動開始は、そのときの いちばん新しい案の番号といっしょにのこる");
  ok(C.kkMark(S,"start",1798439999000)===false && S.kikaku.start.ts===1798430003000, "一度のこした活動開始の日時は、変わらない");
  ok(!("go" in S.kikaku) && !("go" in C.kkOf(S)), "GOの記録は持たない");
  r=C.kkAdd(S,Object.assign({},f1,{how:"ポスターと動画"}),1798430004000);
  ok(r.ok && r.draft.no===3 && C.kkOf(S).start.no===2, "活動開始のあとに第3案を足しても、活動開始は第2案のまま");
  ok(C.kkMark(S,"mid",1798430005000)===true && C.kkMark(S,"mid",1798430009000)===false && S.kikaku.mid.ts===1798430005000, "中間発表案完成は、おした日時が1回だけのこる");
  ok(C.kkMark(S,"fin",1798430006000)===true && S.kikaku.fin.ts===1798430006000 && C.kkMark(S,"go",1)===false && C.kkMark(S,"tane",1)===false, "最終発表案完成ものこる。ほかの名前の記録は作れない");
  S.sessions.push({ts:1798420000000,topics:[]},{ts:1798410000000,topics:[]});
  ok(C.kkTaneTs(S)===1798410000000 && C.kkTaneTs({sessions:[]})===0 && C.kkTaneTs(null)===0, "種さがしの日＝ワードクラウドに、はじめて記録を入れた時刻（無ければ 0）");
  ok(C.kkStages(S).map(x=>x.label).join("|")==="種さがし|第1案提出|第2案提出|第3案提出|活動開始|中間発表案完成|最終発表案完成" && C.kkStages(S).every(x=>x.ts>0), "段階のならび（記録にあるものだけ・日時つき）");
  ok(C.kkStages({sessions:[{ts:1798410000000,topics:[]}]}).map(x=>x.label).join("|")==="種さがし" && C.kkStages({sessions:[]}).length===0, "記録の無い段階は、ならびに入らない");
  const lg=C.kkOf({kikaku:{drafts:S.kikaku.drafts,go:{no:1,ts:1798430003500}}});
  ok(lg.start && lg.start.no===1 && lg.start.ts===1798430003500 && lg.mid===null, "前の版の「GOをもらった」の記録は、活動開始として読む");
  ok(S.proj["犬"].toi.qs[0]==="なぜ犬はほえる？", "書いてあった問いは、消えない");
  ok(C.kkOf({kikaku:{drafts:[null,{ts:1,keys:["a"],who:"x"},{ts:5,keys:["a","b"],who:"w",what:"x",how:"y",quality:"z"}],go:{no:9,ts:7}}}).drafts.length===1
     && C.kkOf({kikaku:{drafts:"x",start:{no:1,ts:5}}}).start===null && C.kkOf({kikaku:{mid:{ts:"x"},fin:7}}).mid===null && C.kkOf(null).drafts.length===0, "形のこわれた記録は、読める分だけ読む");
  const t=C.kkText(S.kikaku.drafts[1]);
  ok(/^【企画書】第2案　\d+年\d+月\d+日\nキーワード：犬／気持ち\nひとことで：/.test(t) && /どれくらいのクオリティで：かい主がすぐためせる$/.test(t), "企画書の文字の形 "+t.split("\n")[0]);
  const p=C.kkPrompt(S.kikaku.drafts[1]);
  ok(p.indexOf(t.replace(/^【企画書】/,""))>0 && /企画書を、あなたが書きなおさない/.test(p) && /質問は1回に1つだけ/.test(p) && /点もつけない/.test(p) && /第3案/.test(p) && p.indexOf(C.SAFETY.replace(/\n$/,""))>0,
     "AIに貼る文：企画書が入り、書きなおさない・質問は1つ・点をつけない・安全の決まり");
  ok(!/タネ|地図|マインドマップ/.test(p), "AIに貼る文に、使わない呼び名が無い");
  const d=C.demoState(), k=C.kkOf(d), ch=C.kkChoices(C.summarize(d),d);
  ok(k.drafts.length===2 && k.start && k.start.no===2 && k.plans.mid.length===1 && k.mid && k.mid.ts===k.plans.mid[0].ts && k.fin===null && k.plans.fin.length===0,
     "見本の記録に、企画書が2案・活動開始・中間発表案が1回（最終発表案は、まだ無いので空）");
  ok(k.plans.mid[0].one===k.drafts[1].text && k.plans.mid[0].no===2 && !C.hpMissing(k.plans.mid[0]), "見本の中間発表案は、第2案をもとにしていて、送れる形");
  ok(k.form.who===k.drafts[1].who && k.form.keys.join("|")===k.drafts[1].keys.join("|"), "書きかけが空なら、らんには いちばん新しい案が入る");
  ok(C.kkOf({kikaku:{drafts:d.kikaku.drafts,form:{keys:[],who:"書きかけ",what:"",how:"",quality:""}}}).form.who==="書きかけ", "書きかけがあれば、それを出す");
  ok(k.hpForm.mid.did===k.plans.mid[0].did && k.hpForm.mid.rest===k.plans.mid[0].rest && k.hpForm.fin.result==="" && k.hpForm.fin.place==="",
     "発表案の書きかけが無ければ、らんには いちばん新しく送った発表案が入る（送っていない最終発表案は空）");
  { const d2=C.demoState(); d2.kikaku.hpForm={mid:{did:"書きかけ",found:"",rest:""}}; const k2=C.kkOf(d2);
    ok(k2.hpForm.mid.did==="書きかけ" && k2.hpForm.mid.found==="" && k2.plans.mid[0].did===k.plans.mid[0].did, "発表案の書きかけがあれば、それを出す（送った発表案は変わらない）"); }
  ok(ch.topics.some(x=>x.w==="アリの行列") && ch.words.length>0 && !ch.words.some(w=>ch.topics.some(t2=>t2.w===w.w)), "キーワードの候補＝話題と、自分が言った言葉（重ならない）");
}

console.log("— 発表案の段：中間発表案は全員がスピーチ。最終発表案は行き先でらんが変わる。送った日が「完成」 —");
{
  const f1={keys:["犬","気持ち"],who:"犬をかっている人",what:"犬がほえる理由のまとめ",how:"ポスター",quality:"かい主がすぐためせる"};
  const MID={goal:"make",did:"近所の犬10ぴきを見た",found:"知らない人が来るとほえる",rest:"かい主に話を聞く",lang:"en"};
  const P0=1798440000000;
  const S={sessions:[]};
  ok(C.hpAdd(S,"mid",MID,P0).why==="draft" && !S.kikaku, "企画書が無いうちは、発表案を送れない（記録も変えない）");
  C.kkAdd(S,f1,1798430000000); C.kkMark(S,"start",1798430003000);
  ok(C.hpAdd(S,"mid",Object.assign({},MID,{goal:""}),P0).why==="goal" && C.hpAdd(S,"mid",Object.assign({},MID,{found:" "}),P0).why==="found"
     && C.hpAdd(S,"mid",Object.assign({},MID,{lang:"both"}),P0).why==="lang" && C.kkOf(S).plans.mid.length===0 && C.kkOf(S).mid===null, "行き先・らん・発表の言葉がそろわないと送れない（足りない所を言う）");
  let r=C.hpAdd(S,"mid",MID,P0);
  ok(r.ok && r.plan.ver===1 && r.plan.no===1 && r.plan.one===C.kkJoin(f1) && S.kikaku.plans.mid.length===1 && S.kikaku.mid.ts===P0, "中間発表案を送ると、送った日が「中間発表案完成」になる。もとは企画書の最新の案");
  ok(C.hpAdd(S,"mid",MID,P0+1000).why==="same" && S.kikaku.plans.mid.length===1, "同じ中身は、2回目にしない");
  C.kkAdd(S,Object.assign({},f1,{who:"はじめて犬をかう小学生"}),1798441000000);
  r=C.hpAdd(S,"mid",Object.assign({},MID,{goal:"tell",rest:"スライド無しで伝わる言い方を考える"}),P0+5000);
  ok(r.ok && r.plan.ver===2 && r.plan.no===2 && r.plan.goal==="tell" && S.kikaku.plans.mid[0].goal==="make" && S.kikaku.plans.mid[0].rest===MID.rest && S.kikaku.mid.ts===P0,
     "直して送ると2回目が足される。1回目は変わらない。完成の日は、はじめて送った日のまま");
  const b=C.hpBones(S.kikaku.plans.mid[1]);
  ok(b.map(x=>x.h).join("|")==="はじめ|なか|おわり" && b[0].lines[0]===S.kikaku.drafts[1].text && b[0].lines[1]==="行き先：つたえる（スピーチ発表で伝える）"
     && b[1].lines.join("|")==="やったこと：近所の犬10ぴきを見た|分かったこと：知らない人が来るとほえる" && b[2].lines[0]==="のこり：スライド無しで伝わる言い方を考える", "骨組み：はじめ（企画書の1文と行き先）・なか（やったこと、分かったこと）・おわり（のこり）");
  ok(C.GOALS.map(g=>g.id+"="+g.name+"="+g.sub).join("|")==="make=つくる=3Dプリンタなどの形にして、地域に届ける|tell=つたえる=スピーチ発表で伝える|send=とどける=論文投稿で世界に届ける" && C.GOALS.every(g=>g.steps.length===5),
     "行き先3本の説明文は先生の言葉。名前と各5段はそのまま");
  ok(C.hpFields("fin","tell").map(x=>x.label).join("|")==="出る場|発表の言葉|中間発表から強くした所" && C.hpFields("fin","make").map(x=>x.label).join("|")==="結果|次にやる人へ"
     && C.hpFields("fin","send").map(x=>x.label).join("|")==="結果|次にやる人へ" && C.hpFields("mid","tell").map(x=>x.label).join("|")==="やったこと|分かったこと|のこり", "らん：最終発表案は、つたえる と つくる・とどける でちがう。中間発表案は全員同じ");
  ok(C.hpAdd(S,"fin",{goal:"tell",place:"市のスピーチ大会",lang:"",stronger:"数字で言う"},P0+9000).why==="lang" && C.hpAdd(S,"fin",{goal:"make",result:"ポスターができた",next:""},P0+9000).why==="next", "最終発表案も、らんがそろわないと送れない");
  r=C.hpAdd(S,"fin",{goal:"tell",place:"市のスピーチ大会",lang:"both",stronger:"ほえる場面を、言葉だけでうかぶようにした",result:"使わないらん"},P0+9000);
  ok(r.ok && r.plan.ver===1 && S.kikaku.fin.ts===P0+9000 && !("result" in r.plan) && r.plan.lang==="both", "最終発表案（つたえる）を送ると、送った日が「最終発表案完成」。使わないらんは入らない");
  ok(C.kkStages(S).map(x=>x.label+"="+x.ts).slice(-2).join("|")==="中間発表案完成="+P0+"|最終発表案完成="+(P0+9000), "段階のならびに、送った日が出る");
  const again=C.kkOf(JSON.parse(JSON.stringify(S)));
  ok(again.plans.mid.length===2 && again.plans.fin.length===1 && again.mid.ts===P0 && again.plans.mid[1].ver===2 && again.hpForm.mid.rest==="スライド無しで伝わる言い方を考える", "端末に保存して読みなおしても、同じ形で読める");
  /* 前の版の「できた」ボタンでおしてあった日付は、消さずにそのまま読む */
  const OLD={sessions:[]}; C.kkAdd(OLD,f1,1798430000000); C.kkMark(OLD,"start",1798430003000); C.kkMark(OLD,"mid",1798431000000);
  ok(C.kkOf(OLD).mid.ts===1798431000000 && C.kkOf(OLD).plans.mid.length===0, "前の版でおした「中間発表案完成」の日付は、中身が無くてもそのまま読む");
  r=C.hpAdd(OLD,"mid",MID,P0);
  ok(r.ok && OLD.kikaku.mid.ts===1798431000000 && OLD.kikaku.plans.mid[0].ts===P0, "そのあとで中身を送っても、前におした日付は変わらない");
  ok(C.kkOf({kikaku:{drafts:OLD.kikaku.drafts,plans:{mid:[null,{ts:5,goal:"make"},{ts:P0,goal:"make",no:1,did:"a",found:"b",rest:"c",lang:"en"},{ts:"x"}],fin:"x"}}}).plans.mid.length===1, "形のこわれた発表案は、読める分だけ読む");
  { const F={sessions:[]}; C.kkAdd(F,f1,1798430000000); let n=0; for(let i=0;i<14;i++) if(C.hpAdd(F,"mid",Object.assign({},MID,{rest:"のこり"+i}),P0+i*1000).ok) n++;
    ok(n===C.RULES.hpMax && C.hpAdd(F,"mid",Object.assign({},MID,{rest:"もう1回"}),P0+99000).why==="full", "送りなおしは上限（"+C.RULES.hpMax+"回）まで"); }
  ok(C.speechMode({speech:{lang:"en"}})==="en" && C.speechMode({speech:{lang:"ja"}})==="ja" && C.speechMode({speech:{lang:"choose"}})==="choose" && C.speechMode({})==="en" && C.speechMode(null)==="en" && C.speechMode({speech:{lang:"xx"}})==="en",
     "発表の言葉の設定は en／ja／choose。読めないときは en");
  { const sch={}; new Function("window", readFileSync(new URL("../../assets/school.js", import.meta.url), "utf8"))(sch);
    ok(sch.SCHOOL && sch.SCHOOL.speech && sch.SCHOOL.speech.lang==="en" && C.speechMode(sch.SCHOOL)==="en", "いまの設定（assets/school.js の speech.lang）は英語"); }
  const pm=C.hpPrompt(S.kikaku.plans.mid[0]), pt=C.hpPrompt(S.kikaku.plans.mid[1]), pf=C.hpPrompt(S.kikaku.plans.fin[0]);
  ok(/聞く人の役/.test(pm) && /質問は1回に1つだけ/.test(pm) && /あなたが書きなおさない/.test(pm) && /答えやアイデアも出さない/.test(pm) && /点もつけない|点はつけない/.test(pm) && pm.indexOf(C.SAFETY.replace(/\n$/,""))>0
     && pm.indexOf("やったこと：近所の犬10ぴきを見た")>0 && /全員がスピーチ/.test(pm), "聞き手役のAIに貼る文：発表案が入り、質問は1つ・書きなおさない・答えや案を出さない・点をつけない・安全の決まり");
  ok(/成果そのものは、作った形/.test(pm) && !/言葉だけでも伝わる発表/.test(pm) && /言葉だけでも伝わる発表に挑戦したいです/.test(pt) && /無くても伝わるか/.test(pt) && /言葉だけでも伝わる発表に挑戦したい/.test(pf),
     "つたえるの人には、実物やスライドなしで伝わるかを聞く。つくるの人には、成果そのものは作った形、と書く");
  ok(![pm,pt,pf].some(x=>/楽、ではない|楽ではない|求められ|見せずに、言葉だけで発表します/.test(x)), "つたえるの文は、決まりのように言い切らない（2026-12-28 先生の直し）");
  ok(/英語の文や訳は、あなたが作らない/.test(pm) && /英語の文や訳は、あなたが作らない/.test(pf) && !/英語の文や訳/.test(C.hpPrompt(Object.assign({},S.kikaku.plans.mid[0],{lang:"ja"}))), "発表が英語のときだけ、「英語の文や訳は作らない」が入る");
  ok(![pm,pt,pf].some(x=>/タネ|地図|マインドマップ/.test(x)) && C.hpPrompt(null)==="" && C.hpPrompt({kind:"mid",goal:"make"})==="", "使わない呼び名が無い。送れない形の発表案からは、文を作らない");
}

console.log("— 受け口（kind:\"kikaku\"）：タブ「企画書」に、1つの案で1行。書きかえない。GOの列は無い —");
const G=loadGas(); G.realDates();
const D=(no,ts,o)=>Object.assign({no,ts,keys:["ゲーム","仕事"],who:"学区の小学生",what:"インタビュー報告",how:"公開授業",quality:"先生も助かる",text:"学区の小学生に向けて、…で出す。"},o||{});
const T0=1798340000000, T1=1798430000000, T2=1798433600000, T3=1798437200000, T4=1798440800000, T5=1798444400000;
const LOG="STEAM探求の記録";
{
  let r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1)], marks:{}});
  ok(r.result==="ok" && r.kikaku===1 && r.rows===1 && r.got.join()===String(T1) && JSON.stringify(r.marks)==="{}" && !("go" in r) && r.ver===undefined, "第1案が入る "+JSON.stringify(r));
  let t=G.dump("企画書");
  ok(t.length===2 && t[0].join("|")==="受信日時|学年|番号|案|書いた日時|キーワード|誰に向けて|どういう内容を|どんな手法で|どれくらいのクオリティで|ひとことで|案ID", "見出し12列（GOの列は無い） "+t[0].join("|"));
  ok(t[1][1]===2 && t[1][2]===7 && t[1][3]===1 && t[1][4] instanceof Date && t[1][4].getTime()===T1 && t[1][5]==="ゲーム／仕事" && t[1][6]==="学区の小学生" && t[1][11]===T1, "1行の中身 "+JSON.stringify(t[1]));
  ok(G.sheets().join("|")==="企画書", "段階の日付が来ないうちは、「"+LOG+"」タブを作らない");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1,{who:"書きかえたい"}),D(2,T2,{who:"学区の小学4年生"})]});
  t=G.dump("企画書");
  ok(r.rows===1 && r.got.length===2 && t.length===3 && t[1][6]==="学区の小学生" && t[2][3]===2 && t[2][6]==="学区の小学4年生", "同じ案は書きかえない・第2案は下に足す");

  console.log("— 受け口：タブ「"+LOG+"」に、1人で1行。空いているらんに日時を入れるだけ —");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], marks:{tane:T0, start:T3, startNo:2}});
  let L=G.dump(LOG);
  ok(r.result==="ok" && r.rows===0 && r.marks.tane===T0 && r.marks.start===T3 && r.marks.mid===0 && r.marks.fin===0, "種さがしと活動開始が入り、入っている時刻が返る "+JSON.stringify(r.marks));
  ok(L.length===2 && L[0].join("|")==="更新日時|学年|番号|種さがし|活動開始|活動開始のときの案|中間発表案完成|最終発表案完成", "見出し8列 "+L[0].join("|"));
  ok(L[1][1]===2 && L[1][2]===7 && L[1][3] instanceof Date && L[1][3].getTime()===T0 && L[1][4].getTime()===T3 && L[1][5]===2 && L[1][6]==="" && L[1][7]==="", "1人1行。記録の無い段階は空らん "+JSON.stringify(L[1]));
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], marks:{tane:T0+999000, start:T3+999000, startNo:1, mid:T4}});
  L=G.dump(LOG);
  ok(r.marks.tane===T0 && r.marks.start===T3 && r.marks.mid===T4 && L.length===2 && L[1][3].getTime()===T0 && L[1][4].getTime()===T3 && L[1][5]===2 && L[1][6].getTime()===T4 && L[1][7]==="", "入っている日時は書きかえない。空いていた中間発表案完成だけ入る");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], marks:{fin:T5}});
  L=G.dump(LOG);
  ok(r.marks.fin===T5 && L.length===2 && L[1][7].getTime()===T5, "最終発表案完成が、同じ行に入る");
  r=G.call({kind:"kikaku", cls:"2", num:"9", drafts:[], marks:{tane:T0+5}});
  L=G.dump(LOG);
  ok(r.marks.tane===T0+5 && r.marks.start===0 && L.length===3 && L[2][2]===9 && L[2][4]==="" && G.dump("企画書").length===3, "企画書の無い人も、種さがしの日だけで1行になる（企画書のタブには何も足さない）");
  r=G.call({kind:"kikaku", cls:"2", num:"10", drafts:[], marks:{tane:0, start:"x", mid:5, fin:9999999999999999, go:T3}});
  ok(r.result==="ok" && JSON.stringify(r.marks)==="{}" && G.dump(LOG).length===3, "形のおかしい時刻、知らない名前の記録は、受けとらない");
  r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], go:{no:2, ts:T3, dts:T2}});
  ok(r.result==="ok" && r.rows===0 && !("go" in r) && JSON.stringify(G.dump("企画書")[2]).indexOf(String(new Date(T3).toISOString()))<0 && G.dump("企画書")[0].length===12, "前の形の GO が来ても、どこにも入れない");

  r=G.call({kind:"kikaku", cls:"2", num:"8", drafts:[D(1,T1+5,{keys:["=HACK()","+1"],who:"=1+1",what:"@x",how:"-y",quality:"ふつう\nの行",text:"=SUM(A1)"}),D(2,0),D(0,T2+5),D(3,T3+5,{how:""}),D(1,"x")]});
  t=G.dump("企画書");
  ok(r.rows===1 && t.length===4 && t[3][5]==="'=HACK()／+1" && t[3][6]==="'=1+1" && t[3][7]==="'@x" && t[3][8]==="'-y" && t[3][9]==="ふつう の行" && t[3][10]==="'=SUM(A1)", "式になる文字は ' を付ける・形のおかしい案は入れない "+JSON.stringify(t[3]));
  ok(G.call({kind:"kikaku", cls:"", num:"7", drafts:[D(1,T1)]}).result==="error" && G.call({kind:"kikaku", cls:"2", num:"", marks:{tane:T0}}).result==="error", "学年か番号が無ければ断る");
  r=G.call({kind:"kikaku", cls:"2", num:"11"});
  ok(r.result==="ok" && r.rows===0 && G.dump("企画書").length===4 && G.dump(LOG).length===3, "送るものが無ければ、何もしない");
  G.setBusy(true); r=G.call({kind:"kikaku", cls:"2", num:"11", drafts:[D(1,T1+9)], marks:{tane:T0}}); G.setBusy(false);
  ok(r.result==="busy" && G.dump("企画書").length===4 && G.dump(LOG).length===3, "混んでいるときは busy（入れない）");
  G.call({kind:"kikaku", cls:"3", num:"1", drafts:[D(1,T1+11,{keys:["ゲーム","健康"]})]});
  ok(G.sheets().join("|")==="企画書|"+LOG, "作るタブは「企画書」と「"+LOG+"」だけ（ほかのタブにさわらない） "+G.sheets().join("|"));
}

console.log("— 先生ページ用の読み出し（action:\"kikaku\"）：読むだけ。学年ごと、番号ごと。記録にあるものだけ —");
{
  const before=JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG));
  let r=G.call({action:"kikaku", pin:"PIN", kind:"admin", cls:"2"});
  ok(r.result==="ok" && r.ver==="jigaku-48" && r.kikaku===1 && r.list.length===3 && r.list.map(x=>x.num).join()==="7,8,9", "2年の3人が番号順に返る "+JSON.stringify(r.list.map(x=>x.num)));
  const s7=r.list[0];
  ok(s7.drafts.length===2 && s7.drafts[0].no===1 && s7.drafts[1].no===2 && s7.drafts[1].ts===T2, "7番：第1案・第2案");
  ok(s7.tane===T0 && s7.start===T3 && s7.startNo===2 && s7.mid===T4 && s7.fin===T5, "7番：種さがし・活動開始（第2案のとき）・中間発表案完成・最終発表案完成の日時");
  ok(s7.drafts[0].keys.join("|")==="ゲーム|仕事" && s7.drafts[1].who==="学区の小学4年生" && s7.drafts[0].text.length>0, "企画書の中身が返る");
  ok(r.list[1].tane===0 && r.list[1].start===0 && r.list[1].mid===0 && r.list[1].fin===0 && r.list[1].drafts.length===1, "8番：企画書だけ。記録の無い段階は 0（画面では空らん）");
  ok(r.list[2].drafts.length===0 && r.list[2].tane===T0+5 && r.list[2].start===0, "9番：種さがしの日だけの人も返る");
  ok(!JSON.stringify(r).match(/name|氏名|なまえ/) && !JSON.stringify(r).match(/"go"/), "名前は返さない。GOも返さない");
  ok(r.list[1].drafts[0].who==="=1+1" && r.list[1].drafts[0].keys[0]==="=HACK()", "' を付けた文字は、外して返す");
  ok(JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG))===before && G.sheets().join("|")==="企画書|"+LOG, "読み出しは、どのタブにも書かない");
  ok(G.call({action:"kikaku", pin:"PIN", kind:"admin", cls:"1"}).list.length===0 && G.call({action:"kikaku", pin:"PIN", kind:"admin", cls:""}).result==="error", "記録の無い学年は空・学年が無ければ断る");
  const G0=loadGas();
  r=G0.call({action:"kikaku", pin:"PIN", kind:"admin", cls:"2"});
  ok(r.result==="ok" && r.list.length===0 && G0.sheets().length===0, "タブがまだ無くても、空で返す（タブを作らない）");
  const src=readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
  const old=loadGas({src:src.replace(/\n\s*if \(data\.action === "kikaku"\)[^\n]*/,"").replace(/\n\s*if \(data\.kind === "kikaku"\)[^\n]*/,"")});
  ok(/未知の kind/.test(old.call({action:"kikaku", pin:"PIN", kind:"admin", cls:"2"}).message||"") && /未知の kind/.test(old.call({kind:"kikaku", cls:"2", num:"7", drafts:[D(1,T1)]}).message||"") && old.sheets().length===0,
     "前の版の受け側は「未知の kind」で止まる（どのタブにも入らない）");
  ok(!/kikaku_approve|承認を返|ねり直しボタン/.test(src.replace(/承認を返す口も無い|承認や差しもどしを書きこむ口は無い/g,"")), "承認を返す受け口は無い");
  ok(!/GOの日時|GOをもらった/.test(src) && src.indexOf('"GO')<0, "受け側に、GOを記録する列も言葉も無い");
}

console.log("— 受け口：タブ「発表案」（jigaku-46〜）に、1回の発表案で1行。足すだけ。先生ページ用の読み出しにも出る —");
{
  const HP="発表案", P1=T4+1000, P2=T4+9000, P3=T5+1000;
  const PM=(ver,ts,o)=>Object.assign({kind:"mid",ver,ts,goal:"make",no:2,one:"学区の小学生に向けて、…で出す。",did:"10人に聞いた",found:"7人が見ていた",rest:"クイズを作る",lang:"en"},o||{});
  const keep=JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG));
  let r=G.call({kind:"kikaku", cls:"2", num:"7", drafts:[], plans:[PM(1,P1)]});
  let t=G.dump(HP);
  ok(r.result==="ok" && r.plans===1 && r.gotPlans.join()===String(P1) && r.rows===0 && t.length===2, "中間発表案が1行入る "+JSON.stringify(r));
  ok(t[0].join("|")==="受信日時|学年|番号|種類|回|送った日時|行き先|もとの企画書（案）|ひとことで|やったこと|分かったこと|のこり|発表の言葉|出る場|中間発表から強くした所|結果|次にやる人へ|案ID" && t[0].length===18, "見出し18列（点・評価・承認の列は無い） "+t[0].join("|"));
  ok(t[1][1]===2 && t[1][2]===7 && t[1][3]==="中間発表案" && t[1][4]===1 && t[1][5] instanceof Date && t[1][5].getTime()===P1 && t[1][6]==="つくる" && t[1][7]===2 && t[1][9]==="10人に聞いた" && t[1][12]==="英語" && t[1][13]==="" && t[1][15]==="" && t[1][17]===P1, "1行の中身。使わないらんは空らん "+JSON.stringify(t[1]));
  ok(JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG))===keep, "発表案だけの送信では、「企画書」「"+LOG+"」のタブは変わらない");
  r=G.call({kind:"kikaku", cls:"2", num:"7", plans:[PM(1,P1,{did:"書きかえたい"}),PM(2,P2,{goal:"tell",rest:"言葉だけで伝える"}),
    {kind:"fin",ver:1,ts:P3,goal:"tell",no:2,one:"学区の小学生に向けて、…で出す。",place:"市のスピーチ大会",lang:"both",stronger:"数字で言う",result:"入れないらん"}]});
  t=G.dump(HP);
  ok(r.gotPlans.length===3 && t.length===4 && t[1][9]==="10人に聞いた" && t[2][4]===2 && t[2][6]==="つたえる" && t[3][3]==="最終発表案" && t[3][12]==="英語と日本語" && t[3][13]==="市のスピーチ大会" && t[3][14]==="数字で言う" && t[3][15]==="" && t[3][9]==="",
     "同じ発表案は書きかえない。2回目と最終発表案は下に足す（つたえるの最終は、出る場・発表の言葉・強くした所）");
  r=G.call({kind:"kikaku", cls:"2", num:"8", plans:[{kind:"fin",ver:1,ts:P3+5,goal:"send",no:1,one:"=SUM(A1)",result:"=1+1",next:"+次の人へ"},
    PM(1,0), PM(0,P1+7), PM(1,P1+8,{goal:"x"}), PM(1,P1+9,{found:""}), PM(1,P1+10,{lang:"both"}), PM(1,P1+11,{one:""}), {kind:"go",ver:1,ts:P1+12,goal:"make",one:"x"},
    {kind:"fin",ver:1,ts:P1+13,goal:"tell",no:1,one:"x",place:"大会",lang:"",stronger:"y"}, {kind:"fin",ver:1,ts:P1+14,goal:"make",no:1,one:"x",result:"",next:"y"}]});
  t=G.dump(HP);
  ok(r.gotPlans.join()===String(P3+5) && t.length===5 && t[4][6]==="とどける" && t[4][8]==="'=SUM(A1)" && t[4][15]==="'=1+1" && t[4][16]==="'+次の人へ" && t[4][12]==="", "式になる文字は ' を付ける。形のおかしい発表案・らんのそろわない発表案は入れない "+JSON.stringify(r.gotPlans));
  G.setBusy(true); r=G.call({kind:"kikaku", cls:"2", num:"9", plans:[PM(1,P1+20)]}); G.setBusy(false);
  ok(r.result==="busy" && G.dump(HP).length===5, "混んでいるときは busy（入れない）");
  ok(G.sheets().join("|")==="企画書|"+LOG+"|"+HP, "作るタブは「企画書」「"+LOG+"」「"+HP+"」だけ（ほかのタブにさわらない） "+G.sheets().join("|"));
  const before=JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG))+JSON.stringify(G.dump(HP));
  r=G.call({action:"kikaku", pin:"PIN", kind:"admin", cls:"2"});
  const s7=r.list[0], s8=r.list[1];
  ok(r.ver==="jigaku-48" && s7.plans.length===3 && s7.plans.map(x=>x.kind+x.ver).join()==="mid1,mid2,fin1" && s7.plans[0].ts===P1 && s7.plans[0].goal==="make" && s7.plans[0].lang==="en" && s7.plans[0].did==="10人に聞いた"
     && s7.plans[1].goal==="tell" && s7.plans[2].lang==="both" && s7.plans[2].place==="市のスピーチ大会", "先生ページ用の読み出しに、7番の発表案が送った順に返る");
  ok(s8.plans.length===1 && s8.plans[0].one==="=SUM(A1)" && s8.plans[0].result==="=1+1" && r.list[2].plans.length===0 && s7.mid===T4 && s7.fin===T5, "' は外して返す。発表案の無い人は空。段階の日付は、シートに入っている日のまま");
  ok(!JSON.stringify(r).match(/name|氏名|なまえ|"go"|score|点数/) && JSON.stringify(G.dump("企画書"))+JSON.stringify(G.dump(LOG))+JSON.stringify(G.dump(HP))===before, "名前・GO・点は返さない。読み出しは、どのタブにも書かない");
  const src=readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
  ok(/var GAS_VERSION = "jigaku-48";/.test(src), "受け側の版は jigaku-48");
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
  const state=(n,st,tane)=>{ const S={sessions: tane ? [{ts:tane,topics:[]}] : []}; for(let i=0;i<n;i++) C.kkAdd(S,{keys:["犬","気持ち"],who:"人"+i,what:"まとめ",how:"ポスター",quality:"ためせる"},T1+i*1000); if(st) C.kkMark(S,"start",T3); return S; };
  const gas=loadGas();
  const live=(b)=>gas.call(b);
  const oldSrv=(b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-43"} : {result:"error", message:"未知の kind: "+b.kind, ver:"jigaku-43"};

  let d=device(live,{ls:{tane_v1:JSON.stringify(state(2)), mado_year:"2", mado_num:"０７"}});
  ok(d.S.status()==="yet", "送る前は yet");
  let v=await d.S.flush();
  ok(v==="ok" && d.calls.length===2 && d.calls[0].action==="policy" && d.calls[1].kind==="kikaku" && d.calls[1].num==="7" && d.calls[1].drafts.length===2 && JSON.stringify(d.calls[1].marks)==="{}" && !("go" in d.calls[1]), "版を聞いてから、2案をまとめて送る（番号は半角・頭の0なし。GOは送らない）");
  ok(d.S.status()==="ok" && gas.dump("企画書").length===3, "届いたら ok。シートに2行");
  v=await d.S.flush(); ok(v==="ok" && d.calls.length===2, "届いたあとは、もう送らない");
  d.set("tane_v1", state(3,true,T0)); v=await d.S.flush();
  ok(v==="ok" && d.calls.length===3 && d.calls[2].drafts.length===1 && d.calls[2].drafts[0].no===3 && d.calls[2].marks.start===T3 && d.calls[2].marks.startNo===3 && d.calls[2].marks.tane===T0 && !("mid" in d.calls[2].marks), "足した第3案と、種さがしの日・活動開始だけを送る（版はもう聞かない）");
  ok(gas.dump("企画書").length===4 && gas.dump(LOG).length===2 && gas.dump(LOG)[1][3].getTime()===T0 && gas.dump(LOG)[1][4].getTime()===T3 && gas.dump(LOG)[1][5]===3, "シートに第3案と、段階の日時");
  ok(!("name" in d.calls[2]) && Object.keys(d.calls[2]).sort().join()==="cls,drafts,kind,marks,num" && Object.keys(d.calls[2].marks).sort().join()==="start,startNo,tane", "送るのは 学年・番号・案・段階の日時 だけ（名前も、ワードクラウドの中身も送らない） "+Object.keys(d.calls[2]).join());
  v=await d.S.flush(); ok(v==="ok" && d.calls.length===3, "届いた日時は、もう送らない");
  { const S2=state(3,true,T0); C.kkMark(S2,"mid",T4); d.set("tane_v1", S2); v=await d.S.flush();
    ok(v==="ok" && d.calls.length===4 && d.calls[3].drafts.length===0 && Object.keys(d.calls[3].marks).join()==="mid" && gas.dump(LOG)[1][6].getTime()===T4, "あとからおした中間発表案完成だけを送る"); }

  d=device(live,{ls:{tane_v1:JSON.stringify({sessions:[{ts:T0+7,topics:[{title:"ひみつの話題",kind:"like",quotes:["ひみつの言葉"]}]}]}), mado_year:"2", mado_num:"12"}});
  v=await d.S.flush();
  ok(v==="ok" && d.calls.length===2 && d.calls[1].drafts.length===0 && d.calls[1].marks.tane===T0+7 && JSON.stringify(d.calls[1]).indexOf("ひみつ")<0, "企画書が無くても、種さがしの日だけは送る（話した中身は送らない）");
  ok(d.S.status()==="none" && gas.dump(LOG).some(x=>x[2]===12), "画面の表示は「企画書を送ると…」のまま。シートには1行");

  d=device(oldSrv,{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  v=await d.S.flush();
  ok(v==="old" && d.calls.length===1 && d.calls[0].action==="policy" && d.S.status()==="old", "受け側が jigaku-43 のうちは、企画書を1つも送らない");
  v=await d.S.flush(); ok(v==="old" && d.calls.length===1, "分かったばかりのうちは、聞きなおさない（10分おく）");

  d=device(live,{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2"}});
  ok(await d.S.flush()==="noid" && d.calls.length===0 && d.S.status()==="noid", "番号が無い端末は送らない");
  d=device(live,{ls:{mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="none" && d.calls.length===0, "記録が何も無ければ送らない");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-44"} : {result:"ok", kikaku:1, got:[T1], go:0},{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="old" && d.calls.length===1, "受け側が jigaku-44 でも送らない（45 から）");
  d=device(live,{trial:true, ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="trial" && d.calls.length===0, "実証モードでは送らない");
  d=device(live,{search:"?mihon=1", ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="mihon" && d.calls.length===0, "見本では送らない");
  d=device(()=>"down",{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="fail" && d.S.status()==="yet", "つながらないときは fail（送信ずみにしない）");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-45"} : {result:"busy"},{ls:{tane_v1:JSON.stringify(state(1)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="fail" && d.S.status()==="yet", "busy のときも送信ずみにしない");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-45"} : {result:"ok", kikaku:1, got:[], marks:{}},{ls:{tane_v1:JSON.stringify(state(1,true)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="part" && d.S.status()==="yet", "受け側が「入っている」と返さなかった案は、送信ずみにしない");
  d=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-45"} : {result:"ok", kikaku:1, got:[T1], marks:{start:0}},{ls:{tane_v1:JSON.stringify(state(1,true)), mado_year:"2", mado_num:"7"}});
  ok(await d.S.flush()==="part" && d.S.status()==="yet", "受け側が日時を返さなかった段階は、送信ずみにしない");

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
  { const g3=loadGas();
    const d3=device((b)=>g3.call(b),{ls:{tane_v1:JSON.stringify({sessions:[{ts:T0,topics:[]}]}), mado_year:"2", mado_num:"7"}});
    await d3.S.flush(); d3.set("mado_num","8");
    const n3=d3.calls.length;
    ok(d3.S.other() && await d3.S.flush()==="other" && d3.calls.length===n3 && g3.dump(LOG).length===2, "種さがしの日だけの端末でも、番号が変わったら送らない（前の人の日付を、いまの番号で送らない）"); }
  console.log("— tane/send.js：発表案。受け側が 45 のうちは日付だけ届き、中身は端末に残る。46 から中身が届く —");
  {
    const MID={goal:"make",did:"近所の犬10ぴきを見た",found:"知らない人が来るとほえる",rest:"かい主に話を聞く",lang:"en"};
    const withPlan=(fin)=>{ const S=state(2,true,T0); C.hpAdd(S,"mid",MID,T4); if(fin) C.hpAdd(S,"fin",{goal:"make",result:"ポスターができた",next:"字は大きく"},T5); return S; };
    const srcNow=readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
    /* jigaku-45 の受け側の模型：発表案（plans）を知らない。企画書と日付だけ入れる。 */
    const g45=loadGas({src:srcNow.replace(/var GAS_VERSION = "jigaku-\d+";/, 'var GAS_VERSION = "jigaku-45";')});
    const srv45=(b)=>{ const c=Object.assign({},b); delete c.plans; const r=g45.call(c); if(r && typeof r==="object"){ delete r.plans; delete r.gotPlans; } return r; };
    let d5=device(srv45,{ls:{tane_v1:JSON.stringify(withPlan(false)), mado_year:"2", mado_num:"7"}});
    let v5=await d5.S.flush();
    ok(v5==="old" && d5.calls.length===2 && !("plans" in d5.calls[1]) && d5.calls[1].marks.mid===T4 && d5.calls[1].drafts.length===2, "受け側が 45 のうちは、企画書と日付（中間発表案完成の日）だけを送り、発表案の中身は送らない "+v5);
    ok(g45.dump(LOG)[1][6].getTime()===T4 && g45.sheets().indexOf("発表案")<0 && d5.S.status()==="old" && JSON.parse(d5.store.tane_v1).kikaku.plans.mid.length===1, "シートには日付が入り、中身は端末に残る（様子は「準備ができたら届く」）");
    const n5=d5.calls.length; v5=await d5.S.flush();
    ok(v5==="old" && d5.calls.length===n5, "分かったばかりのうちは、聞きなおさない（10分おく）");
    /* 同じ端末：受け側が 46 になったあと（控えの10分を過ぎたことにする） */
    const g46=loadGas(); g46.call({kind:"kikaku", cls:"2", num:"7", drafts:d5.calls[1].drafts, marks:d5.calls[1].marks});
    const sent=JSON.parse(d5.store.tane_kikaku_sent_v1);
    let d6=device((b)=>g46.call(b),{ls:{tane_v1:d5.store.tane_v1, tane_kikaku_sent_v1:JSON.stringify(Object.assign({},sent,{at:0})), tane_kikaku_owner_v1:d5.store.tane_kikaku_owner_v1, mado_year:"2", mado_num:"7"}});
    let v6=await d6.S.flush();
    const last=d6.calls[d6.calls.length-1];
    ok(v6==="ok" && d6.calls[0].action==="policy" && last.kind==="kikaku" && last.plans.length===1 && last.drafts.length===0 && JSON.stringify(last.marks)==="{}" && d6.S.status()==="ok",
       "受け側が 46 になると、版を聞きなおして、残っていた発表案の中身だけを送る "+v6);
    ok(Object.keys(last.plans[0]).sort().join()==="did,found,goal,kind,lang,no,one,rest,ts,ver" && !("name" in last) && g46.dump("発表案").length===2 && g46.dump("発表案")[1][17]===T4, "送るのは 種類・回・送った時刻・行き先・もとの企画書・書いたらん だけ（名前は送らない）。シートに1行");
    const n6=d6.calls.length; v6=await d6.S.flush(); ok(v6==="ok" && d6.calls.length===n6, "届いた発表案は、もう送らない");
    d6.set("tane_v1", withPlan(true)); v6=await d6.S.flush();
    const l2=d6.calls[d6.calls.length-1];
    ok(v6==="ok" && l2.plans.length===1 && l2.plans[0].kind==="fin" && l2.marks.fin===T5 && Object.keys(l2.plans[0]).sort().join()==="goal,kind,next,no,one,result,ts,ver" && g46.dump("発表案").length===3 && g46.dump(LOG)[1][7].getTime()===T5,
       "あとから送った最終発表案と、その日付だけを送る");
    /* はじめから 46 の受け側 */
    const g7=loadGas();
    let d7=device((b)=>g7.call(b),{ls:{tane_v1:JSON.stringify(withPlan(true)), mado_year:"2", mado_num:"7"}});
    ok(await d7.S.flush()==="ok" && d7.calls.length===2 && d7.calls[1].plans.length===2 && d7.calls[1].drafts.length===2 && g7.dump("発表案").length===3 && g7.dump("企画書").length===3, "はじめから 46 なら、企画書・日付・発表案を1回でまとめて送る");
    d7=device((b)=> b.action==="policy" ? {result:"ok", ver:"jigaku-47"} : Object.assign(g7.call(Object.assign({},b,{plans:[]})),{gotPlans:[]}),{ls:{tane_v1:JSON.stringify(withPlan(false)), mado_year:"2", mado_num:"8"}});
    ok(await d7.S.flush()==="part" && d7.S.status()==="yet", "受け側が「入っている」と返さなかった発表案は、送信ずみにしない");
    d7=device((b)=>g7.call(b),{search:"?mihon=1", ls:{tane_v1:JSON.stringify(withPlan(true)), mado_year:"2", mado_num:"7"}});
    ok(await d7.S.flush()==="mihon" && d7.calls.length===0, "見本では、発表案も送らない");
    /* 前の版の「できた」ボタンでおした日付だけの端末：日付はこれまでどおり届く。中身は無いので、発表案は送らない */
    const SO=state(1,true,T0); C.kkMark(SO,"mid",T4);
    const g8=loadGas(); const d8=device((b)=>g8.call(b),{ls:{tane_v1:JSON.stringify(SO), mado_year:"2", mado_num:"9"}});
    ok(await d8.S.flush()==="ok" && !("plans" in d8.calls[1]) && d8.calls[1].marks.mid===T4 && g8.dump(LOG)[1][6].getTime()===T4 && g8.sheets().indexOf("発表案")<0, "前の版でおした日付だけの端末は、日付だけが届く（発表案のタブは作らない）");
  }
  d.S.forget(); ok(!("tane_kikaku_sent_v1" in d.store) && !("tane_kikaku_owner_v1" in d.store), "記録を消したときは、控えも消す");
}

console.log(fail ? `\n企画書: ${pass} OK / ${fail} NG` : `\n企画書: ${pass} OK`);
process.exit(fail ? 1 : 0);
