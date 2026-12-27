// 読み物の本だな（yomimono/core.js・books.js）の決まりを確かめる。
//   node tools/tests/yomimono_core.test.mjs
// 画面は開かない。シートにも何も送らない。
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const C = require("../../yomimono/core.js");
const BOOKS = require("../../yomimono/books.js");

let n = 0;
function t(name, fn) { fn(); n++; console.log("ok  " + name); }
const fresh = () => C.readStore(null);
const B = (id) => C.find(BOOKS, id);
const pass = (st, id, lang, text) => C.setDone(st, B(id) || { id, title: id, paras: [] }, lang, text, Date.now());

/* ---------- 本だなの形 ---------- */
t("8段×3冊＝24冊。準1級と1級は1冊ずつ", () => {
  assert.equal(C.SHELVES.length, 8);
  assert.deepEqual(C.SHELVES.map((s) => s.name), ["7級", "6級", "5級", "4級", "3級", "準2級", "準2級プラス", "2級"]);
  assert.equal(C.shelfIds().length, 24);
  assert.deepEqual(C.FINALS.map((s) => s.name), ["準1級", "1級"]);
});
t("最後のひとことは先生の言葉のまま", () => {
  assert.equal(C.FINAL_MESSAGE, "次はあなたが英語で本を書く番です。");
});
t("本の形：しるし・題・段落（英語と訳）・言葉がそろっている", () => {
  const ids = {};
  BOOKS.forEach((b) => {
    assert.ok(C.parseId(b.id), b.id); assert.ok(!ids[b.id], "しるしが重なっている " + b.id); ids[b.id] = 1;
    assert.equal(b.id, C.bookId(b.grade, b.vol));
    assert.ok(b.title && b.titleJa);
    assert.ok(b.paras.length >= 5);
    b.paras.forEach((p) => { assert.equal(p.length, 2); assert.ok(p[0] && p[1]); assert.ok(!C.hasJa(p[0]), "英文にかな漢字 " + p[0]); assert.ok(C.hasJa(p[1])); });
    b.words.forEach((w) => { assert.equal(w.length, 3); });
    assert.ok(b.keysJa.length && b.keysEn.length && b.askJa && b.askEn);
  });
  assert.ok(B("7-1") && B("7-2") && B("7-3"));
});
t("原作にもある言葉（鬼・退治・島・だんご）は、3冊目の言葉に入れていない", () => {
  const k = B("7-3").keysJa.map((x) => C.normJa(x));
  ["鬼", "おに", "退治", "たいじ", "島", "しま", "だんご", "団子", "面白", "おもしろ"].forEach((w) => {
    assert.ok(k.indexOf(C.normJa(w)) < 0, w);
  });
  const e = B("7-3").keysEn;
  ["ogre", "island", "dango", "fun", "interesting", "good", "like", "kakitaro"].forEach((w) => assert.ok(e.indexOf(w) < 0, w));
});

