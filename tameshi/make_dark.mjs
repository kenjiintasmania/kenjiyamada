#!/usr/bin/env node
/* tameshi/make_dark.mjs ─ 各ページの「暗い版」の色を、今のスタイルから機械的に作る（試し版）
 * ------------------------------------------------------------------
 * 目的：ページごとに配色が別々（共通スタイルなし）なので、手で1色ずつ書くと見落としが出る。
 *       そこで、各ページのスタイルに書かれている色をすべて拾い、明るさを反転した色を
 *       html[data-theme="dark"] の下に同じセレクタで出力する。＝押した後の状態（正解・不正解など）も同じ規則で変わる。
 * さわらないもの：HTML・処理（JS）・保存データ・送信。出力は tameshi/dark/*.css だけ。
 * 使い方：node tameshi/make_dark.mjs          … 全ページぶんを作り直す
 *         node tameshi/make_dark.mjs --check  … 作り直した結果が今のファイルと同じか確かめる（違えば終了コード1）
 * ------------------------------------------------------------------ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tameshi', 'dark');
const CHECK = process.argv.includes('--check');

/* 対象：生徒が使うページ。紙に刷る模試（mogi/print）、先生用（admin）、実証用（trial）、試し版は対象外。
   トップ画面（index.html）は自前で明暗の色を持つので対象外。 */
export const PAGES = `aimode/index aimode/mypage aimode/pres challenge/index dojo/index eiken/index gojun/index
jigaku/bunpo jigaku/furikaeri jigaku/honbun jigaku/index kaiwa/debate kaiwa/guatemala kaiwa/index kaiwa/kiroku
kaiwa/ondoku kaiwa/warmup listening/index mastery/gram mastery/gram2 mastery/idiom mastery/index mastery/katsuyo
me/index mogi/chu2 mogi/chu3 mogi/exam mogi/index mogi/okayama mogi/vocab_chu2 mogi/vocab_chu3_2 mogi/vocab_chu3_3
vote/index vote/result words/index`.split(/\s+/);

/* ---------- 色の変換（OKLab で明るさを反転。色みは保つ） ---------- */
const NAMED = { white:'#ffffff', black:'#000000', red:'#ff0000', gray:'#808080', grey:'#808080', silver:'#c0c0c0',
  navy:'#000080', blue:'#0000ff', green:'#008000', orange:'#ffa500', gold:'#ffd700', crimson:'#dc143c',
  whitesmoke:'#f5f5f5', lightgray:'#d3d3d3', lightgrey:'#d3d3d3', darkgray:'#a9a9a9', dimgray:'#696969',
  ivory:'#fffff0', snow:'#fffafa', tomato:'#ff6347', purple:'#800080', teal:'#008080', yellow:'#ffff00', pink:'#ffc0cb' };
const lin = c => { c/=255; return c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4; };
const unlin = v => { v = v<=0.0031308 ? 12.92*v : 1.055*(v**(1/2.4))-0.055; return Math.round(Math.min(1,Math.max(0,v))*255); };
function toLab([r,g,b]){ r=lin(r); g=lin(g); b=lin(b);
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s]; }
function toRgbRaw([L,a,b]){ const l=(L+0.3963377774*a+0.2158037573*b)**3, m=(L-0.1055613458*a-0.0638541728*b)**3, s=(L-0.0894841775*a-1.2914855480*b)**3;
  return [4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s]; }
function toRgb(lab){ let [L,a,b]=lab, k=1;               // 表せない色は、色みを弱めて収める
  for(let i=0;i<24;i++){ const c=toRgbRaw([L,a*k,b*k]); if(c.every(v=>v>=-0.0005&&v<=1.0005)) return c.map(unlin); k*=0.9; }
  return toRgbRaw([L,0,0]).map(unlin); }
/* 考え方（明るい版・暗い版で共通の「面」と「字」を分ける）
   ・暗い面／色の濃い面（明るさ 0.62 未満）は、どちらの版でもそのまま。上に乗る白い字もそのまま。
     ＝紫の見出し帯や色つきボタンは反転させない（反転するとまぶしい帯になり、字も読みにくくなったため）。
   ・明るい面（白・生成り・薄い色つき）は暗い面に。白に近いほど少し明るい暗色（カード＞地）。
   ・暗い字は明るい字に。もともと明るい字（0.62 以上）はそのまま。
   ・変数や枠線のように使い道が決まらない色は、字にも面にも耐える中間の明るさへ寄せる。 */
