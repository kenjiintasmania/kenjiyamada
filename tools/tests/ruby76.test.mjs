/* tools/tests/ruby76.test.mjs ─ 7級・6級の 問い・会話・訳の ルビの表（2026-12-28）
 *   先生の依頼：「問いと会話と訳も6〜7級については修正しよう」「ひらがなばかりになるよりいい」
 *   見ること：よみは ひらがなだけ／ルビの外に 小1〜2より上の漢字が残らない／小1〜2の漢字だけの語には ルビを付けない／
 *             ルビを外すと元のデータの文と同じ（＝表が元のデータと合っている）／元のデータには ルビの印が入っていない／
 *             各ページが、出す所だけで表を使っている
 *   走らせ方：node tools/tests/ruby76.test.mjs  */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const E = require('../../assets/entries.js'), R = require('../../assets/ruby.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const TABLES = { '英検': require('../../eiken/data/ruby76.js'), '場面で会話': require('../../kaiwa/bamen_ruby76.js'), '読み物': require('../../yomimono/ruby76.js') };

for (const [name, list] of Object.entries(TABLES)) {
  ok(Array.isArray(list) && list.length > 0, name + ': 表がある');
  let bad = [];
  list.forEach((s) => {
    if (!R.has(s)) bad.push('ルビが無い文が表にある: ' + s);
    const html = R.html(s);
    if (/[｜《》]/.test(html)) bad.push('印が文字のまま残る: ' + s);
    const outside = html.replace(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/g, '');
    if (E.kidBad(outside).length) bad.push('ルビの外に 小1〜2より上の漢字: ' + E.kidBad(outside).join('') + ' ← ' + s);
    html.replace(/<ruby>([^<]*)<rt>([^<]*)<\/rt><\/ruby>/g, (m, base, yomi) => {
      if (!E.kidBad(base).length) bad.push('小1〜2の漢字だけの語に ルビ: ' + base);
      if (!/^[ぁ-ゖー]+$/.test(yomi)) bad.push('よみが ひらがなでない: ' + base + '《' + yomi + '》');
      if (!/^[\u3005\u3400-\u4dbf\u4e00-\u9fff]+$/.test(base)) bad.push('ルビの下が 漢字だけでない: ' + base);
      return m;
    });
  });
  ok(!bad.length, name + ': ルビの付け方（' + bad.slice(0, 5).join(' ／ ') + '）');
  ok(new Set(list.map(R.plain)).size === list.length, name + ': 同じ文が2回入っていない');
}

// 表が、いまの元データと合っている（ルビを外すと元の文と同じ・ルビが要る文がぜんぶ入っている）
let chk = ''; try { chk = execFileSync(process.execPath, [resolve(ROOT, 'tools/make_ruby76.mjs'), '--check'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { chk = 'NG ' + (e.stderr || e.message); }
ok(/^✓/.test(chk), '表が元のデータと合っている（' + chk.trim().split('\n').slice(0, 3).join(' ／ ') + '）');

// 元のデータには ルビの印を入れていない（正解・判定・読み上げ・AIに送る文・記録に混ざらない）
['yomimono/books.js', 'kaiwa/bamen_data.js', 'eiken/data/bank2.js', 'eiken/data/bank3.js'].forEach((p) => ok(!/[｜《》]/.test(read(p)), p + ' に ルビの印が無い'));

// Ruby.table：表にある文は ルビつき、無い文は 文字にして そのまま
const show = R.table(['｜柿《かき》が ｜流《なが》れる <b>']);
ok(show('柿が 流れる <b>') === '<ruby>柿<rt>かき</rt></ruby>が <ruby>流<rt>なが</rt></ruby>れる &lt;b&gt;', 'table: 表にある文は ルビつき（< > は文字になる）');
ok(show('柿を 切る <i>') === '柿を 切る &lt;i&gt;', 'table: 表に無い文は そのまま');
ok(show(null) === '' && R.table(null)('a') === 'a', 'table: 空でも こわれない');
ok(R.table(TABLES['読み物'])('おばあさんが川にいます。大きな柿が流れてきます。「わあ！ とても大きい！」').indexOf('<ruby>柿<rt>かき</rt></ruby>が<ruby>流<rt>なが</rt></ruby>れてきます') > 0, '読み物 7級の1文目に ルビが付く');
ok(R.table(TABLES['英検'])('黒い犬が2匹') === '黒い犬が2<ruby>匹<rt>ひき</rt></ruby>' && R.table(TABLES['英検'])('白い犬が1匹') === '白い犬が1<ruby>匹<rt>ぴき</rt></ruby>', '英検: 数で よみが変わる（2ひき・1ぴき）');
ok(R.table(TABLES['場面で会話'])('右に曲がってください') === '右に<ruby>曲<rt>ま</rt></ruby>がってください', '場面で会話: 使える表現の意味に ルビ');

// 各ページ：道具と表を読みこみ、出す所だけで使う
const ek = read('eiken/index.html'), ym = read('yomimono/index.html'), kw = read('kaiwa/kaiwa.js'), bm = read('kaiwa/bamen.html');
ok(/<script src="\.\.\/assets\/ruby\.js[^"]*"><\/script>\s*<script src="data\/ruby76\.js[^"]*"><\/script>/.test(ek), '英検: 道具と表を読みこむ');
ok((ek.match(/kidJa\(/g) || []).length === 6 && /function kidJa\(s\)\{ return \(rb76&&\(S\.grade==="7"\|\|S\.grade==="6"\)\)\?rb76\(s\):esc\(s\); \}/.test(ek), '英検: 7級・6級のときだけ、問い2か所・選択肢・正答の4か所と、解説（kidEx の中）で使う');
ok((ek.match(/kidEx\(S\.q\.ex\)/g) || []).length === 2 && !/enHTML\(S\.q\.ex\)/.test(ek) && /function kidEx\(s\)\{ return kidJa\(s\)\.replace\(\/Y\/g,/.test(ek), '英検: 解説は 2か所とも kidEx（7級・6級だけ ルビ、Y の色つけは今までどおり）');
ok(R.table(TABLES['英検'])('is の後ろに not を置く。') === 'is の後ろに not を<ruby>置<rt>お</rt></ruby>く。', '英検: 解説の文に ルビ');
ok(/<script src="\.\.\/assets\/ruby\.js[^"]*"><\/script>\s*<script src="ruby76\.js[^"]*"><\/script>/.test(ym) && /jaHTML\(b,pa\[1\]\)/.test(ym) && /function kid76\(b\)\{ return !!\(rb76&&b&&\(b\.grade==="7"\|\|b\.grade==="6"\)\); \}/.test(ym), '読み物: 7級・6級の本の訳だけで使う');
ok(/<script src="\.\.\/assets\/ruby\.js[^"]*"><\/script>\s*<script src="bamen_ruby76\.js[^"]*"><\/script>\s*<script src="kaiwa\.js/.test(bm), '場面で会話: kaiwa.js より前に 道具と表を読みこむ');
ok(/\/\^K\[67\]\$\/\.test\(lv\)/.test(kw) && /rb\(m\[0\]\)/.test(kw) && /rb\(x\[1\]\)/.test(kw) && /rb\(S\.LEVELS\[lv\]\.hint\)/.test(kw), '場面で会話: K7・K6 のカードの3か所だけで使う');

const hy = read('kaiwa/hyogen.js');
ok(/function kidJa\(lv\)/.test(hy) && /jf\(g\.t\)/.test(hy) && /rows\(g\.items, jf\)/.test(hy) && /<script src="hyogen\.js/.test(bm), '場面で会話: 表現集も、K7・K6 の場面の見出しと意味だけで使う');
ok(R.table(TABLES['場面で会話'])('道案内：町で、場所への行き方を教える') === '<ruby>道案内<rt>みちあんない</rt></ruby>：町で、<ruby>場所<rt>ばしょ</rt></ruby>への行き方を教える', '場面で会話: 表現集の見出しに ルビ');

console.log((fail ? '✗ ' : '✓ ') + 'ruby76: ' + pass + ' 件OK' + (fail ? ' / ' + fail + ' 件NG' : ''));
process.exit(fail ? 1 : 0);
