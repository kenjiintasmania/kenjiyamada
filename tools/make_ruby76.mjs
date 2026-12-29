// tools/make_ruby76.mjs ─ 7級・6級（小学生も読む段）の日本語に、ルビ（ふりがな）の印を入れた表を作る（2026-12-28）
//
// 先生の依頼：「「ぶんきくんれん」「ひんし」これらもルビでいこう　ひらがなばかりになるよりいい
//               問いと会話と訳も6〜7級については修正しよう」
//
// ■ 何をするか
//   英検7級・6級の 問いの文と日本語の選択肢と解説、場面で会話 K7・K6 のミッション・使える表現の意味・ひとこと・表現集の見出し、
//   読み物 7級・6級の訳 を集め、小1〜2の漢字（assets/entries.js の KANJI12）より上の漢字が入る語に ルビの印（｜語《よみ》）を付けて、
//     eiken/data/ruby76.js ／ kaiwa/bamen_ruby76.js ／ yomimono/ruby76.js
//   に書き出す。各ページは、出す文がこの表にあれば ルビつきで出し、無ければ 今までどおり出す（assets/ruby.js の Ruby.table）。
//
// ■ 変えないもの
//   元のデータ（eiken/index.html の BANK・data/bank2.js・bank3.js、kaiwa/bamen_data.js、yomimono/books.js）は 1文字も変えない。
//   ルビは「足すだけ」。表の文からルビの印を外すと、元の文と 1文字もちがわない（下で確かめ、ちがえば止まる）。
//   だから 正解・採点・読み上げ・AIに送る文・記録・先生への送信・感想の判定 には、ルビの印が混ざらない。
//
// ■ 使い方
//   node tools/make_ruby76.mjs          … 3つの表を書き出す
//   node tools/make_ruby76.mjs --check  … 書き出さず、いまの表が元のデータと合っているかだけ見る（合わなければ 1 で終わる）
//   元の文を直したら、もう一度 走らせる。新しい漢字の語が出たら「読みなし」で止まるので、下の D に よみ を足す。
//   （走らせ忘れても 画面はこわれない。その文だけ、ルビなしで出る）
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { loadEikenBank } from './lib/eiken_bank.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const E = require('../assets/entries.js'), Rb = require('../assets/ruby.js');

