/* theme.js ─ 画面の色（明るい／暗い）を、選んだとおりに出す
 * ------------------------------------------------------------------
 * ・選択はこの端末の保存キー ui_theme_v1 の1つだけ（"dark" か "light"）。トップ画面のボタンで切り替える。
 * ・学習の記録、名前、先生への送信には一切さわらない。読むのも書くのもこのキーだけ。
 * ・どちらの版でも、そのページ用の見た目のファイル（skin/フォルダ__ページ.css）を読み込む。
 *   トップと同じ設計にそろえるためのもので、暗い版は色の変数を入れ替えるだけ。
 * ・このファイルは各ページの <head> の最後で読む（画面が出る前に色を決めるため）。
 * ------------------------------------------------------------------ */
(function(){
  "use strict";
  var KEY="ui_theme_v1", root=document.documentElement;
  var me=document.currentScript&&document.currentScript.src||"";
  var base=me.split(/[?#]/)[0].replace(/[^\/]*$/,"");                 // このファイルのある場所（…/assets/）
  var site=base.replace(/[^\/]+\/$/,"");             // サイトの根（…/kenjiyamada/）
  function saved(){ try{ return localStorage.getItem(KEY)==="dark"?"dark":"light"; }catch(e){ return "light"; } }
  var theme=window.__THEME_FORCE||saved();            // __THEME_FORCE は試し版の確認用（保存はしない）
  var id=window.__THEME_PAGE;
  if(!id){ var p=location.href.split(/[?#]/)[0]; if(site&&p.indexOf(site)===0) p=p.slice(site.length);
    if(!p||/\/$/.test(p)) p+="index.html"; id=p.replace(/\.html$/,""); }
  if(theme==="dark") root.setAttribute("data-theme","dark");
  if(id!=="index"&&/^[a-z0-9_]+\/[a-z0-9_]+$/.test(id))               // そのページ用の見た目（明るい版・暗い版の両方が入っている）
    document.write('<link rel="stylesheet" href="'+base+'skin/'+id.replace("/","__")+'.css'+(window.__THEME_V?'?v='+window.__THEME_V:'')+'">');
})();
