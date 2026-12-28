/* tools/tests/yomimono_send.test.mjs ─ 読み物の本だなの送信（yomimono/send.js）を、受け側の模型（gasmock）につないで確かめる。
   ・前の版の受け側（kind:"yomimono" を知らない版）には、感想を1つも送らない（版を聞くだけ）。
   ・新しい版になったら、端末にたまっているぶんが、まとめて届く。届いたものは送りなおさない。
   ブラウザは使わない（localStorage・fetch・location をここで用意する）。本物の受け側には何も送らない。
   使い方: node tools/tests/yomimono_send.test.mjs                                     */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { loadGas } from "./gasmock.mjs";
const require = createRequire(import.meta.url);
const C = require("../../yomimono/core.js"), BOOKS = require("../../yomimono/books.js");
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

const NOW_SRC = readFileSync(new URL("../score_gas.gs", import.meta.url), "utf8");
const OLD_SRC = NOW_SRC.replace(/var GAS_VERSION = "jigaku-\d+";/, 'var GAS_VERSION = "jigaku-41";')
  .replace(/^.*data\.kind === "yomimono".*\n/m, "");            // 1つ前の版＝この kind を知らない受け側
ok(/jigaku-41/.test(OLD_SRC) && !/data\.kind === "yomimono"/.test(OLD_SRC), "前の版の模型が作れている");
const SEND_SRC = readFileSync(new URL("../../yomimono/send.js", import.meta.url), "utf8");

/* 端末1台ぶんの世界を作る。gas＝いまつながっている受け側の模型（あとで取りかえられる）。 */
function device(opts) {
  opts = opts || {};
  const store = Object.assign({}, opts.ls || {}), sentLog = [];
  const world = { gas: opts.gas, down: false };
  const win = {
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    location: { search: opts.search || "" },
    document: { readyState: "complete", getElementById: () => null, addEventListener() {} },
    SITE: { isTrial: !!opts.trial, gasFor: () => "https://gas.test/exec", tag: p => { if (opts.trial) p.site = "aso"; return p; } },
    YomiCore: C, YOMI_BOOKS: BOOKS,
    fetch: (url, o) => {
      const body = JSON.parse(o.body); sentLog.push(body);
      if (world.down) return Promise.reject(new Error("offline"));
      return Promise.resolve({ text: () => Promise.resolve(JSON.stringify(world.gas.call(body))) });
    },
    Promise, JSON, Date, String, Number, Object, RegExp
  };
  win.window = win;
  new Function("window", "localStorage", "location", "document", "fetch", "SITE", SEND_SRC)(win, win.localStorage, win.location, win.document, win.fetch, win.SITE);
  return { S: win.YomiSend, store, sentLog, world, win };
}
/* 端末の記録（yomimono_v1）を、本物の決まり（core.js）で作る。 */
function records(list) {
  const st = C.readStore(null);
  list.forEach(([id, ja, en], i) => { const b = C.find(BOOKS, id);
    if (ja) C.setDone(st, b, "ja", ja, 1798370000000 + i * 1000);
    if (en) C.setDone(st, b, "en", en, 1798370500000 + i * 1000); });
  return C.writeStore(st);
}
const tabs = G => JSON.stringify(G.sheets().map(n => [n, G.dump(n)]));
const kinds = d => d.sentLog.map(b => b.kind || ("action:" + b.action));

