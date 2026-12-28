/* tools/tests/tane_core.test.mjs ─ STEAM探求（tane/）の数えかたのテスト（ブラウザ不要）
 * 使い方：node tools/tests/tane_core.test.mjs
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../../tane/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const seq = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

ok('まぜる話題：3こ・分野がちがう・好きなことと重ならない', () => {
  for (let s = 1; s <= 200; s++) {
    const mix = C.pickMix(['サッカー', '犬', '雲'], [], 3, seq(s));
    assert.equal(mix.length, 3);
    const cats = mix.map(t => C.POOL.find(c => c.items.includes(t)).cat);
    assert.equal(new Set(cats).size, 3);
    assert.ok(!mix.includes('雲の形'), '「雲」と書いた人に「雲の形」はまぜない');
  }
});
ok('まぜる話題：もう出した話題はあとまわし。全部出したあとも3こ出る', () => {
  const used = []; C.POOL.forEach(c => c.items.slice(0, 5).forEach(i => used.push(i)));
  for (let s = 1; s <= 50; s++) C.pickMix([], used, 3, seq(s)).forEach(t => assert.ok(!used.includes(t)));
  const all = []; C.POOL.forEach(c => c.items.forEach(i => all.push(i)));
  assert.equal(C.pickMix([], all, 3, seq(7)).length, 3);
});
ok('話題リスト：好きなことは3こまで・同じ言葉は1つに・AIにはどれがどれか見せない', () => {
  const r = C.makeRound(['サッカー', 'サッカー', ' 犬 ', 'ゲーム', '4つめ'], [], seq(3));
  assert.deepEqual(r.likes, ['サッカー', '犬', 'ゲーム']);
  assert.equal(r.order.length, 6);
  const p = C.buildPrompt(r);
  r.order.forEach((o, i) => assert.ok(p.includes((i + 1) + '. ' + o.title)));
  assert.ok(!/好きなこと|まぜ/.test(p));
  assert.ok(p.includes('答えを教えない'));
  assert.ok(C.looksLikePrompt(p));
});
const round = { order: [
  { title: 'サッカー', kind: 'like' }, { title: 'アリの行列', kind: 'mix' }, { title: '犬', kind: 'like' }, { title: '色の名前', kind: 'mix' }] };
const RAW = `はい、まとめます！
【タネの記録】
話題１｜サッカー
〈キーパーが有利だと思う〉
**話題2｜アリの行列**
〈においでついていくって聞いたことある〉
〈でも最初の1ぴきはどうやって道を決めるの？〉
「えさを動かしたら行列はどうなるんだろう」
話題3｜犬
話題4｜色の名前
〈へえ〉〈次〉
【ここまで】
とても良い探究でしたね！〈これはAIの感想〉`;
ok('記録を読む：全角の番号・太字・「 」・空の話題・【ここまで】のあとは読まない', () => {
  const p = C.parseRecord(RAW, round);
  assert.deepEqual(p.topics.map(t => [t.title, t.kind, t.quotes.length]),
    [['サッカー', 'like', 1], ['アリの行列', 'mix', 3], ['犬', 'like', 0], ['色の名前', 'mix', 1]]);
  assert.equal(p.turns, 5);
  assert.equal(C.looksLikePrompt(RAW), false);
});
ok('記録を読む：AIが話題名を少し変えても番号でつなぐ。話題リストが無い端末では other', () => {
  const p = C.parseRecord('【タネの記録】\n話題2｜アリ\n〈なんで？〉\n【ここまで】', round);
  assert.deepEqual([p.topics[0].title, p.topics[0].kind], ['アリの行列', 'mix']);
  const q = C.parseRecord('【タネの記録】\n話題1｜石の年れい\n〈へんなの〉\n【ここまで】', null);
  assert.deepEqual([q.topics[0].title, q.topics[0].kind], ['石の年れい', 'other']);
});
ok('記録を読む：プロンプトの見本の行（話題の名前）は話題にしない', () => {
  const p = C.parseRecord(C.buildPrompt(C.makeRound(['犬'], [], seq(5))), null);
  assert.equal(p.topics.length, 0);
});
ok('数える：3回以上しゃべった話題に火がつく。問いは ？ と「なぜ」など', () => {
  const st = { sessions: [{ ts: 1, topics: C.parseRecord(RAW, round).topics }] };
  const s = Object.fromEntries(C.summarize(st).map(t => [t.title, t]));
  assert.equal(s['アリの行列'].lit, true); assert.equal(s['アリの行列'].q, 1);
  assert.equal(s['サッカー'].lit, false); assert.equal(s['犬'].n, 0);
  assert.ok(C.isQuestion('なんで人の言葉が分かるのかな')); assert.ok(!C.isQuestion('へえ'));
});
ok('数える：回を重ねても数はへらない。一度ついた火は消えない', () => {
  const t1 = C.parseRecord(RAW, round).topics;
  const st = { sessions: [{ ts: 1, topics: t1 }] };
  const before = Object.fromEntries(C.summarize(st).map(t => [t.title, t.n]));
  st.sessions.push({ ts: 2, topics: [{ title: 'アリの行列', kind: 'mix', quotes: [] }, { title: 'サッカー', kind: 'like', quotes: ['PKは右が多い'] }] });
  const after = Object.fromEntries(C.summarize(st).map(t => [t.title, t]));
  Object.keys(before).forEach(k => assert.ok(after[k].n >= before[k]));
  assert.equal(after['アリの行列'].lit, true);
});
ok('言葉の数え方：生徒の言葉だけ。AIの感想の言葉は入らない', () => {
  const st = { sessions: [{ ts: 1, topics: C.parseRecord(RAW, round).topics }] };
  const ws = C.cloud(st).map(x => x.w);
  assert.ok(ws.includes('行列')); assert.ok(ws.includes('キーパー'));
  assert.ok(!ws.includes('感想')); assert.ok(!ws.includes('探究'));
  assert.equal(C.cloud(st).find(x => x.w === 'キーパー').kind, 'like');
  assert.equal(C.cloud(st).find(x => x.w === '行列').kind, 'mix');
});
ok('ワードクラウド（線でつないだ図）：話題も言葉も図の中におさまり、重ならない', () => {
  const heavy = { sessions: [{ ts: 1, topics: [] }] };
  const base = ['キーパーは反応が速いのかな', 'キーパーの反応を動画で数えたい', '反応の速さは練習で変わる？', 'ルールを決める人はだれ？', '動画を見ると気持ちが変わる', '温暖化と関係があるかも', '観察ノートを作ってみたい', '実験の方法が分からない'];
  ['サッカー', 'ゲーム実況', '犬', 'アリの行列', '深海の生きもの', 'ねむりと夢', '地図のゆがみ', '橋が落ちないわけ', 'うわさの広がり方', '色の名前', '雲の形', '0という数', '時間の感じ方', '絶滅した動物', 'あくびがうつる', '利き手']
    .forEach((t, i) => { const q = []; for (let k = 0; k < (i % 4 === 0 ? 6 : i % 3 === 0 ? 3 : i % 2 ? 2 : 1); k++) q.push(base[(i + k) % base.length]); heavy.sessions[0].topics.push({ title: t, kind: i < 3 ? 'like' : 'mix', quotes: q }); });
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  [C.demoState(), heavy].forEach(st => [false, true].forEach(narrow => {
    const topics = C.summarize(st), Z = C.mapSize(topics.length, narrow), L = C.layout(topics, Z.W, Z.H);
    assert.ok(L.nodes.length >= 6 && L.nodes.length <= C.RULES.mapTopics);
    const boxes = [];
    L.nodes.forEach(nd => {
      assert.ok(nd.x - nd.r > 0 && nd.x + nd.r < Z.W, nd.title + ' x'); assert.ok(nd.y - nd.r > 0 && nd.y + nd.r < Z.H, nd.title + ' y');
      assert.ok(nd.ly > 10 && nd.ly < Z.H, nd.title + ' 名前のたて位置');
      boxes.push([nd.x - nd.r, nd.y - nd.r, nd.x + nd.r, nd.y + nd.r]);
    });
    L.nodes.forEach(nd => {
      const src = topics.find(t => t.title === nd.title);
      assert.ok(nd.words.length <= (src.lit ? C.RULES.wordsLit : C.RULES.wordsPlain), nd.title + ' 言葉の数');
      nd.words.forEach(w => {
        assert.equal(w.fs, C.wordFs(w.n)); assert.equal(w.n, src.wc[src.words.indexOf(w.w)]);
        const hw = w.w.length * w.fs * 0.5, bx = [w.x - hw, w.y - w.fs / 2, w.x + hw, w.y + w.fs / 2];   // 全角でも半角でも、これより小さくはない箱
        assert.ok(bx[0] >= 0 && bx[2] <= Z.W && bx[1] >= 0 && bx[3] <= Z.H, nd.title + '／' + w.w + ' が図の外');
        boxes.forEach(o => assert.ok(!hit(o, bx), nd.title + '／' + w.w + ' が重なる'));
        boxes.push(bx);
      });
    });
  }));
  assert.ok(C.mapSize(14, false).H > C.mapSize(6, false).H && C.mapSize(14, true).H > C.mapSize(14, true).W);   // 話題が多いと、たてにのびる
});
ok('ワードクラウド：言葉の字の大きさは、その話題で言った回数で決まる（あとから小さくならない）', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 9, 0].map(C.wordFs), [12, 15, 18, 21, 24, 24, 12]);
  const st = C.demoState(), dog = C.summarize(st).find(t => t.title === '犬');
  assert.equal(dog.words[0], '言葉'); assert.equal(dog.wc[0], 3); assert.equal(dog.wc.length, dog.words.length);
  const L1 = C.layout(C.summarize(st), 760, 640), w1 = L1.nodes.find(n => n.title === '犬').words.find(w => w.w === '言葉');
  assert.equal(w1.fs, 18);
  /* ほかの話題でたくさん言っても、この言葉は小さくならない。同じ話題でもう一度言えば、大きくなる */
  st.sessions.push({ ts: 9, topics: [{ title: 'サッカー', kind: 'like', quotes: ['キーパー', 'キーパー', 'キーパー', 'キーパー', 'キーパー', 'キーパー'] }, { title: '犬', kind: 'like', quotes: ['言葉がふしぎ'] }] });
  const t2 = C.summarize(st), L2 = C.layout(t2, 760, 640);
  assert.equal(L2.nodes.find(n => n.title === '犬').words.find(w => w.w === '言葉').fs, 21);
  assert.equal(L2.nodes.find(n => n.title === 'サッカー').words.find(w => w.w === 'キーパー').fs, 24);
  assert.equal(L2.nodes.find(n => n.title === 'アリの行列').words[0].fs, L1.nodes.find(n => n.title === 'アリの行列').words[0].fs);
  /* 回数の控えが無い古い形（words だけ）でも、いちばん小さい字で出る */
  assert.equal(C.layout([{ title: 'a', kind: 'like', n: 2, q: 0, lit: false, words: ['行列'] }], 760, 560).nodes[0].words[0].fs, 12);
});
ok('道筋：3つのゴール×5段。プロンプトは答えを言わない', () => {
  assert.deepEqual(C.GOALS.map(g => g.id), ['make', 'tell', 'send']);
  C.GOALS.forEach(g => { assert.equal(g.steps.length, 5);
    g.steps.forEach((_, i) => { const p = C.stepPrompt(g.id, i, 'アリの行列'); assert.ok(p.includes('答えを教えない') && p.includes('アリの行列') && p.includes(g.name)); }); });
  assert.equal(C.stepPrompt('x', 0, 'a'), '');
  assert.deepEqual(C.progress({ steps: { make: [{ done: true }, null, { done: true }] } }, 'make'), { done: 2, total: 5 });
  assert.deepEqual(C.progress(null, 'tell'), { done: 0, total: 5 });
});
ok('ことば：切れた語を出さない（使い・確か・なくなる など）', () => {
  const T = s => C.tokens(s);
  assert.deepEqual(T('はさみは左ききだと使いにくい'), ['左きき', '使いにくい']);
  assert.deepEqual(T('どうやって確かめたらいい？'), []);
  assert.deepEqual(T('だれが最初か分からなくなるのがふしぎ'), ['最初']);
  assert.deepEqual(T('使いますか'), []);
  assert.deepEqual(T('調べてみたけど難しかった'), []);
  assert.ok(T('地球温暖化がこわい').includes('温暖化'));
  assert.deepEqual(T('同じ言葉を低い声で言ってみる'), ['言葉', '低い']);
  assert.deepEqual(T('声がおもしろい人が人気'), ['おもしろい', '人気']);
  assert.deepEqual(T('しっぽで気持ちが分かる'), ['気持ち', '分かる']);
  const all = C.cloud(C.demoState()).map(x => x.w);
  ['使い', '確か', 'なくなる', '少し', '同じ'].forEach(w => assert.ok(!all.includes(w), w));
  ['行列', '言葉', '最初', '分かる', '砂糖', 'キーパー'].forEach(w => assert.ok(all.includes(w), w));
});
ok('記録：AIが見出しをひらがな（\u305f\u306d）で書いても読める', () => {
  const p = C.parseRecord('【\u305f\u306dの記録】\n話題1｜石\n〈かたい〉\n【ここまで】', null);
  assert.equal(p.turns, 1);
});
ok('安全の決まり：両方のプロンプトに入り、記録の読み取りをこわさない', () => {
  const S = C.SAFETY;
  ['個人情報', 'なやみ', '命や体のきけん', 'まちがっていることがある'].forEach(w => assert.ok(S.includes(w), w));
  assert.ok(!/[〈〉「」｜|]/.test(S), '記録の印を使わない');
  const round = C.makeRound(['犬'], [], () => 0.3), p = C.buildPrompt(round);
  assert.ok(p.includes(S) && p.includes('答えを教えない') && p.includes('ひきとめない'));
  assert.ok(p.indexOf(S) < p.indexOf('【タネの記録】'), '記録の形より前に置く');
  C.GOALS.forEach(g => g.steps.forEach((_, i) => assert.ok(C.stepPrompt(g.id, i, '犬').includes(S.trim()))));
  assert.ok(C.looksLikePrompt(p));
  const rec = '【タネの記録】\n話題1｜' + round.order[0].title + '\n〈なんで？〉\n〈もっと知りたい〉\n【ここまで】';
  const a = C.parseRecord(rec, round), b = C.parseRecord(S + rec + '\n' + S, round);
  assert.equal(a.turns, 2); assert.deepEqual(b, a);
});
ok('ヒント：対話用の文だけに入り、えらんだだけの返事は数えない', () => {
  const H = C.HINT, round = C.makeRound(['犬'], [], () => 0.3), p = C.buildPrompt(round);
  ['わからない', 'ヒント', 'もっと他の案', 'テーマを変える', '休憩する', '1つの話題で1回だけ'].forEach(w => assert.ok(H.includes(w), w));
  assert.ok(p.includes(H) && p.includes(C.SAFETY) && p.includes('答えを教えない'));
  assert.ok(p.indexOf(H) < p.indexOf('【タネの記録】'));
  assert.ok(!/そっけないとき（[^）]*わからない/.test(p), 'わからないは、そっけない返事の例から外す');
  C.GOALS.forEach(g => g.steps.forEach((_, i) => assert.ok(!C.stepPrompt(g.id, i, '犬').includes('【ヒント'))));
  const q = C.extractQuotes('〈わからない〉〈ヒント〉〈2〉〈３番〉〈2番がいい。〉〈もっと他の案〉〈テーマを変える〉〈休憩する〉〈つづける〉〈ヒント出して！〉〈2ひきいるとどうなるの？〉〈100回ためしたい〉');
  assert.deepEqual(q, ['わからない', '2ひきいるとどうなるの？', '100回ためしたい']);
  const rec = '【タネの記録】\n話題1｜' + round.order[0].title + '\n〈わからない〉\n〈2〉\n〈なんで？〉\n【ここまで】';
  assert.equal(C.parseRecord(rec, round).turns, 2);
  assert.equal(C.parseRecord(H + C.SAFETY + rec, round).turns, 2);
});
ok('ワードクラウド：カタカナの語は、途中で切らずに1語で出す', () => {
  assert.deepEqual(C.tokens('マイクラで自動ドアを作った'), ['マイクラ', '自動', 'ドア']);
  assert.ok(C.tokens('サッカーのオフサイドがよくわからない').includes('オフサイド'));
  assert.ok(!C.tokens('マイクラがすき').includes('マイク'), '切れたかけらを別の語として出さない');
  assert.deepEqual(C.tokens('サッカー、ゲーム'), ['サッカー', 'ゲーム']);   // 読点や空白で分かれた語は、つながない
  assert.deepEqual(C.tokens('コーヒーとミルク'), ['コーヒー', 'ミルク']);
});
ok('問いに育てる：記録の形。こわれた記録は空として読む。えらべるのは書いてある問いだけ', () => {
  assert.equal(C.RULES.toiN, 3);
  assert.deepEqual(C.toiOf(null), { qs: ['', '', ''], pick: -1, final: '' });
  assert.deepEqual(C.toiOf({ toi: { qs: 'x', pick: '1', final: 5 } }), { qs: ['', '', ''], pick: -1, final: '5' });
  assert.deepEqual(C.toiOf({ toi: { qs: ['  なぜ\n空は青い？ ', '', 'c', 'd'], pick: 1 } }), { qs: ['なぜ 空は青い？', '', 'c'], pick: -1, final: '' });
  assert.equal(C.toiOf({ toi: { qs: ['あ'.repeat(200)], pick: 0 } }).qs[0].length, C.RULES.toiMax);
  const pr = { toi: { qs: ['a？', 'b？', ''], pick: 1, final: '' } };
  assert.equal(C.toiNow(pr), 'b？');
  pr.toi.final = 'しぼったb？'; assert.equal(C.toiNow(pr), 'しぼったb？');
  assert.equal(C.toiNow({}), ''); assert.equal(C.toiNow({ toi: { qs: ['a？'], pick: -1 } }), '');
});
ok('問いに育てる：AIに貼る文は答えを言わない・問いを書きなおさない・安全の決まり入り・ヒントの例外なし', () => {
  const pr = { toi: { qs: ['アリはどうやって道を決めるの？', 'えさを動かしたらどうなる？', ''], pick: 1 } };
  const p = C.toiPrompt('アリの行列', pr);
  ['アリの行列', '1. アリはどうやって道を決めるの？', '2. えさを動かしたらどうなる？', 'いちばん調べてみたい問い：「えさを動かしたらどうなる？」',
    '答えを教えない', 'あなたが書きなおさない', '質問は1回に1つだけ', '点もつけない', C.SAFETY.trim()].forEach(w => assert.ok(p.includes(w), w));
  assert.ok(!p.includes('【ヒント'), '答えを少し見せる例外は入れない');
  assert.ok(!p.includes('3. '), '空の問いは出さない');
  assert.equal(C.toiPrompt('アリの行列', {}), ''); assert.equal(C.toiPrompt('', pr), '');
  assert.ok(C.toiPrompt('犬', { toi: { qs: ['a？', 'b？'], pick: -1 } }).includes('まだえらんでいない'));
  assert.ok(C.toiPrompt('犬', { toi: { qs: ['a？'], pick: -1 } }).includes('いちばん調べてみたい問い：「a？」'), '1つだけなら、それをえらんだものとして出す');
  assert.ok(C.toiPrompt('犬', { toi: { qs: ['a？'], pick: 0, final: 'しぼったa？' } }).includes('いま書きなおしている問い：「しぼったa？」'));
  assert.equal(C.parseRecord(p, null).topics.length, 0, 'この文をまちがえて2に貼っても、話題にはならない');
  const d = C.demoState(); assert.ok(C.toiNow(d.proj[d.pick]).length > 0);
  assert.deepEqual(C.progress(d.proj[d.pick], 'make'), { done: 2, total: 5 });   // 問いを足しても、道筋の数は変わらない
});
ok('見せる形：マイページ用の絵（ワードクラウド）は、言葉に字の大きさと回数が入る。記号をにがさない', () => {
  const st = C.demoState();
  assert.equal(C.cloudView, undefined);   // 言葉だけをならべた図は、やめた（2026-12-28 先生の直し）
  const m = C.mapSvg(C.summarize(st), 760, 640);
  assert.equal(m.shown, m.total); assert.ok(m.inner.includes('わたし') && m.inner.includes('アリの行列') && m.inner.includes('class="glow"'));
  assert.ok(m.words >= 10 && (m.inner.match(/class="wd /g) || []).length === m.words);
  assert.ok(m.inner.includes('style="font-size:18px">言葉<tspan class="wn"') && m.inner.includes('style="font-size:12px">砂糖</text>'));
  const bad = C.mapSvg([{ title: '<b>"x"&', kind: 'like', n: 2, q: 0, lit: false, words: ['<i>'] }], 760, 560);
  assert.ok(!/<b>|<i>/.test(bad.inner) && bad.inner.includes('&lt;b&gt;&quot;x&quot;&amp;') && bad.inner.includes('&lt;i&gt;'));
  assert.equal(C.mapSvg([], 760, 560).shown, 0);
});
console.log(`\nSTEAM探求：${n} 件すべて通りました`);