/* ---------- 開く順 ---------- */
t("どの級も1冊目は最初から開いている（書いてある本）。書いていない本は準備中", () => {
  const st = fresh();
  assert.equal(C.state(BOOKS, st, "7-1").open, true);
  assert.equal(C.state(BOOKS, st, "7-1").trans, false);
  const s6 = C.state(BOOKS, st, "6-1");
  assert.equal(s6.exists, false); assert.equal(s6.open, false); assert.equal(s6.why, "soon");
});
t("2冊目は、1冊目に英語の感想を言えるまで開かない", () => {
  const st = fresh();
  assert.equal(C.state(BOOKS, st, "7-2").open, false);
  assert.equal(C.state(BOOKS, st, "7-2").why, "prev");
});
t("日本語の感想 → 訳が開く（次の本は開かない）", () => {
  const st = fresh(); pass(st, "7-1", "ja", "オオカミがネコをこわがるのが面白い");
  const s = C.state(BOOKS, st, "7-1");
  assert.equal(s.trans, true); assert.equal(s.ja, true); assert.equal(s.en, false);
  assert.equal(C.state(BOOKS, st, "7-2").open, false);
});
t("英語の感想 → 次の1冊が開く。英語が先でも訳は開く", () => {
  const st = fresh(); pass(st, "7-1", "en", "The wolf is funny.");
  assert.equal(C.state(BOOKS, st, "7-1").trans, true);
  assert.equal(C.state(BOOKS, st, "7-2").open, true);
  assert.equal(C.state(BOOKS, st, "7-3").open, false);
  assert.equal(C.nextId("7-1"), "7-2"); assert.equal(C.nextId("7-3"), ""); assert.equal(C.nextId("p1-1"), "");
});
t("一度通った感想は、上書きされない", () => {
  const st = fresh(); pass(st, "7-1", "en", "The wolf is funny."); pass(st, "7-1", "en", "xxx");
  assert.equal(st.books["7-1"].en.t, "The wolf is funny.");
});
t("準1級は、8段24冊ぜんぶに日本語と英語の感想を言いおえるまで開かない（読破）", () => {
  const all = C.shelfIds().map((id) => ({ id, grade: C.parseId(id).grade, vol: C.parseId(id).vol, title: id, paras: [["a b c", "あ"]] }))
    .concat([{ id: "p1-1", grade: "p1", vol: 1, title: "P1", paras: [["a", "あ"]] }, { id: "1-1", grade: "1", vol: 1, title: "G1", paras: [["a", "あ"]] }]);
  const st = fresh();
  C.shelfIds().forEach((id) => C.setDone(st, C.find(all, id), "en", "x y z", 1));
  assert.equal(C.shelvesCleared(all, st), false, "英語だけでは読破ではない");
  assert.equal(C.state(all, st, "p1-1").open, false); assert.equal(C.state(all, st, "p1-1").why, "shelves");
  C.shelfIds().slice(0, 23).forEach((id) => C.setDone(st, C.find(all, id), "ja", "あいう", 2));
  assert.equal(C.state(all, st, "p1-1").open, false, "1冊のこっている");
  C.setDone(st, C.find(all, "2-3"), "ja", "あいう", 3);
  assert.equal(C.shelvesCleared(all, st), true);
  assert.equal(C.state(all, st, "p1-1").open, true);
  assert.equal(C.progress(all, st).shelf, 24);
  // 1級は、準1級に日本語と英語の両方
  assert.equal(C.state(all, st, "1-1").open, false); assert.equal(C.state(all, st, "1-1").why, "p1");
  C.setDone(st, C.find(all, "p1-1"), "en", "x y z", 4);
  assert.equal(C.state(all, st, "1-1").open, false);
  C.setDone(st, C.find(all, "p1-1"), "ja", "あいう", 5);
  assert.equal(C.state(all, st, "1-1").open, true);
  assert.equal(C.finished(st), false);
  C.setDone(st, C.find(all, "1-1"), "ja", "あいう", 6); C.setDone(st, C.find(all, "1-1"), "en", "x y z", 7);
  assert.equal(C.finished(st), true);
});
t("本がまだ書かれていないうちは、いまの3冊を読破しても準1級は開かない", () => {
  const st = fresh();
  ["7-1", "7-2", "7-3"].forEach((id) => { pass(st, id, "ja", "あいう"); pass(st, id, "en", "a b c"); });
  assert.equal(C.shelvesCleared(BOOKS, st), false);
  assert.equal(C.state(BOOKS, st, "p1-1").open, false);
});
t("先生のためし読み（all）は、ぜんぶ開く", () => {
  const st = fresh();
  const s = C.state(BOOKS, st, "7-3", true);
  assert.equal(s.open, true); assert.equal(s.trans, true); assert.equal(s.en, false);
});

/* ---------- 記録の形 ---------- */
t("記録は読みなおしても同じ。こわれた中身は空として読む", () => {
  const st = fresh(); pass(st, "7-1", "ja", "柿から生まれるのが面白い"); pass(st, "7-1", "en", "The chicken can't fly. It is funny.");
  const back = C.readStore(C.writeStore(st));
  assert.deepEqual(back.books["7-1"].ja.t, "柿から生まれるのが面白い");
  assert.equal(C.readStore("{こわれ").books && Object.keys(C.readStore("{こわれ").books).length, 0);
  const p = C.progress(BOOKS, back);
  assert.equal(p.read, 1); assert.equal(p.both, 1); assert.equal(p.words, C.wordCount(B("7-1"))); assert.equal(p.typed, 7);
  const l = C.list(BOOKS, back);
  assert.equal(l.length, 1); assert.equal(l[0].gradeName, "7級"); assert.equal(l[0].title, B("7-1").title);
  assert.equal(C.rows(BOOKS, back)[0].enWords, 7);
});

