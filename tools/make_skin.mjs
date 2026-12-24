#!/usr/bin/env node
/* tools/make_skin.mjs ─ 各ページの「暗い版」の色を、今のスタイルから機械的に作る
 * ------------------------------------------------------------------
 * 目的：ページごとに配色が別々（共通スタイルなし）なので、手で1色ずつ書くと見落としが出る。
 *       そこで、各ページのスタイルに書かれている色をすべて拾い、明るさを反転した色を
 *       html[data-theme="dark"] の下に同じセレクタで出力する。＝押した後の状態（正解・不正解など）も同じ規則で変わる。
 * さわらないもの：HTML・処理（JS）・保存データ・送信。出力は assets/skin/*.css だけ。
 * 使い方：node tools/make_skin.mjs          … 全ページぶんを作り直す
 *         node tools/make_skin.mjs --check  … 作り直した結果が今のファイルと同じか確かめる（違えば終了コード1）
 * ------------------------------------------------------------------ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'skin');
const CHECK = process.argv.includes('--check');

/* 対象：生徒が使うページ。紙に刷る模試（mogi/print）、先生用（admin）、実証用（trial）、試し版は対象外。
   トップ画面（index.html）は自前で明暗の色を持つので対象外。 */
export const PAGES = `aimode/index aimode/mypage aimode/pres challenge/index dojo/index eiken/index gojun/index
jigaku/bunpo jigaku/furikaeri jigaku/honbun jigaku/index kaiwa/bamen kaiwa/debate kaiwa/guatemala kaiwa/index kaiwa/kiroku
kaiwa/ondoku kaiwa/presenter kaiwa/warmup listening/index mastery/gram mastery/gram2 mastery/idiom mastery/index mastery/katsuyo
me/index mogi/chu2 mogi/chu3 mogi/exam mogi/index mogi/okayama mogi/vocab_chu2 mogi/vocab_chu3_2 mogi/vocab_chu3_3
vote/happyo vote/index vote/result words/index`.split(/\s+/);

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
/* 考え方：各ページの色・書体・角丸・影を、トップ画面と同じ「部品の色（--k-*）」に置き換える。
   明るい版／暗い版は --k-* の中身を入れ替えるだけ（ページごとの暗い版の規則は要らない）。
   ・白や生成りの面 → 紙／カード、灰色の字 → 墨／うす墨、枠線 → 細い線
   ・色つきは4系統（赤・黄土・緑・青）の落ち着いた色へ寄せる。薄い色つきの面はごく薄い色へ。
   ・見出しの帯（.hero）は帯をやめて、紙の地に墨の字＋下に細い線。
   ・グラデーションは単色に、影は無しに、角丸は4pxに、書体はゴシックにそろえる。 */
export const TOKENS_LIGHT = `--k-font:"Helvetica Neue",Arial,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Yu Gothic UI",Meiryo,sans-serif;`+
  `--k-ink:#16181d;--k-paper:#f5f4f0;--k-panel:#ffffff;--k-cell:#faf9f6;--k-line:#d6d3ca;--k-mute:#5a5e66;--k-off:#c4c1b8;--k-fill:#16181d;--k-onfill:#f5f4f0;`+
  `--k-red:#c23b22;--k-red-fill:#c23b22;--k-red-var:#c23b22;--k-red-bg:#fbeeeb;--k-amber:#8a6100;--k-amber-fill:#8a6100;--k-amber-var:#8a6100;--k-amber-bg:#faf3df;`+
  `--k-green:#17663a;--k-green-fill:#17663a;--k-green-var:#17663a;--k-green-bg:#eef6f1;--k-blue:#1b5596;--k-blue-fill:#1b5596;--k-blue-var:#1b5596;--k-blue-bg:#edf3fa;color-scheme:light`;
export const TOKENS_DARK = `--k-ink:#e9ebef;--k-paper:#1a1d22;--k-panel:#23272e;--k-cell:#1e2228;--k-line:#383e49;--k-mute:#a9b0bd;--k-off:#565d6a;--k-fill:#383e49;--k-onfill:#e9ebef;`+
  `--k-red:#f08a72;--k-red-fill:#a8402c;--k-red-var:#d9573c;--k-red-bg:#3d2a26;--k-amber:#f0b545;--k-amber-fill:#8a6100;--k-amber-var:#b98016;--k-amber-bg:#38301d;`+
  `--k-green:#74d6a0;--k-green-fill:#1f7a48;--k-green-var:#2f9460;--k-green-bg:#1e3329;--k-blue:#86bdf5;--k-blue-fill:#2f67ad;--k-blue-var:#4f86cc;--k-blue-bg:#1e2f45;color-scheme:dark;scrollbar-color:#565d6a #1a1d22`;
