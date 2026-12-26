/* tools/tests/bunki_core.test.mjs ─ 分岐訓練の材料と進めかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/bunki_core.test.mjs
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../../bunki/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const seq = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const EN = /^[A-Z].*[.!?]$/;

/* ---------- 第1分岐 ---------- */
ok('第1分岐の材料：11本（＝ 5本・V 6本）。どれにも ジャンル・文法構造・例文・ヒント3つ がある', () => {
  assert.equal(C.ROUTES.length, 11);
  assert.equal(C.ROUTES.filter(r => r.frame === 'eq').length, 5);
  assert.equal(C.ROUTES.filter(r => r.frame === 'v').length, 6);
  assert.equal(new Set(C.ROUTES.map(r => r.id)).size, 11);
  C.ROUTES.forEach(r => {
    assert.ok(/とき$/.test(r.genre), r.id + ' のジャンルは「〜とき」で終わる');
    assert.ok(r.shape && r.ex.length >= 1 && r.ex.every(x => EN.test(x)), r.id);
    assert.equal(r.frame === 'eq', r.shape.includes('＝'), r.id + '：＝ の本だけ、文法構造に ＝ が入る');
    assert.ok(r.hint.length === 3 && r.hint.every(Boolean), r.id + ' のヒントは 主語・動詞の形・右側の語 の3つ');
  });
});
ok('先生が例に使った1本目は、そのまま', () => {
  const r = C.ROUTES[0];
  assert.deepEqual([r.genre, r.shape, r.ex[0], r.frame], ['感想・ようすをいいたいとき', '主語 ＝ 形容詞', 'It is fun.', 'eq']);
});
ok('第1分岐の出す順：11本を1回ずつ。前の周の最後と同じものからは始めない', () => {
  for (let s = 1; s <= 300; s++) {
    const last = C.ROUTES[s % 11].id, o = C.order(last, seq(s));
    assert.deepEqual(o.slice().sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.notEqual(C.ROUTES[o[0]].id, last);
    const r = C.makeRound('s1', { lastId: last, rnd: seq(s) });
    assert.equal(r.qs.length, 11);
    assert.notEqual(r.qs[0].src.id, last);
    r.qs.forEach(q => assert.deepEqual(q.opts.map(o => [o.t, o.right]), [['＝', q.src.frame === 'eq'], ['V', q.src.frame === 'v']]));
  }
});
ok('第1分岐：合っているほうをえらぶと答えを見せる番になり、「次へ」で進む', () => {
  const r = C.makeRound('s1', { order: [0, 5] });
  assert.equal(C.next(r), 'skip', 'えらぶ前は進めない');
  assert.equal(C.pick(r, 0), 'ok');
  assert.equal(C.pick(r, 1), 'skip', '答えが出ているあいだは、えらべない');
  assert.equal(C.next(r), 'next');
  assert.equal(C.current(r).src.id, 'v1');
  assert.equal(C.pick(r, 1), 'ok');
  assert.equal(C.next(r), 'end');
  assert.equal(C.current(r), null);
  assert.deepEqual(C.summary(r), { total: 2, first: 2, again: [] });
});
ok('第1分岐：ちがうほうをえらんでも進まない。もう一方が光り、そちらで進む。まとめに「もう一度」として出る（点は引かない）', () => {
  const r = C.makeRound('s1', { order: [3, 8, 0] });
  assert.equal(C.lastLeft(r), -1);
  assert.equal(C.pick(r, 1), 'miss');
  assert.equal(C.lastLeft(r), 0, 'のこった ＝ が光る');
  assert.equal(C.pick(r, 1), 'skip', '同じものは、もう受けない');
  assert.equal(C.next(r), 'skip');
  assert.equal(C.pick(r, 0), 'ok'); C.next(r);
  assert.equal(C.pick(r, 1), 'ok'); C.next(r);
  assert.equal(C.pick(r, 2), 'skip');
  assert.equal(C.pick(r, 'eq'), 'skip');
  assert.equal(C.pick(r, 0), 'ok');
  assert.equal(C.next(r), 'end');
  const s = C.summary(r);
  assert.equal(s.first, 2);
  assert.deepEqual(s.again.map(x => x.id), ['e4']);
  assert.ok(s.first >= 0 && s.first <= s.total);
});

/* ---------- 第2〜第5分岐 ---------- */
const QS = ['s2', 's3', 's4', 's5'];
ok('第2〜第5分岐の材料：どれも12問（＝ 6問・V 6問）。選択肢は3〜4つで、かさならない', () => {
  const ids = new Set();
  QS.forEach(sid => {
    const items = C.QUIZ[sid];
    assert.equal(items.length, 12, sid);
    assert.equal(items.filter(i => i.half === 'eq').length, 6, sid);
    assert.equal(items.filter(i => i.half === 'v').length, 6, sid);
    items.forEach(it => {
      assert.ok(!ids.has(it.id), it.id); ids.add(it.id);
      assert.ok(it.jp && it.genre && it.shape, it.id);
      assert.ok(/とき$/.test(it.genre), it.id + ' のジャンルは「〜とき」で終わる');
      assert.ok(it.c.length >= 3 && it.c.length <= 4 && new Set(it.c).size === it.c.length, it.id);
      assert.ok(it.ex.length >= 1 && it.ex.every(x => EN.test(x)), it.id);
      assert.equal(it.half === 'eq', it.shape.includes('＝'), it.id + '：前半の問題だけ、文法構造に ＝ が入る');
    });
  });
});
ok('第2〜第4分岐：（　）に合っている選択肢を入れると、例文になる', () => {
  ['s2', 's3', 's4'].forEach(sid => C.QUIZ[sid].forEach(it => {
    assert.equal(it.frame.split('（　）').length, 2, it.id + ' のわくに（　）が1つ');
    assert.ok(!it.add, it.id);
    if (it.c[0].charAt(0) === '（') return;                 // 「（置かない）」は入れる語がない
    assert.equal(C.norm(it.frame.replace('（　）', it.c[0] + ' ')), C.norm(it.ex[0]), it.id);
  }));
  const none = C.QUIZ.s2.find(i => i.id === '2v6');
  assert.equal(C.norm(none.frame.replace('（　）', '')), C.norm(none.ex[0]));
});
ok('第5分岐：もとの文と足す語があり、合っている選択肢が例文。ほかの選択肢も同じ語を使っている', () => {
  C.QUIZ.s5.forEach(it => {
    assert.ok(EN.test(it.frame) && it.add, it.id);
    assert.equal(it.c[0], it.ex[0], it.id);
    it.add.split('／').forEach(w => assert.ok(C.norm(it.c[0]).includes(C.norm(w)), it.id + ' に ' + w));
    C.norm(it.frame).split(' ').forEach(w => assert.ok(C.norm(it.c[0]).split(' ').includes(w), it.id + ' に ' + w));
  });
});
ok('第2〜第5分岐の出しかた：前半は ＝ ばかり、後半は V ばかり。選択肢はならべかえても、合っているものは1つ', () => {
  QS.forEach(sid => {
    for (let s = 1; s <= 60; s++) {
      const r = C.makeRound(sid, { rnd: seq(s) });
      assert.deepEqual(r.qs.map(q => q.half), ['eq', 'eq', 'eq', 'eq', 'eq', 'eq', 'v', 'v', 'v', 'v', 'v', 'v'], sid);
      assert.equal(new Set(r.qs.map(q => q.src.id)).size, 12);
      r.qs.forEach(q => {
        assert.equal(q.opts.filter(o => o.right).length, 1);
        assert.equal(q.opts.find(o => o.right).t, q.src.c[0]);
        assert.deepEqual(q.opts.map(o => o.t).sort(), q.src.c.slice().sort());
      });
    }
  });
  assert.equal(C.makeRound('s9'), null);
});
ok('第2〜第5分岐：ちがうものをえらんでも進まない。のこり1つになると光る。点は引かない', () => {
  const r = C.makeRound('s3', { keep: true });               // 1問目：was / is / will be / can be（was が合っている）
  assert.equal(C.pick(r, 1), 'miss');
  assert.equal(C.lastLeft(r), -1);
  assert.equal(C.pick(r, 1), 'skip');
  assert.equal(C.pick(r, 3), 'miss');
  assert.equal(C.pick(r, 2), 'miss');
  assert.equal(C.lastLeft(r), 0);
  assert.equal(C.next(r), 'skip');
  assert.equal(C.pick(r, 4), 'skip');
  assert.equal(C.pick(r, 0), 'ok');
  assert.equal(C.lastLeft(r), -1);
  assert.equal(C.next(r), 'next');
  for (let i = 1; i < 12; i++) { assert.equal(C.pick(r, 0), 'ok'); assert.equal(C.next(r), i === 11 ? 'end' : 'next'); }
  const s = C.summary(r);
  assert.deepEqual([s.total, s.first, s.again.map(x => x.id)], [12, 11, ['3e1']]);
});

/* ---------- 開く・クリア ---------- */
ok('開く順：第1分岐はいつも開いている。前のものをクリアすると次が開き、第5分岐のクリアで実践が開く', () => {
  const p = C.readProg(null);
  assert.deepEqual(p, { c: {}, j: { plain: 0, hint: 0, own: 0 } });
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true, false, false, false, false, false]);
  assert.deepEqual(C.setClear(p, 's1'), { first: true, opened: 's2' });
  assert.deepEqual(C.setClear(p, 's1'), { first: false, opened: '' }, '2回目のクリアでは、何も新しく開かない');
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true, true, false, false, false, false]);
  ['s2', 's3', 's4'].forEach(id => C.setClear(p, id));
  assert.equal(C.isOpen(p, 'jissen'), false);
  assert.deepEqual(C.setClear(p, 's5'), { first: true, opened: 'jissen' });
  assert.equal(C.isOpen(p, 'jissen'), true);
  assert.deepEqual(C.setClear(p, 'jissen'), { first: false, opened: '' });
  assert.equal(C.isClear(p, 'jissen'), false);
  assert.equal(C.isOpen(p, 'zzz'), false);
  assert.deepEqual([C.nextStage('s1'), C.nextStage('s5'), C.nextStage('jissen')], ['s2', 'jissen', '']);
});
ok('端末の記録の読みかた：こわれた中身は「何もクリアしていない」になる。書いたものは同じ形でもどる', () => {
  ['', 'x', '[]', '{"c":5}', 'null', '{"c":{"zz":1},"j":{"plain":-3,"hint":"a"}}'].forEach(t =>
    assert.deepEqual(C.readProg(t), { c: {}, j: { plain: 0, hint: 0, own: 0 } }, t));
  const p = C.readProg('{"v":1,"c":{"s1":1,"s2":true,"jissen":1},"j":{"plain":2,"hint":1.9,"own":0}}');
  assert.deepEqual(p, { c: { s1: 1, s2: 1 }, j: { plain: 2, hint: 1, own: 0 } });
  assert.deepEqual(C.readProg(JSON.stringify(p)), p);
});

