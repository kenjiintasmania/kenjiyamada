/* tools/tests/yomimono_mimi.test.mjs ─ 読み物の本だなの「耳から読む（2択）」の画面の流れを確かめる。
   yomimono/index.html の中のスクリプトを、そのまま、小さな画面の模型の上で動かす（ブラウザも jsdom も使わない）。
   ・音は、にせの読み上げ（何を・どの速さで読んだかを控えるだけ）。時間は、にせの時計で進める。
   ・本物の受け側には何も送らない（fetch は、呼ばれた回数を数えるだけ）。
   使い方: node tools/tests/yomimono_mimi.test.mjs                                        */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const C = require("../../yomimono/core.js"), BOOKS = require("../../yomimono/books.js");
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

const HTML = readFileSync(new URL("../../yomimono/index.html", import.meta.url), "utf8");
const SEND_SRC = readFileSync(new URL("../../yomimono/send.js", import.meta.url), "utf8");
const cut = HTML.lastIndexOf("<script>"), PAGE_SRC = HTML.slice(cut + 8, HTML.lastIndexOf("</script>"));
const IDS = (HTML.slice(0, cut).match(/id="([A-Za-z_0-9]+)"/g) || []).map((s) => s.slice(4, -1));
ok(PAGE_SRC.indexOf("mimiPick") > 0 && IDS.indexOf("viewMimi") >= 0 && IDS.indexOf("earSoon") >= 0, "画面のスクリプトと、耳のらんが取り出せている");