function hueName(a,b){ let h=Math.atan2(b,a)*180/Math.PI; if(h<0) h+=360; return (h>=330||h<40)?'red':h<115?'amber':h<215?'green':'blue'; }
const mixT=(tok,a)=>`color-mix(in srgb,var(${tok}) ${Math.round(a*100)}%,transparent)`;
/* 1色を部品の色に。ctx: 'band'（帯そのもの）/'inband'（帯の中）/''。role: text/bg/var/other */
export function skinColor(rgb,alpha,role,ctx,prop){ const [L,a,b]=toLab(rgb); const C=Math.hypot(a,b); const chroma = L>=0.85 ? C>=0.014 : C>=0.04; const h=hueName(a,b);
  if(alpha===0) return 'transparent';
  if(alpha<1){
    if(L<0.3&&!chroma){ if(role==='bg') return null; if(role==='text') return 'var(--k-mute)'; return 'var(--k-line)'; }       // 半透明の黒：幕はそのまま、線は細い線に
    if(L>0.9&&!chroma){ if(ctx){ return role==='text'?'var(--k-mute)':role==='bg'?'transparent':'var(--k-line)'; }
      return role==='text'?mixT('--k-onfill',alpha):role==='bg'?mixT('--k-panel',alpha):mixT('--k-onfill',alpha); }
    if(chroma) return mixT('--k-'+h+(role==='bg'?'-var':''),alpha);
    return mixT(role==='bg'?'--k-off':'--k-mute',alpha); }
  if(role==='var'){ const n=(prop||'').toLowerCase();
    if(chroma) return L>=0.85?`var(--k-${h}-bg)`:`var(--k-${h}-var)`;
    if(/^--(bg|paper|page|back|body)/.test(n)&&L>0.85) return 'var(--k-paper)';
    if(/(card|panel|white|surface|box)/.test(n)&&L>0.85) return 'var(--k-panel)';
    if(/(ink|text|fg|black|dark)/.test(n)&&L<0.5) return 'var(--k-ink)';
    if(/(gray|grey|mute|sub|soft|dim|light)/.test(n)&&L<0.8) return 'var(--k-mute)';
    return L>0.985?'var(--k-panel)':L>0.9?'var(--k-cell)':L>0.75?'var(--k-line)':L>0.45?'var(--k-mute)':'var(--k-ink)'; }
  if(role==='bg'){ if(ctx==='band') return 'transparent';
    if(chroma) return L>=0.85?`var(--k-${h}-bg)`:(L>=0.72&&C<0.09)?`color-mix(in srgb,var(--k-${h}) 30%,var(--k-off))`:`var(--k-${h}-fill)`;
    return L>0.985?'var(--k-panel)':L>=0.85?'var(--k-cell)':L>=0.6?'var(--k-off)':'var(--k-fill)'; }
  if(role==='text'){ if(ctx&&L>0.85) return 'var(--k-ink)';
    if(chroma) return L>=0.85?'var(--k-onfill)':`var(--k-${h})`;
    return L>0.9?'var(--k-onfill)':L>0.75?'var(--k-off)':L>0.45?'var(--k-mute)':'var(--k-ink)'; }
  if(chroma) return L>=0.85?(C<0.06?'var(--k-line)':`color-mix(in srgb,var(--k-${h}) 30%,var(--k-line))`):`var(--k-${h})`;
  return L>0.8?'var(--k-line)':L>0.5?'var(--k-off)':'var(--k-ink)'; }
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
/* 値の中の色をすべて部品の色に置き換える。色が無ければ null。 */
export function skinValue(value,prop,ctx){ let changed=false;
  const pr=(prop||'').toLowerCase();
  const role = /^(color|fill|stroke|caret-color|-webkit-text-fill-color)$/.test(pr) ? 'text' : /^background/.test(pr) ? 'bg' : /^--[\w-]*(line|border|bd|rule|sep)/.test(pr) ? 'other' : /^--/.test(pr) ? 'var' : 'other';
  const one=c=>{ if(/^[a-zA-Z]+$/.test(c)&&!NAMED[c.toLowerCase()]) return null; const p=parseColor(c); if(!p) return null; return skinColor(p.rgb,p.a,role,ctx,pr); };
  if(role==='bg'&&/gradient\(/i.test(value)){                       // グラデーションは単色に（最初の色）
    if(ctx==='band') return pr==='background-image'?'none':'transparent';
    const m=value.replace(/var\(\s*--[\w-]+\s*\)/g,'').match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)/);
    const vm=value.match(/gradient\([^,]*,\s*(var\(\s*--[\w-]+\s*\))/);
    const flat = vm&&(!m||value.indexOf(vm[1])<value.indexOf(m[0])) ? vm[1] : m ? (one(m[0])||m[0]) : null;
    if(!flat) return null; return pr==='background-image'?'none':flat; }
  const out=value.replace(/url\([^)]*\)|var\(\s*--[\w-]+|[\w-]*-[\w-]*|(#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|\b[a-zA-Z]+\b)/g,(tok,c)=>{
    if(!c) return tok; const d=one(c); if(!d) return tok; changed=true; return d; });
  return changed?out:null; }