/* ---------- 実践 ---------- */
ok('実践のお題：単語のメモ 8題・短文 8題。どれも ＝ か V の少なくとも一方で言え、ヒントは3つ', () => {
  assert.equal(C.JISSEN.length, 16);
  assert.equal(new Set(C.JISSEN.map(i => i.id)).size, 16);
  [1, 2].forEach(d => assert.equal(C.JISSEN.filter(i => i.dan === d).length, 8));
  C.JISSEN.forEach(it => {
    assert.ok(it.jp && (it.eq || it.v), it.id);
    assert.equal(it.dan === 1, it.jp.includes('／'), it.id + '：単語のメモだけ ／ で区切る');
    ['eq', 'v'].forEach(f => {
      const r = C.routeOf(it, f); if (!r) return;
      assert.ok(r.h.length === 3 && r.h.every(Boolean), it.id + f);
      assert.ok(EN.test(r.full) && r.alt.every(x => EN.test(x)), it.id + f);
      [r.full].concat(r.alt).forEach(x => assert.ok(C.judge(r, x).ok, x));
      assert.equal(new Set([r.full].concat(r.alt).map(C.norm)).size, r.alt.length + 1, it.id + f + '：同じ言い方が2つない');
      if (/^[A-Za-z]/.test(r.h[0])) assert.equal(C.norm(r.h.join(' ')), C.norm(r.full), it.id + f + '：ヒント3つをならべると目標の文');
    });
  });
  assert.ok(C.JISSEN.some(i => i.eq && i.v) && C.JISSEN.some(i => !i.eq) && C.JISSEN.some(i => !i.v));
  assert.equal(C.routeOf(C.JISSEN[1], 'v'), null);
  assert.equal(C.routeOf(C.JISSEN[0], 'x'), null);
});
ok('実践の1周：単語のメモ 5題 → 短文 5題。同じお題は出ない', () => {
  for (let s = 1; s <= 100; s++) {
    const set = C.jissenSet(seq(s));
    assert.equal(set.length, 2);
    set.forEach((list, d) => {
      assert.equal(list.length, 5);
      assert.equal(new Set(list.map(i => i.id)).size, 5);
      list.forEach(i => assert.equal(i.dan, d + 1));
    });
  }
});
ok('実践の合わせ方：大文字小文字・文末の記号・コンマ・空白・全角・短い形は区別しない', () => {
  const it = C.JISSEN.find(i => i.id === 'j101'), eq = it.eq, v = it.v;
  ['Soccer is fun.', 'soccer is fun', '  Soccer   is fun !', 'Ｓｏｃｃｅｒ　ｉｓ　ｆｕｎ。', "It's fun.", 'It’s fun'].forEach(t =>
    assert.equal(C.judge(eq, t).ok, true, t));
  assert.equal(C.judge(eq, 'It is fun.').hit, 'It is fun.');
  assert.equal(C.judge(eq, 'I like soccer.').ok, false, 'V の文は、＝ のルートでは「合った」にならない');
  assert.equal(C.judge(v, 'I like soccer.').ok, true);
  const p = C.JISSEN.find(i => i.id === 'j207').v;
  ['Please open the window.', 'Open the window, please.', 'open the window please'].forEach(t => assert.equal(C.judge(p, t).ok, true, t));
  assert.equal(C.norm("I'm free. We're here, they'll go; I've"), "i am free we are here they will go; i have");
});
ok('実践：合わないときは、目標の文と頭から何語同じかが分かる。何も打っていなければ何もしない', () => {
  const r = C.JISSEN.find(i => i.id === 'j105').v;            // I watched a movie yesterday.
  assert.deepEqual(C.judge(r, 'I watch a movie yesterday'), { ok: false, hit: '', lead: 1, total: 5, empty: false });
  assert.deepEqual(C.judge(r, 'I watched a movie'), { ok: false, hit: '', lead: 4, total: 5, empty: false });
  assert.equal(C.judge(r, 'Movie').lead, 0);
  assert.deepEqual(C.judge(r, '  。 '), { ok: false, hit: '', lead: 0, total: 5, empty: true });
});
ok('自分で書いた文：形の確認だけ（大文字で始まる・文末の記号・＝ なら be動詞）。正誤は出さない', () => {
  assert.deepEqual(C.formCheck('It was fun.', 'eq').map(c => c.ok), [true, true, true]);
  assert.deepEqual(C.formCheck("i'm tired", 'eq').map(c => c.ok), [false, false, true]);
  assert.deepEqual(C.formCheck('This island beautiful.', 'eq').map(c => c.ok), [true, true, false], 'island の is は数えない');
  assert.deepEqual(C.formCheck('I played soccer!', 'v').map(c => c.ok), [true, true]);
  assert.equal(C.formCheck('', 'v').length, 2);
});
ok('積むバーのならび：ヒントなしで打てた文が、いちばん上に来る', () => {
  const bars = [{ kind: 'plain', text: 'a' }, { kind: 'hint', text: 'b' }, { kind: 'own', text: 'c' }, { kind: 'plain', text: 'd' }, { kind: 'hint', text: 'e' }];
  assert.deepEqual(C.stackOrder(bars).map(b => b.text), ['b', 'e', 'c', 'a', 'd']);   // 画面は下から積むので、後ろが上
  assert.equal(bars[0].text, 'a', 'もとのならびは変えない');
});
console.log(`bunki_core: ${n} 件 OK`);