console.log("— 前の版の受け側には、感想を送らない —");
{ const OLD = loadGas({ src: OLD_SRC }), before = tabs(OLD);
  const d = device({ gas: OLD, ls: { mado_year: "3", mado_num: "７", yomimono_v1: records([["7-1", "オオカミが本を読むのがおもしろい", "The wolf likes books."], ["6-1", "カメがおそいのがおもしろい", ""]]) } });
  ok(d.S.status() === "yet", "送る前は「まだ」 " + d.S.status());
  let r = await d.S.flush();
  ok(r === "old" && JSON.stringify(kinds(d)) === '["action:policy"]', "版を聞いただけで、感想は送っていない " + JSON.stringify(kinds(d)));
  ok(!JSON.stringify(d.sentLog).includes("オオカミ") && !JSON.stringify(d.sentLog).includes('"cls"'), "聞くときに、感想も学年・番号も付けていない");
  ok(before === tabs(OLD) && !OLD.sheets().includes("読み物"), "★受け側のタブは、どれも変わらない");
  ok(d.S.status() === "old" && !d.store.yomimono_sent_v1, "様子は「準備ができたら届く」。届いた控えは作らない");
  r = await d.S.flush();
  ok(r === "old" && d.sentLog.length === 1, "開いたままのあいだは、すぐには聞きなおさない");

  console.log("— 受け側が新しくなったら、たまっているぶんが、まとめて届く —");
  const NEW = loadGas({ src: NOW_SRC });
  const d2 = device({ gas: NEW, ls: d.store });                       // 同じ端末で、ページを開きなおした
  const keep = d2.store.yomimono_v1;
  r = await d2.S.flush();
  ok(r === "ok" && JSON.stringify(kinds(d2)) === '["action:policy","yomimono"]', "版を聞いてから、1回で送る " + JSON.stringify(kinds(d2)));
  const p = d2.sentLog[1];
  ok(p.cls === "3" && p.num === "7" && p.rows.length === 2 && !("name" in p) && !("site" in p), "学年・番号（半角）と、本2冊。名前は付けない " + JSON.stringify([p.cls, p.num, p.rows.map(x => x.id)]));
  const s = NEW.dump("読み物");
  ok(s.length === 3 && s.some(x => x[3] === "7級" && x[7] === "オオカミが本を読むのがおもしろい" && x[9] === "The wolf likes books." && x[12] === "✓") && s.some(x => x[3] === "6級" && x[9] === ""), "シートに2行 " + JSON.stringify(s.slice(1).map(x => [x[3], x[4], x[12]])));
  ok(d2.S.status() === "ok" && d2.store.yomimono_v1 === keep, "様子は「届いている」。端末の記録は書きかえない");
  r = await d2.S.flush();
  ok(r === "ok" && d2.sentLog.length === 2, "届いたものは、送りなおさない");

  console.log("— あとから言えた感想だけが、足されて届く —");
  const st = C.readStore(d2.store.yomimono_v1);
  C.setDone(st, C.find(BOOKS, "6-1"), "en", "The turtle is very slow.", 1798379000000);
  C.setDone(st, C.find(BOOKS, "5-1"), "ja", "カラスがまっ黒な布をおるのがおもしろい", 1798379100000);
  d2.store.yomimono_v1 = C.writeStore(st);
  ok(d2.S.status() === "yet", "新しい感想があると「まだ」");
  r = await d2.S.flush();
  const q = d2.sentLog[d2.sentLog.length - 1];
  ok(r === "ok" && d2.sentLog.length === 3 && q.kind === "yomimono" && q.rows.map(x => x.id).sort().join() === "5-1,6-1", "版は聞きなおさず、届いていない本だけ送る " + JSON.stringify(kinds(d2)));
  const s2 = NEW.dump("読み物");
  ok(s2.length === 4 && s2.some(x => x[3] === "6級" && x[9] === "The turtle is very slow." && x[12] === "✓"), "6級の行に英語が入って読破 " + JSON.stringify(s2.slice(1).map(x => [x[3], x[4], x[12]])));

  console.log("— 届かなかったときは、次の機会にまた送る —");
  const st2 = C.readStore(d2.store.yomimono_v1);
  C.setDone(st2, C.find(BOOKS, "5-1"), "en", "The crow makes black cloth.", 1798379200000);
  d2.store.yomimono_v1 = C.writeStore(st2);
  d2.world.down = true; r = await d2.S.flush();
  ok(r === "fail" && d2.S.status() === "yet", "つながらない → 届いたことにしない " + r);
  d2.world.down = false; NEW.setBusy(true); r = await d2.S.flush(); NEW.setBusy(false);
  ok(r === "fail" && d2.S.status() === "yet", "受け側が混んでいる → 届いたことにしない " + r);
  r = await d2.S.flush();
  ok(r === "ok" && d2.S.status() === "ok" && NEW.dump("読み物").length === 4, "次の機会に届く。行は増えない");

  console.log("— 受け側が前の版にもどっていたら、止まる —");
  const st3 = C.readStore(d2.store.yomimono_v1);
  C.setDone(st3, C.find(BOOKS, "4-1"), "ja", "メロンは足がおそいのがおもしろい", 1798379300000);
  d2.store.yomimono_v1 = C.writeStore(st3);
  d2.world.gas = OLD; r = await d2.S.flush();
  ok(r === "old" && before === tabs(OLD), "「未知の kind」が返ったら、届いたことにしない。前の版のタブは変わらない " + r);
  const d3 = device({ gas: OLD, ls: d2.store }); r = await d3.S.flush();
  ok(r === "old" && JSON.stringify(kinds(d3)) === '["action:policy"]', "次に開いたときは、また版から聞く " + JSON.stringify(kinds(d3)));
}