const darkValue=(v,p)=>skinValue(v,p,'');

/* ---------- CSS を読む（素朴な分解。入れ子の @media まで） ---------- */
const SKIP_PROP = /^(content|font|font-family|transition|animation|animation-name|will-change|filter|backdrop-filter|quotes|src)$/i;
const KEEP_PROP = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border-color|border-(top|right|bottom|left)-color|outline|outline-color|fill|stroke|box-shadow|text-shadow|-webkit-text-fill-color|opacity)$/i;
function splitTop(s,sep){ const out=[]; let d=0,q=null,cur=''; for(const ch of s){
    if(q){ cur+=ch; if(ch===q) q=null; continue; }
    if(ch==='"'||ch==="'"){ q=ch; cur+=ch; continue; }
    if(ch==='('||ch==='[') d++; if(ch===')'||ch===']') d--;
    if(ch===sep&&d===0){ out.push(cur); cur=''; } else cur+=ch; }
  out.push(cur); return out; }
const BAND = /(^|[\s>+~])(\.hero|header)(?![\w-])/;  const INB = /\.crumbs?(?![\w-])/;                 // 見出しの帯にあたる選択子
function ctxOf(sel){ const parts=splitTop(sel,',').map(s=>s.trim()).filter(Boolean); if(!parts.length) return '';
  const k=parts.map(p=>{ const m=p.match(BAND); if(!m) return INB.test(p)?'inband':''; const rest=p.slice(m.index+m[0].length); return /^[^\s>+~]*$/.test(rest)&&!/:(hover|active)/.test(rest)?'band':'inband'; });
  return k.every(x=>x==='band')?'band':k.every(x=>x)?'inband':''; }
function scopeSel(sel){ return splitTop(sel,',').map(s=>{ s=s.trim(); if(!s) return null;
    if(/^(:root|html)(?![\w-])/.test(s)) return s.replace(/^(:root|html)/,'html:root');
    return 'html '+s; }).filter(Boolean).join(','); }
