/* admin/steam_core.js ─ STEAM 進捗状況表（先生用。admin/steam.html）の記録の決まり（画面を持たない。試験は tools/tests/steam_core.test.mjs）
 * ------------------------------------------------------------------
 * ■ 何を残すか
 *   ・クラスの一覧（先生が自分で足す。学年と組は導入先ごとにちがうので、ここでは決めない）。
 *   ・クラス × 段 の実施日（"2026-12-28" の形）。無いマスは「まだ」。
 *   ・段ごとの先生のメモ（「先生が話す所」に何を話したか、など）。
 *   生徒ひとりずつの記録は扱わない。
 *
 * ■ どこに残すか（2026-12-28 時点・仮）
 *   ・先生の端末の中だけ（localStorage の KEY）。どこにも送らない。GAS もシートも使わない。
 *   ・ほかの端末に持っていくとき、ほかの先生と合わせるときは、書き出し（JSON）→ 読みこみ。
 *   ・読みこみは「合わせる」：消さずに足す（merge）。読みこむ前の記録は BAK に1つ残し、もどせる。
 *
 * ■ 形（v:1）
 *   { v:1, seq:数, classes:[{ id:"c1", name:"2年1組" }], done:{ c1:{ literacy:"2026-12-28" } }, memo:{ literacy:"…" }, at:"2026-12-28" }
 *   段のしるし（literacy など）は admin/steam_data.js の id。ここでは段の一覧を持たない（どの id でも受け取る）。
 *
 * ■ GAS に足したい変更（まだ入れていない。先生が複数になって、シートで共有したくなったときの設計）
 *   ・DATAシート に新しいタブを1つ足す：「STEAM進捗」。今あるタブには触れない。
 *       A 日時 ／ B 種類（done・memo・class）／ C クラス名 ／ D 段のしるし ／ E 値（実施日。空なら取り消し。memo ならメモの文）／ F 端末のしるし
 *     1回の変更＝1行の追記（行は消さない・書きかえない）。いまの状態は、同じ「クラス × 段」のいちばん新しい行で決まる。
 *   ・受け口は2つ：kind:"steam"（1行足す）と action:"steam_get"（読むだけ。クラスの一覧・実施日・メモを返す）。合言葉は付けない。
 *   ・画面の側：開いたときに steam_get で読んで、端末の記録と merge で合わせる。マスを押すたびに送り、届かなかったぶんは端末にためて次に送る。
 *     実証モード（?site=aso）では送らない（ほかのページと同じ）。
 *   ・GAS_VERSION を1つ上げて、貼り直しは1回。
 * ------------------------------------------------------------------ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SteamCore = factory();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var KEY = "steam_road_v1", BAK = "steam_road_v1_bak", UI = "steam_road_ui_v1";
  var NAME_MAX = 16, MEMO_MAX = 2000, CLASS_MAX = 60;
  var FILE_APP = "steam_roadmap";

  function isDay(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.getUTCFullYear() === +p[0] && d.getUTCMonth() === +p[1] - 1 && d.getUTCDate() === +p[2];
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  /* その端末の「きょう」（先生の時計）。 */
  function dayOf(date) { var d = date || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  /* "2026-12-28" → "12/28"。年がちがうときだけ年を付ける（thisYear は数）。 */
  function fmtDay(s, thisYear) {
    if (!isDay(s)) return "";
    var p = s.split("-"), md = Number(p[1]) + "/" + Number(p[2]);
    return (thisYear && Number(p[0]) !== Number(thisYear)) ? p[0] + "/" + md : md;
  }
  function cleanName(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, NAME_MAX); }
  function cleanMemo(s) { return String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").slice(0, MEMO_MAX); }
  function isKey(s) { return typeof s === "string" && /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(s); }

  function empty() { return { v: 1, seq: 0, classes: [], done: {}, memo: {}, at: "" }; }

  /* どんなものが来ても、決まった形にそろえる（読めない所は落とす。落としても、ほかは残す）。 */
  function clean(x) {
    var s = empty();
    if (!x || typeof x !== "object") return s;
    var seen = {}, names = {};
    (Array.isArray(x.classes) ? x.classes : []).forEach(function (c) {
      if (!c || s.classes.length >= CLASS_MAX) return;
      var id = String(c.id || ""), name = cleanName(c.name);
      if (!/^c\d{1,6}$/.test(id) || seen[id] || !name || names[name]) return;
      seen[id] = 1; names[name] = 1; s.classes.push({ id: id, name: name });
      s.seq = Math.max(s.seq, Number(id.slice(1)));
    });
    s.seq = Math.max(s.seq, Number(x.seq) > 0 && Number(x.seq) < 1e6 ? Math.floor(Number(x.seq)) : 0);
    var done = x.done && typeof x.done === "object" ? x.done : {};
    s.classes.forEach(function (c) {
      var row = done[c.id], out = {};
      if (row && typeof row === "object") Object.keys(row).forEach(function (k) { if (isKey(k) && isDay(row[k])) out[k] = row[k]; });
      if (Object.keys(out).length) s.done[c.id] = out;
    });
    var memo = x.memo && typeof x.memo === "object" ? x.memo : {};
    Object.keys(memo).forEach(function (k) { var m = cleanMemo(memo[k]); if (isKey(k) && m.trim()) s.memo[k] = m; });
    s.at = isDay(x.at) ? x.at : "";
    return s;
  }
  function copy(s) { return clean(JSON.parse(JSON.stringify(s || {}))); }
  function touch(s, today) { s.at = isDay(today) ? today : dayOf(); return s; }

  function classById(s, id) { for (var i = 0; i < s.classes.length; i++) if (s.classes[i].id === id) return s.classes[i]; return null; }
  function classByName(s, name) { for (var i = 0; i < s.classes.length; i++) if (s.classes[i].name === name) return s.classes[i]; return null; }

  /* クラスを足す。同じ名前は足さない。返すのは { state, id, error }（state はいつも新しい写し）。 */
  function addClass(state, name, today) {
    var s = copy(state), n = cleanName(name);
    if (!n) return { state: s, id: "", error: "クラスの名前を入れてください。" };
    if (classByName(s, n)) return { state: s, id: classByName(s, n).id, error: "「" + n + "」は、もうあります。" };
    if (s.classes.length >= CLASS_MAX) return { state: s, id: "", error: "クラスは " + CLASS_MAX + " こまでです。" };
    s.seq += 1; var id = "c" + s.seq;
    s.classes.push({ id: id, name: n });
    return { state: touch(s, today), id: id, error: "" };
  }
  function renameClass(state, id, name, today) {
    var s = copy(state), c = classById(s, id), n = cleanName(name);
    if (!c) return { state: s, error: "そのクラスが見つかりません。" };
    if (!n) return { state: s, error: "クラスの名前を入れてください。" };
    var other = classByName(s, n);
    if (other && other.id !== id) return { state: s, error: "「" + n + "」は、もうあります。" };
    c.name = n;
    return { state: touch(s, today), error: "" };
  }
  /* クラスを消す。そのクラスの実施日もいっしょに消える（画面の側で、消す前にたずねる）。 */
  function removeClass(state, id, today) {
    var s = copy(state);
    s.classes = s.classes.filter(function (c) { return c.id !== id; });
    delete s.done[id];
    return touch(s, today);
  }
  /* ならびを1つ動かす（dir は -1 か +1）。 */
  function moveClass(state, id, dir, today) {
    var s = copy(state), i = -1;
    s.classes.forEach(function (c, k) { if (c.id === id) i = k; });
    var j = i + (dir < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= s.classes.length) return s;
    var t = s.classes[i]; s.classes[i] = s.classes[j]; s.classes[j] = t;
    return touch(s, today);
  }

  function dayAt(state, classId, stageId) { var r = state && state.done && state.done[classId]; return (r && r[stageId]) || ""; }
  /* 実施日を入れる（day が空なら消す）。 */
  function setDay(state, classId, stageId, day, today) {
    var s = copy(state);
    if (!classById(s, classId) || !isKey(stageId)) return s;
    if (day && !isDay(day)) return s;
    if (day) { (s.done[classId] = s.done[classId] || {})[stageId] = day; }
    else if (s.done[classId]) { delete s.done[classId][stageId]; if (!Object.keys(s.done[classId]).length) delete s.done[classId]; }
    return touch(s, today);
  }
  /* マスを押す：空なら きょう の日付が入り、入っていれば消える。 */
  function toggle(state, classId, stageId, today) {
    var t = isDay(today) ? today : dayOf();
    return setDay(state, classId, stageId, dayAt(state, classId, stageId) ? "" : t, t);
  }
  function setMemo(state, stageId, text, today) {
    var s = copy(state), m = cleanMemo(text);
    if (!isKey(stageId)) return s;
    if (m.trim()) s.memo[stageId] = m; else delete s.memo[stageId];
    return touch(s, today);
  }

  /* ---- 数える（stageIds は admin/steam_data.js のならび） ---- */
  function countClass(state, classId, stageIds) { return stageIds.filter(function (id) { return !!dayAt(state, classId, id); }).length; }
  function countStage(state, stageId) { return state.classes.filter(function (c) { return !!dayAt(state, c.id, stageId); }).length; }
  /* そのクラスの「次はここ」＝ならびの順で、まだ実施日の無い最初の段。ぜんぶ済みなら ""。 */
  function nextOf(state, classId, stageIds) { for (var i = 0; i < stageIds.length; i++) if (!dayAt(state, classId, stageIds[i])) return stageIds[i]; return ""; }
  function totalMarks(state) { var n = 0; Object.keys(state.done).forEach(function (c) { n += Object.keys(state.done[c]).length; }); return n; }

  /* ---- 書き出し・読みこみ ---- */
  function exportText(state, today) {
    var s = copy(state);
    return JSON.stringify({ app: FILE_APP, v: 1, exported: isDay(today) ? today : dayOf(), data: s }, null, 2);
  }
  function exportName(date) { var d = date || new Date(); return "steam_roadmap_" + dayOf(d) + "_" + pad(d.getHours()) + pad(d.getMinutes()) + ".json"; }
  function parseImport(text) {
    var o;
    try { o = JSON.parse(String(text || "")); } catch (e) { return { ok: false, error: "読めないファイルです（このページで書き出したファイルをえらんでください）。" }; }
    if (!o || o.app !== FILE_APP || !o.data) return { ok: false, error: "このページで書き出したファイルではないようです。" };
    if (Number(o.v) !== 1) return { ok: false, error: "このページより新しい形のファイルです。ページを読み直してから、もう一度。" };
    return { ok: true, state: clean(o.data), exported: isDay(o.exported) ? o.exported : "" };
  }
  /* 合わせる：消さずに足す。
     ・クラスは名前で同じとみなす。こちらに無い名前は、うしろに足す。
     ・実施日：来たほうに日付があるマスは、その日付にする。来たほうが空のマスは、こちらのまま（消さない）。
     ・メモ：こちらが空の段だけ、来たほうを入れる。両方にあって中身がちがうときは、こちらのメモの下に区切りを入れて足す。
     返すのは { state, added:{ classes, marks, changed, memos } }。 */
  function merge(state, incoming, today) {
    var s = copy(state), inc = clean(incoming), added = { classes: 0, marks: 0, changed: 0, memos: 0 };
    inc.classes.forEach(function (c) {
      var mine = classByName(s, c.name);
      if (!mine) {
        if (s.classes.length >= CLASS_MAX) return;
        s.seq += 1; mine = { id: "c" + s.seq, name: c.name }; s.classes.push(mine); added.classes++;
      }
      var row = inc.done[c.id] || {};
      Object.keys(row).forEach(function (k) {
        var cur = dayAt(s, mine.id, k);
        if (cur === row[k]) return;
        if (cur) added.changed++; else added.marks++;
        (s.done[mine.id] = s.done[mine.id] || {})[k] = row[k];
      });
    });
    Object.keys(inc.memo).forEach(function (k) {
      var a = s.memo[k] || "", b = inc.memo[k];
      if (!a.trim()) { s.memo[k] = b; added.memos++; }
      else if (a.trim() !== b.trim() && a.indexOf(b.trim()) < 0) { s.memo[k] = cleanMemo(a.replace(/\s+$/, "") + "\n――（読みこんだメモ）――\n" + b); added.memos++; }
    });
    return { state: touch(s, today), added: added };
  }

  /* ---- 学年でまとめる（学年別の一覧のため） ----
     クラスの名前の頭から学年を読む。「2年1組」「２年A組」「三年2組」「2-1」「2A」「中2」「高1」は読める。
     「1組」「英語講座」のように学年が分からない名前は ""（そのほか）。名前の付け方は先生の自由なので、読めなくても何も失わない。 */
  var KANJI = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6 };
  function gradeOf(name) {
    var s = String(name == null ? "" : name).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/[Ａ-Ｚａ-ｚ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/\s+/g, "");
    var m = /^(中|高|小)?(?:学|校)?([1-6一二三四五六])(年|[-‐－−ー・の]|[A-Za-z]|$)?/.exec(s);
    if (!m) return "";
    if (!m[1] && m[3] === undefined) return "";      /* 「1組」「3」など：学年とは決められない */
    if (!m[1] && m[3] === "") return "";
    var n = KANJI[m[2]] || Number(m[2]);
    return (m[1] || "") + n;
  }
  function gradeLabel(key) { return !key ? "そのほか" : /^[1-6]$/.test(key) ? key + "年" : key; }
  /* 返すのは [{ key, label, classes:[…] }]。学年の小さい順、学年が読めないクラスは最後。まとまりの中は、クラスの一覧のならびのまま。 */
  function groupByGrade(state) {
    var map = {}, keys = [];
    (state.classes || []).forEach(function (c) { var k = gradeOf(c.name); if (!map[k]) { map[k] = []; keys.push(k); } map[k].push(c); });
    var num = function (k) { return k ? Number(k.slice(-1)) : 99; }, pre = function (k) { return k.length > 1 ? "小中高".indexOf(k.charAt(0)) + 1 : 0; };
    keys.sort(function (a, b) { return (pre(a) - pre(b)) || (num(a) - num(b)); });
    if (map[""]) { keys = keys.filter(function (k) { return k !== ""; }); keys.push(""); }
    return keys.map(function (k) { return { key: k, label: gradeLabel(k), classes: map[k] }; });
  }

  return {
    KEY: KEY, BAK: BAK, UI: UI, NAME_MAX: NAME_MAX, MEMO_MAX: MEMO_MAX, CLASS_MAX: CLASS_MAX,
    isDay: isDay, dayOf: dayOf, fmtDay: fmtDay, cleanName: cleanName, empty: empty, clean: clean,
    classById: classById, classByName: classByName, addClass: addClass, renameClass: renameClass, removeClass: removeClass, moveClass: moveClass,
    dayAt: dayAt, setDay: setDay, toggle: toggle, setMemo: setMemo,
    countClass: countClass, countStage: countStage, nextOf: nextOf, totalMarks: totalMarks,
    gradeOf: gradeOf, gradeLabel: gradeLabel, groupByGrade: groupByGrade,
    exportText: exportText, exportName: exportName, parseImport: parseImport, merge: merge
  };
});