const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/* 端末1台ぶんの世界。opts: ls（端末の記録）・search（?open=all など）・hash・tts（false で読み上げ無し）・autoEnd（読み終わりの合図を出すか） */
function device(opts) {
  opts = opts || {};
  const store = Object.assign({}, opts.ls || {}), writes = [], fetches = [], spoken = [];
  let cancels = 0, now = 0, seq = 0; const timers = [];
  const el = (id) => {
    const cls = new Set(id === "viewMimi" || id === "viewBook" || id === "previewNote" || id === "saveNote" || id === "yomiSwap" ? ["hide"] : []);
    return { id, innerHTML: "", textContent: "", value: "", parentNode: null, _on: {},
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c),
        toggle: (c, f) => { const on = f === undefined ? !cls.has(c) : !!f; on ? cls.add(c) : cls.delete(c); return on; } },
      addEventListener(ev, fn) { (this._on[ev] = this._on[ev] || []).push(fn); },
      appendChild() {}, getAttribute() { return null; }, focus() {}, scrollIntoView() {} };
  };
  const els = {}; IDS.forEach((id) => { els[id] = el(id); });
  const docOn = {}, winOn = {};
  const win = {
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); writes.push(k); } },
    location: { search: opts.search || "", hash: opts.hash || "" },
    document: { readyState: "complete", getElementById: (id) => els[id] || null, createElement: () => el(""),
      addEventListener: (ev, fn) => { (docOn[ev] = docOn[ev] || []).push(fn); } },
    addEventListener: (ev, fn) => { (winOn[ev] = winOn[ev] || []).push(fn); },
    scrollTo() {},
    setTimeout: (fn, ms) => { const id = ++seq; timers.push({ id, at: now + (ms || 0), fn }); return id; },
    clearTimeout: (id) => { const i = timers.findIndex((x) => x.id === id); if (i >= 0) timers.splice(i, 1); },
    SITE: { isTrial: false, gasFor: () => "https://gas.test/exec", tag: (p) => p, classes: ["1", "2", "3"] },
    YomiCore: C, YOMI_BOOKS: BOOKS,
    fetch: (url, o) => { fetches.push(o && o.body); return Promise.resolve({ text: () => Promise.resolve('{"ok":true,"version":"jigaku-42"}') }); },
    Promise, JSON, Date, String, Number, Object, RegExp, Math, Array
  };
  if (opts.tts !== false) {
    win.SpeechSynthesisUtterance = function (text) { this.text = text; this.volume = 1; this.rate = 1; this.lang = ""; };
    win.speechSynthesis = { getVoices: () => [{ lang: "ja-JP", name: "J" }, { lang: "en-GB", name: "B" }, { lang: "en-US", name: "U" }],
      speak: (u) => { spoken.push(u); }, cancel: () => { cancels++; } };
  }
  win.window = win; win.self = win;
  const names = ["window", "document", "localStorage", "location", "setTimeout", "clearTimeout", "fetch", "SITE", "speechSynthesis", "SpeechSynthesisUtterance"];
  const args = names.map((k) => win[k]);
  new Function(...names, SEND_SRC)(...args);
  new Function(...names, "YomiSend", PAGE_SRC)(...args, win.YomiSend);
  const d = { store, writes, fetches, spoken, els, win,
    cancels: () => cancels,
    /* にせの時計を ms だけ進める（その間に鳴るはずの合図を、順に鳴らす）。 */
    tick(ms) { const end = now + ms;
      for (;;) { timers.sort((a, b) => a.at - b.at || a.id - b.id); const x = timers[0]; if (!x || x.at > end) break; timers.shift(); now = x.at; x.fn(); }
      now = end; },
    go(hash) { win.location.hash = hash; (winOn.hashchange || []).forEach((fn) => fn({})); },
    html: () => els.viewMimi.innerHTML,
    shown: (id) => !els[id].classList.contains("hide"),
    click(attrs) { const t = { getAttribute: (k) => (k in attrs ? attrs[k] : null), parentNode: els.viewMimi };
      els.viewMimi._on.click.forEach((fn) => fn.call(els.viewMimi, { target: t })); },
    key(k, repeat) { let stopped = false; (docOn.keydown || []).forEach((fn) => fn({ key: k, repeat: !!repeat, preventDefault() { stopped = true; } })); return stopped; },
    /* いま画面に出ている2つの文（左・右の順）と、その見た目のしるし。 */
    pair() { const out = [], re = /<button class="([^"]*)" type="button" lang="en" data-m="pick" data-side="(\d)">([^<]*)<\/button>/g; let m;
      while ((m = re.exec(els.viewMimi.innerHTML))) out[Number(m[2])] = { cls: m[1], text: unesc(m[3]) };
      return out; },
    /* 音が流れて押せるようになるまで待つ → 正しい文（または、はずれの文）のほうを押す。押したがわを返す。 */
    arm() { d.tick(1000); d.tick(70); },
    answer(q, right) { const p = d.pair(), side = p.findIndex((x) => x && x.text === (right ? q.ok : q.ng)); d.click({ "data-m": "pick", "data-side": String(side) }); return side; },
    last: () => spoken[spoken.length - 1],
    mimi: () => C.readMimi(store[C.MIMI_KEY] || null)
  };
  return d;
}
const L = (id) => C.mimiList(C.find(BOOKS, id));
const WHO = { mado_year: "3", mado_num: "12" };

console.log("— 本だな：耳の入口は、開いている・2択のある本にだけ出る —");
{ const d = device({ ls: WHO });
  const sh = d.els.shelves.innerHTML;
  ok(d.shown("viewShelf") && !d.shown("viewMimi"), "はじめは本だな");
  ok(sh.includes('href="#m=7-1"') && sh.includes("2択 13問"), "7級の1冊目に、耳の入口（2択 13問）");
  ok(!sh.includes('href="#m=7-2"') && !sh.includes('href="#m=7-3"'), "まだ開いていない2冊目・3冊目には出ない");
  ok(sh.includes('href="#m=6-1"') && sh.includes('href="#m=2-1"') && !sh.includes('href="#m=6-2"'), "ほかの段も、開いている1冊目にだけ出る");
  ok(d.els.earSoon.textContent === "", "26冊ぜんぶに2択があるので「準備中」の一言は出ない " + d.els.earSoon.textContent);
  d.go("#m=7-2"); ok(d.shown("viewShelf") && !d.shown("viewMimi"), "開いていない本の耳には、入れない（本だなにもどる）");
  d.go("#m=9-9"); ok(d.shown("viewShelf") && !d.shown("viewMimi"), "無い本の耳にも、入れない");
  ok(d.writes.length === 0 && d.spoken.length === 0, "ここまでで、端末には何も書かない。音も出さない");
}

