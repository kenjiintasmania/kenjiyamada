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
ok('開く順：第1分岐はいつも開いている。前のものをクリアすると次が開く。第5分岐でメモ作文、メモ作文で第6分岐、第9分岐で実践の第一段階、そのあと第二段階', () => {
  const p = C.readProg(null);
  assert.deepEqual(p, { c: {}, j: { plain: 0, hint: 0, own: 0 }, t: { one: 0, para: 0 } });
  assert.deepEqual(C.STAGES.map(s => s.id), ['s1', 's2', 's3', 's4', 's5', 'jissen', 's6', 's7', 's8', 's9', 't1', 't2']);
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true].concat(Array(11).fill(false)));
  assert.deepEqual(C.setClear(p, 's1'), { first: true, opened: 's2' });
  assert.deepEqual(C.setClear(p, 's1'), { first: false, opened: '' }, '2回目のクリアでは、何も新しく開かない');
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true, true].concat(Array(10).fill(false)));
  ['s2', 's3', 's4'].forEach(id => C.setClear(p, id));
  assert.equal(C.isOpen(p, 'jissen'), false);
  assert.deepEqual(C.setClear(p, 's5'), { first: true, opened: 'jissen' });
  assert.equal(C.isOpen(p, 'jissen'), true);
  assert.equal(C.isOpen(p, 's6'), false, '実践が開いただけでは、第6分岐は開かない');
  assert.deepEqual(C.setClear(p, 'jissen'), { first: true, opened: 's6' });
  assert.equal(C.isClear(p, 'jissen'), true);
  assert.deepEqual(C.setClear(p, 'jissen'), { first: false, opened: '' });
  assert.deepEqual(['s6', 's7', 's8'].map(id => C.setClear(p, id).opened), ['s7', 's8', 's9']);
  assert.equal(C.isOpen(p, 't1'), false, '第9分岐をクリアするまで、実践は開かない');
  assert.deepEqual(C.setClear(p, 's9'), { first: true, opened: 't1' });
  assert.equal(C.isOpen(p, 't1'), true); assert.equal(C.isOpen(p, 't2'), false);
  assert.deepEqual(C.setClear(p, 't1'), { first: true, opened: 't2' });
  assert.deepEqual(C.setClear(p, 't2'), { first: true, opened: '' });
  assert.ok(C.STAGES.every(s => C.isOpen(p, s.id)));
  assert.equal(C.isOpen(p, 'zzz'), false);
  assert.deepEqual([C.nextStage('s1'), C.nextStage('s5'), C.nextStage('jissen'), C.nextStage('s8'), C.nextStage('s9'), C.nextStage('t1'), C.nextStage('t2')], ['s2', 'jissen', 's6', 's9', 't1', 't2', '']);
});
ok('端末の記録の読みかた：こわれた中身は「何もクリアしていない」になる。書いたものは同じ形でもどる', () => {
  ['', 'x', '[]', '{"c":5}', 'null', '{"c":{"zz":1},"j":{"plain":-3,"hint":"a"}}'].forEach(t =>
    assert.deepEqual(C.readProg(t), { c: {}, j: { plain: 0, hint: 0, own: 0 }, t: { one: 0, para: 0 } }, t));
  const p = C.readProg('{"v":1,"c":{"s1":1,"s2":true,"jissen":1},"j":{"plain":2,"hint":1.9,"own":0}}');
  assert.deepEqual(p, { c: { s1: 1, s2: 1, jissen: 1 }, j: { plain: 2, hint: 1, own: 0 }, t: { one: 0, para: 0 } });
  assert.deepEqual(C.readProg('{"v":1,"c":{"s9":1,"t1":1},"j":{},"t":{"one":7.5,"para":"x"}}'), { c: { s9: 1, t1: 1 }, j: { plain: 0, hint: 0, own: 0 }, t: { one: 7, para: 0 } });
  assert.deepEqual(C.readProg('{"v":1,"c":{"s9":1},"j":{"plain":3,"hint":0,"own":0}}').t, { one: 0, para: 0 }, 'v3 のときの記録（t が無い）も、そのまま読める');
  assert.deepEqual(C.readProg('{"v":1,"c":{"s1":1,"s2":1},"j":{"plain":2,"hint":1,"own":0}}').c, { s1: 1, s2: 1 }, 'v2 のときの記録は、そのまま読める');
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

/* ---------- つづきの4段（第6〜第9分岐） ---------- */
const NEXT_IDS = ['s6', 's7', 's8', 's9'];
const topicsOf = id => (C.NEXT[id].topics || [{ id: undefined }]).map(t => t.id);
ok('（a|b）の書きかた：a の形と b の形にひらく。空を入れると、あってもなくてもよい語になる', () => {
  assert.deepEqual(C.expand('I like dogs.'), ['I like dogs.']);
  assert.deepEqual(C.expand('So (no one|nobody) worries about (their |)clothes.'), [
    'So no one worries about their clothes.', 'So no one worries about clothes.',
    'So nobody worries about their clothes.', 'So nobody worries about clothes.']);
  assert.equal(C.initials("First, we don't go."), 'F____, w_ d____ g_.');
});
ok('入力練習の語句：先生と決めた一覧のとおり（第9分岐の I have two reasons. だけは仮で足したもの）', () => {
  const t = id => C.NEXT[id].drill.map(d => d.t);
  assert.deepEqual(t('s6'), ['Are you', 'Do you', 'Did you', 'Can you', 'Will you', "isn't", "don't", "doesn't", "didn't", "won't", "can't"]);
  assert.deepEqual(t('s7'), ['because', 'but', 'so', 'For example,', 'Also,']);
  assert.deepEqual(t('s8'), ['First,', 'Second,', 'Third,']);
  assert.deepEqual(t('s9'), ['I think that', 'In my opinion,', 'I agree with', 'I disagree with', 'I have two reasons.', 'Some people say',
    'It is true that', 'For these reasons,', 'In conclusion,', 'That is why']);
  NEXT_IDS.forEach(id => C.NEXT[id].drill.forEach(d => {
    assert.ok(d.jp && d.ex.includes(d.t), id + ' ' + d.t + '：例文に、その語句が入っている');
  }));
});
ok('どの段も 入力練習 → 使い分け の順。入力練習は一覧の語句をぜんぶ通り、同じ語句は続かない', () => {
  NEXT_IDS.forEach(id => topicsOf(id).forEach(tp => {
    for (let n = 0; n < 20; n++) {
      const L = C.makeLesson(id, tp ? { topic: tp } : {});
      const kinds = L.steps.map(s => s.kind), firstUse = kinds.findIndex(k => k !== 'drill');
      assert.ok(firstUse > 0 && kinds.slice(firstUse).every(k => k !== 'drill'), id + '：入力練習が先');
      const d = L.steps.slice(0, firstUse), list = C.NEXT[id].drill;
      assert.equal(d.length, list.length * C.NEXT[id].laps);
      list.forEach(x => assert.equal(d.filter(s => s.show === x.t).length, C.NEXT[id].laps, id + ' ' + x.t));
      d.forEach((s, k) => { if (k) assert.notEqual(s.show, d[k - 1].show, id + '：同じ語句が続いた'); });
      assert.equal(L.total, L.steps.length - d.length);
    }
  }));
  assert.deepEqual(NEXT_IDS.map(id => C.makeLesson(id, { keep: true }).total), [12, 10, 7, 8]);
});
ok('目標の文と、通すほかの言い方は、どれも「合った」になる。えらぶ問題は、えらぶ語句が下にならんでいる', () => {
  let n = 0;
  NEXT_IDS.forEach(id => topicsOf(id).forEach(tp => {
    const L = C.makeLesson(id, { keep: true, topic: tp });
    L.steps.forEach(st => {
      [st.route.full].concat(st.route.alt).forEach(a => { n++; assert.ok(C.judge(st.route, a).ok, st.id + '：' + a); });
      assert.ok(!/[()|]/.test(st.route.full + st.route.alt.join('')), st.id + '：（a|b）がひらかれていない');
      if (st.palCheck) assert.ok(st.right >= 0 && st.pal[st.right], st.id);
      if (st.kind !== 'drill') {
        assert.ok(st.jp && st.hints.length >= 2, st.id);
        assert.equal(st.hints[st.hints.length - 1].t, st.route.full, st.id + '：さいごのヒントは目標そのもの');
      }
    });
  }));
  assert.ok(n > 500);
});
ok('第6分岐：前半6問はたずねる、後半6問は打ち消す。語句だけでも、文ぜんぶでも、短縮しない形でも通る', () => {
  const L = C.makeLesson('s6', {}), use = L.steps.filter(s => s.kind === 'use');
  assert.deepEqual(use.map(s => s.chip), Array(6).fill('前半 たずねる').concat(Array(6).fill('後半 打ち消す')));
  use.slice(0, 6).forEach(s => assert.deepEqual(s.pal, ['Are you', 'Do you', 'Did you', 'Can you', 'Will you']));
  use.slice(6).forEach(s => assert.deepEqual(s.pal, ["isn't", "don't", "doesn't", "didn't", "won't", "can't"]));
  const by = id => C.makeLesson('s6', { keep: true }).steps.find(s => s.id === id).route;
  ['Do you', 'do you', 'Do you like dogs?', 'do you like dogs'].forEach(t => assert.ok(C.judge(by('6q2'), t).ok, t));
  ['Are you', 'Does you', 'Do you like cats?'].forEach(t => assert.ok(!C.judge(by('6q2'), t).ok, t));
  ["doesn't", 'doesn’t', 'does not', "My sister doesn't watch TV.", 'My sister does not watch TV.'].forEach(t => assert.ok(C.judge(by('6n3'), t).ok, t));
  ["don't", "My sister don't watch TV."].forEach(t => assert.ok(!C.judge(by('6n3'), t).ok, t));
  ["can't", 'cannot', 'can not', 'I cannot swim.'].forEach(t => assert.ok(C.judge(by('6n6'), t).ok, t));
  ["won't", 'will not', "I won't go tomorrow."].forEach(t => assert.ok(C.judge(by('6n5'), t).ok, t));
});
ok('ちがう語句から打ったとき：減らさない。その語句がうすくなり、のこり1つになったら、それが光る', () => {
  const L = C.makeLesson('s7', { keep: true });
  while (C.lessonStep(L).kind === 'drill') { C.lessonTry(L, C.lessonStep(L).show); C.lessonNext(L); }
  const st = C.lessonStep(L);
  assert.equal(st.id, '7a1'); assert.equal(st.pal[st.right], 'because');
  assert.deepEqual(C.lessonTry(L, ''), { res: 'empty' });
  assert.deepEqual(C.lessonTry(L, 'but I can swim.'), { res: 'pal', k: 1, left: -1 });
  assert.deepEqual(C.lessonTry(L, 'so I can swim'), { res: 'pal', k: 2, left: -1 });
  assert.deepEqual(C.lessonTry(L, 'So'), { res: 'pal', k: 2, left: -1 }, '同じものを2回打っても、数えなおさない');
  assert.deepEqual(C.lessonTry(L, 'for example, I can swim.'), { res: 'pal', k: 3, left: -1 });
  assert.deepEqual(C.lessonTry(L, 'Also, I can swim.'), { res: 'pal', k: 4, left: 0 });
  const m = C.lessonTry(L, 'because I can run.');
  assert.equal(m.res, 'miss'); assert.equal(m.lead, 3);
  assert.deepEqual(C.lessonTry(L, 'Because I can swim'), { res: 'ok', kind: 'plain', hit: 'because I can swim.' });
  assert.deepEqual(C.lessonTry(L, 'because I can swim.'), { res: 'skip' });
  assert.equal(L.plain, 1);
});
ok('ヒント：自分で開ける。開けて打てたら「ヒントを開けて」、開けずに打てたら「ヒントなし」。点は引かない', () => {
  const L = C.makeLesson('s8', { keep: true, topic: '8t1' });
  while (C.lessonStep(L).kind === 'drill') { C.lessonTry(L, C.lessonStep(L).show); C.lessonNext(L); }
  assert.equal(L.drilled, 6);
  const st = C.lessonStep(L);
  assert.deepEqual(st.hints.map(h => h.t), ['I like', 'I l___ s_____.', 'I like summer.']);
  assert.equal(C.lessonHint(L), true); assert.equal(C.lessonHint(L), true); assert.equal(C.lessonHint(L), true);
  assert.equal(C.lessonHint(L), false, 'ヒントは3つまで');
  assert.deepEqual(C.lessonTry(L, 'i like summer'), { res: 'ok', kind: 'hint', hit: 'I like summer.' });
  assert.equal(C.lessonHint(L), false);
  assert.equal(C.lessonNext(L), 'next');
  assert.equal(L.opened, 0);
  assert.deepEqual(C.lessonTry(L, 'We can swim in the ocean.'), { res: 'ok', kind: 'plain', hit: 'We can swim in the ocean.' });
  assert.deepEqual([L.plain, L.hint, L.own], [1, 1, 0]);
});
ok('自分の言い方で進む：目標と合わなかったあとにだけえらべる。正誤は見ない。第6分岐の（　）と入力練習にはない', () => {
  const L = C.makeLesson('s7', { keep: true });
  assert.equal(C.lessonOwn(L, 'because'), false, '入力練習にはない');
  while (C.lessonStep(L).kind === 'drill') { C.lessonTry(L, C.lessonStep(L).show); C.lessonNext(L); }
  assert.equal(C.lessonOwn(L, 'because swimming is fun.'), false, 'まだ1回もたしかめていない');
  assert.equal(C.lessonTry(L, 'because swimming is fun.').res, 'miss');
  assert.equal(C.lessonOwn(L, '   '), false);
  assert.equal(C.lessonOwn(L, ' because swimming is fun. '), true);
  assert.equal(L.phase, 'done'); assert.equal(L.own, 1);
  assert.deepEqual(C.lessonRows(C.lessonStep(L), 'own', 'because swimming is fun.')[0], ['書いた文', 'because swimming is fun.', 'en']);
  const L6 = C.makeLesson('s6', { keep: true });
  while (C.lessonStep(L6).kind === 'drill') { C.lessonTry(L6, C.lessonStep(L6).show); C.lessonNext(L6); }
  C.lessonTry(L6, 'zzz');
  assert.equal(C.lessonOwn(L6, 'zzz'), false);
});
ok('入力練習：見本と同じになったら進む（大文字小文字は区別しない。コンマやピリオドは打つ）', () => {
  const L = C.makeLesson('s9', { keep: true }), st = C.lessonStep(L);
  assert.equal(st.show, 'I think that');
  assert.equal(C.drillExact(st, 'i think that'), true);
  assert.equal(C.drillExact(st, 'I think tha'), false);
  const st2 = L.steps[1];
  assert.equal(st2.show, 'In my opinion,');
  assert.equal(C.drillExact(st2, 'In my opinion'), false);
  assert.equal(C.drillExact(st2, 'In my opinion,'), true);
  assert.equal(C.drillExact(L.steps[L.steps.length - 1], L.steps[L.steps.length - 1].route.full), false, '文を打つ所では使わない');
  assert.equal(C.lessonTry(L, 'I think').res, 'miss');
  assert.equal(L.plain + L.hint + L.own, 0);
  assert.deepEqual(C.lessonTry(L, 'I think that'), { res: 'ok', kind: 'drill', hit: 'I think that' });
});
ok('第8分岐：3文を打ってから1パラグラフに広げる。First, をつけた文は、もとの理由の文と入れかわる', () => {
  C.NEXT.s8.topics.forEach(tp => {
    assert.deepEqual(tp.lines.map(l => l.part), ['3文', '3文', '3文', '1パラグラフ', '1パラグラフ', '1パラグラフ', '1パラグラフ']);
    assert.ok(tp.lines[2].full.startsWith('For example, ') && tp.lines[3].full.startsWith('First, ') &&
      tp.lines[4].full.startsWith('Second, ') && tp.lines[5].full.startsWith('Third, '), tp.id);
    assert.equal(tp.lines[3].full, 'First, ' + tp.lines[1].full.charAt(0).toLowerCase().replace('i', 'I') + tp.lines[1].full.slice(1), tp.id);
  });
  const L = C.makeLesson('s8', { keep: true, topic: '8t1' });
  const texts = () => C.paragraphs(L.built).map(p => p.map(x => x.text));
  let seen3 = null;
  while (!L.done) {
    const st = C.lessonStep(L);
    C.lessonTry(L, st.route.full);
    if (st.id === '8t1-3') seen3 = texts();
    C.lessonNext(L);
  }
  assert.deepEqual(seen3, [['I like summer.', 'I can swim in the sea.', 'For example, I go to the beach with my family every year.']]);
  assert.deepEqual(texts(), [['I like summer.', 'First, I can swim in the sea.', 'For example, I go to the beach with my family every year.',
    'Second, the summer vacation is long.', 'Third, watermelon is delicious.', 'So summer is my favorite season.']]);
  assert.deepEqual(C.lessonSummary(L).plain, 7);
});
ok('第9分岐：キーセンテンス5つをならべてから、段落に広げる。できあがりは4段落', () => {
  C.NEXT.s9.topics.forEach(tp => {
    assert.deepEqual(tp.lines.map(l => l.part), Array(5).fill('キーセンテンス').concat(Array(3).fill('段落に広げる')));
    const L = C.makeLesson('s9', { keep: true, topic: tp.id });
    let keys = null;
    while (!L.done) {
      const st = C.lessonStep(L);
      C.lessonTry(L, st.route.full);
      if (st.id === tp.id + '-5') keys = C.paragraphs(L.built).map(p => p.length);
      C.lessonNext(L);
    }
    assert.deepEqual(keys, [1, 1, 1, 2], tp.id);
    const ps = C.paragraphs(L.built).map(p => p.map(x => x.text));
    assert.deepEqual(ps.map(p => p.length), [2, 2, 2, 2], tp.id);
    assert.equal(ps[0][1], 'I have two reasons.');
    assert.ok(ps[1][0].startsWith('First, ') && ps[2][0].startsWith('Second, '), tp.id);
    assert.equal(ps[0][0], tp.lines[0].full); assert.equal(ps[3][1], tp.lines[4].full);
  });
  const all = C.NEXT.s9.topics.flatMap(tp => tp.lines.map(l => l.full)).join(' ');
  C.NEXT.s9.drill.forEach(d => assert.ok(all.includes(d.t), d.t + '：入力練習の出だしは、どれかのお題で使う'));
  assert.equal(C.NEXT.s9.topics.length, 4);
});
ok('1周の流れ：最後まで進めると「おわり」。お題は、前の周と同じものを続けない', () => {
  NEXT_IDS.forEach(id => {
    const L = C.makeLesson(id, {});
    let n = 0;
    assert.equal(C.lessonNext(L), 'skip');
    while (!L.done) { const st = C.lessonStep(L); assert.equal(C.lessonTry(L, st.route.full).res, 'ok'); n++; if (C.lessonNext(L) === 'end') break; }
    assert.equal(n, L.steps.length);
    assert.equal(C.lessonStep(L), null);
    assert.deepEqual(C.lessonTry(L, 'x'), { res: 'skip' });
    const s = C.lessonSummary(L);
    assert.equal(s.plain, s.total);
  });
  ['s8', 's9'].forEach(id => {
    let last = '';
    for (let n = 0; n < 30; n++) { const L = C.makeLesson(id, { lastTopic: last }); assert.notEqual(L.topic, last); last = L.topic; }
  });
});
/* ---------- 3つの帯と、実践（一から作文する2段階） ---------- */
ok('帯：訓練＝第1〜第5分岐／練習試合＝メモ作文と第6〜第9分岐／実践＝第一段階・第二段階。メモ作文は記録の印 jissen のまま', () => {
  assert.deepEqual(C.BANDS.map(b => b.name), ['訓練', '練習試合', '実践']);
  assert.deepEqual(C.STAGES.map(s => s.band), Array(5).fill('train').concat(Array(5).fill('match'), ['real', 'real']));
  const j = C.stage('jissen');
  assert.equal(j.no, 'メモ作文'); assert.equal(j.band, 'match');
  assert.ok(C.STAGES.filter(s => s.band !== 'real').every(s => !/実践/.test(s.no + s.name + s.lead)), '実践とよぶのは、いちばん下の帯だけ');
  assert.deepEqual(['t1', 't2'].map(id => C.stage(id).no), ['実践 第一段階', '実践 第二段階']);
});
ok('第一段階のお題：10種類に2題ずつの20題。見本は英文で、形の確認を通る', () => {
  assert.equal(C.REAL1.length, 20);
  assert.equal(new Set(C.REAL1.map(r => r.id)).size, 20);
  for (let k = 1; k <= 10; k++) assert.equal(C.REAL1.filter(r => r.kind === k).length, 2, 'kind ' + k);
  C.REAL1.forEach(r => {
    assert.ok(r.jp && /^[A-Z].*[.?]$/.test(r.full), r.id);
    assert.ok(r.frame === 'eq' || r.frame === 'v', r.id);
    assert.ok(C.formCheck(r.full, r.frame).every(c => c.ok), r.id + '：見本は形の確認を通る');
    r.alt.forEach(a => C.expand(a).forEach(x => assert.ok(/^[A-Z].*[.?]$/.test(x), r.id + ' ' + x)));
  });
  assert.ok(C.REAL1.filter(r => r.kind === 9).every(r => /\?$/.test(r.full)), '9種類目は、たずねる文');
  assert.ok(C.REAL1.filter(r => r.kind === 10).every(r => / not /.test(r.full)), '10種類目は、打ち消す文');
});
ok('第一段階の1周：10問（種類ごとに1問）。前の周のお題は続けない', () => {
  let last = [];
  for (let s = 1; s <= 20; s++) {
    const T = C.makeTest1({ rnd: seq(s), last });
    assert.equal(T.qs.length, 10);
    assert.deepEqual(T.qs.map(q => q.item.kind).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const ids = T.qs.map(q => q.item.id);
    assert.ok(ids.every(id => !last.includes(id)), '前の周と同じお題は出ない');
    last = ids;
  }
  assert.deepEqual(C.makeTest1({ keep: true }).qs.map(q => q.item.id), ['r01a', 'r02a', 'r03a', 'r04a', 'r05a', 'r06a', 'r07a', 'r08a', 'r09a', 'r10a']);
});
ok('第一段階の進めかた：合えば積む。合わなかったあとは「この文で進む」。見本を見て進んでも、何も引かない', () => {
  const T = C.makeTest1({ keep: true });
  assert.equal(C.test1Next(T), 'skip', 'まだ進めない');
  assert.deepEqual(C.test1Try(T, '   '), { res: 'empty' });
  assert.equal(C.test1Own(T, 'This book is nice.'), null, 'いちども たしかめていないうちは、この文で進めない');
  assert.deepEqual(C.test1Try(T, 'this book is INTERESTING'), { res: 'ok', hit: 'This book is interesting.' });
  assert.deepEqual(C.test1Try(T, 'x'), { res: 'skip' });
  assert.equal(C.test1Next(T), 'next');
  assert.deepEqual(C.test1Try(T, 'My mother doctor.'), { res: 'miss' });               // 2問目：合わない → 自分の言い方で進む
  assert.equal(C.test1Own(T, '  '), null);
  const ch = C.test1Own(T, ' my mother works as a doctor ');
  assert.deepEqual(ch.map(c => c.ok), [false, false, false], '形の確認だけ返す（小文字始まり・文末の記号なし・be動詞なし）');
  assert.equal(C.test1Next(T), 'next');
  assert.equal(C.test1See(T), true);                                                  // 3問目：見本を見て進む
  assert.equal(C.test1See(T), false);
  assert.equal(C.test1Next(T), 'next');
  let n = 3;
  while (!T.done) { const q = C.test1Step(T); assert.equal(C.test1Try(T, q.item.full).res, 'ok'); n++; if (C.test1Next(T) === 'end') break; }
  assert.equal(n, 10); assert.equal(C.test1Step(T), null);
  const s = C.test1Summary(T);
  assert.deepEqual([s.total, s.plain, s.own, s.seen], [10, 8, 1, 1]);
  assert.equal(s.bars.length, 9, '見本を見て進んだ問題は、バーにならない');
  assert.deepEqual(s.bars[1], { kind: 'own', text: 'my mother works as a doctor' });
});
ok('第一段階の合わせ方：通す言い方は（a|b）のどちらも合う。短い形も合う', () => {
  const pick = id => { const T = C.makeTest1({ keep: true, last: C.REAL1.filter(r => r.id !== id && r.kind === C.REAL1.find(x => x.id === id).kind).map(r => r.id) }); return T.qs.find(q => q.item.id === id).route; };
  assert.ok(C.judge(pick('r07a'), "I'm going to go shopping with my friends tomorrow.").ok);
  assert.ok(C.judge(pick('r07a'), "Tomorrow I'll go shopping with my friend").ok);
  assert.ok(C.judge(pick('r10b'), "It's not cold today.").ok);
  assert.ok(C.judge(pick('r10b'), "It isn't cold today.").ok);
  assert.ok(C.judge(pick('r05b'), 'Our teacher comes to school by bicycle.').ok);
  assert.ok(!C.judge(pick('r05b'), 'Our teacher come to school by bike.').ok);
  assert.ok(!C.judge(pick('r09a'), 'You like music?').ok);
});
ok('第二段階のお題：メモ・表・グラフに2題ずつの6題。見本の段落は、見る所5つがぜんぶそろう', () => {
  assert.equal(C.REAL2.length, 6);
  assert.equal(new Set(C.REAL2.map(r => r.id)).size, 6);
  ['memo', 'table', 'bar'].forEach(k => assert.equal(C.REAL2.filter(r => r.src.kind === k).length, 2, k));
  assert.equal(C.PARA_MARKS, 5);
  C.REAL2.forEach(r => {
    assert.ok(r.cap && r.ask && r.kw.length, r.id);
    assert.ok(/理由と具体例/.test(r.ask), r.id + '：理由と具体例を入れる、と書いてある');
    const c = C.paraCheck(r, r.model);
    assert.deepEqual(c.map(x => x.id), ['claim', 'reason', 'example', 'data', 'three']);
    assert.ok(c.every(x => x.ok), r.id + ' ' + c.filter(x => !x.ok).map(x => x.id));
    assert.ok(C.countSentences(r.model) >= 3 && C.countSentences(r.model) <= 5, r.id);
    if (r.src.kind === 'table') r.src.rows.forEach(row => assert.equal(row.length, r.src.head.length, r.id));
    if (r.src.kind === 'bar') r.src.items.forEach(it => assert.ok(it[0] && it[1] > 0, r.id));
    r.kw.forEach(w => assert.equal(w, w.toLowerCase(), r.id + ' ' + w));
  });
});
ok('第二段階で見る所：形だけ。文の数は 1.5 の点では切らない。語は、語の切れ目で数える', () => {
  assert.equal(C.countSentences(''), 0);
  assert.equal(C.countSentences('I think so'), 1);
  assert.equal(C.countSentences('He uses it for 1.5 hours. It is long!  Is it OK?'), 3);
  const t = C.REAL2.find(r => r.id === 'p2a');
  const m = txt => C.paraCheck(t, txt).filter(c => c.ok).map(c => c.id);
  assert.deepEqual(m(''), []);
  assert.deepEqual(m('Sports day is fun.'), ['data']);
  assert.deepEqual(m('I think it is good.'), ['claim']);
  assert.deepEqual(m('It is good because it is fun.'), ['reason']);
  assert.deepEqual(m('For example, 30 students.'), ['example', 'data']);
  assert.deepEqual(m('We have 300 students.'), [], '300 の中の 30 や 3 は数えない');
  assert.deepEqual(m('Also, it is nice.'), [], 'also の中の so は数えない');
  assert.deepEqual(m('A. B. C.'), [], '英字1字だけの切れ目は、文に数えない');
  assert.deepEqual(m('It is fun. It is big. It is new.'), ['three']);
});
ok('第二段階の1周：メモ → 表 → グラフ の3問。前の周のお題は続けない', () => {
  let last = [];
  for (let s = 1; s <= 12; s++) {
    const T = C.makeTest2({ rnd: seq(s), last });
    assert.deepEqual(T.qs.map(q => q.src.kind), ['memo', 'table', 'bar']);
    const ids = T.qs.map(q => q.id);
    assert.ok(ids.every(id => !last.includes(id)));
    last = ids;
  }
});
ok('第二段階の進めかた：たしかめるたびに、そろったものはふえるだけ。見本とならべると、そのお題はおわり', () => {
  const T = C.makeTest2({ keep: true });
  assert.equal(C.test2Next(T), 'skip');
  assert.deepEqual(C.test2Check(T, '  '), { res: 'empty' });
  assert.deepEqual(C.test2Check(T, 'あいう'), { res: 'empty' }, '英字が無いうちは、たしかめない');
  let r = C.test2Check(T, 'I think breakfast is good.');
  assert.equal(r.got, 2); assert.deepEqual(r.marks.filter(x => x.ok).map(x => x.id), ['claim', 'data']);
  r = C.test2Check(T, 'It is good because we can study. For example, I study well. It is nice.');
  assert.deepEqual(r.marks.filter(x => x.ok).map(x => x.id), ['claim', 'reason', 'example', 'data', 'three'], '前にそろったもの（主張・メモのことば）は、書きかえても消えない');
  assert.equal(r.got, 5);
  r = C.test2Show(T, 'Short.');
  assert.equal(r.got, 5); assert.equal(r.written, true); assert.equal(r.model, T.qs[0].model);
  assert.equal(C.test2Show(T, 'x'), null, '見本を出したあとは、もうたしかめない');
  assert.deepEqual(C.test2Check(T, 'x'), { res: 'skip' });
  assert.equal(C.test2Next(T), 'next');
  r = C.test2Show(T, '');                                                              // 2問目：書かずに見本を見る
  assert.deepEqual([r.written, r.got], [false, 0]);
  assert.equal(C.test2Next(T), 'next');
  r = C.test2Show(T, T.qs[2].model);                                                   // 3問目：たしかめずに、見本とならべる
  assert.deepEqual([r.written, r.got], [true, 5]);
  assert.equal(C.test2Next(T), 'end'); assert.equal(C.test2Step(T), null);
  const s = C.test2Summary(T);
  assert.deepEqual([s.total, s.written, s.got, s.max], [3, 2, 10, 15]);
  assert.deepEqual(s.rows.map(x => x.got), [5, 0, 5]);
});
console.log(`bunki_core: ${n} 件 OK`);