console.log("— 送らないとき —");
{ const NEW = loadGas({ src: NOW_SRC });
  const rec = records([["7-1", "オオカミが本を読むのがおもしろい", ""]]);
  let d = device({ gas: NEW, ls: { yomimono_v1: rec } });
  ok(await d.S.flush() === "noid" && d.S.status() === "noid" && d.sentLog.length === 0, "学年と番号が無い端末は、何も送らない");
  d = device({ gas: NEW, ls: { mado_year: "3", yomimono_v1: rec } });
  ok(await d.S.flush() === "noid" && d.sentLog.length === 0, "番号だけ無くても、送らない");
  d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "7" } });
  ok(await d.S.flush() === "none" && d.S.status() === "none" && d.sentLog.length === 0, "記録が無ければ、版も聞かない");
  d = device({ gas: NEW, trial: true, ls: { mado_year: "3", mado_num: "7", yomimono_v1: rec } });
  ok(await d.S.flush() === "trial" && d.S.status() === "trial" && d.sentLog.length === 0, "実証モードでは送らない");
  d = device({ gas: NEW, search: "?open=all", ls: { mado_year: "3", mado_num: "7", yomimono_v1: rec } });
  ok(await d.S.flush() === "preview" && d.sentLog.length === 0, "ためし読み（?open=all）では送らない");
  ok(!NEW.sheets().includes("読み物"), "ここまで、タブ「読み物」は作られていない");

  console.log("— 番号を変えたら、前の人の「届いた」を引きつがない —");
  d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "7", yomimono_v1: rec } });
  ok(await d.S.flush() === "ok" && d.S.status() === "ok", "7番で届く");
  d.store.mado_num = "8";
  ok(d.S.status() === "other" && await d.S.flush() === "other", "8番にすると、同じ人かどうかを聞くまで送らない");
  ok(await d.S.same() === "ok" && NEW.dump("読み物").length === 3, "「同じ人」なら、8番の行として届く");
}

console.log("— 26冊ぜんぶ読破した端末 —");
{ const NEW = loadGas({ src: NOW_SRC });
  const st = C.readStore(null);
  BOOKS.forEach((b, i) => { C.setDone(st, b, "ja", "感想" + i, 1798370000000 + i); C.setDone(st, b, "en", "I like it " + i, 1798371000000 + i); });
  const d = device({ gas: NEW, ls: { mado_year: "2", mado_num: "15", yomimono_v1: C.writeStore(st) } });
  const r = await d.S.flush(), s = NEW.dump("読み物");
  ok(r === "ok" && s.length === 27 && s.slice(1).every(x => x[12] === "✓") && d.sentLog.length === 2, "1回で26行。ぜんぶ読破の印 " + r + " " + s.length);
  ok(new Set(s.slice(1).map(x => x[3] + "|" + x[4])).size === 26, "級と巻の組は、26とおり");
}

