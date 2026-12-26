/* tools/tests/typing_eqv.test.mjs ─ 「＝ か V か」（えらんでから打つ練習）の数えかたと、コース1のお題・枠を確かめる。
   ブラウザは要らない。使い方: node tools/tests/typing_eqv.test.mjs                                   */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const C = require(path.join(root, "typing/core.js"));
const E = require(path.join(root, "typing/eqv_core.js"));
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };
const course = (f) => { const w = {}; vm.runInNewContext(readFileSync(path.join(root, "typing/data", f), "utf8"), { window: w }); return w.TYPING_COURSES; };
const type = (run, text, t0, step) => { let t = t0; for (const ch of text) { t += step; E.key(run, ch, t); } return t; };

console.log("— コース1：17文ぜんぶに、お題と枠がある —");
const c1 = course("course1.js")[0], S = c1.sentences;
ok(S.length === 17 && E.usable(S), "17文とも odai と frame がある");
ok(S.every(s => !/^(私|わたし|ぼく|僕|おれ|俺|彼|かれ|ぼくら|私たち)(は|が|ら)/.test(s.odai)), "★お題は主語から始まらない（「私は」から入れない）");
ok(S.every(s => s.frame !== "both" || s.fnote), "どちらでも○の文には、ひとこと（fnote）がある");
const cnt = { eq: 0, v: 0, both: 0 }; S.forEach(s => cnt[s.frame]++);
ok(cnt.eq === 6 && cnt.v === 11 && cnt.both === 0, "分け方：＝6・V11・どちらでも0 " + JSON.stringify(cnt));
ok([8, 9, 16].every(i => S[i].frame === "eq"), "★9番（進行形）・10番（受け身）・17番は、先生が決めたとおり ＝");
ok(S.filter(s => s.frame === "eq").every(s => /\b(am|is|are)\b/i.test(s.en)) && S.filter(s => s.frame === "v").every(s => !/\b(am|is|are)\b/i.test(s.en)),
  "＝ の文には be 動詞（am/is/are）があり、V の文には be 動詞が無い");
ok(!E.usable(course("course2.js").slice(-1)[0].sentences), "お題の無いコースでは出さない（usable が false）");

console.log("— えらぶ：合っていれば打つ番、ちがっても進まない・引かない —");
const items = [{ en: "I am Satoru.", frame: "eq" }, { en: "Look at that boy!", frame: "v" }, { en: "We are walking.", frame: "both" }];
let r = E.createRun(items);
ok(E.pick(r, "eq", 0) === "skip" && E.key(r, "I", 0) === "skip", "「はじめる」の前は、えらぶのも打つのも受けない");
E.begin(r, 1000);
ok(E.key(r, "I", 1100) === "skip", "えらぶ前は打てない");
ok(E.pick(r, "x", 1200) === "skip" && r.picks === 0 && !r.missed, "＝・V いがいは数えない");
ok(E.pick(r, "eq", 2000) === "ok" && r.stage === "type" && r.picks === 1 && r.first === 1 && r.pickMs === 1000, "合っていれば打つ番になる（かかった時間 1000ms）");
ok(E.pick(r, "v", 2100) === "skip", "打っているあいだは、えらべない");
let t = type(r, "I am Satoru.", 2000, 100);
ok(r.stage === "pick" && r.i === 1 && r.t.sent.length === 1, "1文打ちきると、次のお題");
ok(E.pick(r, "eq", t + 500) === "miss" && r.stage === "pick" && r.picks === 1, "ちがう枠では進まない");
ok(E.pick(r, "eq", t + 700) === "miss" && E.pick(r, "v", t + 2000) === "ok" && r.picks === 2 && r.first === 1, "合っている枠をえらぶと進む。1回目には数えない");
ok(r.pickMs === 3000, "かかった時間は、お題が出てから合っている枠まで（" + r.pickMs + "）");
t = type(r, "Look at that boy!", t + 2000, 100);
ok(E.pick(r, "v", t + 1000) === "ok" && r.first === 2, "どちらでも○の文は、V でも1回目でえらべたあつかい");
type(r, "We are walking.", t + 1000, 100);
ok(r.done && r.complete, "ぜんぶ打ちきると終わり");
let res = E.result(r);
ok(res.picks === 3 && res.first === 2 && res.avg === 1.3 && res.rate === 45 && res.sp === 100, "はやさ：3問で4秒＝1問1.3秒＝1分45問→満点 " + JSON.stringify(res));
ok(res.ap === 40 && res.acc === 40, "正確さ：5問より少ないときは5で割る（2÷5＝40）");
ok(res.again.length === 1 && res.again[0] === 1, "つぎに見たい文は、1回目でなかった文だけ");
ok(res.sents === 3 && res.chars === 44 && res.wpm > 115 && res.wpm < 125, "打つはやさ（参考）は、打っている時間だけで出す " + res.wpm);

console.log("— 時間：2分で切る・打っている時間は えらぶはやさ に入らない —");
r = E.createRun(items); E.begin(r, 0);
E.pick(r, "eq", 3000); type(r, "I am Satoru.", 3000, 5000);     // ゆっくり打つ（60秒）
ok(E.result(r).avg === 3 && E.result(r).sp === 50, "打つのがおそくても、えらぶはやさは 1問3秒＝50点のまま");
ok(E.pick(r, "v", 119000) === "ok" && E.key(r, "L", 121000) === "end" && E.pick(r, "v", 121500) === "end", "2分をすぎたら受けない");
res = E.result(r);
ok(r.done && !r.complete && res.ms === 120000 && res.picks === 2, "2分で終わり。時間は 120000 で止まる");
r = E.createRun(items); E.begin(r, 0); E.finish(r, 130000);
ok(E.result(r).picks === 0 && E.result(r).sp === 0 && E.result(r).ap === 0, "1問もえらばなければ、点は 0（記録しない）");

console.log("— 減点が無い・記録は下がらない —");
r = E.createRun(new Array(10).fill({ en: "Go!", frame: "v" })); E.begin(r, 0); t = 0;
for (let i = 0; i < 10; i++) { if (i < 4) E.pick(r, "eq", t + 100); E.pick(r, "v", t + 1500); t = type(r, "Go!", t + 1500, 100); }
res = E.result(r);
ok(res.first === 6 && res.ap === 60 && res.sp === 100, "10問中6問が1回目＝60点。ちがえた回数ぶんを引いたりしない " + JSON.stringify({ ap: res.ap, sp: res.sp }));
ok(E.better(null, res) && !E.better({ sp: 100, ap: 80, rate: 40 }, res) && E.better({ sp: 50, ap: 60, rate: 20 }, res), "残すのは面積の大きいほう");
ok(E.speedPts(20) === 50 && E.speedPts(40) === 100 && E.speedPts(90) === 100, "はやさの点は 1分40問で止まる");

console.log("— ならべかえ —");
const sh = E.shuffle(17, (() => { let x = 0; return () => (x = (x * 9301 + 49297) % 233280) / 233280; })());
ok(sh.length === 17 && sh.slice().sort((a, b) => a - b).every((v, i) => v === i), "17文を1回ずつ");

console.log(`\n${fail ? "✗" : "✓"} typing_eqv: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
