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
t("本だなは26冊そろっている（8段×3冊と、準1級、1級）。準備中の本は無い", () => {
  assert.equal(BOOKS.length, 26);
  C.shelfIds().concat(["p1-1", "1-1"]).forEach((id) => assert.ok(B(id), id));
});
t("どの級も1冊目は最初から開いている。訳はまだ閉じている", () => {
  const st = fresh();
  C.SHELVES.forEach((sh) => {
    const s1 = C.state(BOOKS, st, C.bookId(sh.id, 1));
    assert.equal(s1.exists, true, sh.name); assert.equal(s1.open, true, sh.name); assert.equal(s1.trans, false, sh.name);
    assert.equal(C.state(BOOKS, st, C.bookId(sh.id, 2)).open, false, sh.name);
  });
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
t("いまの本だなでも同じ：24冊に日本語と英語の感想 → 準1級 → 1級 → 最後のひとこと", () => {
  const st = fresh();
  assert.equal(C.state(BOOKS, st, "p1-1").open, false); assert.equal(C.state(BOOKS, st, "p1-1").why, "shelves");
  C.shelfIds().forEach((id) => { pass(st, id, "ja", "あいう"); pass(st, id, "en", "a b c"); });
  assert.equal(C.shelvesCleared(BOOKS, st), true);
  assert.equal(C.state(BOOKS, st, "p1-1").open, true);
  assert.equal(C.state(BOOKS, st, "1-1").open, false);
  pass(st, "p1-1", "ja", "あいう"); pass(st, "p1-1", "en", "a b c");
  assert.equal(C.state(BOOKS, st, "1-1").open, true);
  pass(st, "1-1", "ja", "あいう"); pass(st, "1-1", "en", "a b c");
  assert.equal(C.finished(st), true);
  assert.equal(C.rows(BOOKS, st).length, 26);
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

/* ---------- 26冊ぜんぶ：その巻の感想は通り、原作のあらすじだけの感想は聞き返しになる ---------- */
const REAL = {
  "6-1": ["カメじゃなくてヤドカリなのがおもしろい", "The yadokari is very slow."],
  "6-2": ["魚につりばりのことを教えるのが変でおもしろい", "Jiro teaches fish about hooks."],
  "6-3": ["箱を開けないで50年もたなの上に置いたのがすごい", "He did not open the box for fifty years."],
  "5-1": ["鶴じゃなくてカラスで、布がまっ黒なのがおもしろい", "The cloth is black like the night sky."],
  "5-2": ["おじいさんがぜんぜんのぞかないのがおもしろい", "The old man never looks. Kuro is angry."],
  "5-3": ["二人は最初から知っていたのがよかった", "They already knew. She stays with them."],
  "4-1": ["メロンは足がおそくて、すぐ道にまようのがおもしろい", "Meron is the slowest runner in the village."],
  "4-2": ["山賊がじつはガイドで、1日早く着いてしまうのがおもしろい", "He came back one day early."],
  "4-3": ["さいごに王様が走るのがよかった", "The king ran and came back dirty."],
  "3-1": ["スマホが圏外になるのが今っぽい", "They have no signal in the mountain."],
  "3-2": ["二人がスパだと思って、自分から注文を出すのがおもしろい", "They think it is a spa."],
  "3-3": ["山猫を着ぐるみだと思って、星5つをつけるのがおもしろい", "They gave five stars to the cafe."],
  "p2-1": ["門じゃなくて、つぶれたデパートなのがおもしろい", "He has only 312 yen and looks at the mannequins."],
  "p2-2": ["老婆のほうが男の上着を取っていくのが逆でおもしろい", "The old woman took his jacket."],
  "p2-3": ["男がかつらの店ではたらいていて、行方をみんなが知っているのがいい", "Everybody knows where he is. He works at the wig shop."],
  "p2p-1": ["虎じゃなくて、太ったねこになるのがかわいい", "He became a fat orange cat, not a tiger."],
  "p2p-2": ["動画が200万回も再生されたのに、だれも詩を聞いていないのがせつない", "The video got two million views."],
  "p2p-3": ["3行目を書き直して、どうだったと聞けるようになったのがよかった", "He rewrote the third line."],
  "2-1": ["クモが高所恐怖症で、糸がふるえているのがおもしろい", "The spider is afraid of heights."],
  "2-2": ["カンダタがみんなにのぼり方を教えて、糸が切れなかったのがよかった", "Kandata was a good leader and the thread did not break."],
  "2-3": ["極楽の人が同じことを言ってしまって、さいごに階段ができるのがおもしろい", "They built a staircase and Hell became empty."],
  "p1-1": ["ハラさんがスタンプを自分の書類におすのがよかった", "Ms. Hara made a new stamp."],
  "1-1": ["白紙のノートを持ってきた男の子と、結末を直す人の話がよかった", "I want to write my first line too."]
};
const GENERIC_JA = ["おもしろかったです", "楽しかった。また読みたいです", "むずかしかったけど、がんばって読みました", "すごくいい話だと思いました", "主人公がすごいと思った",
  "最後が感動した", "思ったことはとくにないです", "たしかにそうだなと思いました", "心にのこった話でした", "この本を読んでよかったです", "この話は知っていたけどおもしろかった",
  "最初から最後までおもしろかった", "勉強になりました", "だいじょうぶかなと思いながら読んだ", "どうなるのかと思った", "びっくりした。おどろいた", "きれいな話だった",
  "できるかどうか心配だった", "そのときはこわかった", "それはだめだと思った", "おなじだと思った", "つかれたけど読めた", "のんびりした話でよかった", "わたしもがんばりたいです", "ゆうめいな話だと思う"];
const GENERIC_EN = ["I like this story.", "It was very interesting.", "It was fun to read.", "This story is very good.", "I enjoyed it very much.", "It was difficult for me.",
  "I want to read the next one.", "I was very tired.", "I know this story.", "I laughed a lot."];
const LAZY = {
  "7": { ja: ["鬼を退治して面白かった", "犬と猿とキジを仲間にして鬼ヶ島に行った", "宝物を持って帰ってよかった", "桃太郎は強くてやさしい"],
         en: ["Momotaro and his friends fight the ogres.", "He is strong and kind.", "They got the treasure.", "He gave dango to the dog."] },
  "6": { ja: ["亀を助けて竜宮城に行っておもしろかった", "玉手箱を開けたらおじいさんになってかわいそう", "乙姫様がきれいだった", "箱を開けてはいけないのに開けた"],
         en: ["He helped a turtle and went to the sea.", "He opened the box and became an old man.", "The princess is beautiful.", "He broke the promise and opened the box.", "His hair became white."] },
  "5": { ja: ["鶴を助けたら恩返しに来てくれてよかった", "のぞいてはいけないのに見てしまって鳥が飛んでいった", "自分の羽をぬいて布を織っていた", "約束を守ればよかったのに", "鶴がかわいそうだった"],
         en: ["The bird made beautiful cloth.", "The old man opened the door and she flew away.", "She used her feathers to make cloth.", "He did not keep his promise."] },
  "4": { ja: ["友だちのために走って感動した", "王様が最後にいい人になってよかった", "約束を守ってえらい", "間に合ってよかった", "川を泳いだり山賊と戦ったりしてすごい"],
         en: ["He ran for his friend.", "He kept his promise.", "The king became a good man.", "He came back in time.", "He swam across the river."] },
  "3": { ja: ["二人が山猫に食べられそうになってこわかった", "注文が多くておもしろかった", "クリームをぬったり塩をつけたりして変だと思った", "犬が助けてくれてよかった", "二人の顔が紙くずのようになった"],
         en: ["Two friends went to a restaurant in the mountain.", "The cat wanted to eat the customers.", "They put cream on their skin.", "It was scary.", "There were many orders."] },
  "p2": { ja: ["下人が老婆の着物を取ってにげた", "老婆が髪の毛を抜いていてこわかった", "生きるためには仕方がないと思った", "下人の行方はだれも知らない"],
          en: ["The man took the old woman's clothes and ran away.", "The old woman was pulling hair.", "Nobody knows where he went.", "He could not decide to become a thief."] },
  "p2p": { ja: ["李徴が虎になってしまってかわいそう", "友だちに詩をたのんだ", "臆病な自尊心と尊大な羞恥心が原因だと思った", "最後に月に向かってほえた"],
           en: ["He became a tiger.", "He asked his friend to write down his poems.", "He wanted to be famous.", "He had no courage to show his poems."] },
  "2": { ja: ["カンダタが自分だけ助かろうとして糸が切れた", "お釈迦様が悲しそうな顔をした", "蜘蛛を助けたから糸が下りてきた", "地獄に落ちてしまってかわいそう", "下りろとさけんだら糸が切れた"],
         en: ["Kandata shouted and the thread broke.", "He fell to the ground again.", "He went down to Hell again.", "All of them fell into Hell.", "He was selfish."] }
};
t("26冊：その巻のことを書いた感想は、日本語も英語も通る", () => {
  Object.keys(REAL).forEach((id) => {
    assert.equal(ja(id, REAL[id][0]).ok, true, id + " " + REAL[id][0]);
    assert.equal(en(id, REAL[id][1]).ok, true, id + " " + REAL[id][1]);
  });
});
t("26冊：どの本にも当てはまる感想だけでは、聞き返しになる", () => {
  BOOKS.forEach((b) => {
    GENERIC_JA.forEach((s) => assert.equal(C.judgeJa(b, s).ok, false, b.id + " " + s));
    GENERIC_EN.forEach((s) => assert.equal(C.judgeEn(b, s).ok, false, b.id + " " + s));
  });
});
t("8段：原作のあらすじだけの感想は、どの巻でも聞き返しになる", () => {
  BOOKS.forEach((b) => {
    const L = LAZY[b.grade]; if (!L) return;
    L.ja.forEach((s) => assert.equal(C.judgeJa(b, s).ok, false, b.id + " " + s));
    L.en.forEach((s) => assert.equal(C.judgeEn(b, s).ok, false, b.id + " " + s));
  });
});
t("日本語：のばす音（ー）は取らずにくらべる（ノート と「…のとき」を取りちがえない）", () => {
  assert.equal(ja("1-1", "そのときはおどろいた").ok, false);
  assert.equal(ja("1-1", "ノートが白紙だったのがおどろいた").ok, true);
  assert.equal(ja("4-2", "できるかどうか分からなかった").ok, false);
});

t("聞き返しの問いに、そのまま答えたら通る（5級2冊目・4級3冊目）", () => {
  ["クロはのぞいてほしかった", "見てほしかったんだと思う", "しごとをやめたかった"].forEach((s) => assert.equal(ja("5-2", s).ok, true, s));
  ["Kuro puts feathers on the table.", "Kuro wanted him to look.", "Kuro wants the old man to look."].forEach((s) => assert.equal(en("5-2", s).ok, true, s));
  assert.equal(ja("4-3", "王様は走ってもどってきた。").ok, true);
  ["King Dio ran to the village and cried.", "King Dio swam across the river."].forEach((s) => assert.equal(en("4-3", s).ok, true, s));
});
t("日本語：話の中身にふれない文に、合言葉の音がたまたま入っていても通らない", () => {
  ["この話は、とにかく暗かった。", "あくびが出た話だった。", "羅生門では下人が老婆の着物をうばう。"].forEach((s) => assert.equal(ja("p2-1", s).ok, false, s));
  assert.equal(ja("3-3", "選ばずに食べるのがいい。").ok, false);
  assert.equal(ja("6-2", "やはりおもしろかった").ok, false);
  assert.equal(ja("7-3", "ろうそくがきれい").ok, false);
  assert.equal(ja("4-1", "ディオニス王はひどいと思った。").ok, false);
  // せまくしても、その巻のことを書いた文は通る
  assert.equal(ja("p2-1", "ハトが見ていたのがおもしろい").ok, true);
  assert.equal(ja("p2-1", "門ではなくデパートなのがおもしろい").ok, true);
  assert.equal(ja("3-3", "動画がバズったのがおもしろい").ok, true);
  assert.equal(ja("6-2", "つりのはりをなくした").ok, true);
  assert.equal(ja("7-3", "うそをついたのがおもしろい").ok, true);
  assert.equal(ja("4-1", "ディオ王がこわかった").ok, true);
});
t("英語：過去形や -ing で書いても、数字で書いても、巻の言葉に当たる", () => {
  assert.equal(en("p2-2", "He carried the wigs for her.").ok, true);
  assert.equal(en("6-2", "Jiro taught the fish.").ok, true);
  assert.equal(en("6-1", "The turtle is swimming slowly.").ok, true);
  assert.equal(en("p1-1", "She worked for 22 years.").ok, true);
  // 形を広げても、どの本にも当てはまる感想は通らない（上の「26冊」の試験でも見ている）
  assert.equal(en("6-2", "I thought it was good.").ok, false);
});
t("題名を打っただけのときは、聞き返しになる（26冊）。題名の言葉を使った感想は通る", () => {
  BOOKS.forEach((b) => {
    assert.equal(C.judgeJa(b, b.titleJa).ok, false, b.id + " " + b.titleJa);
    assert.equal(C.judgeEn(b, b.title).ok, false, b.id + " " + b.title);
  });
  assert.equal(ja("7-1", "柿から生まれた男の子").why, "title");
  assert.equal(en("7-1", "A Boy from a Kaki").why, "title");
  assert.equal(ja("7-1", "柿から生まれたのがおもしろい").ok, true);
  assert.equal(ja("5-3", "まっ黒屋を開いたのがすごい").ok, true);
  assert.equal(en("7-1", "I like Kakitaro.").ok, true);
  assert.equal(en("6-2", "The Hook School is fun.").ok, true);
});
t("日本語：日本語訳を写しただけのときは「あなたの言葉で」（26冊）。自分の文が足してあれば通る", () => {
  BOOKS.forEach((b) => {
    assert.equal(C.judgeJa(b, b.paras[0][1]).ok, false, b.id + " 1段目");
    assert.equal(C.judgeJa(b, b.paras.map((p) => p[1]).join("\n").slice(0, C.MAX_LEN)).ok, false, b.id + " ぜんぶ");
    assert.equal(C.judgeJa(b, b.paras[0][1] + "おもしろかった。").ok, false, b.id + " 写し＋どの本にも当てはまる感想");
  });
  assert.equal(ja("4-1", "メロンは腹を立てました。").why, "copy");
  assert.equal(ja("4-1", "メロンは腹を立てました。でも足がおそいのがおもしろい。").ok, true);
  assert.equal(ja("4-1", "「心配するな。走るから」と言ったのに、道を聞きにもどってきたのがおもしろい").ok, true);
});
t("英語：ピリオドをコンマに変えた写しも「あなたの言葉で」（26冊）", () => {
  BOOKS.forEach((b) => {
    assert.equal(C.judgeEn(b, b.paras[0][0].replace(/[.!?]/g, ",")).ok, false, b.id + " 1段目");
    assert.equal(C.judgeEn(b, b.paras.map((p) => p[0]).join(" ").replace(/[.!?]/g, ",").slice(0, C.MAX_LEN)).ok, false, b.id + " らんいっぱい");
  });
  assert.equal(en("4-3", "King Dio runs with the people of the town, Meron runs, too").why, "copy");
  assert.equal(en("4-3", "Meron is always last. I like him.").ok, true);
});

/* ---------- 耳から読む（2択）：文と決まり ---------- */
const WITH_EAR = BOOKS.filter((b) => C.hasMimi(b));
const wordsOf = (s) => C.normEn(s).split(" ").map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean);
const loose = (w) => w.replace(/'s$/, "").replace(/(es|s)$/, "");
/* 文をつなぐだけの語（言いかえの文で使ってよい。聞きとる所ではない）。 */
const EASY = { 7: 1, 6: 1, 5: 1, 4: 1, 3: 1 };
const GLUE = {}; "the a an is are am he she it they his her i you we says say in on to of very not and".split(" ").forEach((w) => { GLUE[w] = 1; });
t("耳：柿太郎の3冊には2択がある。数は、1冊目13・2冊目12・3冊目18", () => {
  assert.deepEqual(["7-1", "7-2", "7-3"].map((id) => C.mimiList(B(id)).length), [13, 12, 18]);
  assert.equal(C.hasMimi({ id: "x-1", paras: [] }), false);
});
t("耳：26冊ぜんぶに2択がある。1冊は10問より多く、級が上がると1冊あたりの数はへらない", () => {
  assert.equal(WITH_EAR.length, BOOKS.length);
  BOOKS.forEach((b) => assert.ok(C.mimiList(b).length >= 10, b.id));
  const order = ["7", "6", "5", "4", "3", "p2", "p2p", "2", "p1", "1"];
  const avg = order.map((g) => { const bs = BOOKS.filter((b) => b.grade === g); return bs.reduce((n, b) => n + C.mimiList(b).length, 0) / bs.length; });
  for (let i = 1; i < avg.length; i++) assert.ok(avg[i] >= avg[i - 1], order[i] + " " + avg[i] + " < " + avg[i - 1]);
});
t("耳：流す場面の文を順につなぐと、その本の英語の本文ぜんぶになる（ぬけ・ずれ無し）", () => {
  WITH_EAR.forEach((b) => {
    assert.equal(b.mimi.map((m) => m[0]).join(" "), b.paras.map((p) => p[0]).join(" "), b.id);
  });
});
t("耳：2択は、英語だけ・短い・正しい文とはずれの文がちがう・同じ文が2回出ない", () => {
  WITH_EAR.forEach((b) => {
    const seen = {};
    C.mimiList(b).forEach((m, i) => {
      const at = b.id + " " + (i + 1) + "問目";
      assert.ok(!C.hasJa(m.ok) && !C.hasJa(m.ng), at);
      assert.notEqual(C.normEn(m.ok), C.normEn(m.ng), at);
      assert.ok(C.countWords(m.ok) >= 2 && C.countWords(m.ok) <= 12 && C.countWords(m.ng) <= 12, at + " 長さ");
      assert.ok(Math.abs(C.countWords(m.ok) - C.countWords(m.ng)) <= 2, at + " 2つの文の長さがちがいすぎる");
      assert.ok(/[.!?]["']?$/.test(m.ok) && /[.!?]["']?$/.test(m.ng), at + " 文の終わり");
      assert.ok(!seen[C.normEn(m.ok)], at + " 同じ正しい文"); seen[C.normEn(m.ok)] = 1;
      /* 1回に流す長さ：7〜3級は30語まで。準2級から上は、本文の1文が長い（1文で38語まで）ので45語まで。 */
      assert.ok(C.countWords(m.say) <= (EASY[b.grade] ? 30 : 45), at + " 流す文が長すぎる");
    });
  });
});
t("耳：正しい文の語は、どれも流れる場面か、その本の本文に出てくる（聞こえない語で答えさせない）", () => {
  WITH_EAR.forEach((b) => {
    const text = {}; b.paras.forEach((p) => wordsOf(p[0]).forEach((w) => { text[w] = 1; text[loose(w)] = 1; }));
    C.mimiList(b).forEach((m, i) => {
      wordsOf(m.ok).forEach((w) => assert.ok(GLUE[w] || text[w] || text[loose(w)], b.id + " " + (i + 1) + "問目の正しい文の語 " + w));
    });
  });
});
t("耳：2冊目・3冊目のはずれの文は、同じ巻の別の場面の語と入れかえたもの（その巻に出てこない語を使わない）", () => {
  WITH_EAR.filter((b) => b.vol >= 2 && b.grade !== "p1" && b.grade !== "1").forEach((b) => {
    const text = {}; b.paras.forEach((p) => wordsOf(p[0]).forEach((w) => { text[w] = 1; text[loose(w)] = 1; }));
    C.mimiList(b).forEach((m, i) => {
      wordsOf(m.ng).forEach((w) => assert.ok(GLUE[w] || text[w] || text[loose(w)], b.id + " " + (i + 1) + "問目のはずれの語 " + w));
    });
  });
});
t("耳：はずれの文は、流れる場面の中に、そのままの形では出てこない（聞こえたのに「ちがう」にならない）", () => {
  WITH_EAR.forEach((b) => {
    C.mimiList(b).forEach((m, i) => {
      assert.ok((" " + C.normEn(m.say) + " ").indexOf(" " + C.normEn(m.ng) + " ") < 0, b.id + " " + (i + 1) + "問目");
    });
  });
});
t("耳：1冊目のはずれは、原作どおりの語（Momotaro・peach・dog・monkey・kibi dango）", () => {
  const ng = C.mimiList(B("7-1")).map((m) => m.ng).join(" ");
  ["Momotaro", "peach", "dog", "monkey", "kibi dango"].forEach((w) => assert.ok(ng.indexOf(w) >= 0, w));
});
t("耳：ほかの段の1冊目のはずれにも、原作の語が入っている（Taro・turtle／crane／shepherd／hunters／gate／tiger）", () => {
  const ngOf = (id) => C.mimiList(B(id)).map((m) => m.ng).join(" ");
  [["6-1", ["Taro", "turtle"]], ["5-1", ["crane"]], ["4-1", ["shepherd"]], ["3-1", ["hunters"]], ["p2-1", ["gate"]], ["p2p-1", ["tiger"]]]
    .forEach((x) => x[1].forEach((w) => assert.ok(ngOf(x[0]).indexOf(w) >= 0, x[0] + " " + w)));
});
t("耳：読み上げに渡す形（大文字だけの語は1字ずつ読ませない・… は間にする）", () => {
  assert.equal(C.sayText('"WAAAH!" A big voice!'), '"Waaah!" A big voice!');
  assert.equal(C.sayText('"But it is my dango..." He says nothing.'), '"But it is my dango, " He says nothing.');
  assert.equal(C.sayText("I am OK."), "I am OK.");
});
t("耳：左右は、半分ずつにしてまぜる（片方ばかりにならない）", () => {
  for (let k = 0; k < 50; k++) {
    const a = C.mimiSides(13), ones = a.filter((x) => x === 1).length;
    assert.equal(a.length, 13); assert.ok(ones === 6 || ones === 7, "13問で " + ones);
    a.forEach((x) => assert.ok(x === 0 || x === 1));
  }
  assert.deepEqual(C.mimiSides(4, () => 0.999), [0, 1, 0, 1]);
  assert.equal(C.mimiSides(0).length, 0);
  const kinds = {}; for (let k = 0; k < 40; k++) kinds[C.mimiSides(6).join("")] = 1;
  assert.ok(Object.keys(kinds).length > 3, "毎回ちがうならびになる");
});
t("耳：最初の速さは、7〜5級がゆっくり、4級から上がふつう。えらんだあとは、えらんだほう", () => {
  assert.deepEqual(["7", "6", "5", "4", "3", "p2", "2", "1"].map((g) => C.mimiRate(g, "")), ["slow", "slow", "slow", "norm", "norm", "norm", "norm", "norm"]);
  assert.equal(C.mimiRate("7", "norm"), "norm"); assert.equal(C.mimiRate("2", "slow"), "slow"); assert.equal(C.mimiRate("2", "fast"), "norm");
  assert.equal(C.RATES.slow, 0.75); assert.equal(C.RATES.norm, 1);
});
t("耳の記録：数は、多いほうが残る（やりなおしても減らない）。感想の記録には何も書かない", () => {
  const st = fresh(), before = C.writeStore(st);
  let m = C.readMimi(null);
  C.mimiStart(m, st, "7-1", 1000); C.mimiDone(m, "7-1", 9, 13, 2000);
  assert.deepEqual(C.mimiOf(m, "7-1"), { done: true, n: 9, q: 13, first: true, started: true, times: 1 });
  C.mimiDone(m, "7-1", 5, 13, 3000);
  assert.equal(C.mimiOf(m, "7-1").n, 9); assert.equal(C.mimiOf(m, "7-1").times, 2);
  C.mimiDone(m, "7-1", 13, 13, 4000);
  assert.equal(C.mimiOf(m, "7-1").n, 13);
  C.mimiDone(m, "7-1", 99, 13, 5000);
  assert.equal(C.mimiOf(m, "7-1").n, 13, "問題数より多くはならない");
  assert.equal(m.books["7-1"].at, 2000, "はじめて最後まで聞いた時刻は変わらない");
  assert.equal(C.writeStore(st), before);
  assert.deepEqual(C.readMimi(C.writeMimi(m)), m, "書いて読んでも同じ");
  assert.deepEqual(C.mimiTotals(m), { books: 1, got: 13, all: 13, first: 1 });
});
t("耳の記録：とちゅうでやめた本は「最後まで聞いた」にならない。印も数も付かない", () => {
  const m = C.readMimi(null);
  C.mimiStart(m, fresh(), "7-2", 1000);
  assert.deepEqual(C.mimiOf(m, "7-2"), { done: false, n: 0, q: 0, first: false, started: true, times: 0 });
  assert.deepEqual(C.mimiTotals(m), { books: 0, got: 0, all: 0, first: 0 });
});
t("耳が先：感想がまだ無く、本のページも開いていない本に、耳から入ったときだけ", () => {
  let st = fresh(), m = C.readMimi(null);
  C.mimiStart(m, st, "7-1", 1000); C.mimiDone(m, "7-1", 3, 13, 2000);
  assert.equal(C.mimiOf(m, "7-1").first, true);
  /* あとから本を読んで感想を言っても、耳が先だったことは変わらない */
  pass(st, "7-1", "ja", "オオカミがネコをこわがるのがおもしろい"); C.mimiSeen(m, "7-1", 3000); C.mimiStart(m, st, "7-1", 4000);
  assert.equal(C.mimiOf(m, "7-1").first, true); assert.equal(m.books["7-1"].s, 1000);
  /* 本のページを先に開いた本 */
  m = C.readMimi(null); C.mimiSeen(m, "7-1", 500); C.mimiStart(m, fresh(), "7-1", 1000); C.mimiDone(m, "7-1", 13, 13, 2000);
  assert.equal(C.mimiOf(m, "7-1").first, false);
  /* 感想を先に言った本 */
  st = fresh(); pass(st, "7-1", "en", "The wolf is afraid of cats."); m = C.readMimi(null);
  C.mimiStart(m, st, "7-1", 1000); C.mimiDone(m, "7-1", 13, 13, 2000);
  assert.equal(C.mimiOf(m, "7-1").first, false);
});
t("耳の記録：こわれた中身・知らないしるしは読まない。2つのタブの記録は、進んでいるほうを合わせる", () => {
  assert.deepEqual(C.readMimi("こわれた").books, {});
  assert.deepEqual(C.readMimi('{"books":{"zzz":{"s":1},"7-1":{"n":"x"},"7-2":{"s":5,"f":1,"n":20,"q":12,"at":9}}}').books,
    { "7-2": { s: 5, f: 1, q: 12, n: 12, at: 9, la: 9, c: 1 } });
  const a = C.readMimi(null), b = C.readMimi(null), st = fresh();
  C.mimiStart(a, st, "7-1", 1000); C.mimiDone(a, "7-1", 6, 13, 2000);
  C.mimiSeen(b, "7-1", 1500); C.mimiStart(b, st, "7-1", 1600); C.mimiDone(b, "7-1", 11, 13, 2600); C.mimiStart(b, st, "7-2", 3000);
  const x = C.mimiMerge(a, C.writeMimi(b));
  assert.equal(x.books["7-1"].n, 11); assert.equal(x.books["7-1"].s, 1000); assert.equal(x.books["7-1"].f, 1); assert.equal(x.books["7-1"].at, 2000);
  assert.equal(x.books["7-2"].s, 3000);
  assert.deepEqual(C.mimiMerge(a, null), C.readMimi(C.writeMimi(a)));
});
t("耳を足しても、感想の決まりは変わらない（耳で最後まで聞いても、次の本は開かない）", () => {
  const st = fresh(), m = C.readMimi(null);
  C.mimiStart(m, st, "7-1", 1); C.mimiDone(m, "7-1", 13, 13, 2);
  assert.equal(C.state(BOOKS, st, "7-2").open, false);
  assert.equal(C.progress(BOOKS, st).read, 0);
  assert.equal(C.rows(BOOKS, st).length, 0);
});

console.log("\n" + n + " 件 ぜんぶ通った");
BOOKS.forEach((b) => console.log("  " + b.id + "  " + b.title + "  " + C.wordCount(b) + "語"));