// 語（漢字がつづく所）→ よみ。送りがなは 語の外（｜泳《およ》いで）。
const D = {
  '乗':'の','住':'す','使':'つか','助':'たす','動':'うご','向':'む','始':'はじ','守':'まも','幸':'しあわ','待':'ま','悲':'かな','持':'も','暗':'くら','曲':'ま','泣':'な','泳':'およ','流':'なが','消':'け','短':'みじか','笑':'わら','置':'お','育':'そだ','若':'わか','起':'お','送':'おく','速':'はや','連':'つ','遊':'あそ','願':'ねが','飛':'と','飲':'の','飼':'か','呪':'のろ',
  '開':'あ','着':'つ','無':'な','表':'あらわ','好':'す',
  // ↓ 2026-12-29 英検7級・6級の解説を足したときに増えた語
  '選':'えら','覚':'おぼ','渡':'わた','決':'き','指':'さ','返':'かえ','重':'かさ','満':'み','別':'わか','主':'ぬし','私':'わたし','逆':'ぎゃく',
  '主語':'しゅご','動作':'どうさ','両方':'りょうほう','両方合':'りょうほうあ','動詞':'どうし','疑問文':'ぎもんぶん','名詞':'めいし','単数':'たんすう','時刻':'じこく','三人称':'さんにんしょう','三人称単数':'さんにんしょうたんすう','一般動詞':'いっぱんどうし','一般動詞否定':'いっぱんどうしひてい','一般論':'いっぱんろん','習慣':'しゅうかん','現在':'げんざい','現在形':'げんざいけい','現在進行形':'げんざいしんこうけい','語順':'ごじゅん','複数形':'ふくすうけい','表現':'ひょうげん','正確':'せいかく','命令文':'めいれいぶん','確認':'かくにん','果物':'くだもの','形式':'けいしき','形容詞':'けいようし','反対':'はんたい','以上':'いじょう','紹介':'しょうかい','禁止':'きんし','注目':'ちゅうもく','正解':'せいかい','様子':'ようす','手段':'しゅだん','必要':'ひつよう','定型':'ていけい','出身':'しゅっしん','値段':'ねだん','何歳':'なんさい','不自然':'ふしぜん','不可':'ふか',
  '姫':'ひめ','島':'しま','底':'そこ','彼':'かれ','彼女':'かのじょ','柿':'かき','箱':'はこ','緑':'みどり','駅':'えき','鬼':'おに','級':'きゅう','物':'もの','所':'ところ','次':'つぎ','礼':'れい','屋':'や','酒':'さけ','個':'こ','冊':'さつ','歳':'さい',
  '一度':'いちど','一晩':'ひとばん','仕事':'しごと','具合':'ぐあい','内容':'ないよう','力持':'ちからも','動物':'どうぶつ','動物園':'どうぶつえん','医者':'いしゃ','単語':'たんご','台所':'だいどころ','否定文':'ひていぶん','図書館':'としょかん','場所':'ばしょ','場面':'ばめん','大丈夫':'だいじょうぶ','大好':'だいす','太陽':'たいよう','安全':'あんぜん','宮殿':'きゅうでん','家族':'かぞく','平気':'へいき','年齢':'ねんれい','応答':'おうとう','息子':'むすこ','文房具':'ぶんぼうぐ','日々':'ひび','昔話':'むかしばなし','柿太郎':'かきたろう','次郎':'じろう','注文':'ちゅうもん','浜辺':'はまべ','漁師':'りょうし','牛乳':'ぎゅうにゅう','生徒':'せいと','病院':'びょういん','相手':'あいて','約束':'やくそく','背中':'せなか','自己紹介':'じこしょうかい','自然':'しぜん','自転車':'じてんしゃ','船乗':'ふなの','若者':'わかもの','苦手':'にがて','英文':'えいぶん','英語':'えいご','複数':'ふくすう','言葉':'ことば','試合':'しあい','買物':'かいもの','家庭':'かてい','食事':'しょくじ','道案内':'みちあんない','旅行':'りょこう','誕生日':'たんじょうび','質問':'しつもん','赤鬼':'あかおに','部屋':'へや','野菜':'やさい'
};
// 読みが文の形で変わる語は、前後の字を見て確かめる。想定とちがう形が来たら止める（まちがった よみ を出さないため）。
const NEXT = { '開':/^け/, '着':/^[くいき]/, '無':/^い/, '表':/^す/, '好':/^き/, '次':/^の/, '所':/^[をだ]/, '礼':/^[をに]/, '屋':/^で/,
  '乗':/^[るりっ]/, '住':/^ん/, '使':/^[えう]/, '助':/^け/, '動':/^き/, '向':/^き/, '始':/^[まめ]/, '守':/^[るっ]/, '幸':/^せ/, '待':/^[っつ]/, '悲':/^し/, '持':/^[っち]/, '暗':/^[いく]/, '曲':/^が/, '泣':/^[いく]/, '泳':/^[いぐげ]/, '流':/^れ/, '消':/^し/, '短':/^い/, '笑':/^っ/, '置':/^[きくいけ]/, '育':/^て/, '若':/^い/, '起':/^き/, '送':/^り/, '速':/^く/, '連':/^れ/, '遊':/^[びぼん]/, '願':/^い/, '飛':/^[べぶん]/, '飲':/^[むみ]/, '飼':/^っ/, '呪':/^わ/,
  '選':/^[ぶばびんべ]/, '覚':/^え/, '渡':/^[すさしせ]/, '決':/^ま/, '指':/^す/, '返':/^す/, '重':/^ね/, '満':/^た/, '別':/^れ/ };
const PREV = { '物':/(食べ|生き|ほしい|たい|ある|・|や|と|持ち|乗り|^)$/, '主':/持ち$/, '酒':/お$/, '礼':/お$/, '屋':/くだもの$/, '姫':/(オト|「|と|、|」)$/ };
const problems = [];
function annotate(s) {
  return s.replace(/[\u3005\u3400-\u4dbf\u4e00-\u9fff]+/g, function (run, idx) {
    if (!E.kidBad(run).length) return run;                       // 小1〜2の漢字だけの語は そのまま
    const nx = s.slice(idx + run.length), pv = s.slice(0, idx);
    let y = D[run];
    if (run === '匹') { const d = /(\d+)$/.exec(pv); y = d && d[1] === '1' ? 'ぴき' : d && d[1] === '3' ? 'びき' : d && d[1] === '2' ? 'ひき' : null; }
    if (/^(個|冊|歳|級)$/.test(run) && !/\d$/.test(pv) && !(run === '歳' && /[〜～]$/.test(pv))) y = null;   // 数（歳は「〜歳」も）のあとに来る形だけを想定
    if (!y) { problems.push('読みなし: ' + run + ' ← ' + s); return run; }
    if (NEXT[run] && !NEXT[run].test(nx)) problems.push('後ろが想定外: ' + run + '+' + nx.slice(0, 3) + ' ← ' + s);
    if (PREV[run] && !PREV[run].test(pv)) problems.push('前が想定外: ' + pv.slice(-4) + '+' + run + ' ← ' + s);
    if (/^（[ぁ-ゖー]+）/.test(nx)) problems.push('すぐ後ろに かっこ（よみが二重になるかも）: ' + run + ' ← ' + s);
    return '｜' + run + '《' + y + '》';
  });
}

