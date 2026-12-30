/* admin/pin.js ─ 読むだけの先生ページ（生徒のようす・この7日間レース・企画書）の合言葉。
   受け側（tools/score_gas.gs・jigaku-47〜）は、番号ごとの記録を返す前に合言葉を確かめる。
   ・合言葉を聞くのは、受け側に断られたときだけ（古い受け側は合言葉を見ないので、そのまま読める）。
   ・控えは「受付の管理」（admin/index.html）と同じ admin_pin。「この端末に記憶」を付けたときだけ残す。 */
(function(){
  "use strict";
  var KEY = "admin_pin", cur = "", typed = false, box = null;
  try { cur = localStorage.getItem(KEY) || ""; } catch(e){}

  function hide(){ if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

  window.AdminPin = {
    /* 送る中身に合言葉を足す */
    add: function(obj){ obj.pin = cur.trim(); return obj; },
    /* 受け側の返事が「合言葉が違う」かどうか */
    refused: function(res){ return !!(res && res.result === "error" && /合言葉/.test(String(res.message || ""))); },
    /* 入力らんを before の前に出す。「読む」をおすと retry() を呼ぶ。返すのは、画面に出すひとこと */
    ask: function(before, retry){
      var msg = !cur ? "合言葉を入れてください。" : (typed ? "合言葉が違います。もう一度入れてください。" : "覚えていた合言葉が違います。入れ直してください。");
      hide();
      box = document.createElement("form");
      box.id = "pinbox";
      box.style.cssText = "display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:12px 0;font-size:14px";
      box.innerHTML = '<input id="pinin" type="password" placeholder="先生の合言葉" autocomplete="off" aria-label="先生の合言葉" ' +
        'style="font:inherit;height:40px;padding:0 12px;border:1px solid #c9c7c0;border-radius:8px">' +
        '<label><input id="pinkeep" type="checkbox"> この端末に記憶</label><button type="submit">読む</button>';
      before.parentNode.insertBefore(box, before);
      box.addEventListener("submit", function(e){
        e.preventDefault();
        cur = document.getElementById("pinin").value.trim(); typed = true;
        var keep = document.getElementById("pinkeep").checked;
        try { if (keep) localStorage.setItem(KEY, cur); else localStorage.removeItem(KEY); } catch(err){}
        hide(); retry();
      });
      document.getElementById("pinin").focus();
      return msg;
    }
  };
})();
