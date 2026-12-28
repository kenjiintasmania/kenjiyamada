/* engine.js ─ 模擬テスト描画＆採点エンジン
   data/*.js が定義する EXAM オブジェクトを描画し、自動採点する。
   ＜問題タイプ＞
     mcq        : 記号選択（ア〜エ など）単一正解
     mcqMulti   : 記号選択（複数正解：2つ選べ 等）
     fill       : 英単語・英文の空所補充（テキスト入力・表記ゆれ吸収）
     bankpick   : 共通の選択肢（ア〜カ等）から選ぶ
     wordorder  : 並べかえ（語群を見て英文を入力）
     en         : 英作文（模範解答を表示し自己採点／語数ヒント）
     jp         : 日本語記述（模範解答を表示し自己採点）
*/
(function(){
'use strict';

/* ---------- 正規化 ---------- */
/* 全角で打っても半角と同じものとして見る（自学の4レーンと同じ扱い。模試だけ取り残されていた）。
   IME が全角英数のままだと、中身が合っていても fill が必ず✕になっていた。 */
function zenhan(s){
  return String(s==null?"":s)
    .replace(/[！-～]/g,function(c){ return String.fromCharCode(c.charCodeAt(0)-65248); })
    .replace(/　/g," ");
}
function normSpell(s){
  return zenhan(s).toLowerCase().trim()
    .replace(/[.,!?;:"'’“”]/g,"")
    .replace(/[-_/]/g," ")
    .replace(/\s+/g," ").trim();
}
function countWords(s){
  const t=(s||"").trim(); if(!t) return 0;
  return t.replace(/\s+/g," ").split(" ").length;
}
const KATA = ["ア","イ","ウ","エ","オ","カ","キ","ク"];
/* 並べかえ：answer(完成文)の中での出現位置で words を正しい順に並べる（複数語トークン対応）。
   ★ answer に同じ語が2回出る文（to 不定詞の to など）では、カッコの外の to を先に拾って
     しまい、順番を取りちがえる。そういう設問はデータ側に order:[...] を持たせて、
     そちらを正解とする（slotsOf と同じ「データが勝つ」流儀）。 */
function orderTokens(words, answer){
  const aw = normSpell(answer).split(" ");
  function pos(tok){
    const tw = normSpell(tok).split(" ");
    for(let i=0;i+tw.length<=aw.length;i++){
      let m=true; for(let j=0;j<tw.length;j++){ if(aw[i+j]!==tw[j]){m=false;break;} }
      if(m) return i;
    }
    return 999;
  }
  return words.slice().map((w,idx)=>({w,idx,p:pos(w)}))
    .sort((a,b)=> (a.p-b.p)||(a.idx-b.idx)).map(o=>o.w);
}

/* ---------- 状態 ---------- */
let ITEMS = [];   // 採点対象 {item, pt, kind, get:()=>state, mark:(state)=>void}
let EXAM = null;

/* ---------- 描画 ---------- */
function el(tag, cls, html){
  const e=document.createElement(tag);
  if(cls) e.className=cls;
  if(html!=null) e.innerHTML=html;
  return e;
}

function render(exam, mount){
  EXAM = exam; ITEMS = [];
  mount.innerHTML = "";
  let lastHc = null;
  exam.sections.forEach(sec=>{
    mount.appendChild(renderSection(sec));
    /* 入試型：大問の終わりに「解き方チェック」（assets/howcheck.js）。採点・記録にはかかわらない */
    if(exam.howCheck && window.HowCheck){ const b = window.HowCheck.block(exam, sec); if(b){ mount.appendChild(b); lastHc = b; } }
  });
  /* 最後の解き方チェックの下に「学びの教科書」への入口を1つ */
  if(lastHc && window.HowCheck.entry) lastHc.appendChild(window.HowCheck.entry());
  computeTotal();
}

/* 大問6 等のコース選択：選んだコースだけを集計・採点 */
function selCourse(secNo){
  const r=document.querySelector('input[name="course_'+secNo+'"]:checked');
  return r ? +r.value : 0;
}
function isActive(o){ return o.course===undefined || o.course===selCourse(o.secNo); }
function computeTotal(){
  const total = ITEMS.filter(isActive).reduce((a,o)=>a+o.pt,0);
  EXAM._total = total;
  const tEl = document.getElementById("totalpts");
  if(tEl) tEl.textContent = total;
}
function pushItem(o, ctx){
  o.course = ctx ? ctx.course : undefined;
  o.secNo  = ctx ? ctx.secNo  : undefined;
  ITEMS.push(o);
}

function renderSection(sec){
  const box = el("section","oimon");
  const head = el("div","head");
  head.appendChild(el("div","no", String(sec.no)));
  head.appendChild(el("div","ttl", sec.title));
  box.appendChild(head);
  if(sec.lead) box.appendChild(el("div","lead", sec.lead));

  if(sec.courses){              // 大問6：X/Yコース選択
    const pick = el("div","course-pick");
    sec.courses.forEach((c,i)=>{
      const id="course_"+sec.no+"_"+i;
      const lab=el("label",null,
        `<input type="radio" name="course_${sec.no}" value="${i}" ${i===0?"checked":""}> ${c.name}`);
      pick.appendChild(lab);
    });
    box.appendChild(pick);
    const boxes=[];
    sec.courses.forEach((c,i)=>{
      const cb=el("div","coursebox"+(i===0?"":" dim"));
      if(c.intro) cb.appendChild(el("div","lead", c.intro));
      c.items.forEach(it=> cb.appendChild(renderItem(it, {course:i, secNo:sec.no})));
      boxes.push(cb); box.appendChild(cb);
    });
    pick.querySelectorAll("input").forEach(r=> r.addEventListener("change",()=>{
      const v=+pick.querySelector("input:checked").value;
      boxes.forEach((b,i)=> b.classList.toggle("dim", i!==v));
      computeTotal();
    }));
    box._courseName = "course_"+sec.no;
    return box;
  }

  // 読解大問（本文あり・リスニングでない）は、本文をまとめて左に固定し設問を右に置く2カラム。
  // 本文と設問が別グループに分かれていても、まとめて横並びにする。
  const groups = sec.groups||[];
  const hasPassage = groups.some(g=>g.passage);
  const isListening = groups.some(g=>g.script);
  if(hasPassage && !isListening){
    const cols  = el("div","read-cols");
    const pcol  = el("div","passage-col");
    const inner = el("div","passage-inner");
    const qcol  = el("div","q-col");
    groups.forEach(g=>{
      if(g.intro)     inner.appendChild(el("div","lead", g.intro));
      if(g.sceneNote) inner.appendChild(el("div","scene", g.sceneNote));
      if(g.flyer)     inner.appendChild(el("div","flyer", g.flyer));
      if(g.passage)   inner.appendChild(el("div","passage"+(g.passageEn?" en":""), g.passage));
      if(g.note)      inner.appendChild(el("div","note", g.note));
      (g.items||[]).forEach(it=> qcol.appendChild(renderItem(it,{})));
    });
    pcol.appendChild(inner);
    cols.appendChild(pcol); cols.appendChild(qcol);
    box.classList.add("has-passage");
    box.appendChild(cols);
    return box;
  }

  groups.forEach(g=> box.appendChild(renderGroup(g)));
  return box;
}

function renderGroup(g){
  const wrap = el("div","group");
  if(g.intro) wrap.appendChild(el("div","lead", g.intro));
  // 放送文（リスニング・シミュレーション）：最初は隠して「スクリプト」で開く
  if(g.script){
    const t=el("div","script-toggle");
    const btn=el("button","ghost","▶ 放送文を読む（リスニング）");
    const pas=el("div","passage"); pas.style.display="none";
    // 自分でスクリプトを読む代わりに、ブラウザの読み上げで「聞く」練習もできる案内
    pas.innerHTML = '<div class="note">🔊 音声で聞きたいとき：右クリックからリーディングモード▶US English1を選択▶再生</div>' + g.script;
    btn.addEventListener("click",()=>{
      const open = pas.style.display==="none";
      pas.style.display = open?"block":"none";
      btn.textContent = open?"▼ 放送文をとじる":"▶ 放送文を読む（リスニング）";
    });
    t.appendChild(btn); wrap.appendChild(t); wrap.appendChild(pas);
  }
  if(g.sceneNote) wrap.appendChild(el("div","scene", g.sceneNote));
  // 本文（読解・対話）がある大問は、本文をピン留めした2カラム（スマホは本文を上部固定）
  if(g.passage){
    wrap.classList.add("has-passage");
    const cols  = el("div","read-cols");
    const pcol  = el("div","passage-col");
    const inner = el("div","passage-inner");
    if(g.flyer) inner.appendChild(el("div","flyer", g.flyer));
    inner.appendChild(el("div","passage"+(g.passageEn?" en":""), g.passage));
    if(g.note)  inner.appendChild(el("div","note", g.note));
    pcol.appendChild(inner);
    const qcol = el("div","q-col");
    (g.items||[]).forEach(it=> qcol.appendChild(renderItem(it,{})));
    cols.appendChild(pcol); cols.appendChild(qcol);
    wrap.appendChild(cols);
    return wrap;
  }
  if(g.flyer)   wrap.appendChild(el("div","flyer", g.flyer));
  if(g.note)    wrap.appendChild(el("div","note", g.note));
  (g.items||[]).forEach(it=> wrap.appendChild(renderItem(it,{})));
  return wrap;
}

/* ---------- 解き方の吹き出し（入試型）----------
   設問に how:{no,text} があるときだけ、「解き方」ボタンをつける。押すと設問の真上に吹き出しが開く。
   はじめは閉じている。開くのは一度に1つだけ（別の吹き出しを開くと前のものは閉じる）。
   開いた回数は記録しない（採点・日ごとの控え・送信にはかかわらない）。how の無い模試は何も変わらない。 */
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮";
function howStyle(){
  if(document.getElementById("how-style")) return;
  const st=document.createElement("style"); st.id="how-style";
  st.textContent =
    ".how-bar{display:flex;justify-content:flex-end;margin:-2px 0 4px}"+
    ".how-btn{font:inherit;font-size:12.5px;font-weight:bold;padding:3px 11px;border-radius:999px;cursor:pointer;"+
      "border:1.5px solid #f0c36a;background:#fff8e6;color:#8a5a00}"+
    ".how-btn[aria-expanded=true]{background:#f0c36a;color:#4a3000}"+
    ".how-bubble{position:relative;margin:2px 0 14px;padding:9px 12px 9px 12px;border:2px solid #f0c36a;border-radius:14px;"+
      "background:#fffdf3;font-size:14px;line-height:1.7;color:#3b3020}"+
    ".how-bubble:after{content:'';position:absolute;left:26px;bottom:-11px;border:10px solid transparent;border-bottom:0;border-top-color:#f0c36a}"+
    ".how-bubble:before{content:'';position:absolute;left:28px;bottom:-7px;border:8px solid transparent;border-bottom:0;border-top-color:#fffdf3;z-index:1}"+
    ".how-no{font-weight:bold;color:#b06d00;margin-right:6px}";
  document.head.appendChild(st);
}
function addHow(q, how){
  const text = (typeof how==="string") ? how : (how && how.text);
  if(!text) return;
  howStyle();
  const bar=el("div","how-bar");
  const btn=el("button","how-btn","解き方"); btn.type="button"; btn.setAttribute("aria-expanded","false");
  const no = (how && how.no) ? (CIRCLED[how.no-1]||how.no) : "";
  const bub=el("div","how-bubble",(no?`<span class="how-no">${no}</span>`:"")+text); bub.style.display="none";
  btn.addEventListener("click",()=>{
    const open = bub.style.display==="none";
    document.querySelectorAll(".how-bubble").forEach(b=>{ b.style.display="none"; });
    document.querySelectorAll(".how-btn").forEach(b=>{ b.setAttribute("aria-expanded","false"); b.textContent="解き方"; });
    if(open){ bub.style.display="block"; btn.setAttribute("aria-expanded","true"); btn.textContent="解き方をとじる"; }
  });
  bar.appendChild(btn);
  q.insertBefore(bub, q.firstChild);
  q.insertBefore(bar, q.firstChild);
}
function renderItem(it, ctx){
  const q = renderItemCore(it, ctx);
  if(it.how) addHow(q, it.how);
  return q;
}
function renderItemCore(it, ctx){
  const q = el("div","q");
  const pt = it.pt||2;
  const stem = (it.label?`<span class="label">${it.label}</span>`:"") + (it.stem||"");

  if(it.type==="mcq" || it.type==="mcqMulti"){
    q.appendChild(el("div","stem", stem));
    const ul=el("ul","choices"+(it.cols2?" cols2":""));
    const name="m_"+(ITEMS.length)+"_"+Math.random().toString(36).slice(2,7);
    it.choices.forEach((c,i)=>{
      const li=el("li","choice");
      const input=`<input type="${it.type==="mcqMulti"?"checkbox":"radio"}" name="${name}" value="${i}">`;
      li.innerHTML=`${input}<span class="mk">${KATA[i]}</span><span class="tx">${c}</span>`;
      li.addEventListener("click",e=>{ if(e.target.tagName!=="INPUT"){const inp=li.querySelector("input"); inp.checked=it.type==="mcqMulti"?!inp.checked:true;}});
      ul.appendChild(li);
    });
    q.appendChild(ul);
    q.appendChild(resultBox());
    const ans = Array.isArray(it.answer)?it.answer:[it.answer];
    pushItem({pt, el:q, kind:"auto", grade:()=>{
      const chosen=[...ul.querySelectorAll("input:checked")].map(i=>+i.value);
      ul.querySelectorAll(".choice").forEach((li,i)=>{
        li.classList.remove("correct","wrong","miss");
        if(ans.includes(i)&&chosen.includes(i)) li.classList.add("correct");
        else if(!ans.includes(i)&&chosen.includes(i)) li.classList.add("wrong");
        else if(ans.includes(i)&&!chosen.includes(i)) li.classList.add("miss");
      });
      const ok = chosen.length===ans.length && ans.every(a=>chosen.includes(a));
      showRes(q, ok, ok?null:`正解：${ans.map(a=>KATA[a]).join("・")}`);
      return ok?pt:0;
    }}, ctx);
    return q;
  }

  if(it.type==="fill"){
    const inline = `<input class="${it.inlineWidth?'inline-ans':'ans'}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">`;
    q.appendChild(el("div","stem", stem+" "+(it.hint?`<span class="hintword">（${it.hint}）</span>`:"")));
    const w=el("div"); w.innerHTML=inline; const inp=w.querySelector("input");
    q.appendChild(w);
    q.appendChild(resultBox());
    const answers=(it.answers||[]).map(normSpell);
    pushItem({pt, el:q, kind:"auto", grade:()=>{
      const ok = answers.includes(normSpell(inp.value)) && inp.value.trim()!=="";
      showRes(q, ok, ok?null:`正解：<span class="en">${it.answers[0]}</span>`);
      return ok?pt:0;
    }}, ctx);
    return q;
  }

  if(it.type==="bankpick"){
    q.appendChild(el("div","stem", stem));
    const ul=el("ul","choices");
    const name="b_"+(ITEMS.length)+"_"+Math.random().toString(36).slice(2,7);
    it.bank.forEach((b,i)=>{
      const li=el("li","choice");
      li.innerHTML=`<input type="radio" name="${name}" value="${i}"><span class="mk">${KATA[i]}</span><span class="tx">${b}</span>`;
      li.addEventListener("click",e=>{ if(e.target.tagName!=="INPUT"){ li.querySelector("input").checked=true; }});
      ul.appendChild(li);
    });
    q.appendChild(ul);
    q.appendChild(resultBox());
    pushItem({pt, el:q, kind:"auto", grade:()=>{
      const sel=ul.querySelector("input:checked");
      const v=sel?+sel.value:-1;
      ul.querySelectorAll(".choice").forEach((li,i)=>{
        li.classList.remove("correct","wrong");
        if(i===it.answer) li.classList.add("correct");
        else if(i===v) li.classList.add("wrong");
      });
      const ok=v===it.answer;
      showRes(q, ok, ok?null:`正解：${KATA[it.answer]}　${it.bank[it.answer].replace(/<[^>]+>/g,"")}`);
      return ok?pt:0;
    }}, ctx);
    return q;
  }

  if(it.type==="wordorder"){
    q.appendChild(el("div","stem", stem));
    q.appendChild(el("div","note","下の"+it.words.length+"個の語（句）を正しい順にタップしよう（カッコの外の語はそのまま）。もう一度タップで取り消し。"));
    const correct = (it.order && it.order.length===it.words.length) ? it.order.slice()
                                                                    : orderTokens(it.words, it.answer);
    const build=el("div","wo-build");
    const bank=el("div","wo-bank");
    let seq=[];
    /* ★語群は正解順のまま並べない。データが答えの順で words を書いていると、
       生徒には答えが左から右に見えてしまう（2026-09-29 の査読で発覚）。
       毎回ちがう並びだと開きなおすたびに変わって混乱するので、語群の中身から決まる
       固定の並びにする（同じ問題ならいつも同じ並び）。 */
    const bankOrder=(()=>{ let h=0; const key=it.words.join("|");
      for(let i=0;i<key.length;i++) h=(h*31+key.charCodeAt(i))>>>0;
      const idx=it.words.map((_,i)=>i);
      for(let i=idx.length-1;i>0;i--){ h=(h*1103515245+12345)>>>0; const j=h%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
      /* ★まぜた結果が答えの順（または答えの順が3語以上つづく並び）なら、まぜなおす。
         データの words が正解順でなくても、まぜた結果がたまたま正解順になることがあった
         （2026-11-16 の総点検）。「catch / the first / train / to」のような、ほぼ答えの並びも出さない。 */
      const used=[], posInCorrect=it.words.map(w=>{ const k=correct.findIndex((c,ci)=>c===w && !used[ci]); if(k>=0) used[k]=true; return k; });
      const badRun=(a)=>{ let run=1,mx=1; for(let k=1;k<a.length;k++){ run=(posInCorrect[a[k]]===posInCorrect[a[k-1]]+1)?run+1:1; if(run>mx) mx=run; } return mx>=Math.min(3,a.length); };
      let tries=0;
      while(idx.length>1 && badRun(idx) && tries<30){
        for(let i=idx.length-1;i>0;i--){ h=(h*1103515245+12345)>>>0; const j=h%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
        tries++;
      }
      if(idx.length>1 && idx.map(i=>it.words[i]).join("|")===correct.join("|")){ idx.push(idx.shift()); }
      return idx; })();
    function draw(){
      build.innerHTML=""; bank.innerHTML="";
      if(seq.length===0) build.appendChild(el("span","wo-empty","ここに語がならびます →"));
      seq.forEach((wi,pos)=>{
        const c=el("button","wo-chip in"); c.type="button"; c.innerHTML='<span class="en">'+it.words[wi]+'</span>';
        c.addEventListener("click",()=>{ seq.splice(pos,1); draw(); });
        build.appendChild(c);
      });
      bankOrder.forEach((wi)=>{ const wd=it.words[wi];
        if(seq.indexOf(wi)>=0) return;
        const c=el("button","wo-chip"); c.type="button"; c.innerHTML='<span class="en">'+wd+'</span>';
        c.addEventListener("click",()=>{ seq.push(wi); draw(); });
        bank.appendChild(c);
      });
    }
    draw();
    q.appendChild(build); q.appendChild(bank);
    q.appendChild(resultBox());
    pushItem({pt, el:q, kind:"auto", grade:()=>{
      const built = seq.map(wi=> normSpell(it.words[wi])).join(" ");
      const want  = correct.map(w=> normSpell(w)).join(" ");
      const ok = seq.length===it.words.length && built===want;
      build.querySelectorAll(".wo-chip").forEach(c=> c.classList.add(ok?"ok":"ng"));
      showRes(q, ok, ok?null:`正解（順番）：<span class="en">${correct.join(" ")}</span>`);
      return ok?pt:0;
    }}, ctx);
    return q;
  }

  if(it.type==="en" || it.type==="jp"){
    const hint = it.minWords?`<span class="hintword">（${it.minWords}語以上）</span>`:(it.hint?`<span class="hintword">（${it.hint}）</span>`:"");
    q.appendChild(el("div","stem", stem+" "+hint));
    const w=el("div"); w.innerHTML=`<textarea class="ans" rows="2" spellcheck="false"></textarea>`;
    const ta=w.querySelector("textarea"); q.appendChild(w);
    const wc=el("div","hintword"); if(it.type==="en"){ ta.addEventListener("input",()=> wc.textContent="語数：" + countWords(ta.value)); q.appendChild(wc); }
    const res=el("div","result");
    res.innerHTML = `<div class="model"><span class="lab">模範解答（例）</span><br><span class="${it.type==='en'?'en':''}">${it.model}</span></div>`+
      `<div class="selfcheck">自己採点：`+
      `<label><input type="radio" name="self_${ITEMS.length}" value="1"> できた（＋${pt}点）</label>`+
      `<label><input type="radio" name="self_${ITEMS.length}" value="0" checked> まだ</label>`+
      (it.tip?`<span class="hintword">${it.tip}</span>`:"")+`</div>`;
    q.appendChild(res);
    pushItem({pt, el:q, kind:"self", grade:()=>{
      q.classList.add("done");
      const sel=res.querySelector('input[name^="self_"]:checked');
      return (sel && sel.value==="1")?pt:0;
    }}, ctx);
    return q;
  }

  q.appendChild(el("div","stem", stem+" <i>(未対応の問題タイプ)</i>"));
  return q;
}

function resultBox(){ return el("div","result"); }
function showRes(q, ok, msg){
  q.classList.add("done");
  const r=q.querySelector(".result");
  r.innerHTML = ok
    ? `<span class="mark ok">○</span>`
    : `<span class="mark ng">✕</span> <span style="color:var(--ng)">${msg||""}</span>`;
}

/* ---------- 採点 ---------- */
function gradeAll(where){
  let score=0;
  computeTotal();
  let _dlQ=0, _dlOk=0;
  ITEMS.forEach(o=>{ if(isActive(o)){ const g=o.grade(); score += g; _dlQ++; if(g>0) _dlOk++; } });
  const total=EXAM._total;
  /* 日ごとの控え（assets/daylog.js）。問題数と正解数は、このページで最初に採点したときだけ数える
     （まちがいを直して採点しなおすたびに足すと、やった量が水増しになる）。
     nw＝これまでの最高点からの伸び（単元テストは最高点を持たないので 0）。 */
  try{ if(window.DayLog && EXAM.id){
    let prevBest=0; if(!EXAM.unit){ try{ prevBest=((JSON.parse(localStorage.getItem("mogi_best_v1")||"{}")[EXAM.id])||{}).best||0; }catch(e){} }
    const first=!window.__dlGraded; window.__dlGraded=true;
    window.DayLog.add(EXAM.unit?"unit":"mogi", { q:first?_dlQ:0, ok:first?_dlOk:0, nw:(EXAM.unit?0:Math.max(0,score-prevBest)) });
  } }catch(e){}
  const pct= total? score/total : 0;
  if(window.MockExam){ window.MockExam.last={score:score, total:total, pct:pct, id:EXAM.id}; }
  try{ if(EXAM.id && !EXAM.unit){ const k="mogi_best_v1", o=JSON.parse(localStorage.getItem(k)||"{}");
    const prev=o[EXAM.id]||{best:0};
    o[EXAM.id]={title:EXAM.title||EXAM.id, best:Math.max(prev.best||0,score), last:score, total:total, ts:Date.now()};
    localStorage.setItem(k,JSON.stringify(o)); } }catch(e){}
  let msg="まだまだ！まちがいを直してもう一度。";
  if(pct>=1) msg="満点！パーフェクト！🎉";
  else if(pct>=0.9) msg="すごい！あと少しで満点！";
  else if(pct>=0.7) msg="いい調子！赤いところを見直そう。";
  else if(pct>=0.5) msg="半分こえた。解説を読んで復習しよう。";
  // 自己採点(en/jp)問題が実際に含まれる試験だけ注記を出す（現行の模試は全問自動採点＝表示されない）
  if(ITEMS.some(o=>isActive(o) && o.kind==="self")) msg += "（英作文・記述は自己採点です）";
  document.querySelectorAll(".scorebar").forEach(bar=>{
    bar.classList.remove("hide");
    const t=bar.querySelector(".big"); if(t) t.textContent = score+" / "+total;
    const m=bar.querySelector(".msg"); if(m) m.textContent = msg;
  });
  // 採点したら一番上（点数バー）まで自動で戻る
  window.scrollTo({top:0,behavior:"smooth"});
}
function resetAll(){
  render(EXAM, document.getElementById("quiz"));
  document.querySelectorAll(".scorebar").forEach(b=> b.classList.add("hide"));
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ---------- 公開 ---------- */
window.MockExam = { render, gradeAll, resetAll };
})();