console.log("— 1冊を最後まで（当てる・ちがうほうを押す・次へ・キーボード） —");
{ const d = device({ ls: WHO }), Q = L("7-1");
  d.go("#m=7-1");
  ok(d.shown("viewMimi") && !d.shown("viewShelf") && d.html().includes("▶ はじめる（13問）"), "耳の入口の画面");
  ok(!/Kakitaro is not strong|A big kaki comes/.test(d.html()) && !d.html().includes('class="story"'), "本文は出ない");
  ok(/data-r="slow" aria-pressed="true"/.test(d.html()) && /data-r="norm" aria-pressed="false"/.test(d.html()), "7級は、最初ゆっくり");
  ok(d.writes.length === 0, "入口を見ただけでは、何も書かない");
  d.click({ "data-m": "go" });
  ok(d.spoken.length === 1 && d.spoken[0].volume === 0, "はじめるを押したその場で、音量0の空読み（音を出せるようにする）");
  let p = d.pair();
  ok(p.length === 2 && [p[0].text, p[1].text].sort().join("|") === [Q[0].ok, Q[0].ng].sort().join("|"), "2つの英文が先に出る " + JSON.stringify(p.map((x) => x.text)));
  ok(d.spoken.length === 1 && !p[0].cls.includes("armed"), "まだ音は流れていない（押せない）");
  d.click({ "data-m": "pick", "data-side": "0" });
  ok(d.html().includes("1 ／ 13") && d.html().includes("つかめた 0"), "音が流れる前に押しても、何も起きない");
  d.tick(999); ok(d.spoken.length === 1, "1秒たつまでは流れない");
  d.tick(1); d.tick(70);
  ok(d.spoken.length === 2 && d.last().text === C.sayText(Q[0].say) && d.last().rate === 0.75 && d.last().lang === "en-US" && d.last().voice.lang === "en-US", "1秒後に、その場面の音（ゆっくり 0.75・英語の声）");
  ok(d.pair()[0].cls.includes("armed"), "音が流れはじめたら、押せる");
  let m = d.mimi().books["7-1"];
  ok(m && m.s > 0 && m.f === 1 && !m.at, "はじめた印（耳が先）だけが残る。まだ「最後まで」ではない");
  // 1問目：当てる
  const c0 = d.cancels(); d.answer(Q[0], true);
  ok(d.html().includes("つかめた 1") && d.html().includes("✓ つかめた！") && d.cancels() > c0, "当てたら、音を止めて「つかめた」");
  ok(d.pair().some((x) => x.cls.includes("hit")) && d.pair().some((x) => x.cls.includes("rest")), "押した文にしるし");
  d.tick(330);
  ok(d.html().includes("2 ／ 13") && d.pair().some((x) => x.text === Q[1].ok), "すぐ次の場面へ（0.33秒）");
  // 2問目：ちがうほう → 正しい文が光る → 正しい文だけもう一度 → 次へ
  d.arm(); const n1 = d.spoken.length; d.answer(Q[1], false);
  p = d.pair();
  ok(p.find((x) => x.text === Q[1].ok).cls.includes("glow") && p.find((x) => x.text === Q[1].ng).cls.includes("rest"), "ちがうほうを押したら、正しい文が光る");
  ok(d.html().includes("つかめた 1") && !/×|まちがい|不正解|ざんねん/.test(d.html()), "数は減らない。×や「まちがい」の字は出さない");
  d.tick(250); d.tick(70);
  ok(d.spoken.length === n1 + 1 && d.last().text === C.sayText(Q[1].ok), "正しい文だけ、もう一度流れる");
  d.click({ "data-m": "pick", "data-side": "0" }); d.click({ "data-m": "pick", "data-side": "1" });
  ok(d.html().includes("2 ／ 13") && d.html().includes("つかめた 1"), "光っているあいだに押しても、数は変わらない");
  d.last().onend(); d.tick(699); ok(d.html().includes("2 ／ 13"), "読み終わって 0.7秒までは、そのまま");
  d.tick(1); ok(d.html().includes("3 ／ 13"), "読み終わったら、次の場面へ");
  // 3問目：ちがうほう →「次へ」で待たずに進む
  d.arm(); d.answer(Q[2], false); d.click({ "data-m": "next" });
  ok(d.html().includes("4 ／ 13") && d.html().includes("つかめた 1"), "「次へ」で、待たずに進める");
  // 4問目：キーボード
  d.arm(); const side = d.pair().findIndex((x) => x.text === Q[3].ok);
  ok(d.key(side === 0 ? "ArrowLeft" : "ArrowRight", true) === false && d.html().includes("4 ／ 13") && d.html().includes("つかめた 1"), "押しっぱなしのくり返しは数えない（聞かずに進まない）");
  ok(d.key(side === 0 ? "ArrowLeft" : "ArrowRight") === true && d.html().includes("つかめた 2"), "キーボードの ← → でも押せる");
  d.tick(330);
  // 5問目：速さを切りかえる・もう一度きく
  d.arm(); let n2 = d.spoken.length; d.click({ "data-m": "rate", "data-r": "norm" }); d.tick(70);
  ok(d.store[C.RATE_KEY] === "norm" && d.spoken.length === n2 + 1 && d.last().rate === 1 && d.last().text === C.sayText(Q[4].say), "「ふつう」にすると、その速さで流しなおす。えらびを端末におぼえる");
  n2 = d.spoken.length; d.click({ "data-m": "again" }); d.tick(70);
  ok(d.spoken.length === n2 + 1 && d.last().text === C.sayText(Q[4].say), "「もう一度きく」で、同じ場面がもう一度");
  ok(d.html().includes("5 ／ 13"), "聞きなおしても、問題は進まない");
  const sides = [];
  for (let i = 4; i < 13; i++) { if (i > 4) d.arm(); sides.push(d.answer(Q[i], true)); d.tick(330); }
  ok(sides.includes(0) && sides.includes(1), "正しい文は、左にも右にも出る " + sides.join(""));
  ok(d.html().includes("最後まで聞けた") && /<b>11<\/b> ／ 13/.test(d.html()) && d.html().includes("width:85%"), "最後に「耳でつかめた数」のバー（11／13）");
  ok(d.html().includes("金色") && d.html().includes('class="card mend first"'), "読む前に耳から入った本＝金色の知らせ");
  ok(d.html().includes('href="#b=7-1"') && !d.html().includes('href="#m=7-2"'), "本文へ行ける。まだ開いていない次の本の耳は、すすめない");
  m = d.mimi().books["7-1"];
  ok(m.n === 11 && m.q === 13 && m.f === 1 && m.c === 1 && m.at > 0, "端末の耳の記録に、数が残る " + JSON.stringify(m));
  ok(!("yomimono_v1" in d.store) && !d.writes.includes("yomimono_v1") && !d.writes.includes("yomimono_sent_v1"), "感想の記録には、何も書かない");
  d.tick(5000); await Promise.resolve();
  ok(d.fetches.length === 1 && /"action":"policy"/.test(d.fetches[0]) && !/"cls"|"mn"/.test(d.fetches[0]), "最後まで聞いたら、受け側の版を聞く（版が読めないうちは、数も学年・番号も送らない） " + d.fetches.length);
  // 本だなにもどる
  d.go("");
  ok(d.shown("viewShelf") && d.els.shelves.innerHTML.includes("耳でつかめた <b>11／13</b>") && d.els.shelves.innerHTML.includes('class="ear first"'), "本だなの入口に、数と金色の印");
  ok(d.els.sum.innerHTML.includes("🎧 耳でつかめた数 <b>11</b>（1冊）"), "本だなの上にも、耳でつかめた数");
  ok(!d.els.shelves.innerHTML.includes('href="#b=7-2"'), "耳で最後まで聞いても、次の本は開かない（感想の決まりは、そのまま）");
  // もう一度：ぜんぶ当てる → ふえる
  d.go("#m=7-1");
  ok(d.html().includes("これまでに耳でつかめた数 <b>11</b>／13") && /data-r="norm" aria-pressed="true"/.test(d.html()), "入口に、これまでの数。速さは、えらんだほう");
  d.click({ "data-m": "go" });
  for (let i = 0; i < 13; i++) { d.arm(); d.answer(Q[i], true); d.tick(330); }
  ok(/<b>13<\/b> ／ 13/.test(d.html()) && d.html().includes("これまでより <b>2</b> 多くつかめた"), "やりなおして、ふえたぶんを知らせる");
  ok(d.mimi().books["7-1"].n === 13 && d.mimi().books["7-1"].c === 2, "数は 13 に");
  // 終わりの画面から、もう一度：ぜんぶ ちがうほう → 数は減らない
  d.click({ "data-m": "go" });
  for (let i = 0; i < 13; i++) { d.arm(); d.answer(Q[i], false); d.click({ "data-m": "next" }); }
  ok(/<b>0<\/b> ／ 13/.test(d.html()) && d.html().includes("数は、多いほうが残ります") && d.html().includes("数は、へりません"), "少ない回でも、責める字は出さない");
  ok(d.mimi().books["7-1"].n === 13 && d.mimi().books["7-1"].f === 1 && d.mimi().books["7-1"].c === 3, "記録の数は 13 のまま（減らない）");
}

