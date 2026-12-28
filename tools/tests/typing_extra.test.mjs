/* tools/tests/typing_extra.test.mjs ─ タイピングの「聞いて打つ」「自分の文」の画面の流れを確かめる。
   typing/index.html が読みこむスクリプトを、そのまま、小さな画面の模型の上で動かす（ブラウザも jsdom も使わない）。
   ・音は、にせの読み上げ（何を・どの速さで読んだかを控えるだけ）。時間は、にせの時計で進める。
   ・typing/send.js は読みこまない（本物の受け側には何も送らない）。fetch も置かない。
   使い方: node tools/tests/typing_extra.test.mjs                                        */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (f) => readFileSync(path.join(root, f), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

const HTML = src("typing/index.html");
const IDS = (HTML.match(/id="([A-Za-z_0-9]+)"/g) || []).map((s) => s.slice(4, -1));
const HIDDEN = new Set((HTML.match(/<[a-z]+[^>]*class="[^"]*\bhide\b[^"]*"[^>]*>/g) || []).map((t) => (/id="([^"]+)"/.exec(t) || [])[1]).filter(Boolean));
const SCRIPTS = (HTML.match(/<script src="([^"]+)"/g) || []).map((s) => s.slice(13, -1).replace(/\?.*$/, ""));
ok(["kkCard", "mnCard", "xplay", "xresult", "xcap", "x_go", "x_say", "kkNo"].every((i) => IDS.includes(i)), "ページに、聞いて打つ・自分の文のらんがある");
ok(SCRIPTS.indexOf("kiku_core.js") > SCRIPTS.indexOf("core.js") && SCRIPTS.indexOf("typing.js") > SCRIPTS.indexOf("mine_core.js") && SCRIPTS.indexOf("extra.js") > SCRIPTS.indexOf("typing.js"),
  "読みこむ順：core → kiku_core・mine_core → typing → extra");
ok(HIDDEN.has("xplay") && HIDDEN.has("xresult") && !HIDDEN.has("kkCard") && !HIDDEN.has("mnCard"), "打つ画面と結果は、はじめは隠れている");

/* 端末1台ぶんの世界。opts: ls（端末の記録）・tts（false で読み上げ無し）・voices（声の一覧） */
function device(opts) {
  opts = opts || {};
  const store = Object.assign({}, opts.ls || {}), spoken = [], els = {}, docOn = {}, timers = [];
  let now = 1000000, tid = 0, cancels = 0;
  const mk = (id, attrs) => {
    const cls = new Set(HIDDEN.has(id) ? ["hide"] : []), at = Object.assign({}, attrs || {}), kids = {};
    return { id, innerHTML: "", textContent: "", value: "", disabled: false, className: "", style: {}, onclick: null, _on: {},
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c),
        toggle: (c, f) => { const on = f === undefined ? !cls.has(c) : !!f; on ? cls.add(c) : cls.delete(c); return on; } },
      addEventListener(ev, fn) { (this._on[ev] = this._on[ev] || []).push(fn); },
      setAttribute(k, v) { at[k] = String(v); }, getAttribute(k) { return k in at ? at[k] : null; },
      querySelector(sel) { return kids[sel] || (kids[sel] = mk(id + " " + sel)); },
      focus() {}, click() { fire(this, "click", {}); } };
  };
  IDS.forEach((id) => { els[id] = mk(id); });
  const rateBtns = [mk("rate-slow", { "data-r": "slow" }), mk("rate-norm", { "data-r": "norm" })];
  const modeBtns = ["copy", "kiku", "one"].map((m) => mk("mode-" + m, { "data-mode": m }));
  const fire = (el, ev, e) => { (el._on[ev] || []).slice().forEach((fn) => fn.call(el, e)); if (ev === "click" && el.onclick) el.onclick(e); };
  class Utter { constructor(t) { this.text = t; this.rate = 1; this.volume = 1; this.lang = ""; this.voice = null; } }
  const win = {
    document: { getElementById: (id) => els[id] || null,
      addEventListener: (ev, fn) => { (docOn[ev] = docOn[ev] || []).push(fn); },
      querySelectorAll: (sel) => sel === "#kkRate button" ? rateBtns : sel === "#mnModes button" ? modeBtns : [],
      createElement: () => ({}), body: { appendChild: (n) => { win.__asked = n.src; } } },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    location: { search: "" }, scrollTo() {}, confirm: () => true,
    setTimeout: (fn, ms) => { timers.push({ id: ++tid, at: now + (ms || 0), fn }); return tid; },
    clearTimeout: (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); },
    setInterval: () => 0, clearInterval() {},
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } },
    JSON, Math, Object, Array, String, Number, RegExp, parseInt, console
  };
  if (opts.tts !== false) {
    win.SpeechSynthesisUtterance = Utter;
    win.speechSynthesis = { onvoiceschanged: null, getVoices: () => opts.voices || [{ lang: "en-US", name: "US" }],
      speak: (u) => { if (u.volume !== 0) spoken.push({ text: u.text, rate: u.rate, lang: u.lang }); }, cancel: () => { cancels++; } };
  }
  win.window = win; win.self = win;
  vm.createContext(win);
  ["core.js", "eqv_core.js", "data/course1.js", "data/course2.js", "data/course3.js", "kiku_core.js", "mine_core.js", "typing.js", "extra.js"]
    .forEach((f) => vm.runInContext(src("typing/" + f), win, { filename: f }));
  const tickTo = (ms) => { now += ms; for (;;) { const i = timers.findIndex((t) => t.at <= now); if (i < 0) break; timers.splice(i, 1)[0].fn(); } };
  const key = (k) => { (docOn.keydown || []).forEach((fn) => fn({ key: k, preventDefault() {}, repeat: false })); };
  const type = (text, step) => { for (const ch of text) { tickTo(step || 100); key(ch); } };
  const get = (k) => (k in store ? JSON.parse(store[k]) : null);
  const shown = (id) => !els[id].classList.contains("hide");
  const clickIn = (id, btn) => fire(els[id], "click", { target: { closest: () => btn } });
  return { win, els, store, spoken, get, key, type, tickTo, shown, fire, clickIn, rateBtns, modeBtns, cancels: () => cancels, click: (id) => fire(els[id], "click", {}) };
}
const letters = (s) => s.replace(/[^A-Za-z0-9 ]/g, "").toLowerCase();

