/* tools/tests/typing_mine.test.mjs ─ 「自分の文」の置き場所と集めかた（typing/mine_core.js）を確かめる。ブラウザは要らない。
   使い方: node tools/tests/typing_mine.test.mjs                                                    */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const M = require(path.join(root, "typing/mine_core.js"));
const SC = require(path.join(root, "kaiwa/bamen_data.js"));
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

console.log("— 打てる文だけ受ける —");
ok(M.clean("  I  like   sushi. ") === "I like sushi.", "空白をそろえる");
ok(M.clean("Ｉ ｌｉｋｅ ｓｕｓｈｉ．") === "I like sushi.", "全角の英字は半角に");
ok(M.clean("It’s OK.") === "It's OK." && M.clean("“Yes.”") === '"Yes."', "’ と “ ” は、キーボードの ' と \" に");
ok(M.clean("My name is ～.") === "" && M.clean("わたしは元気です") === "" && M.clean("I like すし.") === "", "～・かな・漢字の入った文は受けない");
ok(M.clean("a") === "" && M.clean("...") === "" && M.clean("x".repeat(81)) === "" && M.clean("x".repeat(80)) !== "", "短すぎ・字が無い・81文字より長い は受けない");
ok(M.clean(null) === "" && M.clean(undefined) === "", "空は受けない");
ok(M.keyOf("I like sushi.") === M.keyOf("i  LIKE sushi!"), "大文字小文字と記号がちがうだけなら、同じ文");

console.log("— 足す・はずす —");
let s = M.empty();
ok(M.add(s, { en: "I want to be a vet.", ja: "獣医になりたい", src: "own" }, "T1") === "added" && s.items.length === 1 && s.items[0].id === "m1", "足せる");
ok(M.add(s, { en: "i want to be a vet", src: "own" }, "T2") === "dup" && s.items.length === 1, "同じ文は2つ入らない");
ok(M.add(s, { en: "だめ", src: "own" }, "T2") === "bad", "打てない文は入らない");
ok(M.add(s, { en: "Look at that boy!", ja: "あの少年を見て！", src: "typing", from: "コース1・フェイズ4" }, "T3") === "added", "タイピングの文が入る");
ok(M.add(s, { en: "Look at that boy!", src: "typing" }, "T4") === "dup" && M.find(s, "Look at that boy!").n === 2, "もう一度ヒントを見たら、回数だけ足す");
const id2 = M.find(s, "Look at that boy!").id;
ok(M.remove(s, id2) && s.items.length === 1 && s.off[M.keyOf("Look at that boy!")] === 1, "はずせる");
ok(M.add(s, { en: "Look at that boy!", src: "typing" }, "T5") === "off" && s.items.length === 1, "★本人がはずした文は、自動ではもう入れない");
ok(M.add(s, { en: "Look at that boy!", src: "own" }, "T6", { force: true }) === "added" && !s.off[M.keyOf("Look at that boy!")], "本人が自分で足せば戻る");
const full = M.empty(); for (let i = 0; i < M.RULES.MAX_ITEMS; i++) M.add(full, { en: "Sentence number " + i + " is here.", src: "own" }, "T");
ok(full.items.length === M.RULES.MAX_ITEMS && M.add(full, { en: "One more sentence.", src: "own" }, "T") === "full", "上限（" + M.RULES.MAX_ITEMS + "文）をこえては入らない");

console.log("— ランプ：つくだけ。消えない —");
const id1 = s.items[0].id;
ok(M.light(s, id1, "copy", "L1") === true && M.light(s, id1, "copy", "L2") === false && s.items[0].lamp.copy === "L1", "同じランプは1回だけつく（日時は最初のまま）");
ok(M.light(s, id1, "xxx", "L") === false && M.light(s, "nope", "copy", "L") === false, "知らないランプ・知らない文は何もしない");
ok(!M.isDone(s.items[0]), "まだ3つそろっていない");
M.light(s, id1, "kiku", "L3"); M.light(s, id1, "one", "L4");
ok(M.isDone(s.items[0]), "3つそろった");
let c = M.counts(s);
ok(c.items === 2 && c.lamps === 3 && c.done === 1 && c.copy === 1 && c.kiku === 1 && c.one === 1, "数えかた " + JSON.stringify(c));
ok(Object.keys(M).every((k) => !/unlight|dim|reset/i.test(k)), "ランプを消す入口は無い");

console.log("— 1回ぶんの文をえらぶ —");
let p = M.pick(s, "copy");
ok(p.length === 1 && p[0].en === "Look at that boy!", "そのランプがまだの文だけを出す");
M.light(s, p[0].id, "copy", "L5");
p = M.pick(s, "copy");
ok(p.length === 2 && p[0].en === "Look at that boy!", "ぜんぶついていたら、どの文も出す（新しい順）");
ok(M.pick(full, "kiku").length === M.RULES.RUN_MAX && M.pick(full, "kiku", 3).length === 3, "1回に出すのは " + M.RULES.RUN_MAX + " 文まで");
ok(M.pick(M.empty(), "copy").length === 0, "文が無ければ空");

