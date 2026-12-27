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
ok('第2分岐：選択肢は「主語＋それに合う動詞」の組。どの選択肢も主語と動詞の形が合っていて、形だけでは決まらない', () => {
  const be = s => s === 'I' ? 'am' : ['You', 'We', 'They'].includes(s) ? 'are' : 'is';
  const plain = s => ['I', 'You', 'We', 'They'].includes(s);
  C.QUIZ.s2.forEach(it => {
    if (it.c[0].charAt(0) === '（') {                       // 「（置かない）」の問題：わくに原形があり、ほかの選択肢は原形と合う主語
      it.c.slice(1).forEach(c => assert.ok(plain(c), it.id + ' ' + c));
      return;
    }
    assert.ok(!/^（　）(am|is|are|was|were)\b/.test(it.frame), it.id + '：わくに be動詞を残さない');
    const verbs = new Set();
    it.c.forEach(c => {
      const ws = c.split(' '), v = ws.pop(), subj = ws.join(' ');
      assert.ok(subj && v, it.id + ' ' + c);
      verbs.add(v.replace(/s$/, ''));
      if (it.half === 'eq') assert.equal(v, be(subj), it.id + ' ' + c);
      else if (!/ed$/.test(v)) assert.equal(/s$/.test(v), !plain(subj), it.id + ' ' + c);
    });
    if (it.half === 'v') assert.equal(verbs.size, 1, it.id + '：V の問題は、どの選択肢も同じ動詞');
    assert.equal(new Set(it.c.map(c => c.split(' ').slice(0, -1).join(' '))).size, it.c.length, it.id + '：主語は、どれもちがう');
  });
});
ok('第5分岐の合わない選択肢：語順を全部ひっくり返した形は無い。どれも主語から始まるか、足す語から始まる', () => {
  C.QUIZ.s5.forEach(it => it.c.slice(1).forEach(c => {
    const subj = it.frame.split(' ')[0] === 'My' || it.frame.split(' ')[0] === 'This' ? it.frame.split(' ').slice(0, 2).join(' ') : it.frame.split(' ')[0];
    assert.ok(c.startsWith(subj + ' ') || c.toLowerCase().startsWith(it.add.split('／')[0].trim().toLowerCase() + ' ' + subj.toLowerCase().replace(/^i$/, 'I').toLowerCase()), it.id + ' ' + c);
    assert.ok(EN.test(c) && c !== it.c[0], it.id);
  }));
  const pick = id => C.QUIZ.s5.find(i => i.id === id).c;
  assert.deepEqual(pick('5v1'), ['I always play soccer.', 'I play always soccer.', 'I am always play soccer.']);
  assert.ok(pick('5e1').includes('He always kind.') && pick('5e5').includes('She sometimes late for school.'));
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
  assert.deepEqual(p, { c: {}, j: { plain: 0, hint: 0, own: 0 }, t: { one: 0, para: 0, oneT: 0, paraT: 0, full1: 0, full2: 0 } });
  assert.deepEqual(C.STAGES.map(s => s.id), ['s1', 's2', 's3', 's4', 's5', 'jissen', 's6', 's7', 's8', 's9', 't1', 't2', 't3']);
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true].concat(Array(12).fill(false)));
  assert.deepEqual(C.setClear(p, 's1'), { first: true, opened: 's2' });
  assert.deepEqual(C.setClear(p, 's1'), { first: false, opened: '' }, '2回目のクリアでは、何も新しく開かない');
  assert.deepEqual(C.STAGES.map(s => C.isOpen(p, s.id)), [true, true].concat(Array(11).fill(false)));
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
  assert.deepEqual(C.setClear(p, 't2'), { first: true, opened: '' }, '第二段階をクリアしただけでは、第三段階は開かない');
  assert.ok(C.STAGES.every(s => C.isOpen(p, s.id) === (s.id !== 't3')));
  assert.equal(C.isOpen(p, 'zzz'), false);
  assert.deepEqual([C.nextStage('s1'), C.nextStage('s5'), C.nextStage('jissen'), C.nextStage('s8'), C.nextStage('s9'), C.nextStage('t1'), C.nextStage('t2'), C.nextStage('t3')], ['s2', 'jissen', 's6', 's9', 't1', 't2', 't3', '']);
});
ok('端末の記録の読みかた：こわれた中身は「何もクリアしていない」になる。書いたものは同じ形でもどる', () => {
  ['', 'x', '[]', '{"c":5}', 'null', '{"c":{"zz":1},"j":{"plain":-3,"hint":"a"}}'].forEach(t =>
    assert.deepEqual(C.readProg(t), { c: {}, j: { plain: 0, hint: 0, own: 0 }, t: { one: 0, para: 0, oneT: 0, paraT: 0, full1: 0, full2: 0 } }, t));
  const p = C.readProg('{"v":1,"c":{"s1":1,"s2":true,"jissen":1},"j":{"plain":2,"hint":1.9,"own":0}}');
  assert.deepEqual(p, { c: { s1: 1, s2: 1, jissen: 1 }, j: { plain: 2, hint: 1, own: 0 }, t: { one: 0, para: 0, oneT: 0, paraT: 0, full1: 0, full2: 0 } });
  assert.deepEqual(C.readProg('{"v":1,"c":{"s9":1,"t1":1},"j":{},"t":{"one":7.5,"para":"x","oneT":2}}'), { c: { s9: 1, t1: 1 }, j: { plain: 0, hint: 0, own: 0 }, t: { one: 7, para: 0, oneT: 2, paraT: 0, full1: 0, full2: 0 } });
  assert.deepEqual(C.readProg('{"v":1,"c":{"s9":1},"j":{"plain":3,"hint":0,"own":0}}').t, { one: 0, para: 0, oneT: 0, paraT: 0, full1: 0, full2: 0 }, 'v3 のときの記録（t が無い）も、そのまま読める');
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
/* ---------- 3つの帯と、実践（パーツ並べかえの作文・2段階） ---------- */
ok('帯：訓練＝第1〜第5分岐／練習試合＝メモ作文と第6〜第9分岐／実践＝第一段階・第二段階。メモ作文は記録の印 jissen のまま', () => {
  assert.deepEqual(C.BANDS.map(b => b.name), ['訓練', '練習試合', '実践']);
  assert.deepEqual(C.STAGES.map(s => s.band), Array(5).fill('train').concat(Array(5).fill('match'), ['real', 'real', 'real']));
  const j = C.stage('jissen');
  assert.equal(j.no, 'メモ作文'); assert.equal(j.band, 'match');
  assert.ok(C.STAGES.filter(s => s.band !== 'real').every(s => !/実践/.test(s.no + s.name + s.lead)), '実践とよぶのは、いちばん下の帯だけ');
  assert.deepEqual(['t1', 't2', 't3'].map(id => C.stage(id).no), ['実践 第一段階', '実践 第二段階', '実践 第三段階']);
});

/* パーツの順列をぜんぶ作る（山のパーツを1回ずつ、何まいでも）。 */
const perms = (a) => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
const subsets = (a) => a.reduce((acc, x) => acc.concat(acc.map(s => [...s, x])), [[]]);
const allLines = (tiles) => subsets(tiles.map((_, k) => k)).filter(s => s.length).flatMap(perms);

ok('第一段階のお題：6種類に2題ずつの12題。どのお題も、＝ のルートと V のルートの両方で組める。たずねるお題だけ、文末が ?', () => {
  assert.equal(C.PARTS1.length, 12);
  assert.equal(new Set(C.PARTS1.map(r => r.id)).size, 12);
  for (let k = 1; k <= 6; k++) assert.equal(C.PARTS1.filter(r => r.kind === k).length, 2, 'kind ' + k);
  C.PARTS1.forEach(it => {
    assert.ok(it.jp && it.eq.length >= 1 && it.v.length >= 1, it.id);
    assert.equal(new Set(it.tiles).size, it.tiles.length, it.id + '：同じパーツは2つ無い');
    assert.ok(it.tiles.length >= 7 && it.tiles.length <= 8, it.id);
    assert.ok(!it.time || it.tiles.includes(it.time), it.id);
    assert.equal(it.end === '?', it.kind === 6, it.id);
    C.partsAnswers(it).forEach(a => assert.ok(EN.test(C.sentenceOf(a, it.end)), it.id + ' ' + a));
    assert.ok(it.tiles.some(t => C.PARTS1_BE.includes(t)) && it.tiles.some(t => C.PARTS1_VB.includes(t)), it.id + '：＝ の動詞と V の動詞が、どちらも山にある');
  });
  assert.equal(C.sentenceOf('do you play tennis', '?'), 'Do you play tennis?');
  assert.equal(C.sentenceOf('it rained yesterday'), 'It rained yesterday.');
});
/* 山にまぜたパーツ（合う文のどれにも使わないパーツ）。v8 で足したもの：主語に合わない形・時制ちがい・will のあとの過去形。 */
const MIXED = {
  q1a: ['am', 'loves'], q1b: ['am', 'loves'], q2a: ['have'], q2b: ['help'], q3a: ['is', 'rains'], q3b: ['am', 'stay'],
  q4a: ['had'], q4b: ['went'], q5a: ["doesn't"], q5b: ['has'], q6a: ['does'], q6b: ['do', 'goes']
};
ok('もれの確認①：山のパーツの、ならべ方をぜんぶ試す。合うのは書き出した文だけで、＝ と V に同じ文は無い。合う文に使わないパーツは、まぜたパーツの一覧と同じ', () => {
  let tried = 0;
  C.PARTS1.forEach(it => {
    const made = new Map();                                             // つないだ形 → ルート
    const lines = allLines(it.tiles), joinedAll = new Set();
    lines.forEach(line => {
      tried++;
      const joined = line.map(k => it.tiles[k]).join(' '), r = C.partsRoute(it, joined);
      joinedAll.add(joined);
      if (r) { assert.ok(!made.has(joined), it.id + '：同じ文が2通りのならべ方でできる ' + joined); made.set(joined, r); }
    });
    assert.deepEqual([...made.keys()].sort(), C.partsAnswers(it).slice().sort(), it.id + '：書き出した文は、ぜんぶパーツで作れる');
    assert.equal(new Set(C.partsAnswers(it)).size, it.eq.length + it.v.length, it.id + '：＝ と V に同じ文は無い');
    const unused = it.tiles.filter(tile => !C.partsAnswers(it).some(a => (' ' + a + ' ').includes(' ' + tile + ' ')));
    assert.deepEqual(unused.slice().sort(), MIXED[it.id].slice().sort(), it.id + '：まぜたパーツ');
    const near = C.partsNear(it);
    near.forEach(x => { assert.ok(!C.partsRoute(it, x), it.id); assert.ok(joinedAll.has(x), it.id + ' near ' + x); });
    // まぜたパーツが1つでも入った組み立ては、合わない（near にもならない）
    near.concat(C.partsAnswers(it)).forEach(x => MIXED[it.id].forEach(m => assert.ok(!(' ' + x + ' ').includes(' ' + m + ' '), it.id + ' ' + x)));
  });
  assert.ok(tried > 400000, 'ならべ方 ' + tried + ' 通り');
});
/* もれの確認②：合う文を、お題のデータとは別に「主語＋動詞のかたまり＋右側」の決まりから作り直して、書き出した文と同じになるかを見る。
   s＝主語／be＝＝ のルートの動詞のかたまり／c＝その右側／vb＝V のルートの動詞のかたまり／o＝その右側／xeq＝主語を入れかえても言える ＝ の文。
   adv＝always（＝ のすぐあと・V のすぐ前）／t＝時のパーツ（文の最後か最初）／q＝たずねる文（be か do・does が主語の前に出る。aux＝do・does）。 */
const ROLE = {
  q1a: { s: 'this song', be: 'is', c: 'my favorite', vs: 'I', vb: 'love', o: 'this song', xeq: ['my favorite is this song'] },
  q1b: { s: 'this curry', be: 'is', c: 'delicious', vs: 'I', vb: 'love', o: 'this curry' },
  q2a: { s: 'my brother', be: 'is', c: 'busy', vb: 'has', o: 'a lot of things to do', adv: 'always' },
  q2b: { s: 'my sister', be: 'is', c: 'kind to me', vb: 'helps', o: 'me', adv: 'always' },
  q3a: { s: 'it', be: 'was', c: 'rainy', vb: 'rained', o: '', t: 'yesterday', xeq: ['yesterday was rainy'] },
  q3b: { s: 'I', be: 'was', c: 'at home', vb: 'stayed', o: 'at home', t: 'yesterday' },
  q4a: { s: 'my brother', be: 'will be', c: 'free', vb: 'will have', o: 'free time', t: 'tomorrow' },
  q4b: { s: 'my sister', be: 'will be', c: 'a high school student', vb: 'will go', o: 'to high school', t: 'next year' },
  q5a: { s: 'I', be: 'am not', c: 'a tennis player', vb: "don't play", o: 'tennis' },
  q5b: { s: 'my brother', be: 'is not', c: 'free', vb: "doesn't have", o: 'free time' },
  q6a: { q: true, s: 'you', be: 'are', c: 'a tennis player', aux: 'do', vb: 'play', o: 'tennis' },
  q6b: { q: true, s: 'your brother', be: 'is', c: 'a college student', aux: 'does', vb: 'go', o: 'to college' }
};
/* 主語と動詞の形が合っているか（＝ は am・is・are・was、V は原形・s つき・過去形・will・don't・doesn't）。合う文の点検に使う。 */
const agrees = (subj, vg) => {
  const w = vg.split(' ')[0], third = !['I', 'you', 'we', 'they'].includes(subj);
  if (w === 'will' || /ed$/.test(w)) return true;
  if (w === 'am') return subj === 'I';
  if (w === 'are') return ['you', 'we', 'they'].includes(subj);
  if (w === 'is') return third;
  if (w === 'was') return subj !== 'you';
  if (w === "don't" || w === 'do') return !third;
  if (w === "doesn't" || w === 'does') return third;
  return /s$/.test(w) === third;
};
ok('もれの確認②：主語＋動詞のかたまり＋右側（always は ＝ のあと・V の前、時のパーツは最後か最初、たずねる文は動詞が前）で作り直した文が、書き出した文とぴったり同じ', () => {
  const build = (s, vg, right, t) => { const core = [s, vg, right].filter(Boolean).join(' '); return t ? [core + ' ' + t, t + ' ' + core] : [core]; };
  C.PARTS1.forEach(it => {
    const r = ROLE[it.id];
    assert.ok(r, it.id); assert.equal(r.t, it.time, it.id); assert.equal(!!r.q, it.end === '?', it.id);
    assert.ok(agrees(r.s, r.be) && agrees(r.vs || r.s, r.aux || r.vb), it.id + '：合う文は、主語と動詞の形が合っている');
    let eq, v;
    if (r.q) { eq = [[r.be, r.s, r.c].join(' ')]; v = [[r.aux, r.s, r.vb, r.o].join(' ')]; }
    else if (r.adv) { eq = [[r.s, r.be, r.adv, r.c].join(' ')]; v = [[r.s, r.adv, r.vb, r.o].join(' ')]; }
    else { eq = build(r.s, r.be, r.c, r.t); v = build(r.vs || r.s, r.vb, r.o, r.t); }
    assert.deepEqual(eq.concat(r.xeq || []).sort(), it.eq.slice().sort(), it.id + ' ＝');
    assert.deepEqual(v.sort(), it.v.slice().sort(), it.id + ' V');
    // ルートを混ぜた組み立て（＝ の動詞と V の動詞を両方入れる・右側をとりちがえる）は、合わない。
    const bare = r.vb.replace(/^(will|don't|doesn't) /, '');
    const mix = (r.q ? [[r.be, r.s, bare, r.o], [r.aux, r.s, r.c], [r.be, r.s, r.o]]
      : [[r.s, r.be, bare, r.o], [r.s, r.vb, r.c], [r.vs || r.s, r.be, r.o]])
      .map(a => a.filter(Boolean).join(' ')).filter(x => x !== (r.q ? [r.be, r.s, r.c] : [r.s, r.be, r.c]).join(' ')
        && x !== (r.q ? [r.aux, r.s, r.vb, r.o] : [r.vs || r.s, r.vb, r.o]).filter(Boolean).join(' '));
    assert.ok(mix.length >= 1, it.id);
    mix.forEach(x => build(x, '', '', r.t).forEach(y => assert.equal(C.partsRoute(it, y), '', it.id + '：まぜた形は合わない ' + y)));
  });
  assert.equal(C.partsMixed(['I', 'am', 'play', 'tennis']), true);
  assert.equal(C.partsMixed(['I', "doesn't", 'play', 'tennis']), false);
  assert.equal(C.partsMixed(['my brother', 'will', 'be', 'have', 'free time']), true);
  assert.equal(C.partsMixed(['are', 'you', 'play', 'tennis']), true);
});
ok('第一段階の1周：種類ごとに1問の6問。前の周のお題は出ない。山のならびは、パーツをぜんぶ1回ずつ', () => {
  for (let s = 1; s <= 200; s++) {
    const T = C.makeBuild1({ rnd: seq(s) });
    assert.equal(T.qs.length, 6);
    assert.deepEqual(T.qs.map(q => q.item.kind).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6]);
    T.qs.forEach(q => assert.deepEqual(q.pile.slice().sort((a, b) => a - b), q.item.tiles.map((_, k) => k)));
    const ids = T.qs.map(q => q.item.id), T2 = C.makeBuild1({ rnd: seq(s + 500), last: ids });
    assert.ok(T2.qs.every(q => !ids.includes(q.item.id)));
  }
  assert.deepEqual(C.makeBuild1({ keep: true }).qs.map(q => q.item.id), ['q1a', 'q2a', 'q3a', 'q4a', 'q5a', 'q6a']);
  // 前の版の端末の記録（前の周のお題の id）が入っていても、1周は作れる
  assert.equal(C.makeBuild1({ rnd: seq(3), last: ['q1a', 'q2b', 'q3a', 'q4b', 'q5a', 'q6b', 'zz'] }).qs.length, 6);
});
const put1 = (T, words) => words.forEach(w => assert.ok(C.build1Put(T, C.build1Step(T).item.tiles.indexOf(w)), w));
ok('第一段階の流れ：＝ でも V でも組める。合わないと、パーツが山にもどるだけ（＝ と V を両方入れたかどうかだけ分かる）。形が合っていて中身が足りないときは、そのまま直せる。見本は足さない・引かない', () => {
  const T = C.makeBuild1({ keep: true });
  assert.equal(C.build1Check(T).res, 'empty');
  put1(T, ['I', 'is', 'love', 'this song']);                                          // 1問目：ルートを混ぜた組み立て
  assert.equal(C.build1Put(T, 0), false, 'ならべたパーツは、もう一度は置けない');
  let r = C.build1Check(T);
  assert.deepEqual([r.res, r.why, T.line.length, T.tries, T.phase], ['back', 'mix', 0, 1, 'build']);
  put1(T, ['I', 'loves', 'this song']);                                               // 主語に合わない形
  r = C.build1Check(T);
  assert.deepEqual([r.res, r.why, T.line.length, T.tries], ['back', '', 0, 2]);
  put1(T, ['this song', 'is', 'my favorite']);                                        // ＝ のルート
  assert.ok(C.build1Take(T, 6)); put1(T, ['my favorite']);                                     // パーツをもどして、置き直せる
  r = C.build1Check(T);
  assert.deepEqual([r.res, r.route, r.text, r.other], ['ok', 'eq', 'This song is my favorite.', 'I love this song.']);
  assert.equal(C.build1Check(T).res, 'skip'); assert.equal(C.build1See(T), null);
  assert.equal(C.build1Type(T, 'i love this song').res, 'ok', '見ないで打つのは、どちらのルートの文でも合う');
  assert.equal(C.build1Next(T), 'next');
  put1(T, ['my brother', 'always', 'have', 'a lot of things to do']);                 // 2問目：主語に合わない形
  assert.deepEqual([C.build1Check(T).res, T.tries], ['back', 1]);
  put1(T, ['my brother', 'is', 'busy']);                                              // 形は合っているが、「いつも」がまだ
  assert.deepEqual([C.build1Check(T).res, T.line.length, T.tries], ['near', 3, 1]);
  assert.ok(C.build1Take(T, 5)); put1(T, ['always', 'busy']);
  r = C.build1Check(T);
  assert.deepEqual([r.res, r.route, r.text, r.other], ['ok', 'eq', 'My brother is always busy.', 'My brother always has a lot of things to do.']);
  assert.equal(C.build1Type(T, 'My brother always is busy.').res, 'miss');
  assert.equal(C.build1Type(T, '').res, 'empty');
  assert.equal(C.build1Next(T), 'next');
  assert.deepEqual(C.build1See(T), { eq: 'It was rainy yesterday.', v: 'It rained yesterday.' });   // 3問目：見本を見て進む
  assert.equal(C.build1Next(T), 'next');
  assert.ok(C.build1See(T));                                                          // 4問目：見本を見てから、見ないで打つ
  assert.deepEqual(C.build1Type(T, 'Tomorrow my brother will be free'), { res: 'ok', hit: 'Tomorrow my brother will be free.' });
  assert.equal(C.build1Next(T), 'next');
  put1(T, ['I', 'am', 'not', 'play', 'tennis']);                                      // 5問目：打ち消す。ルートを混ぜた組み立て
  assert.equal(C.build1Check(T).why, 'mix');
  put1(T, ['I', "doesn't", 'play', 'tennis']);                                        // 主語に合わない形
  assert.deepEqual([C.build1Check(T).res, T.tries], ['back', 2]);
  put1(T, ['I', 'play', 'tennis']);                                                   // 文としては言えるが、メモ（しない）と合わない
  assert.equal(C.build1Check(T).res, 'back');
  put1(T, ['I', "don't", 'play']);
  assert.equal(C.build1Check(T).res, 'near');
  put1(T, ['tennis']);
  r = C.build1Check(T);
  assert.deepEqual([r.route, r.text, r.other], ['v', "I don't play tennis.", 'I am not a tennis player.']);
  assert.equal(C.build1Next(T), 'next');
  put1(T, ['are', 'you', 'play', 'tennis']);                                          // 6問目：たずねる。ルートを混ぜた組み立て
  assert.equal(C.build1Check(T).why, 'mix');
  put1(T, ['does', 'you', 'play', 'tennis']);
  assert.ok(C.build1Clear(T)); assert.equal(T.line.length, 0);
  put1(T, ['do', 'you', 'play', 'tennis']);
  r = C.build1Check(T);
  assert.deepEqual([r.route, r.text, r.other], ['v', 'Do you play tennis?', 'Are you a tennis player?']);
  assert.deepEqual(C.build1Type(T, 'do you play tennis'), { res: 'ok', hit: 'Do you play tennis?' });
  assert.equal(C.build1Next(T), 'end'); assert.equal(C.build1Step(T), null); assert.equal(C.build1Next(T), 'skip');
  const s = C.build1Summary(T);
  assert.deepEqual([s.total, s.eq, s.v, s.seen, s.typed], [6, 2, 2, 2, 3]);
  assert.deepEqual(s.bars.map(b => b.kind + ':' + b.route), ['typed:eq', 'built:eq', 'typed:seen', 'built:v', 'typed:v']);
  assert.deepEqual(s.bars[2].text, 'Tomorrow my brother will be free.');
});

ok('第二段階のお題：メモ・表・グラフに2題ずつの6題。カードは7まい（主張の ＝ と V・理由・具体例・しめ・理由や例にならない1まい・資料と合わない1まい）', () => {
  assert.equal(C.PARTS2.length, 6);
  assert.deepEqual(C.SLOTS2, ['主張', '理由', '具体例', 'しめ']);
  ['memo', 'table', 'bar'].forEach(k => assert.equal(C.PARTS2.filter(t => t.src.kind === k).length, 2, k));
  C.PARTS2.forEach(t => {
    assert.deepEqual(t.cards.map(c => c.r).sort(), ['close', 'eq', 'example', 'off', 'reason', 'side', 'v'], t.id);
    assert.equal(new Set(t.cards.map(c => c.t)).size, 7, t.id);
    t.cards.forEach(c => assert.ok(EN.test(c.t), t.id + ' ' + c.t));
    assert.ok(/ (is|are) /.test(t.cards.find(c => c.r === 'eq').t), t.id + '：＝ の主張は be 動詞の文');
    assert.ok(!/ (is|are) /.test(t.cards.find(c => c.r === 'v').t), t.id + '：V の主張は be 動詞を使わない');
    assert.ok(/^For example, /.test(t.cards.find(c => c.r === 'example').t), t.id);
    assert.ok(/^(So|That is why) /.test(t.cards.find(c => c.r === 'close').t), t.id + '：しめは So か That is why で始まる');
    assert.ok(t.cap && t.ask, t.id);
    // For example, の印だけでは決まらない：For example, で始まるカードは、どのお題にも2まい。理由の枠に入りそうなふつうの文も2まい。
    assert.equal(t.cards.filter(c => /^For example, /.test(c.t)).length, 2, t.id);
    const side = t.cards.find(c => c.r === 'side'), off = t.cards.find(c => c.r === 'off');
    assert.notEqual(/^For example, /.test(side.t), /^For example, /.test(off.t), t.id + '：side と off は、ふつうの文と For example, の文が1まいずつ');
    if (t.src.kind === 'memo') assert.equal(t.src.lines.length, 4, t.id + '：メモは 主張・理由・例・しめ の4行');
  });
  // side が「ふつうの文」のお題と「For example, の文」のお題が、3題ずつ
  assert.equal(C.PARTS2.filter(t => /^For example, /.test(t.cards.find(c => c.r === 'side').t)).length, 3);
});
ok('もれの確認③：カード7まいから4まいをならべる840通りをぜんぶ試す。合うのは 主張（＝ か V）→ 理由 → 具体例 → しめ の2通りだけ', () => {
  let tried = 0;
  C.PARTS2.forEach(t => {
    const hit = [];
    for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) for (let c = 0; c < 7; c++) for (let d = 0; d < 7; d++) {
      if (new Set([a, b, c, d]).size < 4) continue;
      tried++;
      const T = C.makeBuild2({ keep: true, last: C.PARTS2.filter(x => x.id !== t.id).map(x => x.id) });
      while (C.build2Step(T).task.id !== t.id) { C.build2See(T); C.build2Next(T); }
      [a, b, c, d].forEach(k => assert.ok(C.build2Put(T, k)));
      const r = C.build2Check(T);
      if (r.res === 'ok') hit.push([a, b, c, d].map(k => t.cards[k].r).join('>'));
      else assert.equal(r.side, [a, b, c, d].some(k => t.cards[k].r === 'side'), t.id);
    }
    assert.deepEqual(hit.sort(), ['eq>reason>example>close', 'v>reason>example>close'], t.id);
  });
  assert.equal(tried, 840 * 6);
});
ok('第二段階の資料との合い方：合うカードと side のカードの数字は資料にある数字。off のカードは、資料とちがうことを言っている', () => {
  const nums = (x) => (String(x).match(/\d+(?:\.\d+)?/g) || []);
  C.PARTS2.filter(t => t.src.kind !== 'memo').forEach(t => {
    const src = nums(t.cap).concat(t.src.kind === 'table' ? t.src.rows.flat().flatMap(nums) : t.src.items.map(i => String(i[1])));
    const ex = t.cards.find(c => c.r === 'example'), side = t.cards.find(c => c.r === 'side'), off = t.cards.find(c => c.r === 'off');
    assert.ok(nums(ex.t).length >= 2 && nums(ex.t).every(n => src.includes(n)), t.id + '：具体例の数字は資料にある ' + ex.t);
    assert.ok(nums(side.t).every(n => src.includes(n)), t.id + '：side の数字は資料にある ' + side.t);
    if (/^For example/.test(off.t)) assert.ok(nums(off.t).join() !== nums(ex.t).join(), t.id + '：合わない具体例は、数字のならびがちがう');
    if (/^For example/.test(side.t)) assert.ok(nums(side.t).join() !== nums(ex.t).join(), t.id + '：side の例は、具体例とちがう行の数字');
  });
  // 数字と項目の組み合わせを、資料から読み直す
  const p2a = C.PARTS2.find(t => t.id === 'p2a'), p2b = C.PARTS2.find(t => t.id === 'p2b'), p3a = C.PARTS2.find(t => t.id === 'p3a'), p3b = C.PARTS2.find(t => t.id === 'p3b');
  assert.deepEqual(p2a.src.rows[0], ['Sports day', '12']); assert.equal(Math.max(...p2a.src.rows.map(r => Number(r[1]))), 12); assert.equal(p2a.src.rows.reduce((s, r) => s + Number(r[1]), 0), 30);
  assert.deepEqual(p2b.src.rows[1], ['Smartphone', '3 hours', '1.5 hours']);
  assert.deepEqual([p3a.src.items[1], p3a.src.items[3]], [['May', 150], ['July', 60]]); assert.equal(Math.min(...p3a.src.items.map(i => i[1])), 60);
  assert.deepEqual(p3b.src.items[1], ['Bike', 70]); assert.equal(p3b.src.items.reduce((s, i) => s + i[1], 0), 200);
  // side のカードは、資料のとおり（本当）だが、主張の理由や例ではない
  const sideOf = t => t.cards.find(c => c.r === 'side').t;
  assert.deepEqual(p2a.src.rows[3], ['Field trip', '3']); assert.equal(Math.min(...p2a.src.rows.map(r => Number(r[1]))), 3);
  assert.equal(sideOf(p2a), 'The field trip is the least popular event in our class.');
  assert.deepEqual(p2b.src.rows[2], ['Study at home', '1 hour', '1.5 hours']);
  assert.equal(sideOf(p2b), 'For example, he studies at home for 1 hour a day, but the class average is 1.5 hours.');
  assert.deepEqual(p3a.src.items[0], ['April', 120]); assert.equal(sideOf(p3a), 'Students borrowed 120 books in April.');
  assert.deepEqual(p3b.src.items[0], ['Walk', 90]); assert.equal(sideOf(p3b), 'For example, 90 of the 200 students walk to school.');
});
ok('第二段階の1周：メモ → 表 → グラフ の3問。前の周のお題は出ない', () => {
  for (let s = 1; s <= 100; s++) {
    const T = C.makeBuild2({ rnd: seq(s) });
    assert.deepEqual(T.qs.map(q => q.task.src.kind), ['memo', 'table', 'bar']);
    T.qs.forEach(q => assert.deepEqual(q.pile.slice().sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6]));
    const ids = T.qs.map(q => q.task.id), T2 = C.makeBuild2({ rnd: seq(s + 300), last: ids });
    assert.ok(T2.qs.every(q => !ids.includes(q.task.id)));
  }
});
ok('第二段階の流れ：カードは空いている上の枠に入る。合わないと山にもどるだけ（理由や例にならないカードが入っていたかだけ分かる）。見ないで打てた文の印は、へらない', () => {
  const T = C.makeBuild2({ keep: true });
  assert.deepEqual(T.line, [null, null, null, null]);
  assert.ok(C.build2Put(T, 0)); assert.equal(C.build2Check(T).res, 'short');
  assert.ok(C.build2Put(T, 5)); assert.ok(C.build2Put(T, 3)); assert.equal(C.build2Check(T).res, 'short');
  assert.ok(C.build2Put(T, 4)); assert.equal(C.build2Put(T, 2), false, '枠は4つ');
  let r = C.build2Check(T);
  assert.deepEqual([r.res, r.side, T.tries, T.phase], ['back', true, 1, 'build']);         // 理由の枠に、本当だが理由にならないカード
  assert.deepEqual(T.line, [null, null, null, null]);
  [1, 3, 2, 4].forEach(k => C.build2Put(T, k));                                          // 理由と具体例が逆
  r = C.build2Check(T);
  assert.deepEqual([r.res, r.side, T.tries], ['back', false, 2]);
  [0, 2, 6, 4].forEach(k => C.build2Put(T, k));                                          // 具体例の枠に、メモと合わない For example, のカード
  assert.equal(C.build2Check(T).res, 'back');
  [0, 2, 3, 4].forEach(k => C.build2Put(T, k));
  assert.ok(C.build2Take(T, 0)); assert.deepEqual(T.line, [null, 2, 3, 4], '枠のカードをもどしても、ほかの枠は動かない');
  assert.ok(C.build2Put(T, 1)); assert.deepEqual(T.line, [1, 2, 3, 4]);
  r = C.build2Check(T);
  assert.deepEqual([r.res, r.route, r.sens.length, r.other], ['ok', 'v', 4, 'Breakfast is important for junior high school students.']);
  assert.equal(r.sens[3], 'So we should eat breakfast every morning.');
  let y = C.build2Type(T, 'Breakfast is important for junior high school students. I forgot the rest.');
  assert.deepEqual([y.now, y.hit, y.best], [1, [true, false, false, false], 1], '主張は、もう一方の言い方で打っても合う');
  y = C.build2Type(T, 'for example, i got sleepy in the second period when i didn’t eat breakfast');
  assert.deepEqual([y.now, y.hit, y.best], [1, [true, false, true, false], 2], 'いちど入った文の印は、へらない');
  y = C.build2Type(T, r.sens.join(' '));
  assert.deepEqual([y.now, y.best, y.all], [4, 4, 4]);
  assert.equal(C.build2Next(T), 'next');
  r = C.build2See(T);                                                                   // 2問目：見本を見て進む
  assert.equal(r.sens.length, 4); assert.equal(C.build2Type(T, '').res, 'empty');
  assert.equal(C.build2Next(T), 'next');
  [0, 2, 3, 4].forEach(k => C.build2Put(T, k));                                          // 3問目：＝ の言い方で組む
  assert.equal(C.build2Check(T).route, 'eq');
  assert.equal(C.build2Next(T), 'end'); assert.equal(C.build2Step(T), null);
  const s = C.build2Summary(T);
  assert.deepEqual([s.total, s.built, s.seen, s.typed, s.max], [3, 2, 1, 4, 12]);
  assert.deepEqual(s.rows.map(x => x.route + x.typed), ['v4', 'seen0', 'eq0']);
});
/* ---------- 実践 第三段階：自分の意見を AIモードに話す・書く ---------- */
const RES = `===== OPINION RESULT =====
Topic: [uniform] Do we need school uniforms?
Input: TYPING
Claim: We need school uniforms.
要約: 制服は朝の時間を節約できるので必要だ。
Sentences:
1. [A] I think we need school uniforms.
2. [B] I have two reason.
3. [A] First, I can save time in the morning.
4. [B] I choosed clothes for 20 minutes last Sunday.
5. [A] Some people say uniforms are expensive, but we wear them for three years.
6. [A] So I think uniforms are good for us.
Parts:
Opinion: I think we need school uniforms.
Reason: First, I can save time in the morning.
Example: I choosed clothes for 20 minutes last Sunday.
Closing: So I think uniforms are good for us.
Specifics:
- [N] 20 minutes
- [N] three years
- [E] I choosed clothes for 20 minutes last Sunday.
- [O] Some people say uniforms are expensive, but we wear them for three years.
===== END =====`;
ok('第三段階が開くのは、第一段階と第二段階を、どちらも見本を見ずに1周組めたとき', () => {
  const p = C.readProg(null);
  C.STAGES.forEach(s => { if (s.id !== 't3') C.setClear(p, s.id); });
  assert.equal(C.isOpen(p, 't3'), false); assert.equal(C.realOpen(p), false);
  assert.equal(C.setFull(p, 1), false, '片方だけでは開かない'); assert.equal(C.isOpen(p, 't3'), false);
  assert.equal(C.setFull(p, 1), false);
  assert.equal(C.setFull(p, 2), true, 'そろったときに1回だけ「開いた」と返す'); assert.equal(C.isOpen(p, 't3'), true);
  assert.equal(C.setFull(p, 2), false);
  assert.deepEqual(C.readProg(JSON.stringify(p)).t, { one: 0, para: 0, oneT: 0, paraT: 0, full1: 1, full2: 1 });
  assert.deepEqual(C.setClear(p, 't3'), { first: true, opened: '' });
  const q = C.readProg('{"c":{"t1":1},"t":{"full1":1,"full2":1}}');
  assert.equal(C.isOpen(q, 't3'), true, '開く条件は、2つの印だけ');
  const st = C.stage('t3'); assert.equal(st.band, 'real'); assert.equal(st.no, '実践 第三段階');
});
ok('第三段階のお題と、AIに送る文：打つ・声で中身が変わる。点や助言を書かせない', () => {
  assert.equal(C.IKEN_TOPICS.length, 8);
  assert.equal(new Set(C.IKEN_TOPICS.map(t => t.id)).size, 8);
  C.IKEN_TOPICS.forEach(t => { assert.match(t.en, /^[A-Z].*\?$/, t.id); assert.ok(t.ja.length >= 6 && t.ja.length <= 20, t.id); });
  // お題は、分岐のお手本や第二段階の資料と重ならない。お手本に出てくる話題の語が、お題の英文に入っていない
  const MODEL = /uniform|smartphone|phone|summer|season|pet|dog|cat|book|read|breakfast|sports day|festival|library|bike|sleep/i;
  C.IKEN_TOPICS.forEach(t => assert.ok(!MODEL.test(t.en), t.id + '：お手本と同じ話題 ' + t.en));
  const hw = C.STAGES.length && C.IKEN_TOPICS.find(t => t.id === 'aihw'); assert.ok(hw && /AI/.test(hw.en), '宿題のお題は、AI を使うかどうか（お手本は「宿題はいるか」）');
  // v7 までのお題は、一覧には出ないが、id から引ける（前に写した文の結果と、前の記録のため）
  assert.deepEqual(C.IKEN_TOPICS_OLD.map(t => t.id), ['uniform', 'phone', 'book', 'summer']);
  C.IKEN_TOPICS_OLD.forEach(t => { assert.ok(!C.IKEN_TOPICS.some(x => x.id === t.id), t.id); assert.equal(C.ikenTopic(t.id).ja, t.ja); });
  assert.equal(C.ikenTopic('uniform').ja, '学校に制服は必要か'); assert.equal(C.ikenTopic('nazo', 'x').id, 'free');
  const ty = C.ikenPrompt({ topic: C.ikenTopic('uniform'), input: 'type' }), vo = C.ikenPrompt({ topic: C.ikenTopic('uniform'), input: 'voice' });
  [ty, vo].forEach(p => {
    assert.match(p, /===== OPINION RESULT =====[\s\S]*===== END =====/);
    assert.match(p, /NEVER correct my English/); assert.match(p, /NEVER search the web/);
    assert.match(p, /This result only ADDS what I could do\. NEVER write what was missing, wrong or weak\./);
    assert.match(p, /No goodbye, no praise, no advice, no score, no total\./);
    assert.match(p, /Topic: \[uniform\] Do we need school uniforms\?/);
    assert.match(p, /\(name\)/);
    assert.equal(C.ikenParse(p, { input: 'type' }), null, '送る文だけを貼っても、記録にならない');
  });
  assert.match(ty, /Input: TYPING/); assert.match(ty, /Put \[A\] before a sentence whose English form is correct/);
  assert.match(vo, /Input: VOICE/); assert.match(vo, /Put \[B\] before every sentence/); assert.match(vo, /katakana/); assert.match(vo, /\[カ: I like soccer\]/);
  assert.ok(!/\[A\]/.test(vo), '声の送る文には [A] を出さない');
  const fr = C.ikenPrompt({ topic: C.ikenTopic('free', ' ゲームは1日1時間まで？ '), input: 'type' });
  assert.match(fr, /\[Topic\] ゲームは1日1時間まで？/); assert.match(fr, /Topic: \[free\] ゲームは1日1時間まで？/);
  const none = C.ikenPrompt({ topic: C.ikenTopic('free', ''), input: 'type' });
  assert.match(none, /I will tell you my topic in my first message/); assert.match(none, /"What is your topic\?"/);
  assert.equal(C.IKEN_AI_URL, 'https://www.google.com/search?udm=50');
});
ok('第三段階の数えかた：文法＝正しい形 1・伝わる 0.5、構造＝入っていた部分、主張＝具体的なもの。どれも足すだけ', () => {
  const e = C.ikenParse('Here is your result!\n\n' + RES + '\nGood job!', { input: 'type' });
  assert.deepEqual([e.input, e.tid, e.topic], ['type', 'uniform', '学校に制服は必要か']);
  assert.deepEqual([e.n, e.a, e.g, e.s, e.k], [6, 4, 5, 4, 4]);
  assert.equal(e.w, 46);
  assert.equal(e.sum, '制服は朝の時間を節約できるので必要だ。'); assert.equal(e.claim, 'We need school uniforms.');
  assert.deepEqual(e.items.map(x => x.k), ['N', 'N', 'E', 'O']);
  assert.equal(C.ikenSummary(e), e.sum); assert.equal(C.ikenBrief(e), '文法 5・構造 4・主張 4');
  assert.match(C.ikenNext(e), /固有の名前/);
  assert.ok(!('total' in e) && !('score' in e), '合計や掛け算は作らない');
  // 送った文ごと貼られても、後ろの結果を読む
  const p = C.ikenPrompt({ topic: C.ikenTopic('uniform'), input: 'type' });
  assert.deepEqual(C.ikenParse(p + '\n\n' + RES, {}).g, 5);
  // 太字やコードの枠がついていても読む
  assert.equal(C.ikenParse('```\n' + RES.replace('Sentences:', '**Sentences:**').replace('Parts:', '**Parts:**') + '\n```', {}).s, 4);
  // 足りない部分は「次の一歩」に1つだけ
  const e2 = C.ikenParse(RES.replace('Closing: So I think uniforms are good for us.', 'Closing: –').replace(/^- \[N\].*\n/gm, ''), {});
  assert.deepEqual([e2.s, e2.k], [3, 2]); assert.equal(C.ikenNext(e2), '次は「しめ」の1文を足すと、構造がもう1つ光ります。');
});
ok('第三段階：AIが書いた数は使わない。自分の文に見あたらないものや、同じものの2回目は数えない', () => {
  const e = C.ikenParse(RES.replace('Specifics:', 'Score: 100\nGrammar: 9\nSpecifics:\n- [P] Tokyo Disneyland\n- [N] 500 yen\n- [N] 20 minutes\n- [X] something')
    .replace('6. [A] So I think uniforms are good for us.', '6. [A] So I think uniforms are good for us.\n7. [A] So I think uniforms are good for us.\n8. [A] (my sentence)\n9. ?'), {});
  assert.equal(e.n, 6, '同じ文・ひな形の行は足さない'); assert.equal(e.g, 5);
  assert.deepEqual(e.items.map(x => x.t), ['20 minutes', 'three years', 'I choosed clothes for 20 minutes last Sunday.', 'Some people say uniforms are expensive, but we wear them for three years.']);
  const e2 = C.ikenParse(RES.replace('Example: I choosed clothes for 20 minutes last Sunday.', 'Example: Uniforms cost about 30,000 yen in Japan.'), {});
  assert.equal(e2.s, 3, '自分の文に無い「具体例」は、入っていたことにしない');
  assert.equal(C.ikenParse('===== OPINION RESULT =====\nTopic: x\nSentences:\n- ?\nParts:\nOpinion: –\n===== END =====', {}), null, '文が1つも無ければ記録にしない');
  assert.equal(C.ikenParse('', {}), null); assert.equal(C.ikenParse(null, {}), null);
});
ok('第三段階：印のある結果の中の、番号も印もない行（AI のひとこと・折り返し）は、新しい文に数えない。言葉は前の文に残す', () => {
  const base = C.ikenParse(RES, {});
  const note = C.ikenParse(RES.replace('2. [B] I have two reason.', '2. [B] I have two reason.\nNote: one sentence was not understood.'), {});
  assert.equal(note.n, base.n, 'AI のひとことは、文の数に入らない'); assert.equal(note.g, base.g, '0.5 は足されない');
  assert.equal(note.sents[1].t, 'I have two reason. Note: one sentence was not understood.', '言葉は捨てず、前の文のつづきに残す');
  const wrap = C.ikenParse(RES.replace('5. [A] Some people say uniforms are expensive, but we wear them for three years.', '5. [A] Some people say uniforms are expensive,\nbut we wear them for three years.'), {});
  assert.equal(wrap.n, base.n); assert.equal(wrap.g, base.g);
  assert.equal(wrap.sents[4].t, 'Some people say uniforms are expensive, but we wear them for three years.', '折り返された文は、1文にもどる');
  assert.equal(wrap.k, base.k, '折り返しのあとの言葉も、自分の文として見てもらえる');
  const head = C.ikenParse(RES.replace('Sentences:\n', 'Sentences:\nHere are your sentences.\n'), {});
  assert.equal(head.n, base.n, '最初の文より前のひとことは、読みとばす'); assert.equal(head.sents[0].t, 'I think we need school uniforms.');
  const one = C.ikenParse(RES.replace('2. [B] I have two reason.', '2. I have two reason.'), {});
  assert.equal(one.n, base.n, '番号つきの行は、印が無くても「伝わる文」として数える（本人の文を落とさない）'); assert.equal(one.g, base.g);
  const none = C.ikenParse(RES.replace(/^\d\. \[[AB]\] /gm, ''), {});
  assert.equal(none.n, base.n, '印がどこにも無い結果は、どの行も「伝わる文」として数える'); assert.equal(none.g, base.n * 0.5);
});
ok('第三段階：言えた文が1つも無い結果は、ひな形や読めない文と見分けられる（記録は作らない）', () => {
  const zero = '===== OPINION RESULT =====\nTopic: [clean] Should students clean their school?\nInput: VOICE\nClaim: –\n要約: –\nSentences:\n–\nParts:\nOpinion: –\nReason: –\nExample: –\nClosing: –\nSpecifics:\n–\n===== END =====';
  const p = C.ikenPrompt({ topic: C.ikenTopic('clean'), input: 'voice' });
  assert.equal(C.ikenParse(zero, {}), null); assert.equal(C.ikenNoSentence(zero), true);
  assert.equal(C.ikenNoSentence(p + '\n\n' + zero), true, '送った文ごと貼っても、最後のまとまりで見る');
  assert.equal(C.ikenNoSentence(p), false, '送った文のひな形だけなら、ちがう');
  assert.equal(C.ikenNoSentence(RES), false); assert.equal(C.ikenNoSentence('hello'), false); assert.equal(C.ikenNoSentence(''), false); assert.equal(C.ikenNoSentence(null), false);
});
ok('第三段階：声は、どの文も 0.5 まで。カタカナで届いた文の英語は語数に入る。自分の名前は (name) にする', () => {
  const v = `===== OPINION RESULT =====
Topic: [city] Which is better to live in, the city or the countryside?
Input: VOICE
Claim: I like the countryside.
要約: いなかは静かなので好きだ。
Sentences:
1. [A] My name is Taro.
2. [B] アイ ライク ザ カントリーサイド [カ: I like the countryside]
3. [B] It is quiet.
Parts:
Opinion: I like the countryside
Reason: It is quiet.
Example: –
Closing: –
Specifics:
- –
===== END =====`;
  const e = C.ikenParse(v, { input: 'type' });
  assert.equal(e.input, 'voice', '入れ方は、結果に書いてあるほうを使う');
  assert.deepEqual([e.n, e.a, e.g, e.s, e.k], [3, 0, 1.5, 2, 0]);
  assert.equal(e.sents[0].t, 'My name is (name).'); assert.equal(e.w, 3 + 4 + 3);
  assert.equal(e.topic, '住むなら都会か、いなかか');
  const noIn = C.ikenParse(v.replace('Input: VOICE\n', ''), { input: 'voice' });
  assert.equal(noIn.input, 'voice', '結果に入れ方が無ければ、画面でえらんだほう');
  const fr = C.ikenParse(v.replace('[city] Which is better to live in, the city or the countryside?', '[free] ゲームは1日1時間まで？'), {});
  assert.deepEqual([fr.tid, fr.topic], ['free', 'ゲームは1日1時間まで？']);
  const fb = C.ikenParse(v.replace(/^Topic:.*\n/m, ''), { topic: C.ikenTopic('lunch') });
  assert.deepEqual([fb.tid, fb.topic], ['lunch', '給食と弁当、どちらがよいか'], 'お題が結果に無ければ、画面でえらんだお題');
  const noSum = C.ikenParse(v.replace(/^要約:.*\n/m, '').replace(/^Claim:.*\n/m, ''), {});
  assert.equal(C.ikenSummary(noSum), 'I like the countryside', '要約が無ければ、主張の文を1行に使う');
});
ok('第三段階の記録：同じものは1回ぶん。前の自分は、同じ入れ方どうし。こわれた記録は空の一覧になる', () => {
  ['', 'x', '[]', '{"list":5}', 'null'].forEach(t => assert.deepEqual(C.ikenRead(t), { list: [], lastTry: 0 }, t));
  const st = C.ikenRead(null), e1 = C.ikenParse(RES, {});
  assert.equal(C.ikenAdd(st, e1, 1000), 'ok'); assert.equal(C.ikenAdd(st, C.ikenParse(RES, {}), 2000), 'dup'); assert.equal(st.list.length, 1);
  assert.equal(C.ikenFind(st, C.ikenParse(RES, {})), st.list[0]);
  const e2 = C.ikenParse(RES.replace('Input: TYPING', 'Input: VOICE'), {});
  assert.equal(C.ikenAdd(st, e2, 3000), 'ok'); assert.equal(e2.g, 3);
  const e3 = C.ikenParse(RES.replace('6. [A] So I think uniforms are good for us.\n', '').replace('Closing: So I think uniforms are good for us.', 'Closing: –'), {});
  assert.equal(C.ikenAdd(st, e3, 4000), 'ok');
  assert.equal(C.ikenPrev(st, e3), e1, '打つの前の自分は、打つの記録'); assert.equal(C.ikenPrev(st, e2), null); assert.equal(C.ikenPrev(st, e1), e3);
  const back = C.ikenRead(JSON.stringify({ v: 1, lastTry: 5, list: st.list }));
  assert.deepEqual(back.list, st.list); assert.equal(back.lastTry, 5);
  const row = C.ikenRow(e1);
  assert.deepEqual(Object.keys(row), ['t', 'input', 'topic', 'sum', 'claim', 'g', 's', 'k', 'n', 'w', 'parts', 'items', 'lines']);
  assert.equal(row.parts, '主張・理由・具体例・しめ'); assert.equal(row.items[0], '[数字] 20 minutes'); assert.equal(row.lines[1], '[B] I have two reason.');
  assert.equal(C.ikenRow(e2).lines[0], 'I think we need school uniforms.', '声の文には印をつけない');
  const tr = C.ikenRead(null), e4 = C.ikenParse(RES, {});
  assert.equal(C.ikenAdd(tr, e4, 9000, 'aso'), 'ok'); assert.equal(e4.site, 'aso'); assert.equal(e1.site, '', 'ふだんの記録は site が空');
  assert.equal(C.ikenRead(JSON.stringify(tr)).list[0].site, 'aso', '記録したときのモードは、読み直しても残る');
  assert.ok(!('site' in C.ikenRow(e4)), '送る行には入れない');
  const many = C.ikenRead(null);
  for (let i = 0; i < 230; i++) C.ikenAdd(many, C.ikenParse(RES.replace('I have two reason.', 'I have ' + i + ' reasons.'), {}), i + 1);
  assert.equal(many.list.length, 200); assert.equal(many.list[0].t, 31);
});
/* ---------- 実力診断モード（分岐一覧の右の列） ---------- */
const mk = (text, opt) => C.ikenParse(text, opt || {});
const SHORT = `===== OPINION RESULT =====
Topic: [uniform] Do we need school uniforms?
Input: TYPING
Claim: –
要約: 制服が好きだ。
Sentences:
1. [B] I like uniform.
2. [B] It good.
Parts:
Opinion: I like uniform.
Reason: –
Example: –
Closing: –
Specifics:
===== END =====`;
ok('診断の記録：どちらの回かを持つ。読み直しても残る。送る行は、お題の頭に印がつくだけで、項目は同じ', () => {
  const st = C.ikenRead(null), d = mk(RES), t = mk(SHORT);
  assert.equal(C.ikenAdd(st, d, 1000, '', 'd'), 'ok'); assert.equal(d.mode, 'd');
  assert.equal(C.ikenAdd(st, t, 2000, ''), 'ok'); assert.equal(t.mode, '');
  const back = C.ikenRead(JSON.stringify(st));
  assert.deepEqual(back.list.map(x => x.mode), ['d', '']);
  assert.equal(C.ikenRead(JSON.stringify({ list: [Object.assign({}, d, { mode: 'x' })] })).list[0].mode, '', '知らない印は、第三段階の回として読む');
  const row = C.ikenRow(d);
  assert.deepEqual(Object.keys(row), ['t', 'input', 'topic', 'sum', 'claim', 'g', 's', 'k', 'n', 'w', 'parts', 'items', 'lines'], '受け側（jigaku-41）に送る項目は変えない');
  assert.equal(row.topic, C.IKEN_DIAG_MARK + d.topic); assert.equal(C.ikenRow(t).topic, t.topic);
  assert.ok(row.topic.length <= 80, 'お題は受け側で 80 字まで');
  assert.equal(row.g, d.g); assert.equal(row.s, d.s); assert.equal(row.k, d.k);
});
ok('診断の見立て：文の数 → 文の形 → 構造 → 主張の具体、の順に1つ。どれも左の列の分岐を指す。数は変えない', () => {
  const sh = mk(SHORT), a1 = C.ikenAdvice(sh);
  assert.equal(a1.main.what, '文の数'); assert.equal(a1.main.stage, 's1'); assert.match(a1.main.range, /第1〜第5分岐/);
  assert.equal(a1.rows.length, 3); assert.deepEqual(a1.rows.map(r => r.k), ['g', 's', 'k']);
  assert.match(a1.rows[1].text, /理由・具体例・しめ/); assert.match(a1.rows[2].text, /数字/);
  // 形：3文より多く、正しい形が半分に届かない
  const form = mk(RES.replace(/\[A\]/g, '[B]'));
  assert.equal(C.ikenAdvice(form).main.what, '文の形'); assert.equal(C.ikenAdvice(form).main.stage, 's2');
  // 声は、形を見立てにしない（音声入力の字からは形が分からない）
  const voice = mk(RES.replace('Input: TYPING', 'Input: VOICE'));
  assert.equal(C.ikenAdvice(voice).main, null); assert.match(C.ikenAdvice(voice).rows[0].text, /声では形までは見ません/);
  // 構造：入っていない部分の、いちばん上
  const noRe = mk(RES.replace('Reason: First, I can save time in the morning.', 'Reason: –'));
  assert.equal(C.ikenAdvice(noRe).main.what, '「理由」の1文'); assert.equal(C.ikenAdvice(noRe).main.stage, 's7');
  const noCl = mk(RES.replace('Closing: So I think uniforms are good for us.', 'Closing: –'));
  assert.equal(C.ikenAdvice(noCl).main.stage, 's9');
  const noEx = mk(RES.replace('Example: I choosed clothes for 20 minutes last Sunday.', 'Example: –'));
  assert.equal(C.ikenAdvice(noEx).main.stage, 's8');
  // 主張の具体：数字も体験も無い → 実践 第二段階。反対側への一言が無い → 第9分岐
  const noNE = mk(RES.replace('- [N] 20 minutes\n', '').replace('- [N] three years\n', '').replace(/- \[E\].*\n/, ''));
  assert.equal(C.ikenAdvice(noNE).main.what, '数字か、自分の体験'); assert.equal(C.ikenAdvice(noNE).main.stage, 't2');
  const noO = mk(RES.replace(/- \[O\].*\n/, ''));
  assert.equal(C.ikenAdvice(noO).main.what, '反対側への一言'); assert.equal(C.ikenAdvice(noO).main.stage, 's9');
  // ぜんぶ入っていれば、足りないものは言わない
  const full = mk(RES), af = C.ikenAdvice(full);
  assert.equal(af.main, null); assert.ok(af.none.length > 0);
  // 見立ては読むだけ。記録の数は変わらない。引く言葉を使わない
  const before = JSON.stringify(sh); C.ikenAdvice(sh); assert.equal(JSON.stringify(sh), before);
  [sh, form, voice, noRe, noCl, noEx, noNE, noO, full].forEach(e => {
    const a = C.ikenAdvice(e), all = (a.main ? a.main.text + a.main.what : a.none) + a.rows.map(r => r.text).join('');
    assert.ok(!/減|マイナス|引[きかく]|ダメ|だめ|まちがいが多|下手|できていません/.test(all), all);
  });
  [a1, C.ikenAdvice(form), C.ikenAdvice(noRe), C.ikenAdvice(noCl), C.ikenAdvice(noEx), C.ikenAdvice(noNE), C.ikenAdvice(noO)].forEach(a => assert.ok(C.stage(a.main.stage), a.main.stage));
});
ok('診断の見立てが指す分岐：訓練の帯は、まだクリアしていない最初の分岐。ぜんぶクリアなら次の帯の入口', () => {
  const p = C.readProg(null), a = C.ikenAdvice(mk(SHORT));
  assert.equal(C.ikenAdviceStage(a, p), 's1');
  C.setClear(p, 's1'); C.setClear(p, 's2'); assert.equal(C.ikenAdviceStage(a, p), 's3');
  ['s3', 's4', 's5'].forEach(id => C.setClear(p, id)); assert.equal(C.ikenAdviceStage(a, p), 'jissen');
  const f = C.ikenAdvice(mk(RES.replace(/\[A\]/g, '[B]')));
  assert.equal(C.ikenAdviceStage(f, C.readProg(null)), 's2'); assert.equal(C.ikenAdviceStage(f, p), 's6');
  const r = C.ikenAdvice(mk(RES.replace('Reason: First, I can save time in the morning.', 'Reason: –')));
  assert.equal(C.ikenAdviceStage(r, C.readProg(null)), 's7', '構造の見立ては、開いていなくてもその分岐を指す');
  assert.equal(C.ikenAdviceStage(C.ikenAdvice(mk(RES)), p), ''); assert.equal(C.ikenAdviceStage(null, p), '');
});
ok('右の列の棒：回数の順（古い回が上）。棒に積むのは文法と主張。構造は4つのランプ。合計の数字は作らない', () => {
  assert.deepEqual(C.ikenBars([], 12), { rows: [], hidden: 0, total: 0, top: 10 });
  const st = C.ikenRead(null), a = mk(SHORT), b = mk(RES);
  C.ikenAdd(st, b, 2000, '', 'd'); C.ikenAdd(st, a, 1000, '', 'd');
  const bars = C.ikenBars(st.list, 12);
  assert.deepEqual(bars.rows.map(r => r.no), [1, 2]); assert.equal(bars.rows[0].e, a); assert.equal(bars.rows[1].e, b);
  assert.equal(bars.top, Math.max(10, b.g + b.k), 'めもりは、文法と主張を足した長さで決まる（構造は入らない）');
  const r2 = bars.rows[1];
  assert.ok(Math.abs(r2.g + r2.k - (b.g + b.k) / bars.top * 100) < 0.2, '棒の長さは、文法と主張を足した長さ');
  assert.ok(r2.g + r2.k <= 100.2);
  assert.deepEqual(Object.keys(r2).sort(), ['e', 'g', 'k', 'lamps', 'no'], '合計の数字は持たない');
  // ランプ：その回に入っていた部分だけがつく。ついた数は、構造の数と同じ
  assert.deepEqual(r2.lamps.map(l => l.ja), ['主張', '理由', '具体例', 'しめ']);
  assert.deepEqual(r2.lamps.map(l => l.on), [true, true, true, true]); assert.equal(b.s, 4);
  const noRe = mk(RES.replace('Reason: First, I can save time in the morning.', 'Reason: –').replace('Closing: So I think uniforms are good for us.', 'Closing: –'));
  assert.deepEqual(C.ikenLamps(noRe).map(l => l.on), [true, false, true, false]); assert.equal(noRe.s, 2);
  bars.rows.forEach(r => assert.equal(r.lamps.filter(l => l.on).length, r.e.s));
  // たくさん話した回でも、構造のランプは棒の長さに左右されない
  const long = mk(RES.replace('6. [A] So I think uniforms are good for us.', '6. [A] So I think uniforms are good for us.\n' + Array.from({ length: 14 }, (_, i) => (i + 7) + '. [A] I have reason number ' + i + ' too.').join('\n')));
  assert.ok(long.g >= 15); assert.deepEqual(C.ikenLamps(long).map(l => l.on), [true, true, true, true]);
  // 前の記録（部分の中身が無く、数だけ残っている形）は、数のぶんだけ前からつく。読めなくならない
  const old = C.ikenRead(JSON.stringify({ list: [{ t: 5, input: 'type', tid: 'uniform', topic: '学校に制服は必要か', g: 3, s: 2, k: 1, n: 3, sents: [] }] }));
  assert.equal(old.list.length, 1); assert.equal(old.list[0].topic, '学校に制服は必要か');
  assert.deepEqual(C.ikenBars(old.list, 12).rows[0].lamps.map(l => l.on), [true, true, false, false]);
  assert.deepEqual(C.ikenLamps(null).map(l => l.on), [false, false, false, false]);
  const many = C.ikenRead(null);
  for (let i = 0; i < 15; i++) C.ikenAdd(many, mk(RES.replace('I have two reason.', 'I have ' + i + ' reasons.')), i + 1, '', i % 2 ? 'd' : '');
  const cut = C.ikenBars(many.list, 12);
  assert.equal(cut.rows.length, 12); assert.equal(cut.hidden, 3); assert.equal(cut.total, 15); assert.equal(cut.rows[0].no, 4); assert.equal(cut.rows[11].no, 15);
});
ok('実践 第一段階：見ないで打つ所は、短い形と開いた形のどちらも通す。読書とカレーのお題の形', () => {
  const at = (last) => { const T = C.makeBuild1({ keep: true, last }); T.i = 4; assert.ok(C.build1See(T)); return T; };
  assert.equal(at([]).qs[4].item.id, 'q5a'); assert.equal(at(['q5a']).qs[4].item.id, 'q5b');
  for (const s of ["I don't play tennis.", 'I do not play tennis', 'I am not a tennis player', "I'm not a tennis player."]) assert.equal(C.build1Type(at([]), s).res, 'ok', s);
  for (const s of ["My brother doesn't have free time.", 'My brother does not have free time', 'my brother is not free', "My brother isn't free."]) assert.equal(C.build1Type(at(['q5a']), s).res, 'ok', s);
  assert.deepEqual(C.build1Type(at([]), 'I do not play tennis'), { res: 'ok', hit: "I don't play tennis." });   // 合った文は、お題に書いてある形で残す
  assert.equal(C.build1Type(at([]), 'I do not play').res, 'miss');                                             // メモの中身が足りない文は、開いた形でも合わない
  assert.equal(C.build1Type(at(['q5a']), 'My brother does not has free time').res, 'miss');
  assert.equal(C.build1Type(at(['q5a']), 'My brother not free').res, 'miss');
  const p1b = C.PARTS2.find(p => p.id === 'p1b');
  assert.ok(p1b.cards.every(c => !/\ba reading time\b/i.test(c.t)));
  assert.deepEqual(p1b.cards.slice(0, 2).map(c => c.t), ['Reading time at school is necessary for us.', 'We need reading time at school.']);
  assert.equal(C.PARTS1.find(q => q.id === 'q1b').jp, 'このカレー／おいしい（大好き）');
});
console.log(`bunki_core: ${n} 件 OK`);