console.log("— ホーム：カードが出る。まだの状態 —");
let d = device();
ok(d.win.TypingExtra && d.win.TypingScreen, "extra.js が動いている");
ok(d.shown("home") && !d.shown("xplay") && d.els.kkRec.textContent + d.els.kkRec.innerHTML === "まだ" && !d.els.kkStart.disabled, "聞いて打つ：まだ・おせる");
ok(/まだ0文/.test(d.els.mnCount.textContent) && d.modeBtns.every((b) => b.disabled) && d.shown("mnEmpty"), "自分の文：0文のあいだは、3つのボタンはおせない");
ok(d.rateBtns[1].getAttribute("aria-pressed") === "true" && d.rateBtns[0].getAttribute("aria-pressed") === "false", "速さは、はじめ 🐇 ふつう");
ok(Object.keys(d.store).length === 0, "ホームを出しただけでは、何も保存しない");

console.log("— 聞いて打つ：はじめる → 流れる → 打つ → 次が流れる —");
d.click("kkStart");
ok(d.shown("xplay") && !d.shown("home") && d.shown("x_go") && !d.shown("x_say") && d.spoken.length === 0, "打つ画面になる。「はじめる」までは流れない");
ok(!/[A-Za-z]{3}/.test(d.els.x_prompt.innerHTML.replace(/<[^>]+>/g, "")), "英文は画面に出ない: " + d.els.x_prompt.innerHTML.replace(/<[^>]+>/g, ""));
d.key("a"); ok(d.spoken.length === 0 && d.els.x_typed.innerHTML === '<span class="as"></span>', "「はじめる」の前のキーは受けない");
d.key(" "); d.tickTo(100);
const C1 = d.win.TYPING_COURSES[0].sentences.map((s) => s.en);
ok(d.spoken.length === 1 && C1.includes(d.spoken[0].text) && d.spoken[0].rate === 1 && d.spoken[0].lang === "en-US", "スペースで始まり、コース1の文が 1.0 の速さで流れる: " + (d.spoken[0] || {}).text);
ok(!d.shown("x_go") && d.shown("x_say"), "「もう一度聞く」が出る");
const first = d.spoken[0].text;
d.key("Enter"); d.tickTo(100);
ok(d.spoken.length === 2 && d.spoken[1].text === first, "Enter で同じ文がもう一度流れる");
d.type(letters(first));
d.tickTo(100);
ok(d.spoken.length === 3 && d.spoken[2].text !== first && C1.includes(d.spoken[2].text), "1文打ちきると、次の文が自動で流れる");
ok(/文 2 \/ 17/.test(d.els.x_prog.textContent), "文 2 / 17");
d.key("Tab");
const second = d.spoken[2].text;
d.type(letters(second));
d.tickTo(100);
let order = [first, second];
while (d.shown("xplay")) { const t = d.spoken[d.spoken.length - 1].text; order.push(t); d.type(letters(t)); d.tickTo(100); }
ok(d.shown("xresult") && order.length === 17 && new Set(order).size === 17, "17文を、1回ずつ、打ちきると結果へ");
let k = d.get("typing_kiku_v1");
ok(k && k.c.c1 && k.c.c1.runs === 1 && k.c.c1.best && k.c.c1.best.sents === 17 && k.c.c1.time > 0 && k.rate === "norm", "記録は typing_kiku_v1 に（コース1・1回・17文）");
ok(k.c.c1.best.once === 15 && k.c.c1.best.replays === 1, "1回聞いただけで打てた文 15（聞き直した1文とヒントの1文は入らない）: " + k.c.c1.best.once);
ok(d.get("typing_v1") === null, "★ピラミッドの記録（typing_v1）には、何も書かない");
let m = d.get("typing_mine_v1");
ok(m && m.items.length === 1 && m.items[0].en === second && m.items[0].src === "typing" && /聞いて打つ/.test(m.items[0].from), "ヒントを見た文が「自分の文」に入る: " + (m && m.items[0] && m.items[0].en));
ok(/1回聞いただけで打てた文/.test(d.els.xr_kpi.innerHTML) && /聞き直しは 1 回/.test(d.els.xr_msg.innerHTML) && d.els.xr_msg.innerHTML.indexOf("減") < 0, "結果：聞き直しの回数は伝えるだけ");
d.click("xr_home");
ok(d.shown("home") && !d.shown("xresult") && /WPM/.test(d.els.kkRec.innerHTML) && /1文・ランプ 0 \/ 3/.test(d.els.mnCount.textContent), "ホームにもどる。記録と、自分の文1文が出る");