console.log("— 番号を 05 と入れた端末（頭の 0 は取って送る） —");
{ const NEW = loadGas({ src: NOW_SRC });
  const b = C.find(BOOKS, "7-1"), st = C.readStore(null);
  C.setDone(st, b, "ja", "オオカミが本を読むのがおもしろい", 1798370000000);
  const d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "05", yomimono_v1: C.writeStore(st) } });
  const r1 = await d.S.flush();
  C.setDone(st, b, "en", "The wolf likes books.", 1798370100000);
  d.store.yomimono_v1 = C.writeStore(st);
  const r2 = await d.S.flush(), s = NEW.dump("読み物");
  ok(r1 === "ok" && r2 === "ok" && s.length === 2, "同じ本の行は1つ（2つに分かれない） " + s.length);
  ok(s[1][2] === 5 && s[1][12] === "✓", "番号は 5、読破の印が付く " + JSON.stringify([s[1][2], s[1][12]]));
}

console.log("— 1台を何人かで使う（前の人の記録を、次の番号で送らない） —");
{ const NEW = loadGas({ src: NOW_SRC });
  const b1 = C.find(BOOKS, "7-1"), b2 = C.find(BOOKS, "6-1"), stA = C.readStore(null);
  C.setDone(stA, b1, "ja", "オオカミが本を読むのがおもしろい", 1798370000000);
  const d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "12", yomimono_v1: C.writeStore(stA) } });
  const r1 = await d.S.flush();
  ok(r1 === "ok" && d.store.yomimono_owner_v1 === "3/12", "送ったら、本だなの持ち主を控える " + d.store.yomimono_owner_v1);
  d.store.mado_num = "13";                                   // 次の人が番号を入れた
  const n0 = d.sentLog.length, r2 = await d.S.flush();
  ok(r2 === "other" && d.sentLog.length === n0 && d.S.status() === "other", "番号が変わったら、聞くまで送らない " + r2);
  const x = d.S.other();
  ok(x && x.owner === "3/12" && x.who === "3/13", "だれの記録で、いまはだれか " + JSON.stringify(x));
  ok(d.S.swap() === true && Object.keys(C.readStore(d.store.yomimono_v1).books).length === 0, "「ちがう人」→ 本だなは空から");
  ok(JSON.parse(d.store.yomimono_shelf_v1)["3/12"] === C.writeStore(stA), "前の人の記録は、消さずにしまってある");
  const stB = C.readStore(d.store.yomimono_v1);
  C.setDone(stB, b2, "ja", "カメがおそいのがおもしろい", 1798370200000);
  d.store.yomimono_v1 = C.writeStore(stB);
  const r3 = await d.S.flush(), s = NEW.dump("読み物");
  ok(r3 === "ok" && s.length === 3 && s[1][2] === 12 && s[2][2] === 13 && s[2][3] === "6級", "13番の行には、13番の人が読んだ本だけ " + s.length);
  d.store.mado_num = "12";                                   // 前の人がもどってきた
  ok((await d.S.flush()) === "other" && d.S.swap() === true, "もどってきたときも、聞いてから切りかえる");
  const back = C.readStore(d.store.yomimono_v1);
  ok(back.books["7-1"] && back.books["7-1"].ja.t === "オオカミが本を読むのがおもしろい" && !back.books["6-1"], "前の人の本だなが、そのまま出てくる");
  ok(JSON.parse(d.store.yomimono_shelf_v1)["3/13"] === C.writeStore(stB), "13番の人の記録も、しまってある");
  const r4 = await d.S.flush(), s2 = NEW.dump("読み物");
  ok(r4 === "ok" && s2.length === 3, "切りかえても、シートの行はふえない " + r4 + " " + s2.length);
}
console.log("— 番号を直しただけ（同じ人） —");
{ const NEW = loadGas({ src: NOW_SRC });
  const b1 = C.find(BOOKS, "7-1"), st = C.readStore(null);
  C.setDone(st, b1, "ja", "オオカミが本を読むのがおもしろい", 1798370000000);
  const d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "13", yomimono_v1: C.writeStore(st) } });
  await d.S.flush();
  d.store.mado_num = "12";
  ok((await d.S.flush()) === "other", "番号が変わったら、いったん止まる");
  const r = await d.S.same(), s = NEW.dump("読み物");
  ok(r === "ok" && d.S.other() === null && s.length === 3 && s[2][2] === 12, "「同じ人」→ 直した番号でも届く（本だなはそのまま） " + r);
  ok(Object.keys(C.readStore(d.store.yomimono_v1).books).length === 1 && !d.store.yomimono_shelf_v1, "記録は動かさない");
}
console.log("— 前の版から使っている端末・記録の無い端末 —");
{ const NEW = loadGas({ src: NOW_SRC });
  const b1 = C.find(BOOKS, "7-1"), st = C.readStore(null);
  C.setDone(st, b1, "ja", "オオカミが本を読むのがおもしろい", 1798370000000);
  // 持ち主の控えが無く、12番として届けた控えだけがある端末で、番号が 13 になっている
  const d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "13", yomimono_v1: C.writeStore(st),
    yomimono_sent_v1: JSON.stringify({ who: "3/12", got: { "7-1:ja": 1 }, ver: 42 }) } });
  ok((await d.S.flush()) === "other" && d.sentLog.length === 0, "最後に届けた相手を持ち主と見て、止まる");
  // 記録がまだ無い端末は、番号を変えても聞かない。最初の1冊は、いまの番号で届く
  const e = device({ gas: NEW, ls: { mado_year: "3", mado_num: "20", yomimono_owner_v1: "3/12" } });
  ok((await e.S.flush()) === "none" && e.store.yomimono_owner_v1 === "3/20" && e.S.other() === null, "記録が無ければ、いまの人の本だな");
  e.store.yomimono_v1 = C.writeStore(st);
  ok((await e.S.flush()) === "ok" && NEW.dump("読み物")[1][2] === 20, "最初の感想は、そのまま届く");
}

