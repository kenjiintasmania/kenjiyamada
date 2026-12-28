// tools/check_exams.mjs ─ 模試データの自動採点＆構造チェック（CI/ローカル/自動スレ共通の品質ゲート）
// 使い方: npm install && npm run check     （または NODE_PATH=… node tools/check_exams.mjs）
// 役割:
//   1) 全模試データを実エンジンで「全問正解→100点」になるか採点（出題/採点の整合）
//   2) 設問の構造チェック（mcq/bankpickのanswer索引、wordorderの語＝answerトークン一致 等）
//   3) 単語データのサニティ（相対参照の訳「↑の複数」等・空訳・件数）
//   4) 答えバレ（リスニングの資料・設問文に答えがそのまま載っていないか）＋読解の選択肢のかたより
//      （正解だけ内容語がぜんぶ本文にある／正解だけがいちばん長い／正解の4語連続が本文にそのまま）
//   5) 答えの重複（県立入試スタイルの横断重複＋同じ学年の本どうしで fill／並べかえ／正解の選択肢が同じ）
//   ※ 4)5) の既存ファイルは据え置き（BIAS_GRANDFATHER）。新作から強制。
//   6) 並べかえの語群が答えの順で見えていないか（設問文の ［ a / b / c ］ と画面のチップ）。据え置きなし。
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const r = (p) => readFileSync(resolve(ROOT, p), 'utf8');

const EXAMS = ['chu2','chu2_a1','chu2_2','chu2_3','chu2_231','chu2_232','chu3_1','chu3_2','chu3_3','chu3_4','m332','mock332','c2u1','c2u2','c2u3','c3u1','c3u2','c3u3','c3u4','c3u5','c3u6','c3u7','c3u8','c3u9','c2u231','c2u232','c3u351','c3u352',
  'okayama1','okayama2','okayama3','okayama4','okayama5','okayama6','okayama7','okayama8','okayama9','okayama10','okayama_toku1','okayama_ippan1','okayama_toku2','okayama_toku3','okayama_ippan2','okayama_ippan3',
  'chu3_341','chu3_342','chu3_351','chu3_352',
  'fukuoka1','fukuoka2','fukuoka3','fukuoka4','fukuoka5','fukuoka6','fukuoka7','fukuoka8','fukuoka9','fukuoka10'];
/* 引数にIDを並べると、そのIDだけを（まだ EXAMS に登録していないファイルでも）検査する。
   例: node tools/check_exams.mjs fukuoka2 c3u5
   作問中に自分の1本だけを何度も回すため。横断重複は登録ずみの新作ぶんとも突き合わせる。
   単語・活用編の検査は飛ばす（そこは変えないので）。 */
const ONLY = process.argv.slice(2).filter(a => /^[a-z0-9_]+$/.test(a));
const RUN = ONLY.length ? ONLY : EXAMS;
const ENGINE = r('mogi/assets/engine.js');

let fails = 0;
const fail = (id, msg) => { fails++; console.log(`  ✗ [${id}] ${msg}`); };
const pass = (id, msg) => console.log(`  ✓ ${String(id).padEnd(7)} ${msg}`);

