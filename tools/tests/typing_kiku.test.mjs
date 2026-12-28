/* tools/tests/typing_kiku.test.mjs ─ 「聞いて打つ」の数えかた（typing/kiku_core.js）を確かめる。ブラウザは要らない。
   使い方: node tools/tests/typing_kiku.test.mjs                                                    */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const C = require(path.join(root, "typing/core.js"));
const K = require(path.join(root, "typing/kiku_core.js"));
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };
const course = (f) => { const w = {}; vm.runInNewContext(readFileSync(path.join(root, "typing/data", f), "utf8"), { window: w }); return w.TYPING_COURSES[0]; };
const type = (run, text, t0, step) => { let t = t0; for (const ch of text) { t += step; K.key(run, ch, t); } return t; };
const letters = (s) => s.replace(/[^A-Za-z0-9 ]/g, "");

console.log("— 記号は自動、大文字小文字はどちらでも —");
let r = K.createRun(["Let's go to the park!", "I am Satoru."]);
ok(K.key(r, "l", 0) === "skip" && r.t.start === null, "「はじめる」の前は受けない（時計も動かない）");
K.begin(r, 1000);
ok(r.t.start === 1000, "「はじめる」で時計が動く");
ok(K.key(r, "l", 1100) === "ok" && r.t.ci === 1, "小文字の l で、大文字の L が進む");
ok(K.key(r, "E", 1200) === "ok" && K.key(r, "t", 1300) === "ok", "大文字で打っても進む");
ok(r.t.ci === 4 && r.auto === 1, "Let のあとの ' は自動で入る（ci=4・自動1）");
ok(K.key(r, "'", 1400) === "skip" && r.t.ci === 4 && r.t.missHere === 0, "記号のキーは数えない（進まないし、ちがいにもならない）");
let t = type(r, "s go to the park", 1400, 100);
ok(r.t.si === 1 && r.t.sent.length === 1 && r.auto === 2, "最後の ! も自動で入って、1文目が終わる");
ok(K.key(r, "x", t + 100) === "miss" && r.t.si === 1 && r.t.ci === 0, "ちがう字では進まない");
t = type(r, "i am satoru", t + 100, 100);
ok(r.t.done && r.t.complete, "2文目の . も自動で入って、打ちきり");
let res = K.result(r);
const typedLen = letters("Let's go to the park!").length + letters("I am Satoru.").length;
ok(res.chars === typedLen && res.sents === 2 && res.total === 2 && res.complete, "打てた文字は、自分で打った字だけ（" + typedLen + "字。記号4つは入れない）: " + res.chars);
ok(res.first === typedLen - 1, "一発で打てた字：ちがった1か所だけ入らない " + res.first);
ok(res.keys === typedLen + 1, "おしたキーの数に、自動の記号は入らない " + res.keys);
ok(res.once === 2 && res.replays === 0 && res.helped.length === 0 && res.clean.join() === "0,1", "聞き直しもヒントも無し → 1回聞いただけで打てた文 2");
ok(res.ms === t - 1000, "時間は「はじめる」から（聞く時間もふくむ）");
ok(Math.abs(res.wpm - Math.round((typedLen / 5) / (res.ms / 60000) * 10) / 10) < 1e-9 && res.sp === C.speedPts(res.wpm), "はやさは core と同じ式（5文字＝1語・60WPMで満点）");

console.log("— 聞き直しとヒントは、引かない。数えるだけ —");
r = K.createRun(["I am Satoru.", "We run."]);
K.begin(r, 0);
K.replay(r); K.replay(r);
t = type(r, "I am Satoru", 0, 100);
const a = K.result(r);
ok(a.replays === 2 && a.once === 0 && a.sents === 1, "聞き直した文は「1回聞いただけ」には入らない");
ok(a.first === a.chars && a.chars === 11 && a.ap === Math.round(11 / 17 * 100), "聞き直しても、正確さは変わらない（一発の字は全部。2文で17文字の材料のうち11文字）: " + a.ap);
K.hint(r);
ok(r.helped[1] === true && r.helped[0] === false, "ヒントを見た文に印がつく");
type(r, "we run", t, 100);
const b = K.result(r);
ok(b.complete && b.helped.join() === "1" && b.clean.join() === "0" && b.once === 0, "ヒントを見た文は helped、見ていない文は clean");
ok(b.first === letters("I am Satoru.").length + letters("We run.").length - 2, "ヒントで見せた語（We）は、一発には数えない（core と同じ）: " + b.first);
r = K.createRun(["Go."]); K.begin(r, 0);
K.key(r, "x", 10); K.key(r, "x", 20); ok(!r.helped[0], "2回ちがっただけでは印はつかない");
K.key(r, "x", 30); ok(r.helped[0], "同じ場所で3回ちがうと うすい文字が出る → 印がつく");

