/* tools/tests/top_entries.test.mjs ─ トップ画面の入口の表と、4つの表示のテスト（ブラウザ不要）
 * 使い方：node tools/tests/top_entries.test.mjs
 *
 * 守りたいこと：
 *   ・いままでトップから入れたページは、4つの表示のどれからでも入れる（入口が消える表示を作らない）。
 *   ・表に書いた行き先のファイルが、ほんとうにある。
 *   ・導入先の「出さない」設定（SCHOOL.hide）がきく。
 *   ・点や、できなかった数を見せる言葉を出さない（減点方式にしない）。
 */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const E = require('../../assets/entries.js');
const V = require('../../assets/topview.js');
const S = require('../../shindan/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

const store = (o) => ({ hide: [], get: (k) => (k in o ? o[k] : null), shindan: S, now: new Date(2026, 11, 28, 10).getTime() });
const hrefs = (html) => [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
const fileOf = (h) => h.split('#')[0].split('?')[0];
const page = (ctx, view) => V.tabs(ctx, view) + V.top(ctx, view) + V.render(ctx, view) + V.myButtons(ctx);
const RES = JSON.stringify(S.make({ start: '5', read: { lv: '4', ok: 6, n: 8 }, type: { wpm: 22, acc: 96, chars: 110 }, frame: { ok: 9, n: 10 }, ear: { lv: '4', ok: 5, n: 8 } }, new Date(2026, 11, 28, 9).getTime()));

/* 2026-12-28 まで、トップ画面のツリーにあった入口（この日のトップ画面から書き写したもの）。 */
const OLD = ['words/index.html', 'mastery/index.html', 'mastery/idiom.html', 'mastery/katsuyo.html', 'mastery/gram.html', 'mastery/gram2.html',
  'gojun/index.html', 'bunki/index.html', 'challenge/index.html', 'typing/index.html', 'mogi/index.html', 'mogi/okayama.html', 'dojo/index.html',
  'eiken/index.html', 'yomimono/index.html', 'listening/index.html', 'kaiwa/index.html', 'kaiwa/bamen.html', 'kaiwa/presenter.html',
  'aimode/index.html', 'tane/index.html', 'vote/index.html', 'vote/happyo.html', 'jigaku/index.html', 'me/index.html', 'hyoka/index.html'];

ok('表のしるし（id）は重ならない。技能は 読む・聞く・書く・話す・土台・自分 のどれか', () => {
  const ids = E.ENTRIES.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length);
  E.ENTRIES.forEach(e => {
    assert.ok(e.skill === 'my' || E.SKILLS.some(k => k.id === e.skill), e.id + ' の技能');
    assert.ok(e.t && e.e && e.href, e.id);
    assert.ok(e.lv === 'any' || e.lv === 'each' || (Array.isArray(e.lv) && e.lv.every(l => E.LEVELS.some(x => x.id === l))), e.id + ' の級');
    if (e.added) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(e.added), e.id + ' の追加日');
  });
});
ok('表に書いた行き先のファイルは、ぜんぶある（級ごとの行き先・まずはここから もふくむ）', () => {
  const all = [];
  E.ENTRIES.forEach(e => { all.push(e.href); E.LEVELS.forEach(l => { if (E.inLevel(e, l.id)) all.push(E.hrefFor(e, l.id)); }); });
  E.START.forEach(s => all.push(s.href || E.byId(s.id).href));
  all.forEach(h => assert.ok(fs.existsSync(path.join(ROOT, fileOf(h))), h + ' が無い'));
  assert.ok(fs.existsSync(path.join(ROOT, 'shindan/index.html')));
});
ok('いままでトップから入れたページは、表にぜんぶある', () => {
  const have = new Set(E.ENTRIES.map(e => fileOf(e.href)));
  OLD.forEach(h => assert.ok(have.has(h), h + ' が表から消えている'));
});
ok('4つの表示のどれでも、表の入口はぜんぶどこかから入れる（診断の前も、後も）', () => {
  [{}, { shindan_v1: RES }].forEach(o => {
    const ctx = store(o);
    V.VIEWS.forEach(v => {
      const got = new Set(hrefs(page(ctx, v.id)).map(fileOf));
      E.ENTRIES.forEach(e => assert.ok(got.has(fileOf(e.href)), v.id + ' 表示で ' + e.id + ' に入れない'));
      assert.ok(got.has('shindan/index.html'), v.id + ' 表示に診断への入口が無い');
    });
  });
});
ok('導入先が出さない入口（hide）は、どの表示にも出ない。会話を出さない所では、場面で会話とプレゼン審査も出ない', () => {
  const ctx = store({ shindan_v1: RES }); ctx.hide = ['kaiwa', 'eiken'];
  V.VIEWS.forEach(v => {
    const got = hrefs(page(ctx, v.id)).map(fileOf);
    ['kaiwa/index.html', 'kaiwa/bamen.html', 'kaiwa/presenter.html', 'eiken/index.html'].forEach(h => assert.ok(!got.includes(h), v.id + ' に ' + h));
    assert.ok(got.includes('yomimono/index.html'));
  });
});
ok('切りかえ：診断していない端末には「おすすめ」のボタンが出ない。たのんでも、メインになる', () => {
  const a = store({}), b = store({ shindan_v1: RES });
  assert.ok(!/data-view-go="plan"/.test(V.tabs(a, 'main')));
  assert.ok(/data-view-go="plan"/.test(V.tabs(b, 'main')));
  assert.equal(V.pick(a, 'plan'), 'main');
  assert.equal(V.pick(b, 'plan'), 'plan');
  assert.equal(V.pick(a, 'なにか'), 'main');
  ['main', 'level', 'start'].forEach(v => assert.equal(V.pick(a, v), v));
});
ok('切りかえ：頭に「表示切り替え：」があり、「表示」という言葉が2回は見える', () => {
  const t = V.tabs(store({}), 'main');
  assert.ok(t.indexOf('表示切り替え：') === t.indexOf('>') + 1, '頭にある');
  assert.ok(t.indexOf('表示切り替え：') < t.indexOf('<button'));
  const names = [...t.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m => m[1]);
  assert.deepEqual(names, ['メイン表示', '難易度順', 'まずはここから']);
  assert.ok((t.replace(/<[^>]*>/g, '').match(/表示/g) || []).length >= 2);
});
ok('はじめての人への入口：記録が1つも無い端末の、メイン表示にだけ出る', () => {
  const none = store({}), some = store({ typing_v1: '{"c":{}}' });
  assert.ok(V.top(none, 'main').includes('はじめての人'));
  assert.ok(!V.top(some, 'main').includes('はじめての人'));
  assert.ok(!V.top(none, 'level').includes('はじめての人'));
  assert.ok(!V.hasAnyRecord(none) && V.hasAnyRecord(some));
  /* 表示の切りかえや色の設定は、学習の記録に数えない。 */
  assert.ok(!V.hasAnyRecord(store({ top_view_v1: 'level', ui_theme_v1: 'dark' })));
});
ok('メイン表示：上におすすめと新着。下は 読む・聞く・書く・話す・土台 の順', () => {
  const ctx = store({}), top = V.top(ctx, 'main'), main = V.main(ctx);
  assert.ok(top.includes('おすすめ') && top.includes('新しく入ったもの'));
  const pos = ['読む', '聞く', '書く', '話す', '土台'].map(w => main.indexOf(w));
  pos.forEach((p, i) => { assert.ok(p >= 0); if (i) assert.ok(p > pos[i - 1]); });
  const news = E.newest(E.visible([]), 3).map(e => e.id);
  assert.equal(news[0], 'yomimono', '新着のいちばん上は、いちばん新しい読み物の本だな');
});
ok('難易度順：7級から2級までの段と「どの級でも」。読み物・英検・場面で会話は、級の段からその級に直接入る', () => {
  const html = V.level(store({})), hs = hrefs(html);
  E.LEVELS.forEach(l => assert.ok(html.includes(l.kid ? l.kname : l.name), l.name));
  assert.ok(html.includes('どの級でも'));
  ['yomimono/index.html#lv=7', 'yomimono/index.html#lv=p2p', 'eiken/index.html?g=5', 'eiken/index.html?g=pre2', 'eiken/index.html?g=pre2plus',
    'kaiwa/bamen.html?lv=K7', 'kaiwa/bamen.html?lv=L1', 'kaiwa/bamen.html?lv=L6'].forEach(h => assert.ok(hs.includes(h), h));
});
ok('まずはここから：5つ。順番は タイピング・単語・分岐訓練・読み物7級・場面で会話', () => {
  assert.deepEqual(E.START.map(s => s.id), ['typing', 'words', 'bunki', 'yomimono', 'bamen']);
  const html = V.start(store({}));
  const first5 = hrefs(html).slice(0, 5);
  assert.deepEqual(first5, ['typing/index.html?course=c1', 'words/index.html', 'bunki/index.html', 'yomimono/index.html#lv=7', 'kaiwa/bamen.html?lv=K7']);
});
ok('灯：できた所だけつく。条件は そのページの記録から読むだけ', () => {
  const none = store({});
  ['typing', 'words', 'bunki', 'mimi7', 'bamen'].forEach(k => assert.equal(V.lamp(none, k), false, k));
  assert.equal(V.lamp(store({ typing_v1: JSON.stringify({ c: { c1: { best: { p1: { a: 10 } } } } }) }), 'typing'), true);
  assert.equal(V.lamp(store({ typing_v1: JSON.stringify({ c: { c2: { best: { p1: {} } } } }) }), 'typing'), false);
  assert.equal(V.lamp(store({ tango_v2: JSON.stringify({ cleared: { a: 1 } }) }), 'words'), true);
  assert.equal(V.lamp(store({ bunki_v1: JSON.stringify({ c: { s1: 1 } }) }), 'bunki'), true);
  assert.equal(V.lamp(store({ yomimono_mimi_v1: JSON.stringify({ books: { '7-2': { at: 5 } } }) }), 'mimi7'), true);
  assert.equal(V.lamp(store({ yomimono_mimi_v1: JSON.stringify({ books: { '6-1': { at: 5 } } }) }), 'mimi7'), false);
  assert.equal(V.lamp(store({ kaiwa_v1: JSON.stringify({ list: [{ mode: 'warmup' }, { mode: 'bamen' }] }) }), 'bamen'), true);
  assert.equal(V.lamp(store({ kaiwa_v1: 'こわれた文字' }), 'bamen'), false);
  const lit = (V.start(store({ bunki_v1: JSON.stringify({ c: { s1: 1 } }) })).match(/class="lamp on"/g) || []).length;
  assert.equal(lit, 1);
});
ok('灯の言葉：列の上に見出し、ついた灯と ついていない灯の下に言葉。数は出さない（まずはここから は ひらがな、おすすめ表示は漢字）', () => {
  const html = V.start(store({ bunki_v1: JSON.stringify({ c: { s1: 1 } }) }));
  assert.ok(html.indexOf('ちょうせん じょうきょう') >= 0 && html.indexOf('ちょうせん じょうきょう') < html.indexOf('<ol class="steps">'), '見出しは列の上');
  assert.equal((html.match(/class="lamp-t"[^>]*>ちょうせんずみ</g) || []).length, 1);
  assert.equal((html.match(/class="lamp-t"[^>]*>みちょうせん</g) || []).length, 4);
  assert.equal((html.match(/aria-label="ちょうせん じょうきょう：ちょうせんずみ"/g) || []).length, 1);
  assert.equal((html.match(/aria-label="ちょうせん じょうきょう：みちょうせん"/g) || []).length, 4);
  assert.ok(V.top(store({}), 'start').includes('ちょうせんずみ'), '上の箱の説明も同じ言葉');
  const text = html.replace(/<[^>]+>/g, ' ');
  assert.ok(!/\d+\s*(個|こ|つ)?\s*(中|のうち|\/)\s*\d+/.test(text), '何個中何個 を出さない');
  const plan = V.plan(store({ shindan_v1: RES }));
  assert.ok(plan.includes('挑戦状況') && (plan.match(/class="lamp-t"[^>]*>未挑戦</g) || []).length === 3);
  assert.equal((plan.match(/aria-label="挑戦状況：未挑戦"/g) || []).length, 3);
});
ok('小学生に関わる所：漢字は 小1（80字）と 小2（160字）だけ。まずはここから・難易度順の説明と7級6級の行・はじめての人の入口', () => {
  assert.equal(E.KANJI1.length, 80); assert.equal(E.KANJI2.length, 160);
  assert.equal(new Set(E.KANJI12).size, 240, '同じ字が2回入っていない');
  assert.deepEqual(E.kidBad('山の上で 本を読む'), []);
  assert.deepEqual(E.kidBad('英検の級を調べる'), ['英', '検', '級', '調']);
  const none = (label, html) => assert.deepEqual(E.kidBad(html), [], label + ' に、小1〜2 でない漢字');
  /* まずはここから：上の箱と、5つの入口・灯の言葉・下の案内・診断への入口（たたんである「ほかの入口」の中みは、メイン表示と同じ名前のまま）。 */
  [{}, { shindan_v1: RES }, { bunki_v1: JSON.stringify({ c: { s1: 1 } }) }].forEach(o => {
    none('まずはここから の上の箱', V.top(store(o), 'start'));
    none('まずはここから', V.start(store(o)).replace(/<details class="all">[\s\S]*?<\/details>/, ''));
  });
  none('ほかの入口 の見出し', (V.start(store({})).match(/<summary>[\s\S]*?<\/summary>/) || [''])[0]);
  /* 難易度順：説明文と、7級・6級の行（級の名前・学年のめやす・入口の名前）。5級より上の行は今までの名前のまま。 */
  const lv = V.level(store({}));
  none('難易度順の説明文', (lv.match(/<p class="v-lead lv-lead">[\s\S]*?<\/p>/) || ['級'])[0]);
  const rows = lv.split('<div class="lv-row').slice(1), kid = rows.filter(r => /^ lv-kid"/.test(r));
  assert.equal(kid.length, E.LEVELS.filter(l => l.kid).length); assert.equal(kid.length, 2);
  kid.forEach((r, i) => { none('難易度順の ' + (i ? '6級' : '7級') + ' の行', r); assert.ok(r.includes('きゅう') && r.includes('えいけん') && r.includes('ばめんで 会話')); });
  const up = rows.filter(r => !/^ lv-kid"/.test(r)).join('');
  assert.ok(up.includes('5級') && up.includes('>🎯</span> 英検<') && up.includes('読み物の本だな') && up.includes('場面で会話'), '5級より上の行は今までの名前');
  /* 行き先は変えていない。メイン表示の名前も変えていない。 */
  assert.ok(hrefs(kid[0]).includes('yomimono/index.html#lv=7') && hrefs(kid[0]).includes('eiken/index.html?g=7') && hrefs(kid[0]).includes('kaiwa/bamen.html?lv=K7'));
  const main = V.main(store({}));
  assert.ok(main.includes('読み物の本だな') && main.includes('英検') && main.includes('場面で会話') && !main.includes('えいけん'));
  /* はじめての人の入口（記録の無い端末のメイン表示のいちばん上）。 */
  const first = (V.top(store({}), 'main').match(/<button type="button" class="first"[\s\S]*?<\/button>/) || ['級'])[0];
  none('はじめての人の入口', first);
});
ok('おすすめ表示：4本の棒と、今週の3つ。ひらいた所に灯がつく', () => {
  const ctx = store({ shindan_v1: RES }), html = V.plan(ctx);
  assert.ok(html.includes('いまの出発点') && html.includes('今週の3つ') && html.includes('次にのびる所'));
  assert.equal((html.match(/class="bar-row"/g) || []).length, 4);
  assert.equal((html.match(/data-plan="/g) || []).length, 3);
  assert.equal((html.match(/class="lamp on"/g) || []).length, 0);
  const k = html.match(/data-plan="([^"]+)"/)[1];
  const ctx2 = store({ shindan_v1: S.markSeen(RES, k, ctx.now) });
  assert.equal((V.plan(ctx2).match(/class="lamp on"/g) || []).length, 1);
});
ok('どの表示にも、点・できなかった数・推定級 を言う言葉が出ない', () => {
  const BAD = /減点|まちがい|ミス|不正解|間違|できなかった|苦手|弱点|推定級|合格|不合格|\d+\s*点/;
  [{}, { shindan_v1: RES }].forEach(o => V.VIEWS.forEach(v => {
    /* 入試模試の「各100点」は、前のトップからそのままの説明（満点の話で、本人の点ではない）。 */
    const text = page(store(o), v.id).replace(/<[^>]+>/g, ' ').replace(/各100点/g, '');
    const m = text.match(BAD);
    assert.ok(!m, v.id + ' 表示に「' + (m && m[0]) + '」');
  }));
});
ok('トップ画面は、表から描く：entries.js・topview.js を読みこみ、入口を直接は書いていない', () => {
  const f = fs.existsSync(path.join(ROOT, 'top4.html')) ? 'top4.html' : 'index.html';
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.ok(/assets\/entries\.js/.test(html) && /assets\/topview\.js/.test(html) && /shindan\/core\.js/.test(html));
  assert.ok(/id="viewTabs"/.test(html) && /id="view"/.test(html) && /id="weekBox"/.test(html));
});
console.log('top_entries: ' + n + ' 件 OK');