console.log("— とちゅうでやめる・音の合図が来ない端末 —");
{ const d = device({ ls: WHO }), Q = L("7-1");
  d.go("#m=7-1"); d.click({ "data-m": "go" }); d.arm();
  d.answer(Q[0], false);
  d.tick(250); d.tick(70);
  const n = d.spoken.length;
  const wait = Math.max(4000, Math.round(C.countWords(Q[0].ok) / (2.6 * 0.75) * 1000) + 2500);   // 語の数から見つもった時間（index.html の speak と同じ式）
  d.tick(wait - 1); ok(d.html().includes("1 ／ 13"), "読み終わりの合図が来なくても、読み終わるはずの時間までは待つ（" + wait + "ms）");
  d.tick(1); d.tick(700);
  ok(d.html().includes("2 ／ 13") && d.spoken.length === n, "合図が来ない端末でも、時間で次へ進む");
  d.arm(); const c = d.cancels(), s = d.spoken.length;
  d.go("");
  ok(d.shown("viewShelf") && d.cancels() > c, "とちゅうで本だなにもどると、音を止める");
  d.tick(20000);
  ok(d.spoken.length === s && d.shown("viewShelf") && !d.shown("viewMimi"), "そのあと、音も画面も勝手に動かない");
  const m = d.mimi().books["7-1"];
  ok(m && m.s > 0 && !m.at && C.mimiTotals(d.mimi()).books === 0, "とちゅうでやめた本は、数に入れない");
  ok(d.els.shelves.innerHTML.includes("2択 13問") && !d.els.shelves.innerHTML.includes("耳でつかめた <b>"), "本だなは「まだ」のまま");
  ok(d.key("ArrowLeft") === false, "耳の画面でなければ、← → は何もしない");
}