const T=0.62;
const lift = (L,e) => 0.27+0.68*Math.pow((0.95-L)/0.95,e);          // 暗い色 → 明るい色
function darkSurface(L){ return L>=0.95 ? 0.19+(L-0.95) : 0.21+0.20*(0.95-L)/(0.95-T); }   // 明るい面 → 暗い面（0.62→0.41, 0.95→0.21/0.19, 1→0.24）
export function darkRgb(rgb,role){ const [L,a,b]=toLab(rgb); const C=Math.hypot(a,b); let L2=L, a2=a, b2=b, keep=false;
  const chroma = C>=0.05;
  if(role==='text'){ if(L>=T) keep=true; else L2=lift(L,0.55); }
  else if(role==='bg'){ if(L<T||(C>=0.09&&L<0.85)) keep=true; else L2=darkSurface(L); }
  else if(role==='var'){ if(chroma&&L<0.8) L2=Math.min(0.66,Math.max(0.58,L)); else if(L>=0.8) L2=darkSurface(L)+(L<0.93?0.06:0); else if(L<T) L2=lift(L,0.55); else keep=true; }
  else { if(L>=0.8) L2=darkSurface(L)+0.10;                           // 枠線・影など：薄い線は、暗い面の上で見える濃さに
         else if(chroma) L2=Math.min(0.68,Math.max(0.50,L)); else if(L<0.5) L2=lift(L,0.55); else keep=true; }
  if(keep) return null;
  if(L>=0.8){ if(C<0.012){ a2=-0.003; b2=-0.011; }                     // 白・生成りなどの地は、わずかに青みの暗色へそろえる（トップ画面と合わせる）
              else { a2*=1.7; b2*=1.7; } }                            // 薄い色つきの面（正解の緑・注意の黄）は、暗くしても見分けられるよう色みを足す
  else if(C<0.008){ a2=-0.003; b2=-0.011; }
  return toRgb([L2,a2,b2]); }
const hex2 = n => n.toString(16).padStart(2,'0');
function parseColor(tok){ let m; const t=tok.toLowerCase();
  if(t[0]==='#'){ let h=t.slice(1); if(h.length===3||h.length===4) h=[...h].map(c=>c+c).join('');
    if(h.length!==6&&h.length!==8) return null; const n=i=>parseInt(h.slice(i,i+2),16);
    return { rgb:[n(0),n(2),n(4)], a:h.length===8?n(6)/255:1 }; }
  if((m=t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,\/]+([\d.]+%?))?\s*\)$/)))
    return { rgb:[+m[1],+m[2],+m[3]].map(Math.round), a:m[4]==null?1:(m[4].endsWith('%')?parseFloat(m[4])/100:+m[4]) };
  if(NAMED[t]) return parseColor(NAMED[t]);
  return null; }
function fmt(rgb,a){ return a>=1 ? '#'+rgb.map(hex2).join('') : `rgba(${rgb.join(',')},${+a.toFixed(3)})`; }
const COLOR_RE = new RegExp('#[0-9a-fA-F]{3,8}\\b|rgba?\\([^()]*\\)|\\b(?:'+Object.keys(NAMED).join('|')+')\\b','gi');
/* 値の中の色をすべて暗い版に置き換える。変わらなければ null。 */
export function darkValue(value,prop){ let changed=false;
  const pr=(prop||'').toLowerCase();
  const role = /^(color|fill|stroke|caret-color|-webkit-text-fill-color)$/.test(pr) ? 'text' : /^background/.test(pr) ? 'bg' : /^--[\w-]*(line|border|bd|rule|sep)/.test(pr) ? 'other' : /^--/.test(pr) ? 'var' : 'other';
  const out=value.replace(/url\([^)]*\)|var\(\s*--[\w-]+|[\w-]*-[\w-]*|(#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|\b[a-zA-Z]+\b)/g,(tok,c)=>{
    if(!c) return tok; if(/^[a-zA-Z]+$/.test(c)&&!NAMED[c.toLowerCase()]) return tok;
    const p=parseColor(c); if(!p) return tok;
    if(p.a<1&&toLab(p.rgb)[0]<0.3) return tok;            // 半透明の黒（影・幕）はそのまま
    if(p.a===0) return tok;
    const d=darkRgb(p.rgb,role); if(!d) return tok; changed=true; return fmt(d,p.a); });
  return changed?out:null; }