console.log("— 2分で切れる・打っていない回 —");
r = K.createRun(["I am Satoru."]); K.begin(r, 0);
ok(K.key(r, "i", C.RULES.LIMIT_MS) === "end" && r.t.done && K.result(r).ms === C.RULES.LIMIT_MS && K.result(r).chars === 0, "2分たったあとのキーは受けない");
r = K.createRun(["I am Satoru."]); K.finish(r, 5);
ok(K.result(r).chars === 0 && K.result(r).wpm === 0 && K.result(r).acc === 0, "打っていない回は 0（記録しない判定に使う）");

console.log("— せりふの記号・... も自動（コース2） —");
r = K.createRun(['"Yes. But...', "OK."]); K.begin(r, 0);
type(r, "yes but", 0, 50);
ok(r.t.si === 1 && r.auto === 5, '" と . と ... が自動で入る（自動5）: ' + r.auto);

console.log("— exact（見て写す・1文字目だけ）は、core とまったく同じ —");
r = K.createRun(["I am Satoru."], { exact: true });
const c0 = C.createRun(["I am Satoru."]);
ok(K.key(r, "i", 100) === "miss" && C.key(c0, "i", 100) === "miss", "小文字の i は、ちがい（ゆるめない）");
let tt = 100; for (const ch of "I am Satoru.") { tt += 100; K.key(r, ch, tt); C.key(c0, ch, tt); }
const x1 = K.result(r), x0 = C.result(c0);
ok(x1.wpm === x0.wpm && x1.chars === x0.chars && x1.first === x0.first && x1.sp === x0.sp && x1.ms === x0.ms && r.auto === 0, "はやさ・文字数・一発の数は core の result と同じ");
ok(x1.first === 11 && x1.acc === Math.round(11 / 12 * 1000) / 10, "正確さだけは、短い材料では材料の文字数（12）で割る: " + x1.acc);

console.log("— 3つのコースの文が、ぜんぶ「聞いて打つ」で打ちきれる —");
for (const f of ["course1.js", "course2.js", "course3.js"]) {
  const S = course(f).sentences, run = K.createRun(S.map((s) => s.en));
  K.begin(run, 0); let now = 0;
  for (const s of S) for (const ch of letters(s.en).toLowerCase()) { now += 10; K.key(run, ch, now); }
  const q = K.result(run);
  ok(run.t.complete && q.sents === S.length && q.first === q.chars && q.chars === S.reduce((n, s) => n + letters(s.en).length, 0), f + "：小文字と空白だけで " + S.length + " 文を打ちきれる");
}

console.log("— 短い材料（自分の文が1〜2文）の正確さ —");
{
  let r = K.createRun(["I want to be a vet."], { exact: true }), now = 0;
  for (const ch of "I want to be a vet.") { now += 200; K.key(r, ch, now); }
  ok(K.result(r).acc === 100 && K.result(r).ap === 100, "1文（19文字）を一発で写しきると 100: " + K.result(r).acc);
  r = K.createRun(["I want to be a vet."]); K.begin(r, 0); now = 0;
  for (const ch of "i want to be a vet") { now += 200; K.key(r, ch, now); }
  ok(K.result(r).acc === 100, "聞いて打つでも、1文を一発で打ちきると 100: " + K.result(r).acc);
  r = K.createRun(["I want to be a vet."], { exact: true }); K.key(r, "I", 100); K.finish(r, 5000);
  ok(K.result(r).acc < 10, "1文字だけ打った回は 100 にならない: " + K.result(r).acc);
  const S = course("course1.js").sentences; r = K.createRun(S.map((s) => s.en)); K.begin(r, 0); now = 0;
  for (const ch of letters(S[0].en).toLowerCase()) { now += 200; K.key(r, ch, now); }
  K.finish(r, now + 1);
  const q = K.result(r);
  ok(q.acc === Math.round(q.first / 60 * 1000) / 10, "コースの文では、これまでどおり 60 文字が下限: " + q.acc);
}

console.log("— ならべかえ・速さ —");
const sh = K.shuffle(17, (() => { let i = 0; return () => ((i += 0.37) % 1); })());
ok(sh.length === 17 && sh.slice().sort((p, q) => p - q).every((v, i) => v === i), "0〜16 が1回ずつ");
ok(K.RATES.slow === 0.75 && K.RATES.norm === 1.0, "速さは 🐢0.75 / 🐇1.0（読み物・リスニングと同じ）");
ok(K.isAuto(".") && K.isAuto("'") && K.isAuto('"') && !K.isAuto("a") && !K.isAuto(" ") && !K.isAuto("7"), "自動で入るのは記号だけ");

console.log(`\ntyping_kiku: ${pass} 件 OK、${fail} 件 NG`);
process.exit(fail ? 1 : 0);