console.log("— 本を先に開いた・感想を先に言った本は「耳が先」にならない —");
{ const d = device({ ls: WHO }), Q = L("7-1");
  d.go("#b=7-1");
  ok(d.shown("viewBook") && d.els.viewBook.innerHTML.includes('href="#m=7-1"') && d.els.viewBook.innerHTML.includes("耳から読む（2択 13問）"), "本のページの上にも、耳の入口");
  ok(d.mimi().books["7-1"].r > 0, "本のページを開いたことを、耳の記録におぼえる");
  d.go("#m=7-1"); d.click({ "data-m": "go" });
  for (let i = 0; i < 13; i++) { d.arm(); d.answer(Q[i], true); d.tick(330); }
  ok(/<b>13<\/b> ／ 13/.test(d.html()) && !d.html().includes("金色") && !d.html().includes("mend first"), "読んでから耳に入った本は、ふつうの印");
  ok(d.mimi().books["7-1"].f === 0 && d.mimi().books["7-1"].n === 13, "記録も「耳が先」ではない");
  d.go("");
  ok(d.els.shelves.innerHTML.includes('class="ear"') && !d.els.shelves.innerHTML.includes('class="ear first"'), "本だなの印も、ふつうの色");
}
{ const st = C.readStore(null); C.setDone(st, C.find(BOOKS, "7-1"), "en", "The wolf is afraid of cats.", 1798370000000);
  const d = device({ ls: Object.assign({ yomimono_v1: C.writeStore(st), yomimono_owner_v1: "3/12", yomimono_sent_v1: JSON.stringify({ who: "3/12", got: { "7-1:en": 1 }, ver: 42 }) }, WHO) });
  const before = d.store.yomimono_v1, Q = L("7-2");
  ok(d.els.shelves.innerHTML.includes('href="#m=7-1"') && d.els.shelves.innerHTML.includes('href="#m=7-2"') && !d.els.shelves.innerHTML.includes('href="#m=7-3"'), "英語でひとこと言えた人は、2冊目の耳にも入れる");
  d.go("#m=7-2"); d.click({ "data-m": "go" });
  for (let i = 0; i < Q.length; i++) { d.arm(); d.answer(Q[i], true); d.tick(330); }
  ok(/<b>12<\/b> ／ 12/.test(d.html()) && d.html().includes("金色"), "2冊目に、読む前に耳から入った");
  ok(d.store.yomimono_v1 === before, "感想の記録は、1字も変わらない");
  d.tick(5000); await Promise.resolve();
  ok(d.fetches.length >= 1 && d.fetches.every((b) => /"action":"policy"/.test(b) && !/"cls"|"mn"/.test(b)), "版を聞くだけ。版が読めないうちは、耳の数を送らない " + d.fetches.length);
}

