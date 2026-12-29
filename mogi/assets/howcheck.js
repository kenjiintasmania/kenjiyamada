/* assets/howcheck.js ─ 解き方チェック（入試型の模試の、大問ごとの終わりに出す）
   答えではなく「最初に使うテク」を選ぶ問題。模試データに howCheck:{how:HOW, check:CHECK} があるときだけ出る。
     ① 問いの型（冬ワーク「長文の解き方テクニック」の問い(1)〜(6)の型）を選ぶ
     ② 最初に使うテクを選ぶ。いちばん効くテク＝◎、それでも解けるテク＝○。どちらも点が入る
     選んだあと、その設問の「解き方」の吹き出し（HOW の文）が開く
   ほかに、手順の並べかえ（order）と、架空の生徒の解き方の「どこでまちがえたか」（wrong）。
   点は足すだけ（まちがえても引かない）。点は画面に出すだけで、どこにも送らず、残さない。
   模試の採点（ITEMS・満点）にはかかわらない。

   HC_CAT_BEGIN〜HC_CAT_END のあいだは JSON のまま書くこと（紙の nyushi-print/make_howcheck.py と
   tools/check_exams.mjs が JSON として読む）。 */
(function(){
const HC_CAT = /*HC_CAT_BEGIN*/{
"types": {
 "1": {"name":"組み合わせ", "sign":"「（あ）、（い）に入れる…組み合わせ」",
       "steps":["片方の（　）だけを先に読む","前後の so・because などを手がかりに、片方を決める","のこった選択肢だけで、もう片方を決める"],
       "wrong":{"who":"Ａさん", "path":["問いを読んで、組み合わせの問題だとわかった","（あ）と（い）を同時に考えた","決められなかったので、見なれた語の選択肢を選んだ"], "bad":1,
                "why":"２つを同時に考えると迷う。片方ずつ決めれば、選択肢は半分にへる。"}},
 "2": {"name":"当てはまらないもの", "sign":"「当てはまらないもの」「述べられていないもの」",
       "steps":["問いの「当てはまらない」に丸をつける","選択肢の数字・人・時に線を引き、本文の同じ所とくらべる","本文にあるものに○をつけ、のこった１つを答えにする"],
       "wrong":{"who":"Ｂさん", "path":["問いの「当てはまらない」に丸をつけた","選択肢の数字・人に線を引き、本文とくらべた","本文に同じことが書いてあったアを、答えにした"], "bad":2,
                "why":"本文にあるものは○。「当てはまらない」問題では、○がついたものは答えにならない。○が３つついて、のこった１つが答え。"}},
 "3": {"name":"並べかえ", "sign":"「並べかえて」",
       "steps":["主語（だれが・何が）と動詞（どうした）をさがす","くっつく語を先にかたまりにする","主語→動詞→そのあとの順にならべ、全部の語を使ったか数える"],
       "wrong":{"who":"Ｃさん", "path":["主語を決めずに、知っているかたまりから書きはじめた","のこった語を、あいている所に入れた","全部の語を使ったか数えた"], "bad":0,
                "why":"先に主語と動詞を決めないと、かたまりの置き場所が決まらない。"}},
 "4": {"name":"英語をぬき出す", "sign":"「抜き出して」「英語○語で」",
       "steps":["指定された段落や発言だけを見る","問いの（　）の前後の語と同じ語がある文をさがす","その部分を形を変えずに写し、語数を数える"],
       "wrong":{"who":"Ｄさん", "path":["指定された段落を読んだ","答えになる部分を見つけた","主語に合わせて、動詞の形を変えて書いた"], "bad":2,
                "why":"ぬき出しは本文のまま写す。形を変えると、本文からぬき出したことにならない。"}},
 "5": {"name":"日本語で書く・説明する", "sign":"「日本語で」「適当な日本語を書きなさい」",
       "steps":["英文を意味のかたまりごとに ／ で区切る","日本語の文とならべ、どのかたまりがどの日本語に当たるか対応させる","（　）に当たるかたまりだけを日本語にする"],
       "wrong":{"who":"Ｅさん", "path":["英文を ／ で区切った","日本語の文と対応させずに、英文全体を訳した","訳した文をそのまま（　）に書いた"], "bad":1,
                "why":"英文全体を訳すと、（　）に入らない部分まで書いてしまう。日本語の文と対応させてから、（　）の部分だけを書く。"}},
 "6": {"name":"内容と合うもの", "sign":"「内容と合っているもの」「内容として最も適当なもの」",
       "steps":["選択肢の人・時・数字に線を引く","書いてある段落をさがし、本文とくらべて○か×を書く","○の数が問いの数と合うか確かめる"],
       "wrong":{"who":"Ｆさん", "path":["選択肢には線を引かずに、本文を読みはじめた","書いてある段落をさがして、本文とくらべた","○の数を確かめた"], "bad":0,
                "why":"先に人・時・数字に線を引かないと、人の入れかわりや、時・場所のちがいを見落とす。線を引いてから本文とくらべる。"}}
},
"common": {"name":"どの長文でも同じ４つの手順",
           "steps":["本文より先に、問いを全部読む","本文の下の［注］を先に見る","「いつ・だれが・何をした」をメモしながら読む","問いのキーワードを本文からさがし、その近くで答えを決める"]},
"techs": {
 "Q1": "片方ずつ決める",
 "Q2": "本文にあるものに○をつける",
 "Q3": "主語と動詞を先に決める",
 "Q4": "同じ語がある文をさがして写す",
 "Q5": "かたまりごとに ／ で区切る",
 "Q6": "人・時・数字に線を引いて○×",
 "T01": "設問先読み",
 "T02": "数字・名前をアンカーにする",
 "T03": "指示語は直前からさがす",
 "T04": "言いかえを見抜く",
 "T05": "つなぎ語で流れを読む",
 "T07": "消去法",
 "T10": "図表は条件を先に決める",
 "T11": "１回目メモ・２回目待ちぶせ",
 "G01": "動詞に印をつける",
 "W01": "だれが→する→なにを"
}
}/*HC_CAT_END*/;

const ORDER = Object.keys(HC_CAT.techs);
const CIRC = "①②③④⑤⑥⑦⑧⑨⑩";
function h(tag, cls, html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function style(){
  if(document.getElementById("hc-style")) return;
  const st=document.createElement("style"); st.id="hc-style";
  st.textContent =
    ".hc{margin:10px 0 26px;padding:12px 14px;border:2px dashed #f0c36a;border-radius:14px;background:#fffef8;color:#3b3020}"+
    ".hc-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}"+
    ".hc-ttl{font-weight:bold;color:#8a5a00;font-size:15px}"+
    ".hc-pts{font-size:13px;color:#8a5a00}"+
    ".hc-lead{font-size:13px;color:#555;margin:4px 0 8px}"+
    ".hc-q{border-top:1px solid #f3e2b8;padding:10px 0 6px}"+
    ".hc-src{font-size:13px;color:#555;margin-bottom:4px}"+
    ".hc-stem{color:#3b3020;font-size:14px;line-height:1.7;margin:0 0 6px}"+
    ".hc-stem img{display:none}"+
    ".hc-ask{color:#3b3020;font-weight:bold;font-size:13.5px;margin:6px 0 4px}"+
    ".hc-opts{display:flex;flex-wrap:wrap;gap:6px}"+
    ".hc-opt{font:inherit;font-size:13px;padding:4px 10px;border-radius:999px;border:1.5px solid #d9c79a;background:#fff;color:#3b3020;cursor:pointer}"+
    ".hc-opt[disabled]{cursor:default;opacity:.55}"+
    ".hc-opt.pick{opacity:1;border-color:#c97e00;background:#fff1cc}"+
    ".hc-opt.right{opacity:1;border-color:#2e8b57;background:#e9f7ef}"+
    ".hc-res{font-size:13.5px;line-height:1.7;margin:4px 0 2px;color:#3b3020}"+
    ".hc-res b{color:#8a5a00}"+
    ".hc-bub{color:#3b3020;margin:6px 0 4px;padding:8px 11px;border:2px solid #f0c36a;border-radius:12px;background:#fffdf3;font-size:13.5px;line-height:1.7}"+
    ".hc-path{color:#3b3020;margin:4px 0 4px 1.2em;padding:0;font-size:13.5px;line-height:1.8}"+
    ".hc-seq{color:#3b3020;min-height:30px;margin:4px 0;padding:4px 6px;border:1px dashed #d9c79a;border-radius:8px;background:#fff;font-size:13.5px;line-height:1.8}"+
    ".hc .en{color:inherit}"+
    ".hc-next{margin:12px 0 2px;padding:9px 0 0;border-top:2px dashed #f0c36a;font-size:13.5px;line-height:1.7;color:#3b3020}"+
    ".hc-next a{color:#2f5bd3;font-weight:bold}";
  document.head.appendChild(st);
}

/* 選択肢の並びは、テクの一覧の順（どれが◎かが位置でわからないように） */
function techOpts(c){ return [c.best, c.ok].concat(c.no||[]).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b)); }
/* 手順のチップの並び：決まった入れかえ（答えの順ではない）。型ごとに並びを変える（どの型も同じ並びだと、2枚目から答えを見ずに当たるため） */
const SCR = { 3:[[1,2,0],[2,0,1],[1,0,2],[2,1,0],[0,2,1],[2,0,1]], 4:[[2,0,3,1],[1,3,0,2],[3,2,1,0],[2,3,0,1],[1,0,3,2],[3,0,2,1]] };
function scramble(n, key){ const a=[...Array(n).keys()]; const L=SCR[n]; if(!L) return a.reverse();
  const i = (key==="common"||key==null) ? 0 : (parseInt(key,10)-1) % L.length; return L[i]; }

function block(exam, sec){
  const hc = exam.howCheck; if(!hc || !hc.check || !hc.how) return null;
  const how = hc.how, chk = hc.check, secNo = sec.no;
  const keys = Object.keys(chk).filter(k=>k[0]!=="_" && how[k] && how[k].page===secNo)
                     .sort((a,b)=>how[a].no-how[b].no);
  const extra = (chk._sections||{})[String(secNo)] || {};
  if(!keys.length && !extra.order && !extra.wrong) return null;
  style();
  // 設問の見出しと文を、模試の中から見つける
  const itemOf = {};
  const probOf = {};   // 大問1などの「問題Ａ～Ｄ」。(1) だけだとどの問題か分からないため
  let prob = "";
  (sec.groups||[]).forEach(g=>{ const m=/^問題([Ａ-Ｚ])/.exec(g.intro||""); if(m) prob="問題"+m[1];
    (g.items||[]).forEach(it=>{ Object.keys(how).forEach(k=>{ if(it.how===how[k] && !itemOf[k]){ itemOf[k]=it; probOf[k]=prob; } }); }); });

  const box = h("div","hc");
  let pts = 0;
  const head = h("div","hc-head");
  head.appendChild(h("div","hc-ttl","解き方チェック　大問"+secNo));
  const ptEl = h("div","hc-pts","解き方ポイント　0");
  head.appendChild(ptEl);
  box.appendChild(head);
  box.appendChild(h("div","hc-lead","答えではなく、「最初に使うテク」を選ぼう。問いの文の中に合図がある。いちばん効くテクは◎、それでも解けるテクは○で、どちらもポイントが入る。"));
  const add = n => { pts += n; ptEl.textContent = "解き方ポイント　"+pts; };

  keys.forEach(k=>{
    const c = chk[k], it = itemOf[k] || {}, ty = HC_CAT.types[String(c.type)];
    const q = h("div","hc-q");
    const lab = it.label||"", pre = (probOf[k] && !/^[Ａ-Ｚ]/.test(lab)) ? probOf[k]+" " : "";   // 「Ｂ(1)」のように見出しに問題の字があるときは足さない
    q.appendChild(h("div","hc-src","大問"+secNo+"　"+pre+lab));
    q.appendChild(h("div","hc-stem", it.stem||""));
    // ① 問いの型
    q.appendChild(h("div","hc-ask","① この問いの型は？"));
    const o1 = h("div","hc-opts"), r1 = h("div","hc-res");
    q.appendChild(o1); q.appendChild(r1);
    const step2 = h("div"); step2.style.display="none"; q.appendChild(step2);
    Object.keys(HC_CAT.types).forEach(t=>{
      const b = h("button","hc-opt", HC_CAT.types[t].name); b.type="button";
      b.addEventListener("click",()=>{
        o1.querySelectorAll("button").forEach(x=>{ x.disabled=true; });
        b.classList.add("pick");
        const ok = (t===String(c.type));
        if(ok) add(1);
        o1.querySelectorAll("button").forEach(x=>{ if(x.textContent===ty.name) x.classList.add("right"); });
        r1.innerHTML = (ok?"<b>そのとおり（＋1）</b>　":"<b>この問いは「"+ty.name+"」</b>　")+c.cue;
        step2.style.display="block";
      });
      o1.appendChild(b);
    });
    // ② 最初に使うテク
    step2.appendChild(h("div","hc-ask","② 最初に使うテクは？"));
    const o2 = h("div","hc-opts"), r2 = h("div","hc-res");
    step2.appendChild(o2); step2.appendChild(r2);
    const bub = h("div","hc-bub", (how[k].no?"<b>"+(CIRC[how[k].no-1]||"")+"</b>　":"")+how[k].text); bub.style.display="none";
    step2.appendChild(bub);
    techOpts(c).forEach(id=>{
      const b = h("button","hc-opt", HC_CAT.techs[id]); b.type="button";
      b.addEventListener("click",()=>{
        o2.querySelectorAll("button").forEach(x=>{ x.disabled=true; });
        b.classList.add("pick");
        const mark = id===c.best ? "◎" : id===c.ok ? "○" : "";
        if(id===c.best) add(2); else if(id===c.ok) add(1);
        o2.querySelectorAll("button").forEach(x=>{ if(x.textContent===HC_CAT.techs[c.best]||x.textContent===HC_CAT.techs[c.ok]) x.classList.add("right"); });
        r2.innerHTML = (mark==="◎" ? "<b>◎ いちばん効くテク（＋2）</b>" :
                        mark==="○" ? "<b>○ これでも解ける（＋1）</b>　いちばん効くのは「"+HC_CAT.techs[c.best]+"」" :
                        "<b>この設問では、◎「"+HC_CAT.techs[c.best]+"」、○「"+HC_CAT.techs[c.ok]+"」</b>")+
                       "　この設問の解き方の吹き出しを開いたよ。";
        bub.style.display="block";
      });
      o2.appendChild(b);
    });
    box.appendChild(q);
  });

  // 手順の並べかえ
  if(extra.order){
    const src = extra.order==="common" ? HC_CAT.common : HC_CAT.types[String(extra.order)];
    const steps = src.steps, n = steps.length;
    const q = h("div","hc-q");
    q.appendChild(h("div","hc-ask","手順の並べかえ　「"+(extra.order==="common"?src.name:src.name+"」の問題の解き方")+(extra.order==="common"?"」":"")+"を、やる順にタップしよう。"));
    const seq = h("div","hc-seq"), opts = h("div","hc-opts"), res = h("div","hc-res");
    const ctrl = h("div","hc-opts"); const reset = h("button","hc-opt","やりなおす"); reset.type="button"; ctrl.appendChild(reset);
    q.appendChild(opts); q.appendChild(seq); q.appendChild(ctrl); q.appendChild(res);
    let picked = [], done = false;
    const draw = ()=>{ seq.innerHTML = picked.map((i,j)=>(j+1)+". "+steps[i]).join("<br>"); };
    scramble(n, extra.order).forEach(i=>{
      const b = h("button","hc-opt", steps[i]); b.type="button";
      b.addEventListener("click",()=>{
        if(done || picked.includes(i)) return;
        picked.push(i); b.disabled = true; draw();
        if(picked.length===n){
          done = true; reset.disabled = true;
          const ok = picked.every((v,j)=>v===j);
          if(ok) add(2);
          res.innerHTML = ok ? "<b>そのとおり（＋2）</b>" : "<b>やる順はこう</b><br>"+steps.map((s,j)=>(j+1)+". "+s).join("<br>");
        }
      });
      opts.appendChild(b);
    });
    reset.addEventListener("click",()=>{ if(done) return; picked=[]; draw(); opts.querySelectorAll("button").forEach(x=>{ x.disabled=false; }); });
    box.appendChild(q);
  }

  // どこでまちがえたか
  if(extra.wrong){
    const ty = HC_CAT.types[String(extra.wrong)], w = ty.wrong;
    const q = h("div","hc-q");
    q.appendChild(h("div","hc-ask","まちがい探し　"+w.who+"は「"+ty.name+"」の問題を、こう解いて答えをまちがえました。どこで道をまちがえた？"));
    q.appendChild(h("ol","hc-path", w.path.map(s=>"<li>"+s+"</li>").join("")));
    const opts = h("div","hc-opts"), res = h("div","hc-res");
    q.appendChild(opts); q.appendChild(res);
    w.path.forEach((s,i)=>{
      const b = h("button","hc-opt", (i+1)+" のところ"); b.type="button";
      b.addEventListener("click",()=>{
        opts.querySelectorAll("button").forEach(x=>{ x.disabled=true; });
        b.classList.add("pick");
        opts.querySelectorAll("button")[w.bad].classList.add("right");
        const ok = (i===w.bad);
        if(ok) add(2);
        res.innerHTML = (ok?"<b>そのとおり（＋2）</b>　":"<b>まちがえたのは "+(w.bad+1)+" のところ</b>　")+w.why+
                        "<br>正しい手順：　"+ty.steps.map((s,j)=>CIRC[j]+" "+s).join("　");
      });
      opts.appendChild(b);
    });
    box.appendChild(q);
  }
  return box;
}

/* ページの最後の解き方チェックの下に置く「学びの教科書」への入口（2026-12-28 先生「入口を足す」） */
function entry(){
  const d = h("div","hc-next");
  d.innerHTML = '解き方を自分で選ぶのは、自分の考えを上から見る練習です。勉強の仕方そのものは、<a href="../manabi/index.html">学びの教科書（勉強の仕方の勉強）</a>で読めます。';
  return d;
}
window.HowCheck = { block, entry, CAT: HC_CAT };
})();