const RADIUS = /^border(-(top|bottom)-(left|right))?-radius$/i;
const clampLen = v => v.replace(/(\d*\.?\d+)(px|rem|em)\b/g,(m,n,u)=>{ const px=u==='px'?+n:+n*16; return px>4?'4px':m; });
function darkDecls(body,sel){ const out=[]; const ctx=ctxOf(sel||''); const isBody=/(^|,)\s*(html|body)\s*(,|$)/.test(sel||'');
  for(const d of splitTop(body,';')){ const i=d.indexOf(':'); if(i<0) continue;
    const prop=d.slice(0,i).trim(), val=d.slice(i+1).trim().replace(/\s*!important$/,''); const imp=/!important\s*$/.test(d)?'!important':''; if(!prop||!val) continue; const pl=prop.toLowerCase();
    if(pl==='font-family'){ if(!/mono|courier|consol/i.test(val)) out.push('font-family:var(--k-font)'+imp); continue; }
    if(RADIUS.test(pl)){ const nv=clampLen(val); if(nv!==val) out.push(prop+':'+nv+imp); continue; }
    if(/^--[\w-]*(radius|round|pill|rad)[\w-]*$|^--r\d*$/.test(pl)&&/^[\d.\spxrem]+$/.test(val)){ const nv=clampLen(val); if(nv!==val) out.push(prop+':'+nv); continue; }
    if(/^--[\w-]*shadow[\w-]*$/.test(pl)){ if(!/inset/.test(val)&&val!=='none') out.push(prop+':none'); continue; }
    if(pl==='border-width'){ const nv=val.replace(/\b[23]px\b/g,'1px'); if(nv!==val) out.push(prop+':'+nv+imp); continue; }
    if(pl==='text-shadow'){ if(val!=='none') out.push('text-shadow:none'+imp); continue; }
    if(pl==='box-shadow'){ if(val==='none'){ out.push('box-shadow:none'+imp); continue; }
      if(/inset|0 0 0 \d/.test(val)){ const nv=skinValue(val,'border-color',ctx); out.push('box-shadow:'+(nv||val)+imp); } else { const ring=!/:(hover|focus|active)/.test(sel||'')&&/(^|;)\s*background(-color)?\s*:\s*(#fff(fff)?\b|white\b|var\(--[\w-]*(card|panel|white|surface)[\w-]*\))/i.test(body)&&!/(^|;)\s*border(-(top|right|bottom|left))?\s*:/i.test(body); out.push('box-shadow:'+(ring?'0 0 0 1px var(--k-line)':'none')+imp); } continue; }
    if(SKIP_PROP.test(prop)) continue;
    if(isBody&&/^background(-color|-image)?$/.test(pl)){ out.push(pl==='background-image'?'background-image:none':prop+':var(--k-paper)'); continue; }
    let nv=skinValue(val,prop,ctx); const thin=v=>pl==='border'?v.replace(/^[23]px\b/,'1px'):(ctx==='band'&&pl==='border-bottom')?'0':/^border-(top|bottom)$/.test(pl)?v.replace(/^[34]px\b/,'1px'):v; if(nv) out.push(prop+':'+thin(nv)+imp);
    else if(KEEP_PROP.test(prop)&&!/url\(/i.test(val)) out.push(prop+':'+thin(val)+imp); }
  if(ctx==='band'&&out.some(x=>/^background/.test(x))) out.push('color:var(--k-ink)');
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
      const body=css.slice(i,k-1); i=k; const ds=darkDecls(body,pre); if(ds.length) res.push(scopeSel(pre)+'{'+ds.join(';')+'}\n'); }
    return res; }
  out.push(...block()); return out.join(''); }

/* ---------- HTML・JS に直接書かれた色（style="..." と el.style.x=...）---------- */
function inlineRules(texts){ const seen=new Map();
  const add=(prop,val)=>{ prop=prop.trim().toLowerCase(); val=val.trim().replace(/\s*!important$/,''); if(prop==='border-radius'){ const c=clampLen(val); if(c!==val) seen.set(prop+'\u0000'+val,[prop,val,c]); return; }
    if(!/^(color|background|background-color|border(-(top|right|bottom|left))?(-color)?|outline|fill|stroke)$/.test(prop)) return;
    const nv=darkValue(val,prop); if(nv) seen.set(prop+'\u0000'+val,[prop,val,nv]); };
  for(const t of texts){
    for(const m of t.matchAll(/style\s*=\s*\\?(["'])([^"'<>]*?)\\?\1/g)) for(const d of splitTop(m[2],';')){ const i=d.indexOf(':'); if(i>0) add(d.slice(0,i),d.slice(i+1)); }
    for(const m of t.matchAll(/\.style\.(color|background|backgroundColor|borderColor)\s*=\s*(["'])([^"']+)\2/g)) add({backgroundColor:'background-color',borderColor:'border-color'}[m[1]]||m[1],m[3]); }
  const rules=[]; for(const [prop,val,nv] of seen.values()){ const sels=new Set(); const variants=new Set([val]);
    const p=parseColor(val); if(p&&p.a===1){ variants.add(`rgb(${p.rgb.join(', ')})`); }
    for(const v of variants) for(const sp of [':',': ']){ const frag=(prop+sp+v).replace(/"/g,'\\"');
      sels.add(`html [style*="${frag}"]`+(prop==='color'?`:not([style*="-${frag}"])`:'')); }
    rules.push([...sels].join(',')+'{'+prop+':'+nv+'!important}\n'); }
  return rules.join(''); }

/* ---------- ページごとに集めて出力 ---------- */
/* 機械的には作れない所の、ページごとの手書きの追加（処理が実行時に色を入れる所など） */
const EXTRA = {
  // 下に固定される帯が半透明で、後ろのボタンが透けて重なって見えるので、不透明にする
  'vote/happyo': 'html .send{background:var(--k-paper);border-top:1px solid var(--k-line)}\nhtml .pick button.b{border-color:var(--k-red)}',
  'vote/index': 'html .send{background:var(--k-paper);border-top:1px solid var(--k-line)}\nhtml .pick button.b{border-color:var(--k-red)}',
  // 学年の欄だけ元のスタイルが無く、隣の番号・名前の欄と不ぞろいになるので合わせる
  'me/index': 'html .idrow select{font:inherit;font-size:16px;padding:7px 9px;border:1px solid var(--k-line);border-radius:4px;background:var(--k-panel);color:var(--k-ink)}',
  // 級ごとの色は処理がデータから入れている。スタイル側で墨1色にそろえ、選択中だけ青で示す
  'eiken/index': 'html .gchip,html .gchip .new{--gc:var(--k-ink)!important;--gcb:var(--k-blue-bg)!important}\nhtml .gchip.on{background:var(--k-blue-bg);border-color:var(--k-blue)}\nhtml .gchip .new{background:var(--k-fill);color:var(--k-onfill)}\nhtml .tech,html .gtile{--tc:var(--k-blue)!important;--tcb:var(--k-blue-bg)!important}\nhtml .pill{--pc:var(--k-blue-fill)!important}',
};
/* 絵文字はすべて元の色のまま残す（2026-12-13 けんじさんの指示）。下の emojiRules は使っていない。 */
const EMO='(?:\\p{Extended_Pictographic}|\\uFE0F|\\u200D|[\\u{1F3FB}-\\u{1F3FF}])';
function emojiRules(texts){ const all=texts.join('\n'); const yes=new Set(), no=new Set(), force=new Set();
  for(const m of all.matchAll(new RegExp('class=\\\\?["\']([\\w-]+)\\\\?["\'][^<>]*>\\s*([^<]*?)\\s*<','gu'))){ const t=m[2]; if(!t) continue;
    if(new RegExp('^'+EMO+'+$','u').test(t)) yes.add(m[1]); else if(!/^['"+\s]*$/.test(t)) no.add(m[1]); }
  for(const m of all.matchAll(/class=\\?["']([\w-]+)\\?["']>'\s*\+\s*[\w.\[\]]*(?:emoji|icon|ico)\b[\w.\[\]]*\s*\+\s*'</gi)) { yes.add(m[1]); force.add(m[1]); }
  const cls=[...yes].filter(c=>force.has(c)||!no.has(c)).sort(); return cls.length?cls.map(c=>'html .'+c).join(',')+'{filter:grayscale(1);opacity:.78}\n':''; }
function build(id){ const file=path.join(ROOT,id+'.html'), dir=path.dirname(file); const html=fs.readFileSync(file,'utf8');
  let css=''; const texts=[html.replace(/<style[\s\S]*?<\/style>/gi,'')];
  for(const m of html.matchAll(/<link[^>]*rel=["']?stylesheet["']?[^>]*>/gi)){ const h=(m[0].match(/href=["']([^"']+)["']/)||[])[1]; if(!h||/^https?:/.test(h)) continue;
    const p=path.join(dir,h.split('?')[0]); if(fs.existsSync(p)) css+=fs.readFileSync(p,'utf8')+'\n'; }
  for(const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css+=m[1]+'\n';
  for(const m of html.matchAll(/<script[^>]*src=["']([^"']+)["']/gi)){ if(/^https?:/.test(m[1])) continue; const p=path.join(dir,m[1].split('?')[0]); if(fs.existsSync(p)){ const js=fs.readFileSync(p,'utf8'); texts.push(js);
      for(const s of js.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css+=s[1]+'\n'; } }
  const head=`/* 自動生成（tools/make_skin.mjs）。手で直さず、作り直すこと。元: ${id}.html */\n`+
    `html{${TOKENS_LIGHT};background:var(--k-paper);color:var(--k-ink)}\nhtml[data-theme="dark"]{${TOKENS_DARK};filter:grayscale(.65)}\n`+   // 暗い版は絵文字もふくめて白黒（2026-12-13 けんじさんの指示）。明るい版はカラー
    
    `html body{font-family:var(--k-font);-webkit-font-smoothing:antialiased}\n`+
    `:where(html) :where(button,select,input,textarea){font-family:var(--k-font)}\n`+
    `:where(html[data-theme="dark"]) :where(select,input,textarea){background-color:var(--k-panel);color:var(--k-ink);border-color:var(--k-line)}\n`;
  const inlSh=/style=\\?["'][^"'>]*box-shadow\s*:/i.test(texts.join('\n'))?'html [style*="box-shadow"]{box-shadow:0 0 0 1px var(--k-line)!important}\n':'';
  return head+convertCss(css)+inlineRules(texts)+inlSh+(EXTRA[id]?EXTRA[id]+'\n':''); }

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  let bad=0; if(!CHECK) fs.mkdirSync(OUT,{recursive:true});
  for(const id of PAGES){ const out=build(id), f=path.join(OUT,id.replace('/','__')+'.css');
    if(CHECK){ if(!fs.existsSync(f)||fs.readFileSync(f,'utf8')!==out){ console.error('ちがい: '+f); bad++; } }
    else fs.writeFileSync(f,out); }
  console.log(CHECK?(bad?`NG ${bad} 件`:`OK ${PAGES.length} ページ`):`作成 ${PAGES.length} ページ → assets/skin/`); process.exit(bad?1:0); }