console.log("— 耳から読む（2択）の記録：最後まで聞いた本の数を送る（受け側 jigaku-43〜）。本だなの切りかえでは、いっしょに しまう・出す —");
{ const NEW = loadGas({ src: NOW_SRC }), before = tabs(NEW);
  const ears = (list) => { const m = C.readMimi(null), st = C.readStore(null);
    list.forEach(([id, n, q], i) => { C.mimiStart(m, st, id, 1798370000000 + i); if (q) C.mimiDone(m, id, n, q, 1798370001000 + i); }); return C.writeMimi(m); };
  // 耳の記録だけがある端末（感想はまだ無い）
  const A = ears([["7-1", 11, 13]]);
  const d = device({ gas: NEW, ls: { mado_year: "3", mado_num: "12", yomimono_mimi_v1: A } });
  ok(d.S.status() === "yet" && (await d.S.flush()) === "ok" && JSON.stringify(kinds(d)) === '["action:policy","yomimono"]', "耳の記録だけの本も、版を聞いてから届く " + JSON.stringify(kinds(d)));
  let y = NEW.dump("読み物");
  ok(y.length === 2 && y[0].length === 19 && y[0].slice(0, 13).join("|") === "更新日時|学年|番号|級|巻|題|本文の語数|日本語の感想|日本語の日時|英語の感想|英語の日時|英語の語数|読破"
     && y[0].slice(13).join("|") === "耳でつかめた数|耳の問題数|耳で聞いた回数|耳：はじめて最後まで|耳：いちばん新しい回|耳が先", "★前からある13列はそのまま。耳の6列は右はし " + JSON.stringify(y[0].slice(13)));
  ok(y[1][1] === 3 && y[1][2] === 12 && y[1][3] === "7級" && y[1][4] === 1 && y[1][5] === C.find(BOOKS, "7-1").title && y[1][7] === "" && y[1][9] === "" && y[1][12] === ""
     && y[1][13] === 11 && y[1][14] === 13 && y[1][15] === 1 && y[1][16] instanceof Date && y[1][16].getTime() === 1798370001000 && y[1][17].getTime() === 1798370001000 && y[1][18] === "✓",
     "耳だけの本＝感想のらんは空。数・問題数・回数・時刻・耳が先 が入る " + JSON.stringify(y[1].slice(12)));
  ok(d.store.yomimono_owner_v1 === "3/12" && d.S.status() === "ok" && JSON.parse(d.store.yomimono_sent_v1).ear["7-1"] === "11/13/1" && JSON.parse(d.store.yomimono_sent_v1).ver === 43, "この本だなは 3年12番の人のもの。届いた控えに耳の数");
  let n0 = d.sentLog.length;
  ok((await d.S.flush()) === "ok" && d.sentLog.length === n0, "届いた耳の数は、送りなおさない");
  // あとから感想が通ったら、同じ行に入る。耳の数は動かない
  d.store.yomimono_v1 = records([["7-1", "オオカミがネコをこわがるのがおもしろい", ""]]);
  ok((await d.S.flush()) === "ok", "感想も届く");
  y = NEW.dump("読み物");
  ok(y.length === 2 && y[1][7] === "オオカミがネコをこわがるのがおもしろい" && y[1][13] === 11 && y[1][15] === 1 && y[1][18] === "✓", "同じ行に感想が入る。耳の数はそのまま " + JSON.stringify(y[1].slice(7)));
  // もう一度聞いて、数がふえた → 送りなおす。へった回では、数は へらない
  { const m = C.readMimi(d.store.yomimono_mimi_v1); C.mimiDone(m, "7-1", 13, 13, 1798370900000); d.store.yomimono_mimi_v1 = C.writeMimi(m); }
  ok(d.S.status() === "yet" && (await d.S.flush()) === "ok", "やりなおして数がふえたら、もう一度送る");
  y = NEW.dump("読み物");
  ok(y.length === 2 && y[1][13] === 13 && y[1][14] === 13 && y[1][15] === 2 && y[1][16].getTime() === 1798370001000 && y[1][17].getTime() === 1798370900000 && y[1][18] === "✓"
     && y[1][7] === "オオカミがネコをこわがるのがおもしろい", "数は多いほう・回数は2・はじめての時刻はそのまま・新しい回の時刻が入る " + JSON.stringify(y[1].slice(13)));
  { const m = C.readMimi(d.store.yomimono_mimi_v1); C.mimiDone(m, "7-1", 4, 13, 1798370950000); d.store.yomimono_mimi_v1 = C.writeMimi(m); }
  ok((await d.S.flush()) === "ok" && NEW.dump("読み物")[1][13] === 13 && NEW.dump("読み物")[1][15] === 3, "★少ない回のあとも、数は へらない（点は引かない）。回数だけふえる");
  ok(tabs(NEW) !== before && JSON.stringify(NEW.sheets().filter((n) => n !== "読み物").map((n) => [n, NEW.dump(n)])) === JSON.stringify(JSON.parse(before).filter((t) => t[0] !== "読み物")), "★ほかのタブは、どれも変わらない");
  // とちゅうでやめた本（最後まで聞いていない）は、送らない
  { const h = device({ gas: NEW, ls: { mado_year: "3", mado_num: "15", yomimono_mimi_v1: ears([["7-1", 0, 0]]) } }); const b5 = tabs(NEW);
    ok((await h.S.flush()) === "none" && h.sentLog.length === 0 && b5 === tabs(NEW) && h.store.yomimono_owner_v1 === "3/15", "とちゅうまでの耳の記録だけでは、何も送らない（版も聞かない）"); }
  // 受け側がまだ jigaku-42：感想は今までどおり届く。耳の数は送らずに待つ
  { const V42 = NOW_SRC.replace(/var GAS_VERSION = "jigaku-\d+";/, 'var GAS_VERSION = "jigaku-42";').replace("ear = earOf(r);", "ear = null;").replace(/ ears:1,/g, "");
    ok(/jigaku-42/.test(V42) && /ear = null;/.test(V42) && !/yomimono:1, ears:1/.test(V42), "jigaku-42 の模型が作れている");
    const G42 = loadGas({ src: V42 });
    const ls = { mado_year: "3", mado_num: "16", yomimono_mimi_v1: ears([["7-1", 9, 13], ["6-1", 15, 18]]), yomimono_v1: records([["7-1", "オオカミがネコをこわがるのがおもしろい", ""]]) };
    const p = device({ gas: G42, ls });
    ok((await p.S.flush()) === "old" && JSON.stringify(kinds(p)) === '["action:policy","yomimono"]' && !JSON.stringify(p.sentLog).includes('"mn"') && p.sentLog[1].rows.length === 1, "感想だけを、今までの形で送る。耳の数は付けない " + JSON.stringify(kinds(p)));
    let z = G42.dump("読み物");
    ok(z.length === 2 && z[1][7] === "オオカミがネコをこわがるのがおもしろい" && (z[1][13] === "" || z[1][13] === undefined) && p.S.status() === "old" && Object.keys(JSON.parse(p.store.yomimono_sent_v1).ear).length === 0, "感想は届く。耳の数は、端末に残って待つ");
    n0 = p.sentLog.length;
    ok((await p.S.flush()) === "old" && p.sentLog.length === n0, "開いたままのあいだは、聞きなおさない（10分おく）");
    // 耳だけの人：版を聞くだけで、何も送らない
    const q2 = device({ gas: G42, ls: { mado_year: "3", mado_num: "17", yomimono_mimi_v1: ears([["7-1", 9, 13]]) } });
    ok((await q2.S.flush()) === "old" && JSON.stringify(kinds(q2)) === '["action:policy"]' && G42.dump("読み物").length === 2, "耳だけの人は、版を聞くだけ");
    // 先生が貼りなおした（jigaku-43）あと、ページを開きなおす → たまっていた耳の数が届く
    const G43 = loadGas({ src: NOW_SRC });
    G43.call({ kind: "yomimono", cls: "3", num: "16", rows: p.sentLog[1].rows });      // 貼りなおす前に入っていた感想の行（13列の時代の行）
    const p2 = device({ gas: G43, ls: p.store });
    ok((await p2.S.flush()) === "ok" && JSON.stringify(kinds(p2)) === '["action:policy","yomimono"]', "開きなおすと、版を聞いて、耳の数がまとめて届く " + JSON.stringify(kinds(p2)));
    z = G43.dump("読み物");
    ok(z.length === 3 && z[1][7] === "オオカミがネコをこわがるのがおもしろい" && z[1][13] === 9 && z[1][14] === 13 && z[2][3] === "6級" && z[2][13] === 15 && z[2][14] === 18 && z[2][7] === "", "前からある行の右に耳の数。耳だけの本は新しい行 " + JSON.stringify(z.slice(1).map((r) => r.slice(13, 16))));
    ok(z[1][18] === "✓" && z[2][18] === "✓", "耳が先の印が入る " + JSON.stringify([z[1][18], z[2][18]]));
    // 本を開いてから耳に入った本は、耳が先の印が付かない
    { const m = C.readMimi(null), st0 = C.readStore(null); C.mimiSeen(m, "5-1", 1798370000000); C.mimiStart(m, st0, "5-1", 1798370001000); C.mimiDone(m, "5-1", 10, 19, 1798370002000);
      const r = device({ gas: G43, ls: { mado_year: "3", mado_num: "18", yomimono_mimi_v1: C.writeMimi(m) } });
      ok((await r.S.flush()) === "ok" && G43.dump("読み物")[3][13] === 10 && G43.dump("読み物")[3][14] === 19 && G43.dump("読み物")[3][18] === "", "読んでから耳に入った本は、耳が先の印なし " + JSON.stringify(G43.dump("読み物")[3].slice(13))); }
    // 版を 43 とおぼえている端末が、42 にもどった受け側に当たった → 耳の数は届いたことにしない
    const p3 = device({ gas: G42, ls: Object.assign({}, p2.store) });
    { const m = C.readMimi(p3.store.yomimono_mimi_v1); C.mimiDone(m, "7-1", 12, 13, 1798371000000); p3.store.yomimono_mimi_v1 = C.writeMimi(m); }
    ok((await p3.S.flush()) === "old" && JSON.parse(p3.store.yomimono_sent_v1).ear["7-1"] === "9/13/1" && JSON.parse(p3.store.yomimono_sent_v1).ver === 42 && p3.S.status() === "old", "受け側が前の版にもどっていたら、耳の数は「届いた」にしない");
  }
  // 別の人（耳の記録だけの本だなでも、聞く）
  const e = device({ gas: NEW, ls: { mado_year: "3", mado_num: "12", yomimono_mimi_v1: A, yomimono_owner_v1: "3/12" } });
  e.store.mado_num = "13";
  const x = e.S.other();
  ok(x && x.owner === "3/12" && x.who === "3/13" && e.S.status() === "other" && (await e.S.flush()) === "other", "耳の記録だけの本だなでも、番号が変わったら、同じ人かどうかを聞く");
  ok(e.S.swap() === true && e.store.yomimono_owner_v1 === "3/13", "「ちがう人」→ 切りかわる");
  ok(Object.keys(C.readMimi(e.store.yomimono_mimi_v1).books).length === 0, "13番の人の耳の記録は、空から");
  ok(JSON.parse(e.store.yomimono_shelf_v1)["mimi:3/12"] === A, "12番の人の耳の記録は、しまってある（消えない）");
  e.store.yomimono_mimi_v1 = ears([["7-2", 5, 12]]);       // 13番の人が、耳で1冊
  e.store.mado_num = "12";
  ok(e.S.other() && e.S.other().kept === true && e.S.swap() === true, "番号をもどす → しまってある本だなが出てくる");
  ok(e.store.yomimono_mimi_v1 === A && C.mimiOf(C.readMimi(e.store.yomimono_mimi_v1), "7-1").n === 11, "12番の人の耳の記録が、そのまま もどる");
  ok(C.mimiOf(C.readMimi(JSON.parse(e.store.yomimono_shelf_v1)["mimi:3/13"]), "7-2").n === 5, "13番の人の耳の記録は、しまってある");
  // 感想と耳の両方がある本だなの切りかえ
  const f = device({ gas: NEW, ls: { mado_year: "3", mado_num: "30", yomimono_owner_v1: "3/30", yomimono_mimi_v1: A,
    yomimono_v1: records([["7-1", "オオカミがネコをこわがるのがおもしろい", "The wolf is afraid of cats."]]) } });
  const mine = f.store.yomimono_v1;
  f.store.mado_num = "31";
  ok(f.S.swap() === true && Object.keys(C.readStore(f.store.yomimono_v1).books).length === 0 && Object.keys(C.readMimi(f.store.yomimono_mimi_v1).books).length === 0, "感想も耳も、空の本だなに切りかわる");
  f.store.yomimono_mimi_v1 = ears([["7-1", 2, 13]]);       // 31番の人が、耳で1冊
  f.store.mado_num = "30";
  ok(f.S.swap() === true && f.store.yomimono_v1 === mine && f.store.yomimono_mimi_v1 === A, "もどすと、感想も耳も、そのまま もどる");
  // 本のページを開いただけの印は、記録に数えない
  const m0 = C.readMimi(null); C.mimiSeen(m0, "7-1", 5);
  const g = device({ gas: NEW, ls: { mado_year: "3", mado_num: "40", yomimono_owner_v1: "3/12", yomimono_mimi_v1: C.writeMimi(m0) } });
  ok(g.S.other() === null && (await g.S.flush()) === "none" && g.store.yomimono_owner_v1 === "3/40", "本を開いただけの端末は、番号を変えても聞かない");
}

console.log(`\n${fail ? "✗" : "✓"} yomimono_send: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
