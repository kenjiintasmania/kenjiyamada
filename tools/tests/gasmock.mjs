/* score_gas.gs を Node 上で動かすための最小のスプレッドシート模型 */
import { readFileSync } from "node:fs";
/* loadGas()            … いまの tools/score_gas.gs を動かす
   loadGas({src:文字列}) … 渡した中身を動かす（前の版と見くらべる・列を足した版を試す ときに使う） */
export function loadGas(opts){
  opts=opts||{};
  function Sheet(name){ this.name=name; this.v=[]; this.notes={}; }
  Sheet.prototype._ensure=function(r,c){
    while(this.v.length<r) this.v.push([]);
    for(const row of this.v) while(row.length<c) row.push("");
  };
  Sheet.prototype.getLastRow=function(){ let n=0;
    this.v.forEach((row,i)=>{ if(row.some(x=>x!=="" && x!=null)) n=i+1; }); return n; };
  Sheet.prototype.getLastColumn=function(){ let n=0;
    this.v.forEach(row=>{ row.forEach((x,j)=>{ if(x!=="" && x!=null) n=Math.max(n,j+1); }); }); return n; };
  Sheet.prototype.getMaxRows=function(){ return Math.max(this.v.length, 1); };
  Sheet.prototype.getMaxColumns=function(){ return Math.max(...this.v.map(r=>r.length), 1); };
  Sheet.prototype.insertColumnsAfter=function(a,n){ this._ensure(this.v.length||1, a+n); };
  /* 本物と同じく、pos 列めの左に n 列はさむ（もとの列は右へずれる。セルのメモもいっしょにずれる） */
  Sheet.prototype.insertColumnsBefore=function(pos,n){
    this._ensure(this.v.length||1, pos);
    for(const row of this.v) row.splice(pos-1, 0, ...new Array(n).fill(""));
    const moved={};
    for(const k of Object.keys(this.notes)){ const [r,c]=k.split(",").map(Number); moved[r+","+(c>=pos? c+n : c)]=this.notes[k]; }
    this.notes=moved; this.inserted=(this.inserted||0)+n;
  };
  Sheet.prototype.setFrozenRows=function(){};
  Sheet.prototype.appendRow=function(arr){ const n=this.getLastRow(); this.v.splice(n, 0, arr.slice()); };   // 本物と同じく、中身のある最後の行のすぐ下
  Sheet.prototype.insertRowsAfter=function(a,n){ const c=this.getMaxColumns(); for(let i=0;i<n;i++) this.v.splice(a, 0, new Array(c).fill("")); };
  const self=Sheet.prototype;
  self.getRange=function(r,c,nr,nc){
    const sh=this;
    /* "A2" のような書きかたも受ける（setPolicy が使う） */
    if(typeof r==="string"){ const m=r.match(/^([A-Z]+)(\d+)$/); if(!m) throw new Error("range: "+r);
      let col=0; for(const ch of m[1]) col=col*26+(ch.charCodeAt(0)-64);
      r=Number(m[2]); c=col; nr=1; nc=1; }
    nr=nr||1; nc=nc||1; sh._ensure(r+nr-1, c+nc-1);
    return {
      getValues(){ const o=[]; for(let i=0;i<nr;i++){ const row=[];
        for(let j=0;j<nc;j++) row.push(sh.v[r-1+i][c-1+j]); o.push(row);} return o; },
      getValue(){ return sh.v[r-1][c-1]; },
      setValues(m){ for(let i=0;i<nr;i++) for(let j=0;j<nc;j++) sh.v[r-1+i][c-1+j]=m[i][j]; return this; },
      setValue(x){ sh.v[r-1][c-1]=x; return this; },
      getNote(){ return sh.notes[r+","+c] || ""; },
      setNote(x){ if(x==null||x==="") delete sh.notes[r+","+c]; else sh.notes[r+","+c]=String(x); return this; },
      clearContent(){ for(let i=0;i<nr;i++) for(let j=0;j<nc;j++) sh.v[r-1+i][c-1+j]=""; return this; },
      /* 本物と同じく、その範囲の行だけを並べかえる（[{column,ascending}]） */
      sort(spec){
        const keys=Array.isArray(spec)?spec:[spec];
        const block=[]; for(let i=0;i<nr;i++) block.push(sh.v[r-1+i].slice(c-1, c-1+nc));
        block.sort((A,B)=>{
          for(const k of keys){
            const j=(k.column||k)-c, asc=k.ascending!==false;
            const a=A[j], b=B[j];
            const na=Number(a), nb=Number(b);
            let d;
            if(!isNaN(na)&&!isNaN(nb)&&a!==""&&b!=="") d=na-nb;
            else d=String(a).localeCompare(String(b));
            if(d) return asc? d : -d;
          }
          return 0;
        });
        for(let i=0;i<nr;i++) for(let j=0;j<nc;j++) sh.v[r-1+i][c-1+j]=block[i][j];
        return this;
      },
      setNumberFormat(){return this;}, setFontWeight(){return this;}, setBackground(){return this;}
    };
  };
  const SS={ sheets:{},
    getSheetByName(n){ return SS.sheets[n]||null; },
    insertSheet(n){ SS.sheets[n]=new Sheet(n); return SS.sheets[n]; },
    getSheets(){ return Object.values(SS.sheets); },
    toast(){}, getName(){ return "mock"; } };
  const g={
    SpreadsheetApp:{ openById(){ return SS; }, getActiveSpreadsheet(){ return SS; } },
    /* 本物のロックは、生徒の記録送信が握っていると先生の切りかえが取れない。
       模型では busy を立てると tryLock が取れない（waitLock は本物と同じく例外）。 */
    LockService:{ _busy:false, getScriptLock(){ const L=g.LockService; return {
      waitLock(){ if(L._busy) throw new Error("Lock timeout: another process was holding the lock for too long."); return true; },
      tryLock(){ return !L._busy; }, releaseLock(){} }; } },
    /* 本物は日時から作る。模型では呼ばれるたびに1つ進める（同じ秒に2回押しても
       別のセッションになる／固定値だと「開け直したのに同じ」を見落とすため）。 */
    Utilities:{ _n:0, formatDate(d,tz,f){ this._n++; return "20260916-0000" + String(this._n).padStart(2,"0"); } },
    ContentService:{ createTextOutput(t){ return { setMimeType(){ return {__text:t}; }, __text:t }; }, MimeType:{JSON:"json"} },
    console, Date, JSON, String, Number, Math, Object, Array, RegExp, isNaN, parseInt, parseFloat, Error,
  };
  const src=(opts.src!=null) ? String(opts.src) : readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
  const names=Object.keys(g);
  const fn=new Function(...names, src+"\n;return {doPost:doPost, gateStatus:gateStatus, setGate:setGate, rebuildMasteryTotals:rebuildMasteryTotals, rebuildMasteryBoard:rebuildMasteryBoard, rebuildUnitBoard:rebuildUnitBoard, rebuildJigakuUnits:(typeof rebuildJigakuUnits==='function'?rebuildJigakuUnits:null), __SS:SpreadsheetApp.openById()};");
  const api=fn(...names.map(k=>g[k]));
  api.call=function(obj){
    const out=api.doPost({postData:{contents:JSON.stringify(obj)}});
    return JSON.parse(out.__text!==undefined?out.__text:out);
  };
  api.dump=function(name){ const s=SS.getSheetByName(name); return s? s.v.map(r=>r.slice()) : null; };
  api.sheets=function(){ return Object.keys(SS.sheets); };
  api.setBusy=function(on){ g.LockService._busy=!!on; };
  /* 日付をまじめに作る（7日間レースのように「きょうから7日」を数えるテスト用）。 */
  api.realDates=function(){ g.Utilities.formatDate=function(d,tz,f){ const t=new Date(d.getTime()+9*3600000); const p=n=>String(n).padStart(2,"0"); return t.getUTCFullYear()+"-"+p(t.getUTCMonth()+1)+"-"+p(t.getUTCDate()); }; };
  api.sheet=function(name){ return SS.getSheetByName(name); };
  return api;
}