console.log("— 聞いて打つ：2回目が小さくても、記録はへらない／やめると記録しない —");
const best1 = JSON.stringify(k.c.c1.best);
d.click("kkStart"); d.key(" "); d.tickTo(100);
d.type(letters(d.spoken[d.spoken.length - 1].text).slice(0, 3), 2000);
d.click("x_quit");
ok(d.shown("home") && JSON.stringify(d.get("typing_kiku_v1").c.c1.best) === best1 && d.get("typing_kiku_v1").c.c1.runs === 1, "「やめる」は記録しない");
d.click("kkStart"); d.key(" "); d.tickTo(100);
d.type(letters(d.spoken[d.spoken.length - 1].text), 3000);
d.tickTo(130000); d.key("a");
ok(d.shown("xresult") && JSON.stringify(d.get("typing_kiku_v1").c.c1.best) === best1 && d.get("typing_kiku_v1").c.c1.runs === 2, "2分で切れる。小さい回では、一番広かった回が残る");
ok(/一番広かった回/.test(d.els.xr_msg.innerHTML), "「残っています」と伝える");
d.click("xr_home");

console.log("— 速さを 🐢 にする —");
d.clickIn("kkRate", d.rateBtns[0]);
ok(d.get("typing_kiku_v1").rate === "slow" && d.rateBtns[0].getAttribute("aria-pressed") === "true", "🐢 ゆっくり をおぼえる");
d.click("kkTest"); d.tickTo(100);
ok(d.spoken[d.spoken.length - 1].rate === 0.75 && /Can you hear me/.test(d.spoken[d.spoken.length - 1].text), "「音をためす」は 0.75 で読む");