/* ---------- CSS を読む（素朴な分解。入れ子の @media まで） ---------- */
const SKIP_PROP = /^(content|font|font-family|transition|animation|animation-name|will-change|filter|backdrop-filter|quotes|src)$/i;
const KEEP_PROP = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border-color|border-(top|right|bottom|left)-color|outline|outline-color|fill|stroke|box-shadow|text-shadow|-webkit-text-fill-color|opacity)$/i;
function splitTop(s,sep){ const out=[]; let d=0,q=null,cur=''; for(const ch of s){
    if(q){ cur+=ch; if(ch===q) q=null; continue; }
    if(ch==='"'||ch==="'"){ q=ch; cur+=ch; continue; }
    if(ch==='('||ch==='[') d++; if(ch===')'||ch===']') d--;
    if(ch===sep&&d===0){ out.push(cur); cur=''; } else cur+=ch; }
  out.push(cur); return out; }
function scopeSel(sel){ return splitTop(sel,',').map(s=>{ s=s.trim(); if(!s) return null;
    if(/^(:root|html)\b/.test(s)) return s.replace(/^(:root|html)/,'html[data-theme="dark"]');
    return 'html[data-theme="dark"] '+s; }).filter(Boolean).join(','); }
function darkDecls(body){ const out=[]; for(const d of splitTop(body,';')){ const i=d.indexOf(':'); if(i<0) continue;
    const prop=d.slice(0,i).trim(), val=d.slice(i+1).trim(); if(!prop||!val||SKIP_PROP.test(prop)) continue;
    const nv=darkValue(val,prop); if(nv) out.push(prop+':'+nv);
    else if(KEEP_PROP.test(prop)&&!/url\(/i.test(val)) out.push(prop+':'+val); }   // 変えない色も書き直す（元の重なり順を保つため）
  return out; }
function convertCss(css){ css=css.replace(/\/\*[\s\S]*?\*\//g,''); let i=0; const out=[];
  function block(){ const res=[]; while(i<css.length){
      let j=i, q=null; while(j<css.length){ const ch=css[j]; if(q){ if(ch===q) q=null; } else if(ch==='"'||ch==="'") q=ch; else if(ch==='{'||ch==='}'||ch===';') break; j++; }
      if(j>=css.length) { i=j; break; }
      const pre=css.slice(i,j).trim();
      if(css[j]==='}'){ i=j+1; return res; }
      if(css[j]===';'){ i=j+1; continue; }               // @import / @charset など
      i=j+1;
      if(/^@(media|supports|layer|container)\b/i.test(pre)){ const inner=block(); if(/^@media\b[^{]*\bprint\b/i.test(pre)&&!/screen/i.test(pre)) continue;
        if(inner.length) res.push(pre+'{'+inner.join('')+'}'); continue; }
      if(pre[0]==='@'){ let d=1; while(i<css.length&&d>0){ if(css[i]==='{') d++; else if(css[i]==='}') d--; i++; } continue; }   // @keyframes・@font-face は対象外
      let k=i, d=1, q2=null; while(k<css.length&&d>0){ const ch=css[k]; if(q2){ if(ch===q2) q2=null; } else if(ch==='"'||ch==="'") q2=ch; else if(ch==='{') d++; else if(ch==='}') d--; k++; }
      const body=css.slice(i,k-1); i=k; const ds=darkDecls(body); if(ds.length) res.push(scopeSel(pre)+'{'+ds.join(';')+'}\n'); }
    return res; }
  out.push(...block()); return out.join(''); }

/* ---------- HTML・JS に直接書かれた色（style="..." と el.style.x=...）---------- */
function inlineRules(texts){ const seen=new Map();
  const add=(prop,val)=>{ prop=prop.trim().toLowerCase(); val=val.trim().replace(/\s*!important$/,''); if(!/^(color|background|background-color|border(-(top|right|bottom|left))?(-color)?|outline|fill|stroke)$/.test(prop)) return;
    const nv=darkValue(val,prop); if(nv) seen.set(prop+'\u0000'+val,[prop,val,nv]); };
  for(const t of texts){
    for(const m of t.matchAll(/style\s*=\s*\\?(["'])([^"'<>]*?)\\?\1/g)) for(const d of splitTop(m[2],';')){ const i=d.indexOf(':'); if(i>0) add(d.slice(0,i),d.slice(i+1)); }
    for(const m of t.matchAll(/\.style\.(color|background|backgroundColor|borderColor)\s*=\s*(["'])([^"']+)\2/g)) add({backgroundColor:'background-color',borderColor:'border-color'}[m[1]]||m[1],m[3]); }
  const rules=[]; for(const [prop,val,nv] of seen.values()){ const sels=new Set(); const variants=new Set([val]);
    const p=parseColor(val); if(p&&p.a===1){ variants.add(`rgb(${p.rgb.join(', ')})`); }
    for(const v of variants) for(const sp of [':',': ']){ const frag=(prop+sp+v).replace(/"/g,'\\"');
      sels.add(`html[data-theme="dark"] [style*="${frag}"]`+(prop==='color'?`:not([style*="-${frag}"])`:'')); }
    rules.push([...sels].join(',')+'{'+prop+':'+nv+'!important}\n'); }
  return rules.join(''); }

/* ---------- ページごとに集めて出力 ---------- */
/* 機械的には作れない所の、ページごとの手書きの追加（処理が実行時に色を入れる所など） */
const EXTRA = {
  'eiken/index': 'html[data-theme="dark"] .gchip.on{background:color-mix(in srgb,var(--gc) 24%,#1c2025)}',
};
function build(id){ const file=path.join(ROOT,id+'.html'), dir=path.dirname(file); const html=fs.readFileSync(file,'utf8');
  let css=''; const texts=[html.replace(/<style[\s\S]*?<\/style>/gi,'')];
  for(const m of html.matchAll(/<link[^>]*rel=["']?stylesheet["']?[^>]*>/gi)){ const h=(m[0].match(/href=["']([^"']+)["']/)||[])[1]; if(!h||/^https?:/.test(h)) continue;
    const p=path.join(dir,h.split('?')[0]); if(fs.existsSync(p)) css+=fs.readFileSync(p,'utf8')+'\n'; }
  for(const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css+=m[1]+'\n';
  for(const m of html.matchAll(/<script[^>]*src=["']([^"']+)["']/gi)){ if(/^https?:/.test(m[1])) continue; const p=path.join(dir,m[1].split('?')[0]); if(fs.existsSync(p)){ const js=fs.readFileSync(p,'utf8'); texts.push(js);
      for(const s of js.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css+=s[1]+'\n'; } }
  const head=`/* 自動生成（tameshi/make_dark.mjs）。手で直さず、作り直すこと。元: ${id}.html */\n`+
    `html[data-theme="dark"]{color-scheme:dark;scrollbar-color:#4c5157 #14171c;background:#14171c;color:#e9ebef}\n`+
    // 色の指定が無い入力欄・選択欄のための下敷き（:where で優先度0。ページ側の指定があればそちらが勝つ）
    `:where(html[data-theme="dark"]) :where(select,input,textarea){background-color:#1c2025;color:#e9ebef;border-color:#4c5157}\n`;
  return head+convertCss(css)+inlineRules(texts)+(EXTRA[id]?EXTRA[id]+'\n':''); }

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  let bad=0; if(!CHECK) fs.mkdirSync(OUT,{recursive:true});
  for(const id of PAGES){ const out=build(id), f=path.join(OUT,id.replace('/','__')+'.css');
    if(CHECK){ if(!fs.existsSync(f)||fs.readFileSync(f,'utf8')!==out){ console.error('ちがい: '+f); bad++; } }
    else fs.writeFileSync(f,out); }
  console.log(CHECK?(bad?`NG ${bad} 件`:`OK ${PAGES.length} ページ`):`作成 ${PAGES.length} ページ → tameshi/dark/`); process.exit(bad?1:0); }