// engineと同じ正規化規則で正解を埋める
function normSpell(x){return (x||"").toLowerCase().trim().replace(/[.,!?;:"'’“”]/g,"").replace(/[-_/]/g," ").replace(/\s+/g," ").trim();}
function orderTokens(words, answer){
  const aw = normSpell(answer).split(" ");
  const pos = (t) => { const tw = normSpell(t).split(" ");
    for(let i=0;i+tw.length<=aw.length;i++){ let m=1; for(let j=0;j<tw.length;j++) if(aw[i+j]!==tw[j]){m=0;break;} if(m) return i; } return 999; };
  return words.map((w,i)=>({w,i,p:pos(w)})).sort((a,b)=>(a.p-b.p)||(a.i-b.i)).map(o=>o.w);
}
function itemsOf(EXAM){
  const items = [];
  EXAM.sections.forEach(s=>{
    if(s.courses) s.courses.forEach(c=>c.items.forEach(it=>items.push(it)));
    else (s.groups||[]).forEach(g=>(g.items||[]).forEach(it=>items.push(it)));
  });
  return items;
}

function structuralChecks(id, EXAM){
  itemsOf(EXAM).forEach((it,idx)=>{
    const w = `設問#${idx+1}(${it.type})`;
    if(it.type==='mcq' || it.type==='bankpick'){
      const arr = it.choices || it.bank || [];
      if(typeof it.answer!=='number' || it.answer<0 || it.answer>=arr.length) fail(id, `${w} answer索引が範囲外 (${it.answer}/${arr.length})`);
    } else if(it.type==='mcqMulti'){
      const arr = it.choices||[];
      (Array.isArray(it.answer)?it.answer:[]).forEach(a=>{ if(a<0||a>=arr.length) fail(id, `${w} answer索引が範囲外 (${a})`); });
    } else if(it.type==='fill'){
      if(!Array.isArray(it.answers) || !it.answers.length) fail(id, `${w} answers が空`);
      /* 日本語の長い記述は自動採点（完全一致）ではだれも○にならない（2026-11-19 先生指摘「自由記述はまず満点取れない」）。
         「〜が指す内容」は4択（mcq）で出す。漢字1字・短い語（7字まで）は可。 */
      else if(it.answers.some(a=>/[ぁ-んァ-ン一-龥]/.test(String(a)) && String(a).length>=8))
        fail(id, `${w} ${it.label||''} 日本語の長い記述は完全一致でしか正解にならない（4択にする）：${String(it.answers[0]).slice(0,30)}…`);
      /* 英文を自由に書かせる記述（4語以上）も同じ理由で不可（2026-11-19 先生指示「別解を見逃すなら並べかえが無難」）。
         本文・放送からの抜き出しは答えが1つに決まるので可。それ以外は並べかえ（wordorder）で出す。3語以上が対象（2026-11-19 に中3・福岡の33問も変更）。 */
      else if(/^[A-Za-z]/.test(String(it.answers[0])) && String(it.answers[0]).trim().split(/\s+/).length>=3
              && !/抜き出し|の語・|段落の語|中にある語/.test(stripHtml(it.stem||'')+' '+String(it.hint||'')))
        fail(id, `${w} ${it.label||''} 英文を自由に書かせる記述は別解を取りこぼす（並べかえにする）：${it.answers[0]}`);
    } else if(it.type==='wordorder'){
      // 並べかえ：各語が answer 内に見つかること（中2大問6の部分並べかえ＝語群がanswerの部分集合でもOK）
      const aw = normSpell(it.answer).split(" ");
      const posOf = (t) => { const tw=normSpell(t).split(" ");
        for(let i=0;i+tw.length<=aw.length;i++){ let m=1; for(let j=0;j<tw.length;j++) if(aw[i+j]!==tw[j]){m=0;break;} if(m) return i; } return -1; };
      it.words.forEach(word=>{ if(posOf(word)<0) fail(id, `${w} 並べかえ語「${word}」が answer に見つからない`); });
      // answer に同じ語が2回出ると、出現位置から順番を決められない（カッコの外の語を先に拾う）。
      // そういう設問は data 側に order:[...] を持たせて、正解の順番を明示すること。
      if(!it.order){
        const hits = (t) => { const tw=normSpell(t).split(" "); let n=0;
          for(let i=0;i+tw.length<=aw.length;i++){ let m=1; for(let j=0;j<tw.length;j++) if(aw[i+j]!==tw[j]){m=0;break;} if(m) n++; } return n; };
        const dup = it.words.filter(t=>hits(t)>1);
        if(dup.length) fail(id, `${w} 「${dup.join('／')}」が answer に2回出るので順番が決まらない（order:[...] を持たせること）`);
      }
      if(it.order){
        if(it.order.length!==it.words.length) fail(id, `${w} order の語数が words と合わない`);
        else if([...it.order].sort().join("|")!==[...it.words].sort().join("|")) fail(id, `${w} order と words の中身がちがう`);
      }
    }
  });
}

// リスニング「メモ」提示ルール（2026-07改訂）：メモは（　）穴埋め形式で提示し、
// fill の答えがメモ本文に書かれていてはならない（答えバレ禁止）。
// 既存ファイルは据え置き（先生指示「今あるぶんはOK」）→ GRANDFATHER に列挙。新作から強制。
const MEMO_GRANDFATHER = new Set(['chu2','chu2_2','chu2_3','chu2_a1','c2u1','c2u2','mock332','okayama6']);
function memoFormat(id, EXAM){
  if(MEMO_GRANDFATHER.has(id)) return;
  (EXAM.sections||[]).forEach(s=>{
    if(!(s.groups||[]).some(g=>g.script)) return;          // リスニング大問だけ対象
    (s.groups||[]).forEach(g=>{
      const pas = String(g.passage||'');
      if(!/メモ/.test(pas)) return;
      if(!/（\s*[あ-んア-ン①-⑩a-zA-Z]?\s*）|（　/.test(pas))
        fail(id, 'リスニングのメモが（　）穴埋め形式になっていない');
      (g.items||[]).forEach(it=>(it.answers||[]).forEach(a=>{
        if(a && pas.toLowerCase().includes(String(a).toLowerCase()))
          fail(id, `メモ本文に答え「${a}」が書かれている（答えバレ）`);
      }));
    });
  });
}

/* 答えバレ（2026-09-29 先生指示「リスニングの答えが資料にまるまる載ってるなどのミス」）。
   メモ以外の資料（passage/flyer）にも広げる：
   ① リスニング大問の資料に、fill の答えがそのまま書かれていない
   ② リスニング大問の資料に、mcq の正解の選択肢だけがそのまま書かれていない
      （表から選ぶ型＝全選択肢が資料にある のは設計どおりなので通す）
   ③ どの大問でも、設問文（stem）に fill の答えがそのまま書かれていない
   既存ファイルで引っかかったものは据え置き（LEAK_GRANDFATHER）。新作には足さないこと。 */
const LEAK_GRANDFATHER = new Set(['mock332','okayama6']);   // 完成メモ型（MEMO_GRANDFATHER と同じ据え置き）
function leakCheck(id, EXAM){
  if(LEAK_GRANDFATHER.has(id)) return;
  const strip = s => String(s==null?'':s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const norm  = s => strip(s).toLowerCase().replace(/[.,!?;:"'’“”]/g,'').replace(/\s+/g,' ').trim();
  const has = (hay, needle) => { const n=norm(needle); return n.length>=3 && norm(hay).includes(n); };
  (EXAM.sections||[]).forEach(sec=>{
    const listening = (sec.groups||[]).some(g=>g.script);
    (sec.groups||[]).forEach(g=>{
      // ⑤ 放送文の中で答えを <b> で目立たせない（画面に台本が出るので、太字＝答えバレ）
      if(g.script && /<b>/i.test(String(g.script))) fail(id, `大問${sec.no} 放送文（script）に <b> がある（答えが太字で見える）`);
      const material = String(g.passage||'') + ' ' + String(g.flyer||'');
      (g.items||[]).forEach(it=>{
        if(it.type==='fill'){
          /* ④ メモの空所（あ・い・う）の設問文は「（あ）」だけ。日本語訳や言いかえ（「（あ）金曜日」）を書くと
             放送を聞かなくても解ける（2026-10-05 先生指摘）。hint も「英語1語」「数字4けた」＋形の注だけ。 */
          if(listening && /^[あ-ん]$/.test(String(it.label||''))){
            if(!/^（[あ-ん]）$/.test(String(it.stem||'').trim()))
              fail(id, `大問${sec.no} ${it.label} リスニングのメモの設問文に答えの訳やヒントが書かれている（「（${it.label}）」だけにする）：${strip(it.stem)}`);
            if(it.hint && !/^(英語\d語|数字\d+けた)(（(〜ing の形|過去形|複数形|数を表す語|数|西暦)）)?$/.test(String(it.hint)))
              fail(id, `大問${sec.no} ${it.label} リスニングのメモの hint に形以外のヒント「${it.hint}」`);
          }
          (it.answers||[]).forEach(a=>{
            if(listening && has(material, a)) fail(id, `大問${sec.no} ${it.label||''} リスニングの資料に答え「${a}」がそのまま載っている`);
            if(has(it.stem||'', a) && !/抜き出し|最も適当な形に変えて/.test(String(it.stem||'')))
              fail(id, `大問${sec.no} ${it.label||''} 設問文に答え「${a}」がそのまま書かれている`);
          });
        }
        if(listening && (it.type==='mcq') && Array.isArray(it.choices) && typeof it.answer==='number'){
          const ch = it.choices.map(c=>strip(c));
          const inMat = ch.map(c=>/[a-zA-Z]{3,}/.test(c) && has(material, c));
          if(inMat[it.answer] && !inMat.every(Boolean))
            fail(id, `大問${sec.no} ${it.label||''} リスニングの資料に正解の選択肢「${ch[it.answer]}」だけがそのまま載っている`);
        }
      });
    });
  });
}

/* 「下線部の内容になるように…」と書いてあるのに、その大問の本文に <u> が無い設問。
   生徒はどこを言いかえるのか分からないまま抜き出すことになる。10本で起きていた。 */
function underlineRef(id, EXAM){
  (EXAM.sections||[]).forEach(sec=>{
    const groups = sec.groups||[];
    const hasU = groups.some(g=>/<u>/.test(String(g.passage||'')+String(g.script||'')));
    const needs = groups.some(g=>(g.items||[]).some(it=>/下線部/.test(String(it.stem||''))));
    if(needs && !hasU) fail(id, `大問${sec.no} 設問が「下線部」を指しているのに本文に <u> が無い`);
  });
}

/* 読解の選択肢のかたより（2026-11-09 先生指示「答えが見えるところに載ってないか」を恒久化）。
   リスニング以外の大問で、英語の mcq／bankpick の正解が
     ① 正解だけ、内容語（a/the/to/is… 以外）がぜんぶ本文・資料にある
     ② 正解だけがいちばん長い（最短の1.3倍より長い）
     ③ 正解の4語連続（うち内容語2語以上）が本文にそのまま載っている
   のどれかなら、本文を読まなくても正解が選べるので落とす。
   既存ファイルは据え置き（印だけ出す）。新作から強制。 */
const BIAS_GRANDFATHER = new Set(['chu2','chu2_a1','chu2_2','chu2_3','chu3_1','chu3_2','chu3_3','chu3_4','m332','mock332',
  'c2u1','c2u2','c2u3','c3u1','c3u2','c3u3','c3u4','c3u5','c3u6','c3u7','c3u8','c3u9',
  'okayama1','okayama2','okayama3','okayama4','okayama5','okayama6','okayama7','okayama8','okayama9','okayama10',
  'chu3_341','chu3_342',
  'fukuoka1','fukuoka2','fukuoka3','fukuoka4','fukuoka5','fukuoka6','fukuoka7','fukuoka8','fukuoka9','fukuoka10']);
const STOP_WORDS = new Set('a an the to of in on at for and or but is are was were be been will do does did i you he she it we they me him them my your his her our their this that these those there here with from by about not no yes can so very'.split(' '));
const stripHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const normText  = s => stripHtml(s).toLowerCase().replace(/[.,!?;:"'’“”()（）]/g,'').replace(/\s+/g,' ').trim();
let biasKept = 0;
function choiceBias(id, EXAM){
  const old = BIAS_GRANDFATHER.has(id);
  (EXAM.sections||[]).forEach(sec=>{
    const groups = sec.groups||[];
    if(groups.some(g=>g.script)) return;                      // リスニングは leakCheck が見る
    const material = normText(groups.map(g=>String(g.passage||'')+' '+String(g.flyer||'')+' '+String(g.intro||'')).join(' ')+' '+String(sec.lead||''));
    if(!material) return;
    const mw = new Set(material.split(' '));
    groups.forEach(g=>(g.items||[]).forEach(it=>{
      if(!(it.type==='mcq'||it.type==='bankpick') || typeof it.answer!=='number') return;
      const raw = it.choices||it.bank||[]; const ch = raw.map(normText);
      if(!/[a-z]{3,}/.test(ch[it.answer]||'')) return;        // 日本語の選択肢・記号は対象外
      const words = s => s.split(' ').filter(w=>w && !STOP_WORDS.has(w));
      const ratio = ch.map(c=>{ const ws=words(c); return ws.length ? ws.filter(w=>mw.has(w)).length/ws.length : 0; });
      const maxLen = Math.max(...ch.map(c=>c.length)), minLen = Math.min(...ch.map(c=>c.length));
      const why = [];
      if(ratio[it.answer]===1 && ratio.filter(r=>r===1).length===1) why.push('正解だけ内容語がぜんぶ本文にある');
      if(ch[it.answer].length===maxLen && ch.filter(c=>c.length===maxLen).length===1 && maxLen>1.3*minLen) why.push('正解だけがいちばん長い');
      // ③ は正解だけに起きているときだけ（場所名など短い選択肢は本文に出て当然なので6語以上）
      const runOf = c => { const t=c.split(' '); if(t.length<6) return null;
        for(let i=0;i+4<=t.length;i++){ const ph=t.slice(i,i+4); if(ph.filter(w=>!STOP_WORDS.has(w)).length>=2 && material.includes(ph.join(' '))) return ph.join(' '); } return null; };
      const runs = ch.map(runOf);
      if(runs[it.answer] && runs.filter(Boolean).length===1) why.push(`正解の4語「${runs[it.answer]}」が本文にそのまま`);
      if(!why.length) return;
      const msg = `大問${sec.no} ${it.label||''} 読解の選択肢がかたよる（${why.join('／')}）：「${stripHtml(raw[it.answer])}」 一致率=${ratio.map(r=>r.toFixed(2)).join('/')}`;
      if(old) biasKept++; else fail(id, msg);
    }));
  });
}

/* 並べかえの語群が答えの順で見えていないか（2026-11-16 先生指摘「最初から正答順だった」）。
   ① 設問文に書いた ［ a / b / c / d ］ が答えの順（3語以上つづけて答えの順）になっていない
   ② 画面のチップ（engine.js が語群から決まる固定の並びにまぜる）が答えの順になっていない
   据え置きなし。全模試で強制。 */
function wordOrderLeak(id, EXAM){
  const posIn = (ans, t) => ans.indexOf(normText(t).replace(/[’]/g,"'"));
  itemsOf(EXAM).forEach(it=>{
    if(it.type!=='wordorder') return;
    const ans = normText(it.answer).replace(/[’]/g,"'");
    const m = stripHtml(it.stem||'').match(/[［\[(（]\s*([^［\]）)］]*\/[^［\]）)］]*)[］\])）]/);
    if(m){
      const toks = m[1].split('/').map(x=>x.trim()).filter(Boolean);
      const ps = toks.map(t=>posIn(ans,t));
      if(toks.length>1 && ps.every(p=>p>=0)){
        const sorted=[...ps].sort((a,b)=>a-b), rank=ps.map(p=>sorted.indexOf(p));
        let run=1, maxRun=1; for(let i=1;i<rank.length;i++){ run = rank[i]===rank[i-1]+1 ? run+1 : 1; maxRun=Math.max(maxRun,run); }
        if(maxRun>=Math.min(3,toks.length)) fail(id, `並べかえ ${it.label||''} 設問文の語群が答えの順のまま：［ ${toks.join(' / ')} ］`);
      }
    }
    // engine.js の bankOrder と同じ計算
    let h=0; const key=it.words.join("|"); for(let i=0;i<key.length;i++) h=(h*31+key.charCodeAt(i))>>>0;
    const idx=it.words.map((_,i)=>i);
    for(let i=idx.length-1;i>0;i--){ h=(h*1103515245+12345)>>>0; const j=h%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
    const correct = (it.order && it.order.length===it.words.length) ? it.order.slice() : orderTokens(it.words, it.answer);
    const used=[], posInCorrect=it.words.map(w=>{ const k=correct.findIndex((c,ci)=>c===w && !used[ci]); if(k>=0) used[k]=true; return k; });
    const badRun=(a)=>{ let run=1,mx=1; for(let k=1;k<a.length;k++){ run=(posInCorrect[a[k]]===posInCorrect[a[k-1]]+1)?run+1:1; if(run>mx) mx=run; } return mx>=Math.min(3,a.length); };
    let tries=0;
    while(idx.length>1 && badRun(idx) && tries<30){
      for(let i=idx.length-1;i>0;i--){ h=(h*1103515245+12345)>>>0; const j=h%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
      tries++;
    }
    if(idx.length>1 && idx.map(i=>it.words[i]).join("|")===correct.join("|")){ idx.push(idx.shift()); }
    if(idx.length>1 && badRun(idx)) fail(id, `並べかえ ${it.label||''} 画面のチップが答えの順（3語以上つづく）：${idx.map(i=>it.words[i]).join(' / ')}`);
  });
}

// 話者連続：passage/script 内で同じ話者の <span class="who"> が2回続いていないか（QAで頻発した不具合）
function speakerContinuity(id, EXAM){
  (EXAM.sections||[]).forEach(s=>{
    (s.groups||[]).forEach(g=>{
      [g.passage, g.script].forEach(html=>{
        if(!html) return;
        const sp = [...String(html).matchAll(/<span class="who"[^>]*>([^<]+?)<\/span>/g)]
          .map(m=>m[1].replace(/[:：]/g,'').replace(/\s+/g,'').trim()).filter(Boolean);
        for(let i=1;i<sp.length;i++){
          if(sp[i]===sp[i-1]) fail(id, `話者連続「${sp[i]}」が2回続く（passage/script）`);
        }
      });
    });
  });
}

/* コース制（中2の大問6 X/Y）は、選ばれたコースの設問しか grade() が呼ばれない。
   既定のまま採点すると Xコースしか通らないので、コースの数だけ採点しなおす。 */
function courseCount(EXAM){
  return Math.max(1, ...(EXAM.sections||[]).map(s=>(s.courses||[]).length||1));
}
function sumPtFor(EXAM, ci){
  return (EXAM.sections||[]).reduce((a,sec)=>{
    if(sec.courses && sec.courses.length){
      const c = sec.courses[Math.min(ci, sec.courses.length-1)];
      return a + (c.items||[]).reduce((x,it)=>x+(Number(it.pt)||0),0);
    }
    return a + (sec.groups||[]).reduce((x,g)=>x+(g.items||[]).reduce((y,it)=>y+(Number(it.pt)||0),0), 0);
  }, 0);
}

function gradeExam(id, ci=0, label=''){
  const dom = new JSDOM(`<!doctype html><div id=quiz></div><div class="scorebar" id=scorebar><span class=big id=scoretext></span><span class=msg></span></div><div class="scorebar" id=scorebar_b><span class=big></span><span class=msg></span></div><span id=totalpts></span>`, { url:'http://localhost' });
  const w = dom.window; w.scrollTo=()=>{}; w.Element.prototype.scrollIntoView=()=>{};
  new Function('window','document', ENGINE)(w, w.document);
  new Function('window', r(`mogi/data/${id}.js`))(w);
  w.EXAM.id = id;
  const EXAM = w.EXAM;
  structuralChecks(id, EXAM);
  speakerContinuity(id, EXAM);
  underlineRef(id, EXAM);
  memoFormat(id, EXAM);
  leakCheck(id, EXAM);
  if(ci===0) choiceBias(id, EXAM);   // コースごとに2回まわるので1回だけ
  if(ci===0) wordOrderLeak(id, EXAM);
  w.MockExam.render(EXAM, w.document.getElementById('quiz'));
  // 採点するコースを選びなおす（既定は先頭＝Xコースだけ）
  (EXAM.sections||[]).forEach(sec=>{
    if(!(sec.courses && sec.courses.length)) return;
    const pick = Math.min(ci, sec.courses.length-1);
    [...w.document.querySelectorAll(`input[name="course_${sec.no}"]`)].forEach((r,i)=>{ r.checked = (i===pick); });
  });
  const items = itemsOf(EXAM);
  const qs = [...w.document.querySelectorAll('#quiz .q')];
  items.forEach((it,i)=>{ const q = qs[i]; if(!q) return;
    if(it.type==='mcq' || it.type==='mcqMulti'){ const a=Array.isArray(it.answer)?it.answer:[it.answer]; const inp=[...q.querySelectorAll('.choices input')]; a.forEach(x=>{ if(inp[x]) inp[x].checked=true; }); }
    else if(it.type==='bankpick'){ const inp=[...q.querySelectorAll('.choices input')]; if(inp[it.answer]) inp[it.answer].checked=true; }
    else if(it.type==='fill'){ const el=q.querySelector('input'); if(el) el.value=(it.answers&&it.answers[0])||''; }
    else if(it.type==='wordorder'){ (it.order || orderTokens(it.words,it.answer)).forEach(t=>{ const c=[...q.querySelectorAll('.wo-bank .wo-chip')].find(ch=>ch.textContent.trim()===t); if(c) c.click(); }); }
    /* 自己採点(en/jp)は模範解答を書いて「できた」を選ぶ（2026-12-28 入試型①から。満点が出るかだけを見る） */
    else if(it.type==='en' || it.type==='jp'){ const ta=q.querySelector('textarea'); if(ta) ta.value=String(it.model||'').replace(/<[^>]+>/g,''); const ok=q.querySelector('.selfcheck input[value="1"]'); if(ok) ok.checked=true; }
  });
  w.MockExam.gradeAll('bottom');
  const top = w.document.getElementById('scoretext').textContent;
  const bot = w.document.getElementById('scorebar_b').querySelector('.big').textContent;
  // 満点は県によって違う（岡山100点／福岡60点）。データが fullMarks を持てばそれ、無ければ100。
  // あわせて「配点の合計＝満点」も見る。合計がずれても100点で通ってしまう穴があったため。
  const full = (typeof EXAM.fullMarks === 'number') ? EXAM.fullMarks : 100;
  // コース制（中2のX/Y）は、いま採点しているコースぶんだけ数える
  const sumPt = sumPtFor(EXAM, ci);
  const tag = label ? `${id}${label}` : id;
  if(sumPt !== full) fail(tag, `配点の合計が満点と合わない (合計${sumPt} / 満点${full})`);
  const want = `${full} / ${full}`;
  if(top!==want || bot!==want) fail(tag, `満点で採点されない (top=${top} / bot=${bot} / 満点${full})`);
  else if(sumPt===full) pass(tag, `${full}/${full} (${items.length}問)`);
  return courseCount(EXAM);
}

function checkWords(){
  const w = {};
  try { new Function('window', r('words/data/words.js'))(w); }
  catch(e){ fail('words', `words.js が壊れています: ${e.message}`); return; }
  const WORDS = w.WORDS || [];
  if(!WORDS.length){ fail('words','WORDS が空'); return; }
  const rel = WORDS.filter(x=>/↑|同上|同左|上の語|前の語|次の語/.test(x.j||''));
  if(rel.length) fail('words', `相対参照の訳（ランダムで意味不明）: ${rel.map(x=>x.id+':'+x.w).join(', ')}`);
  const empty = WORDS.filter(x=>!x.j || !String(x.j).trim());
  if(empty.length) fail('words', `訳が空: ${empty.map(x=>x.id+':'+x.w).join(', ')}`);
  // 答えバレ：英単語の答え(2文字以上のトークン)が訳の中に露出していないか（和→英テストの抜け穴）
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const reveal = WORDS.filter(x=>{
    const word=String(x.w||'');
    return word.split(/\s+/).filter(t=>t.length>=2).some(t=> new RegExp('(^|[^A-Za-z])'+esc(t)+'([^A-Za-z]|$)','i').test(x.j||''));
  });
  if(reveal.length) fail('words', `答えバレ（英単語が訳に露出）: ${reveal.map(x=>x.id+':'+x.w).join(', ')}`);
  if(!rel.length && !empty.length && !reveal.length) pass('words', `${WORDS.length}語・相対参照/空訳/答えバレ なし`);
}

// 新規創作ぶんの横断重複：並べかえ答・抜き出し答・長い選択肢が2本以上で一致しないか。
// 対象は okayama*（県立入試スタイル）と、同じ型で書き下ろした chu3_34x・c3u3/c3u4。
// 既存の chu2*/chu3_1〜4 等は正進社の過去問ベースで言い回しが元から近いので含めない。
const NEW_STYLE = /^(okayama\d+|fukuoka\d+|chu3_3[45]\d|c3u[3-9]\d*)$/;
function okayamaDupCheck(){
  const set = [...new Set([...EXAMS, ...ONLY])].filter(id=>NEW_STYLE.test(id));
  if(set.length<2) return;
  const strip = s => String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const norm  = s => strip(s).toLowerCase().replace(/[.,!?;:"'’“”]/g,'').replace(/\s+/g,' ').trim();
  const map = {};
  // 「Saturday, 9:00 a.m.」のような曜日＋時刻だけの選択肢は中身ではないので、本をまたいで同じでもよい
  const TIMEONLY = /^[a-z]+day \d{1,4} ?[ap]m$/;   // norm() のあとの形（「saturday 900 am」）で見る
  const addS = (str,id,min)=>{ const k=norm(str); if(k.length<min || TIMEONLY.test(k)) return; (map[k]=map[k]||{ids:new Set(),raw:strip(str)}).ids.add(id); };
  for(const id of set){
    const w={}; try{ new Function('window', r(`mogi/data/${id}.js`))(w); }catch(e){ continue; }
    itemsOf(w.EXAM).forEach(it=>{
      if(it.type==='wordorder') addS(it.answer,id,8);
      else if(it.type==='fill') addS((it.answers&&it.answers[0])||'',id,6);
      else if(it.type==='mcq'||it.type==='mcqMulti'||it.type==='bankpick') (it.choices||it.bank||[]).forEach(c=>addS(c,id,14));
    });
  }
  const dups = Object.values(map).filter(o=>o.ids.size>=2);
  if(dups.length) dups.forEach(o=> fail('okayama-dup', `重複「${o.raw}」 in [${[...o.ids].sort().join(', ')}]`));
  else pass('新作', `${set.length}本クロス重複なし（並べかえ/抜き出し/長い選択肢）`);
}

console.log('— 模試データ 自動採点＆構造チェック —');
for(const id of RUN){
  try{
    const n = gradeExam(id);
    // コースがあるなら、残りのコースも同じように満点で解けるか見る
    for(let ci=1; ci<n; ci++) gradeExam(id, ci, `(${ci+1}コース目)`);
  }catch(e){ fail(id, `例外: ${e.message}`); }
}

/* ---------- 単語の判定と「同じ訳」の見分け ----------
   ① 2000語のどれもが「答えを打てば○になる」こと。
      challenge/ が判定を写し持っていたせいで、there is［are］や cheer ... up のような
      書きかたの27語が、あちらでは誰が何を打っても不正解になっていた（2026-09に発見）。
   ② 同じ訳・同じ品詞の語が2つ以上あるなら、必ず見分けがつくこと。
      手がかり（「wではじまる」）がつくか、つかないならおたがいの綴りを正解にするか。
      どちらも無いと、生徒は当てずっぽうでしか答えられない。
   ③ 判定の写しを作らないこと。写しは必ず古くなる（このリポジトリで3回起きている）。 */
function checkJudge(){
  const g = {};
  new Function('window', readFileSync(resolve(ROOT,'assets/wordjudge.js'),'utf8'))(g);
  new Function('window', readFileSync(resolve(ROOT,'words/data/words.js'),'utf8'))(g);
  const J = g.WordJudge, W = g.WORDS;
  J.buildHints(W);

  const dead = W.filter(w => !Object.keys(J.acceptable(w).set).some(c => J.judge(c, w)));
  if (dead.length) fail('words', `答えを打っても○にならない語 ${dead.length}語: ${dead.slice(0,6).map(x=>x.w).join(', ')}`);
  else pass('judge', `${W.length}語すべて、答えを打てば○になる`);

  /* 訳の文字列が同じものだけ見ていては足りない（最初そうして「話す」を取りこぼした）。
     訳を意味に割り、Aの意味をぜんぶ含む同じ品詞の語＝その出題の答えになりうる語 とみなす。 */
  const S = {}; W.forEach(w => { S[w.id] = J.senses(w.j); });
  const byPos = {};
  W.forEach(w => { const m = byPos[w.p] = byPos[w.p] || {};
    S[w.id].forEach(t => { (m[t] = m[t] || []).push(w); }); });
  const rivalsOf = (a) => {
    const sa = S[a.id]; if (!sa.length) return [];
    return ((byPos[a.p] || {})[sa[0]] || [])
      .filter(b => b.id !== a.id && sa.every(t => S[b.id].indexOf(t) >= 0));
  };
  const bad = []; let amb = 0;
  W.forEach(a => {
    const rv = rivalsOf(a); if (!rv.length) return;
    amb++;
    const h = J.hintOf(a);
    // 手がかりが、相手のだれとも同じでないこと（同じなら見分けられていない）
    const distinct = h && rv.every(b => J.hintOf(b) !== h);
    const twinned = J.twinsOf(a).length === rv.length;
    if (!distinct && !twinned)
      bad.push(`${a.w}「${a.j}」↔ ${rv.map(b=>b.w).join('/')}`);
  });
  if (bad.length) fail('words', `同じ意味なのに見分けがつかない ${bad.length}語: ${bad.slice(0,4).join('、')}`);
  else pass('judge', `意味がかぶる ${amb}語は、手がかりか別解で必ず見分けがつく`);

  /* 先生の報告そのものを名指しで見張る（2026-09）。訳の完全一致だけを見ていたころは、
     「話す」と「話す、教える、伝える」が別ものになり、ここが素通りしていた。 */
  const SAY = ['talk', 'speak', 'tell'];
  const hs = SAY.map(x => { const w = W.find(y => y.w === x); return w ? (J.hintOf(w) || '(手がかりなし)') : '(語がない)'; });
  if (new Set(hs).size !== hs.length)
    fail('words', `「話す」の3語を見分けられません: ${SAY.map((x,i)=>x+'='+hs[i]).join(', ')}`);
  else pass('judge', `「話す」は ${SAY.map((x,i)=>x+'→'+hs[i]).join('／')}`);

  /* 正規化の中身（カーリー引用符の変換表）は本物にしか無い印。
     これを持っている画面は、委譲ではなく自前で判定している＝いずれ食いちがう。 */
  const COPY = ['challenge/index.html', 'words/js/app.js', 'mastery/mastery.js', 'mastery/gram.js'];
  const copied = COPY.filter(f => {
    const t = readFileSync(resolve(ROOT, f), 'utf8');
    return /\u2018\u2019\u02bc\u2032/.test(t) && !/WordJudge/.test(t);
  });
  const uses = COPY.filter(f => /WordJudge/.test(readFileSync(resolve(ROOT, f), 'utf8')));
  if (copied.length) fail('words', `判定を写し持っている画面: ${copied.join(', ')}（assets/wordjudge.js を読むこと）`);
  else pass('judge', `判定は assets/wordjudge.js 1本（${uses.length}画面がここを読んでいる）`);
}

if(!ONLY.length){
  console.log('— 単語データ —');
  checkWords();
  console.log('— 単語の判定・同じ訳の見分け —');
  checkJudge();
  console.log('— 熟語200語（到達度テスト） —');
  checkIdioms();
}
/* ---------- 熟語200語 到達度テスト（mastery/data/idioms.js） ---------- *
   2000語と同じ判定（assets/wordjudge.js）で出すので、見るものも同じ：
   ① 全語、答えを打てば○になる（...・( )・［ ］・alt の書きかたが判定に通ること）
   ② 同じ意味の熟語が2つ以上あるなら、手がかりか別解で必ず見分けがつく
   そのうえで、この教材だけの約束：
   ③ 10セット × 20 ちょうど（「覚えた数 N / 200語」の分母を画面がセット数×20で出すため）
   ④ id・英語の重複なし、訳が空でない、訳に英語が混ざらない（答えが見える）
   ⑤ セットは軸の動詞で組む（先生の設計）＝セット1〜7 は見出しの動詞ではじまる熟語が過半数 */
function checkIdioms(){
  const g = {};
  new Function('window', readFileSync(resolve(ROOT,'assets/wordjudge.js'),'utf8'))(g);
  try { new Function('window', r('mastery/data/idioms.js'))(g); }
  catch(e){ fail('idioms', `idioms.js が壊れています: ${e.message}`); return; }
  const D = g.IDIOMS, J = g.WordJudge;
  if (!D || !Array.isArray(D.sets) || !Array.isArray(D.all)) { fail('idioms', 'IDIOMS.sets / IDIOMS.all がありません'); return; }
  const SETS = 10, PER = 20, before = fails;
  if (D.sets.length !== SETS) fail('idioms', `セットが ${D.sets.length}（想定 ${SETS}）`);
  D.sets.forEach((st, i) => {
    if (!st.title) fail('idioms', `セット${i+1} に見出しがありません`);
    if ((st.items || []).length !== PER) fail('idioms', `セット${i+1}「${st.title}」が ${(st.items||[]).length}語（想定 ${PER}）`);
  });
  const all = D.all;
  if (new Set(all.map(x => x.id)).size !== all.length) fail('idioms', 'id が重複しています');
  const seenW = {};
  all.forEach(x => { const k = String(x.w).toLowerCase(); if (seenW[k]) fail('idioms', `同じ熟語が2回あります: ${x.w}`); seenW[k] = 1; });
  const blank = all.filter(x => !x.w || !x.j);
  if (blank.length) fail('idioms', `英語か訳が空: ${blank.map(x => x.id).join(', ')}`);
  const leak = all.filter(x => /[A-Za-z]/.test(x.j));
  if (leak.length) fail('idioms', `訳に英語が入っています（答えが見える）: ${leak.map(x => x.w).join(', ')}`);
  // ① 答えを打てば○
  J.buildHints(all);
  const dead = all.filter(w => !Object.keys(J.acceptable(w).set).some(c => J.judge(c, w)));
  if (dead.length) fail('idioms', `答えを打っても○にならない熟語 ${dead.length}: ${dead.slice(0,6).map(x=>x.w).join(', ')}`);
  // 「...」の熟語は、間に語を入れても○（take it off）
  const mid = all.filter(x => /\.{3}|…/.test(x.w) && !/\.{3}ing|…ing/.test(x.w));
  const midBad = mid.filter(x => !J.judge(String(x.w).replace(/\.{3}|…|[～〜]/g, ' it ').replace(/[（(][^)）]*[)）]|［[^］]*］/g, ' '), x));
  if (midBad.length) fail('idioms', `「...」に語を入れると○にならない: ${midBad.map(x=>x.w).join(', ')}`);
  // ② 同じ意味の見分け（checkJudge と同じ見かた）
  const S = {}; all.forEach(w => { S[w.id] = J.senses(w.j); });
  const byPos = {};
  all.forEach(w => { const m = byPos[w.p] = byPos[w.p] || {}; S[w.id].forEach(t => { (m[t] = m[t] || []).push(w); }); });
  const rivalsOf = (a) => { const sa = S[a.id]; if (!sa.length) return [];
    return ((byPos[a.p] || {})[sa[0]] || []).filter(b => b.id !== a.id && sa.every(t => S[b.id].indexOf(t) >= 0)); };
  const bad = []; let amb = 0;
  all.forEach(a => {
    const rv = rivalsOf(a); if (!rv.length) return;
    amb++;
    const h = J.hintOf(a);
    const distinct = h && rv.every(b => J.hintOf(b) !== h);
    const twinned = J.twinsOf(a).length === rv.length;
    if (!distinct && !twinned) bad.push(`${a.w}「${a.j}」↔ ${rv.map(b=>b.w).join('/')}`);
  });
  if (bad.length) fail('idioms', `同じ意味なのに見分けがつかない ${bad.length}語: ${bad.slice(0,4).join('、')}`);
  // ⑤ 軸の動詞
  const AXIS = [['look'], ['take'], ['get'], ['make'], ['go', 'come'], ['have', 'give', 'keep'], ['be']];
  AXIS.forEach((vs, i) => {
    const st = D.sets[i]; if (!st) return;
    const n = st.items.filter(x => vs.includes(String(x.w).split(/\s+/)[0])).length;
    if (n * 2 < PER) fail('idioms', `セット${i+1}「${st.title}」は軸の動詞（${vs.join('/')}）ではじまる熟語が ${n}/${PER} しかありません`);
  });
  if (fails === before)
    pass('idioms', `${all.length}語（${SETS}セット×${PER}）すべて答えを打てば○・意味がかぶる ${amb}語は手がかりか別解で見分けがつく・軸の動詞ごと`);
}

/* 学年の中での答えの重複（2026-11-09 先生指示「似た問題だが答えの単語がほとんど一致したりはしていない状態か」）。
   同じ学年の本どうしで、fill の答え・並べかえの答え・正解の選択肢（英語）が同じものを拾う。
   「No, she doesn't.」のような Yes/No の定型と、数・曜日・時刻だけの答えは除く。
   既存どうしの重複は据え置き（件数だけ出す）。新作（BIAS_GRANDFATHER 外）がからむものは落とす。 */
const FAMILIES = { '中2': /^(chu2|c2u)/, '中3': /^(chu3|m332|mock332|c3u)/ };
const YESNO = /^(yes|no) (i|you|he|she|it|we|they) /;
const TRIVIAL = /^(\d+|[a-z]+day|(at |on |in )?(january|february|march|april|may|june|july|august|september|october|november|december).*|at \w+( \w+)?|(for )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) ?\w*)$/;
function familyDupCheck(){
  const ids = [...new Set([...EXAMS, ...ONLY])];
  for(const [fam, re] of Object.entries(FAMILIES)){
    const set = ids.filter(id=>re.test(id)); if(set.length<2) continue;
    const map = {};
    const add = (str,id,where) => { const k=normText(str); if(k.length<4 || YESNO.test(k) || TRIVIAL.test(k)) return;
      (map[k]=map[k]||{ids:new Set(),raw:stripHtml(str),where:[]}).ids.add(id); map[k].where.push(`${id} ${where}`); };
    for(const id of set){
      const w={}; try{ new Function('window', r(`mogi/data/${id}.js`))(w); }catch(e){ continue; }
      (w.EXAM.sections||[]).forEach(sec=>{
        const its=[]; if(sec.courses) sec.courses.forEach(c=>its.push(...(c.items||[]))); else (sec.groups||[]).forEach(g=>its.push(...(g.items||[])));
        its.forEach(it=>{ const where=`大問${sec.no}${it.label||''}`;
          if(it.type==='fill') (it.answers||[]).slice(0,1).forEach(a=>add(a,id,where));
          else if(it.type==='wordorder') add(it.answer,id,where);
          else if((it.type==='mcq'||it.type==='bankpick') && typeof it.answer==='number'){ const c=(it.choices||it.bank||[])[it.answer]; if(/[a-z]{3,}/i.test(stripHtml(c))) add(c,id,where); }
        });
      });
    }
    const dups = Object.values(map).filter(o=>o.ids.size>=2);
    let kept=0;
    dups.forEach(o=>{
      if([...o.ids].every(id=>BIAS_GRANDFATHER.has(id))) { kept++; return; }
      fail(`${fam}-dup`, `同じ学年の本で答えが同じ「${o.raw}」：${o.where.join('／')}`);
    });
    pass(fam, `${set.length}本の答え重複：新作がからむもの 0／既存どうし ${kept}（据え置き）`.replace('新作がからむもの 0', dups.length-kept ? `新作がからむもの ${dups.length-kept}` : '新作がからむもの 0'));
  }
}

console.log('— 新規創作ぶんの横断重複 —');
okayamaDupCheck();
familyDupCheck();
if(biasKept) console.log(`  ・ 読解の選択肢のかたより：既存ファイル ${biasKept} 問は据え置き（新作から強制）`);
if(!ONLY.length){
  console.log('— 活用編（動詞の変化形／形容詞の比較） —');
  checkKatsuyo();
}
console.log(fails ? `\n✗ ${fails} 件の問題が見つかりました` : '\n✓ ALL PASS（全模試が満点どおり・構造OK・話者連続OK・選択肢のかたよりOK・並べかえの語順バレなし・okayama横断重複なし・学年内の答え重複なし・単語サニティOK・活用編OK）');
process.exit(fails ? 1 : 0);

// 活用編：150+50=200パターン・1パターン3疑似単語（原形→slot0/1/2）・id/kid重複なし・英字妥当性
function checkKatsuyo(){
  let w;
  try { w = {}; new Function('window', r('words/data/katsuyo.js'))(w); }
  catch(e){ fail('katsuyo', `katsuyo.js が壊れています: ${e.message}`); return; }
  const KW = w.KATSUYO_WORDS || [], META = w.KATSUYO_META || {};
  if (KW.length !== 600) { fail('katsuyo', `疑似単語エントリ数が600でない: ${KW.length}`); return; }
  if (META.maxScore !== 600 || META.patternCount !== 200) fail('katsuyo', `META不整合: ${JSON.stringify(META)}`);
  const ids = new Set(KW.map(e=>e.id));
  if (ids.size !== KW.length) fail('katsuyo', `idが重複している (${ids.size}/${KW.length})`);
  const byKid = {};
  KW.forEach(e => (byKid[e.kid] = byKid[e.kid] || []).push(e));
  const kids = Object.keys(byKid);
  if (kids.length !== 200) fail('katsuyo', `パターン数(kid)が200でない: ${kids.length}`);
  let badGroup = 0;
  kids.forEach(k => { const slots = byKid[k].map(e=>e.slot).sort().join(','); if (byKid[k].length !== 3 || slots !== '0,1,2') badGroup++; });
  if (badGroup) fail('katsuyo', `原形/過去形(比較級)/過去分詞形(最上級)の3点セットが崩れているパターン: ${badGroup}件`);
  const verbN = KW.filter(e=>e.p==='動詞の活用').length, adjN = KW.filter(e=>e.p==='形容詞の比較').length;
  if (verbN !== 450) fail('katsuyo', `動詞の活用エントリ数が450でない: ${verbN}`);
  if (adjN !== 150) fail('katsuyo', `形容詞の比較エントリ数が150でない: ${adjN}`);
  const badWord = KW.filter(e => !/^[A-Za-z][A-Za-z ]*$/.test(e.w));
  if (badWord.length) fail('katsuyo', `英字以外を含む答え: ${badWord.map(x=>x.id+':'+x.w).join(', ')}`);
  const emptyJp = KW.filter(e => e.slot===0 && !String(e.j||'').trim());
  if (emptyJp.length) fail('katsuyo', `意味が空: ${emptyJp.map(x=>x.id).join(', ')}`);
  // words.js（基本編/拡張編）とidが衝突しないこと（別id空間・別ストア共存の前提）
  let wj; try { wj = {}; new Function('window', r('words/data/words.js'))(wj); } catch(e){ wj = {WORDS:[]}; }
  const wordIds = new Set((wj.WORDS||[]).map(x=>String(x.id)));
  const collide = KW.filter(e => wordIds.has(String(e.id)));
  if (collide.length) fail('katsuyo', `words.js の id と衝突: ${collide.map(x=>x.id).join(', ')}`);
  if (!fails) pass('katsuyo', `動詞150×3=450／形容詞50×3=150／計200パターン・600点・id/kid重複なし・words.jsと非衝突`);
}