/* ---------- 日本語の感想 ---------- */
const ja = (id, s) => C.judgeJa(B(id), s);
t("日本語：関係のあるひとことなら通る（質は問わない）", () => {
  ["オオカミがネコをこわがるのがおもしろかった", "ニワトリは鳥なのにとべないw", "かきから生まれるんかい", "柿太郎は弱いけど本が好き"].forEach((s) => assert.equal(ja("7-1", s).ok, true, s));
  ["だんごが激まずで笑った", "おなかをこわしたのに感謝するのが変", "看病してくれてやさしい", "原因は柿太郎なのに気づいてない"].forEach((s) => assert.equal(ja("7-2", s).ok, true, s));
  ["鬼じゃなくてロシアの人だった", "イワンと友だちになるのがよかった", "村の人にうそをつくのがずるい", "本を読んでいたから言葉がわかった", "金細工を教えてもらうのがいい", "たたかわないのが柿太郎らしい"].forEach((s) => assert.equal(ja("7-3", s).ok, true, s));
});
t("日本語：原作のあらすじだけの感想は、聞き返しになる（3冊目）", () => {
  ["鬼を退治して面白かった", "おもしろかった", "鬼ヶ島に行って鬼をやっつけた", "だんごをあげて仲間にした"].forEach((s) => {
    const r = ja("7-3", s); assert.equal(r.ok, false, s); assert.equal(r.why, "nokey"); assert.ok(r.ask);
  });
});
t("日本語：巻をまたいだ感想は、その巻では聞き返しになる", () => {
  assert.equal(ja("7-2", "オオカミがネコをこわがる").ok, false);
  assert.equal(ja("7-3", "だんごがまずい").ok, false);
});
t("日本語：空・英語だけ・言葉1つだけは、聞き返しになる", () => {
  assert.equal(ja("7-1", "  ").why, "empty");
  assert.equal(ja("7-1", "The wolf is funny.").why, "noja");
  assert.equal(ja("7-1", "オオカミ").why, "bare");
  assert.equal(ja("7-1", "オオカミ！！").why, "bare");
});
t("日本語：たまたま音が重なるだけの言葉では通らない", () => {
  assert.equal(ja("7-3", "かっこいい話だった").ok, false, "こい");
  assert.equal(ja("7-2", "読みおえた").ok, false, "おえ");
  assert.equal(ja("7-3", "読みおえた").ok, false);
});
t("日本語：ひらがな・カタカナ・全角半角のちがいは見ない", () => {
  assert.equal(ja("7-1", "おおかみ が かわいい").ok, true);
  assert.equal(ja("7-1", "ｵｵｶﾐがかわいい").ok, true);
  assert.equal(ja("7-3", "ろしあごがわかるのがすごい").ok, true);
});

/* ---------- 英語の感想 ---------- */
const en = (id, s) => C.judgeEn(B(id), s);
t("英語：3語以上で、巻の言葉が1つあれば通る（文の正しさは見ない）", () => {
  ["I like the wolf.", "The chicken can't fly. It is funny.", "wolf is afraid cat", "Kakitaro likes books.", "I like wolves."].forEach((s) => assert.equal(en("7-1", s).ok, true, s));
  ["The dango is bad.", "They are angry. But Kakitaro is kind.", "Kakitaro helped them.", "It tastes like mud!"].forEach((s) => assert.equal(en("7-2", s).ok, true, s));
  ["The ogre is a sailor.", "Ivan is not an ogre.", "Kakitaro knows Russian words.", "They are good friends.", "I like the secret.", "Kakitaro is reading many books."].forEach((s) => assert.equal(en("7-3", s).ok, true, s));
  assert.equal(en("7-1", "I like the wolf.").words, 4);
});
t("英語：原作のあらすじだけの感想は、聞き返しになる（3冊目）", () => {
  ["Kakitaro beats the ogre. It is fun.", "It is interesting.", "I like this story.", "The ogre is on the island."].forEach((s) => {
    const r = en("7-3", s); assert.equal(r.ok, false, s); assert.equal(r.why, "nokey"); assert.ok(r.ask);
  });
});
t("英語：本文の1文をそのまま写しただけのときは「あなたの言葉で」", () => {
  const r = en("7-1", "An orangutan comes. He is strong. But he is very, very slow.");
  assert.equal(r.ok, false); assert.equal(r.why, "copy");
  assert.equal(en("7-3", "The man is not an ogre.").why, "copy");
  // 写した文に、自分のひとことを足せば通る
  assert.equal(en("7-1", "But he is very, very slow. I like the slow orangutan.").ok, true);
  // 4語までの短い文は、たまたま同じになるので通す
  assert.equal(en("7-1", "She is a bird.").ok, true);
});
t("英語：空・短い・かな漢字入りは、聞き返しになる", () => {
  assert.equal(en("7-1", "").why, "empty");
  assert.equal(en("7-1", "wolf").why, "short");
  assert.equal(en("7-1", "wolf wolf wolf").why, "short");
  assert.equal(en("7-1", "オオカミ is funny").why, "ja");
  assert.equal(en("7-1", "Ｉ ｌｉｋｅ ｔｈｅ ｗｏｌｆ．").ok, true, "全角の英字は通す");
});
t("聞き返しの文に、責める言葉やまちがいの印が無い", () => {
  const asks = [];
  BOOKS.forEach((b) => { asks.push(b.askJa, b.askEn); ["", "x", "あ", "wolf", "これは何"].forEach((s) => { const a = C.judgeJa(b, s), e2 = C.judgeEn(b, s); if (!a.ok) asks.push(a.ask); if (!e2.ok) asks.push(e2.ask); }); });
  asks.forEach((a) => { assert.ok(a && a.length > 5); assert.ok(!/まちがい|間違い|不正解|ダメ|だめ|×|減点|やり直し|やりなおし|足りません|不合格/.test(a), a); });
});

console.log("\n" + n + " 件 ぜんぶ通った");
BOOKS.forEach((b) => console.log("  " + b.id + "  " + b.title + "  " + C.wordCount(b) + "語"));