console.log("— 先生のためし読み（?open=all）：ぜんぶ開く・何も残さない —");
{ const d = device({ search: "?open=all" }), Q = L("7-3");
  ok(d.els.shelves.innerHTML.includes('href="#m=7-3"') && d.els.previewNote.innerHTML.includes("耳から読む"), "3冊目の耳にも入れる。案内に耳の一文");
  d.go("#m=7-3"); d.click({ "data-m": "go" });
  d.arm(); d.click({ "data-m": "rate", "data-r": "norm" }); d.tick(70);
  for (let i = 0; i < Q.length; i++) { if (i) d.arm(); d.answer(Q[i], i % 2 === 0); if (i % 2) d.click({ "data-m": "next" }); else d.tick(330); }
  ok(/<b>9<\/b> ／ 18/.test(d.html()) && d.html().includes("ためし読みなので、この数は残しません"), "最後のバーは出る（9／18）。残さないと知らせる");
  d.go("#b=7-3"); d.go("");
  ok(d.writes.length === 0 && Object.keys(d.store).length === 0 && d.fetches.length === 0, "端末には何も書かない。何も送らない");
}

console.log("— 読み上げの無い端末 —");
{ const d = device({ ls: WHO, tts: false });
  d.go("#m=7-1");
  ok(d.html().includes("読み上げの音が出せません") && !d.html().includes('data-m="go"') && d.html().includes('href="#b=7-1"'), "音が出せないと知らせて、本を読むほうへ案内する（はじめるボタンは出さない）");
  ok(d.writes.length === 0, "何も書かない");
}

console.log(`\n${fail ? "✗" : "✓"} yomimono_mimi: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