console.log("— 保存をそろえる（こわれていても落ちない） —");
ok(M.norm(null).items.length === 0 && M.norm("x").items.length === 0 && M.norm({ items: "x" }).items.length === 0, "空・こわれた形は、空の入れ物になる");
const back = M.norm(JSON.parse(JSON.stringify(s)));
ok(JSON.stringify(back) === JSON.stringify(s), "保存して読むと、同じ形にもどる");
const dirty = M.norm({ seq: 9, items: [{ en: "I am here.", lamp: { copy: "x", zzz: 1 } }, { en: "i am here" }, { en: "～" }, null, { en: "We run.", src: "???" }] });
ok(dirty.items.length === 2 && dirty.items[0].id === "m9" && dirty.items[1].id === "m10" && dirty.items[1].src === "own" && dirty.items[0].lamp.copy === "x" && !dirty.items[0].lamp.zzz, "同じ文・打てない文・知らない印は落とす");

console.log("— 場面で会話の記録から —");
const CARDS = SC.CARDS, card = CARDS[0], card2 = CARDS[1];
const typable = (cd) => cd.ph.map((x) => M.clean(x[0])).filter(Boolean);
ok(CARDS.length === 60 && CARDS.every((cd) => typable(cd).length >= 3), "60枚とも、打てる言い方が3つ以上ある");
let list = [
  { t: 1, mode: "bamen", card: card.id, ms: [1, 0, 1] },
  { t: 2, mode: "bamen", card: card2.id, ms: [1, 1, 1] },
  { t: 3, mode: "warmup", rounds: [] },
  { t: 4, mode: "bamen", card: "", ms: [0, 0, 0] },
  { t: 5, mode: "bamen", card: "no-such-card", ms: [0] }
];
let got = M.fromBamen(list, CARDS);
ok(got.length === typable(card).length && got.every((g) => g.src === "bamen" && g.from === card.ja && g.ja), "「まだ」のミッションがあるカードの、打てる言い方だけ（" + got.length + "個）");
ok(!got.some((g) => /～|~/.test(g.en)), "～ の入った言い方は出さない");
list.push({ t: 9, mode: "bamen", card: card.id, ms: [1, 1, 1] });
ok(M.fromBamen(list, CARDS).length === 0, "★同じカードで、あとの回にぜんぶ ○ なら、もう出さない");
list.push({ t: 10, mode: "bamen", card: card2.id, ms: [0, 1, 1] });
ok(M.fromBamen(list, CARDS).length === typable(card2).length, "いちばん新しい回で見る");
ok(M.fromBamen(null, CARDS).length === 0 && M.fromBamen(list, null).length === 0 && M.fromBamen([{ mode: "bamen", card: card.id }], CARDS).length === 0, "記録なし・カードなし・ミッションの記録なしでは出さない");

console.log("— カタカナで届いた言い方 [カ: …] から —");
const kl = [{ mode: "guatemala", lines: ["I like サッカー [カ: soccer]", "アイ ライク スシ [カ: I like sushi]", "［カタカナ： I want to go to Guatemala ］ yes", "(カ: I like sushi)", "[カ: わたし]", "hello"] }, { mode: "ondoku" }, null];
const kana = M.fromKana(kl);
ok(kana.length === 2 && kana[0].en === "I like sushi" && kana[1].en === "I want to go to Guatemala" && kana.every((k) => k.src === "kana" && k.ja === ""), "2語以上の言い方だけ。1語・同じ文・かな は出さない " + JSON.stringify(kana.map((k) => k.en)));

console.log("— 候補のうち、まだのものだけ —");
const st = M.empty(); M.add(st, { en: "I like sushi.", src: "own" }, "T");
const dropped = M.empty(); M.add(dropped, { en: "I want to go to Guatemala", src: "kana" }, "T"); M.remove(dropped, dropped.items[0].id);
ok(M.fresh(st, kana).length === 1 && M.fresh(st, kana)[0].en === "I want to go to Guatemala", "もう入っている文は候補から外す");
ok(M.fresh(dropped, kana).length === 1 && M.fresh(dropped, kana)[0].en === "I like sushi", "はずした文は候補にも出さない");

console.log("— 1文字目（日本語が無い文） —");
ok(M.initials("I like sushi.") === "I l s" && M.initials('"Yes. But...') === "Y B", "語ごとの1文字目");

console.log(`\ntyping_mine: ${pass} 件 OK、${fail} 件 NG`);
process.exit(fail ? 1 : 0);