console.log("— 自分の文：見て写す → ランプ —");
ok(!d.modeBtns[0].disabled && !d.modeBtns[1].disabled && !d.modeBtns[2].disabled, "1文あれば、3つともおせる");
d.clickIn("mnModes", d.modeBtns[0]);
ok(d.shown("xplay") && d.els.x_prompt.innerHTML.indexOf(second.replace(/"/g, "&quot;")) >= 0, "見て写す：英文が出る");
const n0 = d.spoken.length;
d.type(second);
ok(d.shown("xresult") && d.spoken.length === n0, "打ちきり（見て写すでは音は流れない）");
m = d.get("typing_mine_v1");
ok(m.items[0].lamp.copy && !m.items[0].lamp.kiku && m.runs.copy === 1 && /ランプがつきました/.test(d.els.xr_msg.innerHTML), "「見て写せた」のランプがつく");
d.click("xr_again"); d.type(second);
ok(/もう「見て写せた」のランプがついています/.test(d.els.xr_msg.innerHTML) && /100/.test(d.els.xr_kpi.innerHTML), "もうついている文をまた打ちきった回：そう伝える。1文を一発で写すと正確さ 100");
d.click("xr_home");
console.log("— 自分の文：聞いて打つ（ヒントを見たら、ランプはつかない。あとでつく） —");
d.clickIn("mnModes", d.modeBtns[1]);
d.key(" "); d.tickTo(100);
ok(d.spoken[d.spoken.length - 1].text === second && d.spoken[d.spoken.length - 1].rate === 0.75, "自分の文が流れる（🐢）");
d.key("Tab"); d.type(letters(second));
m = d.get("typing_mine_v1");
ok(d.shown("xresult") && !m.items[0].lamp.kiku && m.items[0].lamp.copy && /ヒント無しで/.test(d.els.xr_msg.innerHTML), "ヒントを見た回はつかない。前のランプは消えない");
d.click("xr_again"); d.key(" "); d.tickTo(100); d.type(letters(second));
ok(d.get("typing_mine_v1").items[0].lamp.kiku, "ヒント無しで打ちきると「聞いて打てた」がつく");
d.click("xr_home");
console.log("— 自分の文：1文字目だけ → 3つそろう —");
d.clickIn("mnModes", d.modeBtns[2]);
ok(d.els.x_prompt.innerHTML.indexOf('class="one"') >= 0 && d.els.x_prompt.innerHTML.indexOf(second) < 0, "1文字目と日本語だけ出る");
d.type(second);
m = d.get("typing_mine_v1");
ok(m.items[0].lamp.one && /3つのランプがそろった文/.test(d.els.xr_msg.innerHTML), "3つそろった");
d.click("xr_home");
ok(/1文・ランプ 3 \/ 3・3つそろった文 1/.test(d.els.mnCount.textContent), "ホームの数: " + d.els.mnCount.textContent);

console.log("— 自分で文を足す・はずす —");
d.els.mnEn.value = "I want to be a vet."; d.els.mnJa.value = "獣医になりたい"; d.click("mnAdd");
m = d.get("typing_mine_v1");
ok(m.items.length === 2 && m.items[1].src === "own" && m.items[1].ja === "獣医になりたい" && d.els.mnEn.value === "", "足せる");
d.els.mnEn.value = "わたしは"; d.click("mnAdd");
ok(d.get("typing_mine_v1").items.length === 2 && /半角/.test(d.els.mnMsg.textContent), "かなは入らない。理由を出す");
d.clickIn("mnList", { getAttribute: () => m.items[1].id });
ok(d.get("typing_mine_v1").items.length === 1 && d.get("typing_mine_v1").off["i want to be a vet"] === 1, "はずせる");

console.log("— フェイズ（typing.js）でヒントを見た文が入る。フェイズ1は入れない —");
d = device();
const phase = (p) => d.fire(d.els.phaseList, "click", { target: { closest: () => ({ getAttribute: () => String(p) }) } });
phase(1); d.key("Tab"); d.type(C1[0]); d.click("p_quit");
ok(d.get("typing_mine_v1") === null, "フェイズ1のヒントは入れない／やめた回は入れない");
phase(2); d.type(C1[0]); d.key("Tab"); d.type(C1[1]); d.type("zzz" + C1[2]);
for (let i = 3; i < 17; i++) d.type(C1[i]);
m = d.get("typing_mine_v1");
ok(d.shown("result") && m && m.items.length === 2 && m.items[0].en === C1[1] && m.items[1].en === C1[2] && /フェイズ2/.test(m.items[0].from) && m.items[0].ja, "フェイズ2：ヒント（Tab）の文と、3回ちがって うすい文字が出た文が入る");
ok(/自分の文/.test(d.els.r_msg.innerHTML) && d.get("typing_v1").c.c1.best[2].sents === 17 && d.get("typing_kiku_v1") === null, "ピラミッドの記録はいつもどおり。聞いて打つの記録には書かない");
const v1 = JSON.stringify(d.get("typing_v1"));
d.click("r_home");
d.clickIn("mnModes", d.modeBtns[0]); d.type(C1[2]); d.type(C1[1]); d.type(C1[2]);
ok(JSON.stringify(d.get("typing_v1")) === v1, "★自分の文を打っても、typing_v1 は1文字も変わらない");

console.log("— 会話の記録から「足せる言い方」 —");
const kaiwa = { list: [{ t: 5, mode: "bamen", card: "L1-jiko", ms: [1, 0, 1], lines: [] }, { t: 6, mode: "guatemala", lines: ["アイ ライク スシ [カ: I like sushi]"] }] };
d = device({ ls: { kaiwa_v1: JSON.stringify(kaiwa) } });
ok(/kaiwa\/bamen_data\.js/.test(d.win.__asked || ""), "「まだ」のミッションがある時だけ、場面カードのデータを読みにいく");
ok(d.shown("mnCand") && /1 個/.test(d.els.mnCandSum.textContent) && /I like sushi/.test(d.els.mnCandList.innerHTML), "カードが読めるまでは、カタカナの言い方だけ");
vm.runInContext(src("kaiwa/bamen_data.js"), d.win); d.win.TypingExtra.renderHome();
ok(/5 個/.test(d.els.mnCandSum.textContent) && /Nice to meet you\./.test(d.els.mnCandList.innerHTML) && d.els.mnCandList.innerHTML.indexOf("～") < 0, "カードの言い方4つ＋カタカナ1つ（～ の文は出ない）: " + d.els.mnCandSum.textContent);
ok(d.get("typing_mine_v1") === null && d.store.kaiwa_v1 === JSON.stringify(kaiwa), "候補を出すだけでは保存しない。kaiwa_v1 は読むだけ");
d.clickIn("mnCandList", { getAttribute: () => "0" });
ok(d.get("typing_mine_v1").items.length === 1 && /4 個/.test(d.els.mnCandSum.textContent), "「＋」で1つ入り、候補から消える");
d.click("mnCandAll");
ok(d.get("typing_mine_v1").items.length === 5 && !d.shown("mnCand") && d.store.kaiwa_v1 === JSON.stringify(kaiwa), "「ぜんぶ足す」で5つ。候補のらんは隠れる");
d = device({ ls: { kaiwa_v1: JSON.stringify({ list: [{ t: 5, mode: "bamen", card: "L1-jiko", ms: [1, 1, 1] }] }) } });
ok(!d.win.__asked && !d.shown("mnCand"), "ミッションがぜんぶ ○ なら、データも読まないし候補も出ない");

console.log("— 音が出ない端末 —");
d = device({ tts: false });
ok(d.els.kkStart.disabled && d.els.kkTest.disabled && d.shown("kkNo") && /読み上げる機能がありません/.test(d.els.kkNo.textContent), "読み上げが無い端末：理由を出して、おせなくする");
d.click("kkStart");
ok(d.shown("home") && !d.shown("xplay"), "おしても始まらない");
d.els.mnEn.value = "I am here."; d.click("mnAdd");
ok(!d.modeBtns[0].disabled && d.modeBtns[1].disabled && !d.modeBtns[2].disabled, "自分の文：見て写す・1文字目だけ は使える。聞いて打つだけ おせない");
d = device({ voices: [{ lang: "ja-JP", name: "JP" }] });
ok(!d.els.kkStart.disabled && d.shown("kkNo") && /英語の声が入っていない/.test(d.els.kkNo.textContent), "英語の声が無い端末：使えるが、先に伝える");
d = device({ voices: [] });
ok(!d.els.kkStart.disabled && !d.shown("kkNo"), "声の一覧が空の端末（一覧を出さないだけの端末がある）：何も言わない");

console.log(`\ntyping_extra: ${pass} 件 OK、${fail} 件 NG`);
process.exit(fail ? 1 : 0);