// ── 元の文を集める（7級・6級だけ。ルビが要る文だけ） ──
const src = { eiken: [], bamen: [], yomi: [] };
const add = (k, s) => { if (typeof s === 'string' && s && E.kidBad(s).length && !src[k].includes(s)) src[k].push(s); };
const { BANK } = loadEikenBank();
['7', '6'].forEach(g => Object.keys(BANK[g] || {}).forEach(ge => BANK[g][ge].forEach(q => { add('eiken', q.q || ''); if (q.chJp) q.ch.forEach(c => add('eiken', c)); add('eiken', q.ex || ''); })));   // 解説は 2026-12-29 に足した（先生「解説にも付ける」）
{ const win = {}; new Function('window', readFileSync(resolve(ROOT, 'kaiwa/bamen_data.js'), 'utf8'))(win);
  const S = win.KAIWA_SCENES;
  ['K7', 'K6'].forEach(lv => { add('bamen', S.LEVELS[lv].hint); S.CARDS.filter(c => c.lv === lv).forEach(c => { c.ms.forEach(m => add('bamen', m[0])); c.ph.forEach(p => add('bamen', p[1])); add('bamen', S.KINDS[c.kind] + '：' + c.ja); }); }); }   // 最後の1つは、表現集の見出し（hyogen.js と同じ組み立て）
require('../yomimono/books.js').filter(b => b.grade === '7' || b.grade === '6').forEach(b => b.paras.forEach(p => add('yomi', p[1])));

const FILES = {
  eiken: { path: 'eiken/data/ruby76.js', name: 'EIKEN_RUBY76', what: '英検 7級・6級の 問いの文と、日本語の選択肢と、解説' },
  bamen: { path: 'kaiwa/bamen_ruby76.js', name: 'BAMEN_RUBY76', what: '場面で会話 K7・K6 の ミッション・使える表現の意味・ひとこと・表現集の見出し' },
  yomi: { path: 'yomimono/ruby76.js', name: 'YOMI_RUBY76', what: '読み物 7級・6級の 訳' }
};
const texts = {};
for (const k of Object.keys(src)) {
  const list = src[k].map(s => { const a = annotate(s); if (Rb.plain(a) !== s) problems.push('ルビを外すと 元の文とちがう: ' + s); return a; });
  const f = FILES[k];
  texts[k] = '/* ' + f.path + ' ─ ' + f.what + ' に、ルビ（ふりがな）の印を入れた表。tools/make_ruby76.mjs が作る。手で直さない。\n' +
    ' * 元の文は変えていない（｜語《よみ》の印を外すと、元のデータの文と同じ）。出す所は ../assets/ruby.js の Ruby.table() を通す。 */\n' +
    '(function (root) {\n  var L = [\n' + list.map(a => '    ' + JSON.stringify(a)).join(',\n') + '\n  ];\n' +
    '  if (typeof module === "object" && module.exports) module.exports = L; else root.' + f.name + ' = L;\n})(typeof window !== "undefined" ? window : this);\n';
}
if (problems.length) { console.error(problems.join('\n')); console.error('✗ 止めました（' + problems.length + ' 件）。上の語の よみ を tools/make_ruby76.mjs の D に足すか、前後の形を確かめてください'); process.exit(1); }
const check = process.argv.includes('--check'); let stale = 0;
for (const k of Object.keys(FILES)) {
  const p = resolve(ROOT, FILES[k].path);
  if (check) { if (!existsSync(p) || readFileSync(p, 'utf8') !== texts[k]) { stale++; console.error('✗ 古い: ' + FILES[k].path); } }
  else writeFileSync(p, texts[k]);
}
if (stale) { console.error('元の文が変わっています。node tools/make_ruby76.mjs を走らせてください'); process.exit(1); }
console.log('✓ ルビの表：英検 ' + src.eiken.length + ' 文・場面で会話 ' + src.bamen.length + ' 文・読み物 ' + src.yomi.length + ' 文' + (check ? '（元のデータと合っています）' : '（書き出しました）'));
