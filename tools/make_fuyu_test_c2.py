# -*- coding: utf-8 -*-
"""tools/make_fuyu_test_c2.py ─ 中2 冬課題テスト（紙・100点）

使い方:  python3 tools/make_fuyu_test_c2.py [出力先のフォルダ]
         既定の出力先は mogi/print/docx/ 。3つのファイルを書く：
           fuyu_test_c2.docx        問題（表紙＋問題5ページ＝6ページ。オモテウラで3枚）
           fuyu_test_c2_kaito.docx  解答用紙（1ページ）
           fuyu_test_c2_kotae.docx  解答と解説（1ページめ）・放送文（2ページめ）
         解答用紙と解答を問題と別のファイルにしているのは、オモテウラ印刷で
         問題のウラに解答用紙が、解答用紙のウラに答えが来ないようにするため（2026-12-18 先生指示「表紙をP1とし全6ページ」）。

もとにしたもの（2026-12-18 先生の依頼「2年ワークを土台に、習熟度テスト模試っぽい構成で」）:
  ・構成と配点は 中2 習熟度テスト対策 231/232（mogi/data/chu2_231.js・chu2_232.js）と同じ
    大問1 リスニング24／大問2 対話＋ちらし13／大問3 対話17／大問4 並べかえ10／大問5 長文16／
    大問6 並べかえ X・Yコース12／大問7 対話の1語補充8 ＝ 100点
  ・中身は 冬ワーク2年（mogi/print/docx/fuyu_work_c2.docx）から
    全文法（write／study／take／give／give の質問文）の文、ウォーミングアップとグアテマラ交流の表現、
    長文①〜④と同じ型の長文（本文は新しく書いた。ワークの4本と同じ設問の型）
  ・文法は中2の2学期までに習った範囲（ワークにある 現在完了・受け身・関係代名詞・分詞・仮定法 は出していない）
  ・リスニングは先生が放送文を読む。放送文は解答のページに載せる（解答も生徒に配る）

紙の約束（CLAUDE.md）: 並べかえの語群は答えの順で書かない（この中で検査する）。
                      解答のページに作り手向けの注記を書かない。
"""
import re, sys, os
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_warmup_docx import font, cell_borders, shade, cell_margins, widths, vcenter

TITLE = "2年　英語　冬課題テスト"
# 問題ページの行の高さの倍率。いちばんつまったページ（大問3・4）が、下の余白ぎりぎり（1行ぶん残す）に収まるように決めた
# （先生指示 2026-12-18「行間を若干だけ広げて、情報の多いページで下限ピッタリに」）。問題を足したら下げる。
LINE_K = float(os.environ.get("FUYU_LINE_K", "1.15"))
KOTAE_K = float(os.environ.get("FUYU_KOTAE_K", "0.95"))   # 解答と解説：2ページ（オモテウラ1枚）に収める行の高さ
COVER_GAP = float(os.environ.get("FUYU_COVER_GAP", "520"))   # 表紙：タイトルと名前の欄のあいだ（pt）
W = 186                      # 本文の幅 mm（A4・左右12mm）
KANA = "アイウエオ"

# ---------------------------------------------------------------- 問題 ----
L1 = {   # 大問1 リスニング（24点）
  "p1": [  # (1) 絵や表に合う英文（放送だけ・紙には選択肢なし）
    ("絵：女の子が自分の机で手紙を書いている。うしろの時計は8時30分。",
     ["She is reading a letter at her desk. It's eight thirty.",
      "She is writing a letter at her desk. It's eight thirty.",
      "She is writing a letter at her desk. It's eight thirteen."], 1),
    ("絵：男の子が公園で、自分の犬の写真を撮っている。",
     ["He is washing his dog at home.",
      "He is giving food to his dog in the park.",
      "He is taking pictures of his dog in the park."], 2),
    ("表", ["Ken and Emi studied English on December 26.",
            "Yu studied English and took pictures.",
            "Emi wrote a letter on December 27."], 1),
  ],
  "p1_table": [["名前", "12月26日", "12月27日"], ["ケン", "英語の勉強", "手紙を書いた"],
               ["エミ", "数学の勉強", "写真を撮った"], ["ユウ", "英語の勉強", "写真を撮った"]],
  "p2_script": [
    ("Carlos", "Hi, Yui! Nice to see you again."),
    ("Yui", "Hi, Carlos! Long time no see. How's it going?"),
    ("Carlos", "Good. It's eight in the evening here in Guatemala. What time is it in Japan?"),
    ("Yui", "It's eleven in the morning. We are on winter vacation now."),
    ("Carlos", "I see. What did you do last weekend?"),
    ("Yui", "I went to the mountains with my family and took a lot of pictures of the snow. Do you have snow in Guatemala?"),
    ("Carlos", "No, we don't. In my town, it's warm all year. I want to see snow someday."),
    ("Yui", "Then I'll send you my pictures after this call."),
    ("Carlos", "Thank you! By the way, I'm going to give a speech about Japan at school next week."),
    ("Yui", "Really? That's great! What are you going to talk about?"),
    ("Carlos", "Japanese anime. I'm a big fan of it. Can you tell me about popular anime in Japan?"),
    ("Yui", "Sure. I'll write you a letter about it tomorrow."),
  ],
  "p2": [
    ("What time is it in Guatemala?",
     ["Eight in the morning.", "Eleven in the morning.", "Eight in the evening.", "Eleven in the evening."], 2),
    ("What did Yui do last weekend?",
     ["She studied English at home.", "She took pictures of the snow.", "She gave a speech at school.", "She wrote a letter to Carlos."], 1),
    ("What does Carlos want to do someday?",
     ["He wants to see snow.", "He wants to visit Japan.", "He wants to watch anime.", "He wants to take pictures."], 0),
    ("What will Yui do tomorrow?",
     ["She will give a speech about anime.", "She will go to the mountains again.", "She will write a letter to Carlos.", "She will watch anime with Carlos."], 2),
  ],
  "p3_pic": "①の絵：ケンが自分の部屋でギターをひいている。机の上には英語のノートが開いたまま置いてある。",
  "p3_table": [["グアテマラとのオンライン授業", "日本の時刻", "グアテマラの時刻"],
               ["1回め", "午前10時", "前の日の午後7時"], ["2回め", "午前11時", "前の日の午後8時"]],
  "p3": [
    ("Is Ken studying English now?", ["Yes, he is.", "Yes, he does.", "No, he isn't.", "No, he doesn't."], 2),
    ("What time will the second class start in Japan?", ["At ten.", "At eleven.", "At seven.", "At eight."], 1),
  ],
}

FLYER = [
  ("★ わかば国際交流センター ★", True),
  ("冬のオンライン交流会 ― グアテマラの中学生と英語で話そう！", True),
  ("日にち：1月6日（水）・1月8日（金）", False),
  ("時間：午前10時〜11時30分（グアテマラは前の日の午後7時〜8時30分）", False),
  ("＜プログラム＞", True),
  ("10:00〜　あいさつ・自己紹介", False),
  ("10:20〜　グループで話そう（テーマ：好きな食べ物・好きな音楽）", False),
  ("10:50〜　クイズ大会（1月6日のみ）／日本の（　ⓐ　）をしょうかいしよう（1月8日のみ）", False),
  ("11:20〜　終わりのあいさつ", False),
  ("参加できる人：中学生（20人まで）　　参加費：無料", False),
  ("申しこみ：12月26日（土）までに、センターに電話してください。", False),
]
L2 = [
  ("Aya", "Tom, look at this leaflet. There will be an online meeting with students in Guatemala."),
  ("Tom", "Sounds fun! When is it?"),
  ("Aya", "On January 6 and 8. I want to join it on （　①　）, January 8."),
  ("Tom", "Why that day?"),
  ("Aya", "On that day, we can introduce Japanese culture. I want to show them New Year's food."),
  ("Tom", "That's nice. And what time does it start?"),
  ("Aya", "At ten in the morning in Japan. But in Guatemala, it's seven in the evening on the day （　②　）."),
  ("Tom", "Oh, there is a big time difference."),
  ("Aya", "Yes. We have to call the center by December 26. Let's call today."),
  ("Tom", "OK. It's free, right?"),
  ("Aya", "Yes. But only twenty students can join, so we should hurry."),
]
L2_NOTE = "leaflet ちらし　online meeting オンライン交流会　introduce 〜をしょうかいする　time difference 時差　hurry 急ぐ"

L3 = [
  ("Sam", "Hi, Mei. What are you doing?"),
  ("Mei", "Hi, Sam. I'm practicing my speech for the online meeting with students in Guatemala.　［　ⓐ　］"),
  ("Sam", "Sure. Go ahead."),
  ("Mei", "\"Nice to meet you. My name is Mei. I'm on the tennis team. In Japan, we clean our classroom every day.\""),
  ("Sam", "Good speech!"),
  ("Mei", "Thank you. But I'm nervous. When I talk in English, I sometimes don't know what to say."),
  ("Sam", "［　Ａ　］ You can say \"Well ...\" or \"Let me see ....\" {That} gives you time to think."),
  ("Mei", "I see. I'll use them."),
  ("Sam", "And in my country, students don't clean their classrooms. School staff do it."),
  ("Mei", "Really?　［　Ｂ　］"),
  ("Sam", "So students in Guatemala may be surprised, too. You should tell them the reason."),
  ("Mei", "OK. We clean our classroom because we use it every day. I'll add that to my speech."),
  ("Sam", "Great."),
]
L3_NOTE = "Go ahead. どうぞ。　nervous 緊張して　school staff 学校の職員　surprised おどろいた　reason 理由　add 〜を加える"
L3_BANK = ["I didn't know that.", "Long time no see.", "Don't worry.", "Have a nice day.", "I don't think so."]

STORY = [
  "I'm Riku. I live in Minato Town with my father, mother, and little sister. I'm in the brass band at school. We practice on Mondays, Wednesdays, and Fridays. I like music. My mother works at a library. My father is a cook at a restaurant. ［ア］ My grandmother lives near my house. Her name is Kazuko, and she is seventy. She teaches calligraphy to children at the community center. I'm one of them. She is very kind, but sometimes strict when I write. I like her very much.",
  "One Sunday afternoon, Kazuko said to me, \"There will be a New Year calligraphy event at the community center next Saturday. Some people from other countries will join it.\" ［イ］ \"Will you help me?\" I said, \"Do you think I can do it?\" She said, \"Yes, I do. It will be a good chance for you because you are studying English.\" I said, \"OK. I'll try.\"",
  "The next Saturday, I went to the community center with Kazuko. Many people came. Some of them were from other countries. ［ウ］ I was nervous, but I tried to speak to them in English. They asked me many questions. For example, \"How do you hold this brush?\" and \"What does this kanji mean?\" I learned a lot about calligraphy from Kazuko, so I could answer the people from other countries. I was very glad about {that}.",
  "After the event, I talked with Kazuko. She said, \"You helped many people today. Thank you. Did you have a good time?\" I said, \"Yes. When I talked with people, my knowledge about calligraphy helped me. I want to learn more about it. I also want to tell people about Japanese culture in English.\" She smiled and said, \"You did a great job.\"",
]
STORY_NOTE = "brass band 吹奏楽部　cook 料理人　calligraphy 書道　community center 公民館　strict きびしい　event 行事　chance 機会　nervous 緊張して　for example 例えば　hold 〜を持つ　brush ふで　mean 〜を意味する　glad うれしい　knowledge 知識"

# 並べかえ：(問題の文 ※［］の位置は {} ・語群 ・答えの全文)
L4_1 = ("{ } in Guatemala now?", ["it", "What", "is", "time"], "What time is it in Guatemala now?")
L4_2 = ("{ }", ["for", "to", "important", "a rest", "it", "us", "is", "take"], "It is important for us to take a rest.")
L3_1 = ("{ }", ["listen to", "my speech", "Will", "you"], "Will you listen to my speech?")
L3_4 = ("Because she { }.", ["every", "uses", "day", "it"], "Because she uses it every day.")
X = [
  ("A: What are you going to do this weekend?", "B: I { } a piano lesson.", ["going", "take", "am", "to"], "I am going to take a piano lesson."),
  ("A: Are you free now?", "B: No. I have { }.", ["to", "things", "study", "a lot of"], "I have a lot of things to study."),
  ("A: Do { } a speech?", "B: Yes, you do.", ["to", "give", "I", "have"], "Do I have to give a speech?"),
  ("A: Where is your sister?", "B: She { }.", ["a walk", "with our dog", "is", "taking"], "She is taking a walk with our dog."),
]
Y = [
  ("A: How long did your homework take?", "B: The homework { }.", ["an hour", "me", "about", "took"], "The homework took me about an hour."),
  ("A: Did you like Ken's letter?", "B: Yes. The letter { }.", ["happy", "me", "very", "made"], "The letter made me very happy."),
  ("A: { } you to give a speech?", "B: Yes. I'm always nervous.", ["for", "hard", "is", "it"], "Is it hard for you to give a speech?"),
  ("A: What { } her?", "B: A book about cats.", ["give", "going", "you", "to", "are"], "What are you going to give her?"),
]
L7 = [
  ("Carlos", "Yui, what kind of music do you like?"),
  ("Yui", "I like J-pop. I'm a big （　①　） of Aimi. She is a popular singer in Japan. How （　②　） you?"),
  ("Carlos", "I like Latin music. I play the marimba."),
  ("Yui", "Sorry, I didn't hear that. （　③　） did you say?"),
  ("Carlos", "I said, \"I play the marimba.\" It's a famous instrument in Guatemala."),
  ("Yui", "Oh, really? I want to listen to it someday."),
  ("Carlos", "Sure. Oh, I have to go now. It was nice （　④　） with you."),
  ("Yui", "Me too. See you again!"),
]
L7_NOTE = "Latin music ラテン音楽　marimba マリンバ　instrument 楽器"

# ---------------------------------------------------------------- 答え ----
KEY = [
  (1, "リスニング", 24, [
    ("(1)①", "イ", 2), ("(1)②", "ウ", 2), ("(1)③", "イ", 2),
    ("(2)①", "ウ", 3), ("(2)②", "イ", 3), ("(2)③", "ア", 3), ("(2)④", "ウ", 3),
    ("(3)①", "ウ", 3), ("(3)②", "イ", 3)]),
  (2, "対話とちらし", 13, [("(1)①", "Friday", 3), ("(1)②", "before", 3), ("(2)", "文化", 3), ("(3)", "イ", 4)]),
  (3, "対話", 17, [("(1)", L3_1[2], 4), ("(2)", "イ", 4), ("(3)Ａ", "ウ", 3), ("(3)Ｂ", "ア", 3), ("(4)", L3_4[2], 3)]),
  (4, "並べかえ", 10, [("(1)", L4_1[2], 4), ("(2)", L4_2[2], 6)]),
  (5, "長文", 16, [("(1)", "イ", 3), ("(2)", "ア", 4), ("(3)①", "ウ", 3), ("(3)②", "イ", 3), ("(4)", "ウ", 3)]),
  (6, "並べかえ", 12, [("X(%d)" % (i + 1), x[3], 3) for i, x in enumerate(X)] + [("Y(%d)" % (i + 1), y[3], 3) for i, y in enumerate(Y)]),
  (7, "対話の1語", 8, [("①", "fan", 2), ("②", "about", 2), ("③", "What", 2), ("④", "talking（speaking・chatting も正解）", 2)]),
]

# ------------------------------------------------------------- 検査 ----
def norm(s): return re.sub(r"[.,!?\"“”]", "", s.lower()).replace("’", "'").split()

def check():
    total = 0
    for no, _, _, items in KEY:
        for lab, _, _ in items: assert (no, lab) in EXPLAIN, (no, lab)
    for no, _, pt, items in KEY:
        s = sum(i[2] for i in items if not i[0].startswith("Y"))
        assert s == pt, (no, s, pt); total += pt
    assert total == 100, total
    assert sum(i[2] for i in KEY[5][3] if i[0].startswith("Y")) == 12
    for stem, toks, ans in [L4_1, L4_2, L3_1, L3_4] + [(x[1], x[2], x[3]) for x in X] + [(y[0], y[2], y[3]) for y in Y]:
        a = norm(ans)
        pos = []
        for t in toks:      # 語群の語が答えにある・答えの順で3つ以上つづかない
            tw = norm(t)
            idx = next((i for i in range(len(a)) if a[i:i + len(tw)] == tw and i not in pos), -1)
            assert idx >= 0, ("語群の語が答えに無い", t, ans); pos.append(idx)
        rank = [sorted(pos).index(p) for p in pos]
        run = best = 1
        for j in range(1, len(rank)):
            run = run + 1 if rank[j] == rank[j - 1] + 1 else 1; best = max(best, run)
        assert best < min(3, len(toks)) or len(toks) < 3, ("語群が答えの順", toks, ans)
        assert rank[0] != 0, ("語群の先頭が答えの先頭", toks, ans)
    # 正解の位置がかたよらない
    ch = [v[2] for v in L1["p2"] + L1["p3"]]
    assert len(set(ch)) >= 3, ch

# ------------------------------------------------------------- 書く道具 ----
def P(doc_or_cell, text="", size=10.5, bold=False, align=None, before=0, after=1.5, indent=0, line=1.12):
    p = doc_or_cell.add_paragraph()
    f = p.paragraph_format; f.space_before = Pt(before); f.space_after = Pt(after); f.line_spacing = line
    if indent: f.left_indent = Mm(indent)
    if align == "c": p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if align == "r": p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    if text: add(p, text, size, bold)
    return p

def SP(doc, after=2, h=3):
    """すき間だけの段落（空の段落は文字の高さぶん空くので、行の高さを小さく決める）"""
    p = doc.add_paragraph(); f = p.paragraph_format
    f.space_before = Pt(0); f.space_after = Pt(after); f.line_spacing_rule = WD_LINE_SPACING.EXACTLY; f.line_spacing = Pt(h)
    return p

def add(p, text, size=10.5, bold=False):
    """{語} は下線（指示語の下線部）"""
    for k, part in enumerate(re.split(r"\{([^}]*)\}", text)):
        if not part: continue
        r = p.add_run(part); font(r, size, bold)
        if k % 2: r.font.underline = True
    return p

def heading(doc, no, text, before=6):
    t = doc.add_table(rows=1, cols=2); widths(t, [12, W - 12]); cell_margins(t, 20, 20, 60, 60)
    a, b = t.rows[0].cells
    shade(a, "333333"); vcenter(a); vcenter(b)
    pa = a.paragraphs[0]; pa.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = pa.add_run(str(no)); font(r, 13, True, (255, 255, 255))
    pb = b.paragraphs[0]; add(pb, text, 10.5)
    t.rows[0].cells[0]._tc.getparent()  # noqa
    SP(doc, 2)
    return t

def box(doc, lines, w=W, size=9.5, pad=80):
    t = doc.add_table(rows=1, cols=1); widths(t, [w]); cell_borders(t, "333333", 8); cell_margins(t, pad, pad, 120, 120)
    c = t.rows[0].cells[0]; first = True
    for text, bold in lines:
        p = c.paragraphs[0] if first else c.add_paragraph(); first = False
        p.paragraph_format.space_after = Pt(1); p.paragraph_format.line_spacing = 1.1
        add(p, text, size, bold)
    SP(doc, 2)
    return t

def grid(doc, rows, colw, size=9.5, head=True):
    t = doc.add_table(rows=len(rows), cols=len(rows[0])); widths(t, colw); cell_borders(t, "333333", 6); cell_margins(t, 30, 30, 70, 70)
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            c = t.rows[i].cells[j]; p = c.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            add(p, v, size, head and i == 0)
            if head and i == 0: shade(c, "E6E6E6")
    SP(doc, 2)

def talk(doc, lines, size=10.5, who_w=14):
    line = 1.05 if size < 10.5 else 1.12
    t = doc.add_table(rows=len(lines), cols=2); widths(t, [who_w, W - who_w]); cell_margins(t, 0, 0, 0, 40)
    for i, (who, s) in enumerate(lines):
        a, b = t.rows[i].cells
        add(a.paragraphs[0], who + ":", size); add(b.paragraphs[0], s, size)
        for c in (a, b): c.paragraphs[0].paragraph_format.space_after = Pt(1.5); c.paragraphs[0].paragraph_format.line_spacing = line
    SP(doc, 1)

def note(doc, text):
    P(doc, "[注]　" + text, 9, after=4, line=1.1)

def q(doc, label, text, after=1):
    p = P(doc, "", after=after); f = p.paragraph_format
    f.left_indent = Mm(12); f.first_line_indent = Mm(-12)
    add(p, label + "\t" + text, 10.5)
    f.tab_stops.add_tab_stop(Mm(12))
    return p

def choices(doc, items, cols=1, indent=12, size=10.5, gap=5):
    marks = [KANA[i] + "　" + s for i, s in enumerate(items)]
    if cols == 1:
        for m in marks: P(doc, m, size, indent=indent, after=0.5)
    else:
        for i in range(0, len(marks), cols):
            p = P(doc, "", indent=indent, after=0.5)
            for k, m in enumerate(marks[i:i + cols]):
                if k: p.add_run("\t")
                add(p, m, size)
            for k in range(1, cols): p.paragraph_format.tab_stops.add_tab_stop(Mm(indent + (W - indent) / cols * k))
    SP(doc, gap)

def wo(toks): return "［ " + " / ".join(toks) + " ］"

def page_break(doc):
    """次のページから始める。改ページの文字を入れた段落だと、前のページが下までつまっているとき
    その段落だけが次のページに押し出されて白紙のページができるので、「段落の前で改ページ」の小さな段落にする。"""
    p = SP(doc, 0, h=1); p.paragraph_format.page_break_before = True

def name_line(doc, title, sub=None):
    t = doc.add_table(rows=1, cols=2); widths(t, [100, W - 100]); cell_margins(t, 0, 0, 0, 0)
    a, b = t.rows[0].cells
    add(a.paragraphs[0], title, 15, True)
    pb = b.paragraphs[0]; pb.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    add(pb, "2年　　組　　番　名前　　　　　　　　　　　", 10.5)
    if sub: P(doc, sub, 9.5, after=3)
    else: SP(doc, 3)

# ------------------------------------------------------------- 問題のページ ----
def cover(doc):
    """表紙：タイトルと名前の欄だけ"""
    SP(doc, 0, h=150)
    P(doc, TITLE, 26, True, align="c", after=0)
    SP(doc, 0, h=COVER_GAP)          # 名前の欄を表紙の下のほうへ（先生指示 2026-12-18）
    t = doc.add_table(rows=1, cols=7); widths(t, [16, 16, 16, 16, 16, 22, 70]); cell_borders(t, "333333", 8); cell_margins(t, 0, 0, 60, 60)
    for j, v in enumerate(["2年", "", "組", "", "番", "名前", ""]):
        c = t.rows[0].cells[j]; vcenter(c); pp = c.paragraphs[0]; pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if v: add(pp, v, 13); shade(c, "EEEEEE")
    trPr = t.rows[0]._tr.get_or_add_trPr(); hh = OxmlElement("w:trHeight")
    hh.set(qn("w:val"), str(int(16 * 56.7))); hh.set(qn("w:hRule"), "exact"); trPr.append(hh)

def problems(doc):
    p = P(doc, "答えはすべて解答用紙に書きなさい。（100点）", 9.5, after=3)
    p.paragraph_format.page_break_before = True    # 表紙のあとは改ページ（改ページだけの段落を置くと、表紙の下につめた欄が押されて白紙ができる）

    heading(doc, 1, "放送を聞いて、(1)〜(3)の問いに答えなさい。")
    P(doc, "(1)　絵や表の内容に合う英文を、ア〜ウから1つずつ選びなさい。英文は2回読まれます。", after=3)
    # ①②の絵（説明の文）を横にならべる。③は表
    t = doc.add_table(rows=1, cols=3); widths(t, [W / 2 - 2, 4, W / 2 - 2]); cell_margins(t, 60, 60, 100, 100)
    for j, k in ((0, 0), (2, 1)):
        c = t.rows[0].cells[j]; add(c.paragraphs[0], "①②"[k] + "　" + L1["p1"][k][0], 10)
        tcPr = c._tc.get_or_add_tcPr(); bd = OxmlElement("w:tcBorders")
        for e in ("top", "left", "bottom", "right"):
            x = OxmlElement("w:" + e); x.set(qn("w:val"), "single"); x.set(qn("w:sz"), "8"); x.set(qn("w:color"), "333333"); bd.append(x)
        tcPr.append(bd)
    SP(doc, 2)
    P(doc, "③　表：冬休みにしたこと", indent=4, after=1)
    grid(doc, L1["p1_table"], [30, 45, 45])
    P(doc, "(2)　ユイとグアテマラの中学生カルロス(Carlos)が、オンラインで話しています。その対話を聞き、そのあとの①〜④の質問の答えとして最も適切なものを、ア〜エから1つずつ選びなさい。対話と質問は2回読まれます。", after=3)
    for i, (qq, ch, _) in enumerate(L1["p2"]):
        P(doc, "①②③④"[i], indent=4, after=0)
        choices(doc, ch, cols=2, indent=10, gap=3)
    P(doc, "(3)　①の絵と②の表を見て、放送される質問の答えとして最も適切なものを、ア〜エから1つずつ選びなさい。質問は2回ずつ読まれます。", after=3)
    box(doc, [(L1["p3_pic"], False)], w=W - 12)
    P(doc, "②の表", indent=4, after=1)
    grid(doc, L1["p3_table"], [56, 36, 46])
    for i, (qq, ch, _) in enumerate(L1["p3"]):
        P(doc, "①②"[i], indent=4, after=0.5)
        choices(doc, ch, cols=4, indent=10)
    page_break(doc)

    heading(doc, 2, "次は、中学生のアヤと留学生のトム(Tom)の対話文です。次のちらし(leaflet)を参考にしながら、よく読んで、あとの(1)〜(3)の問いに答えなさい。")
    box(doc, FLYER)
    talk(doc, L2)
    note(doc, L2_NOTE)
    q(doc, "(1)", "①、②の（　）内にあてはまる最も適切な英語を、それぞれ1語で書きなさい。")
    q(doc, "(2)", "ちらしの中の（　ⓐ　）にあてはまる最も適切な日本語を書きなさい。")
    q(doc, "(3)", "アヤが交流会でしようと考えていることとして最も適切なものを、ア〜エから1つ選びなさい。")
    choices(doc, ["1月6日に、好きな音楽をしょうかいする。", "1月8日に、正月の料理をしょうかいする。",
                  "1月8日に、グアテマラの料理を作る。", "12月26日に、センターで自己紹介をする。"], cols=2)
    page_break(doc)

    heading(doc, 3, "次は、中学生のメイと留学生のサム(Sam)の対話文です。よく読んで、あとの(1)〜(4)の問いに答えなさい。")
    talk(doc, L3, size=10)
    note(doc, L3_NOTE)
    q(doc, "(1)", "［　ⓐ　］にあてはまる文になるように、次の語（句）を正しく並べなさい。文の最初にくる語は大文字で示しています。")
    P(doc, wo(L3_1[1]), indent=12, after=3)
    q(doc, "(2)", "下線部 That が指す内容として最も適切なものを、ア〜エから1つ選びなさい。")
    choices(doc, ["英語で話すとき、何を言えばいいか分からなくなること", "\"Well ...\" や \"Let me see ....\" と言うこと",
                  "日本では毎日、教室をそうじしていると話すこと", "スピーチの練習を、サムに聞いてもらうこと"])
    q(doc, "(3)", "［　Ａ　］、［　Ｂ　］にあてはまる最も適切な文を、ア〜オから1つずつ選びなさい。")
    choices(doc, L3_BANK, cols=3)
    q(doc, "(4)", "対話文の内容について、次の質問の答えになるように、（　）内に入る語を正しく並べなさい。")
    P(doc, "Why does Mei clean her classroom?", indent=12, after=0.5)
    P(doc, "Because she （　　　　　　　　　　）.　　" + wo(L3_4[1]), indent=12, after=5)

    heading(doc, 4, "次の(1)、(2)の問いに答えなさい。")
    P(doc, "(1)　次の絵は、日本にいるユイが、オンラインでグアテマラのカルロスに質問しているところです。ユイはどのような質問をしましたか。（　）に入る語を正しい順に並べ、英文を完成させなさい。文の最初にくる語は大文字で示しています。", after=2)
    box(doc, [("絵：ユイ「（　　　　　　　　） in Guatemala now?」　→　カルロス（うしろの時計は午後8時）「It's eight in the evening.」", False)], w=W - 12)
    P(doc, wo(L4_1[1]), indent=12, after=3)
    P(doc, "(2)　次の語を正しく並べて、「わたしたちにとって、休けいをとることは大切です。」という意味の英文を完成させなさい。文の最初にくる語も小文字で示しています。", after=2)
    P(doc, wo(L4_2[1]), indent=12, after=2)
    page_break(doc)

    heading(doc, 5, "次は、中学生のリクが書いた英文です。よく読んで、あとの(1)〜(4)の問いに答えなさい。")
    for para in STORY:
        p = P(doc, "", after=1.5, line=1.12); p.paragraph_format.first_line_indent = Mm(4); add(p, para, 10)
    note(doc, STORY_NOTE)
    q(doc, "(1)", "次の英文は、本文の ［ア］〜［ウ］ のどこに入りますか。最も適切なものを1つ選びなさい。")
    P(doc, "She can't speak English, so she needs some help.", indent=12, after=3)
    q(doc, "(2)", "下線部 that が指す内容として最も適切なものを、ア〜エから1つ選びなさい。")
    choices(doc, ["祖母から書道を学んでいたので、外国の人たちの質問に答えられたこと",
                  "外国の人たちが、書道についてたくさん質問してくれたこと",
                  "緊張したけれど、外国の人たちに英語で話しかけられたこと",
                  "祖母といっしょに、公民館の行事を手伝えたこと"])
    q(doc, "(3)", "次の①、②の質問の答えとして最も適切なものを、ア〜エから1つずつ選びなさい。")
    P(doc, "①　Where was the New Year calligraphy event?", indent=6, after=0.5)
    choices(doc, ["At Riku's school.", "At the library.", "At the community center.", "At the restaurant."], cols=2)
    P(doc, "②　What does Riku want to do after the event?", indent=6, after=0.5)
    choices(doc, ["He wants to teach calligraphy to children.", "He wants to tell people about Japanese culture in English.",
                  "He wants to play music with people from other countries.", "He wants to work at a restaurant like his father."])
    q(doc, "(4)", "本文の内容に合うものを、ア〜エから1つ選びなさい。")
    choices(doc, ["Riku practices in the brass band every day.", "Kazuko is never strict when she teaches calligraphy.",
                  "Kazuko thought that the event was a good chance for Riku.",
                  "The people from other countries asked a lot of questions about Riku's family."])
    page_break(doc)

    heading(doc, 6, "X・Yコースのどちらかを選んで答えなさい。［　］内の語（句）を正しく並べかえ、英文を完成させなさい。文の最初にくる語も小文字で示しています。")
    for name, rows in (("Xコース", X), ("Yコース", Y)):
        P(doc, "＜" + name + "＞", 10.5, True, after=2)
        for i, r in enumerate(rows):
            a_line, b_line, toks = r[0], r[1], r[2]
            a_line = a_line.replace("{ }", wo(toks)); b_line = b_line.replace("{ }", wo(toks))
            q(doc, "(%d)" % (i + 1), a_line, after=0.5)
            P(doc, b_line, indent=12, after=3)
        SP(doc, 3)

    heading(doc, 7, "次の対話文が成り立つように、①〜④の（　）内にあてはまる最も適切な英語を、それぞれ1語ずつ書きなさい。")
    talk(doc, L7)
    note(doc, L7_NOTE)

# ------------------------------------------------------------- 解答用紙 ----
def answer_sheet(doc):
    name_line(doc, TITLE + "　解答用紙")
    R = W - 10
    def block(no, rows, h=10.5):
        """1つの大問＝1つの表。左はしに番号、右に（見出しの行＋答えの行）を rows の数だけ。rows: [[(ラベル, 幅mm)], …]
        行ごとに区切りの位置がちがうので、区切りをぜんぶ集めた細かい列を作り、セルを横につなげる。"""
        cuts = set([0.0])
        for cells in rows:
            x = 0.0
            for _, w in cells: x = round(x + w, 1); cuts.add(x)
        cuts = sorted(cuts); gw = [round(cuts[i + 1] - cuts[i], 1) for i in range(len(cuts) - 1)]
        t = doc.add_table(rows=2 * len(rows), cols=1 + len(gw)); widths(t, [10] + gw)
        cell_borders(t, "333333", 6); cell_margins(t, 0, 0, 50, 50)
        for k, cells in enumerate(rows):
            x = 0.0
            for lab, w in cells:
                i0 = cuts.index(round(x, 1)); x = round(x + w, 1); i1 = cuts.index(x)
                top = t.cell(2 * k, 1 + i0); bot = t.cell(2 * k + 1, 1 + i0)
                if i1 - 1 > i0:
                    top = top.merge(t.cell(2 * k, i1)); bot = bot.merge(t.cell(2 * k + 1, i1))
                shade(top, "EEEEEE"); pp = top.paragraphs[0]; pp.alignment = WD_ALIGN_PARAGRAPH.CENTER; add(pp, lab, 8.5)
            trPr = t.rows[2 * k + 1]._tr.get_or_add_trPr(); hh = OxmlElement("w:trHeight")
            hh.set(qn("w:val"), str(int(h * 56.7))); hh.set(qn("w:hRule"), "exact"); trPr.append(hh)
        a = t.cell(0, 0).merge(t.cell(2 * len(rows) - 1, 0)); shade(a, "333333"); vcenter(a)
        pa = a.paragraphs[0]; pa.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = pa.add_run(str(no)); font(r, 12, True, (255, 255, 255))
        SP(doc, 2.5)
    block(1, [[(l, R / 9) for l in ["(1)①", "(1)②", "(1)③", "(2)①", "(2)②", "(2)③", "(2)④", "(3)①", "(3)②"]]])
    block(2, [[("(1)①", 52), ("(1)②", 52), ("(2)", 42), ("(3)", R - 146)]])
    block(3, [[("(1)　［　ⓐ　］", R)], [("(2)", 22), ("(3)Ａ", 22), ("(3)Ｂ", 22), ("(4)　Because she", R - 66)]])
    block(4, [[("(1)", R)], [("(2)", R)]])
    block(5, [[(l, R / 5) for l in ["(1)", "(2)", "(3)①", "(3)②", "(4)"]]])
    P(doc, "大問6は、選んだコースを〇でかこみなさい。　　X コース　・　Y コース", 10.5, after=2)
    block(6, [[("(%d)" % (k + 1), R)] for k in range(4)], h=9.5)
    block(7, [[(l, R / 4) for l in ["①", "②", "③", "④"]]])
    pr = P(doc, "", align="r", before=2); add(pr, "得点　　　　　／100", 12, True)

# ------------------------------------------------------------- 解答・解説と放送文 ----
# 解説は KEY と同じラベルで引く（解答のページも生徒に配るので、生徒に向けて書く）
EXPLAIN = {
  (1, "(1)①"): "「手紙を書いている」は writing a letter。時計は8時30分＝eight thirty。アは reading（読んでいる）、ウは thirteen（13分）なのでちがう。",
  (1, "(1)②"): "公園で犬の写真を撮っている＝taking pictures of his dog in the park。アは家で犬を洗っている、イは犬にえさをあげている。",
  (1, "(1)③"): "表のユウは、26日に英語の勉強、27日に写真を撮った。アはエミが数学なのでちがう。ウは27日に手紙を書いたのはケン。",
  (1, "(2)①"): "カルロスが It's eight in the evening here in Guatemala. と言っている。Eleven in the morning は日本の時刻。",
  (1, "(2)②"): "ユイが I went to the mountains ... and took a lot of pictures of the snow. と答えている。",
  (1, "(2)③"): "カルロスの I want to see snow someday. から。",
  (1, "(2)④"): "ユイの最後のことば I'll write you a letter about it tomorrow. から。写真を送るのは「この通話のあと」。",
  (1, "(3)①"): "絵のケンはギターをひいていて、英語の勉強はしていない。Is ～ing? の質問には is / isn't で答える（does は使わない）。",
  (1, "(3)②"): "表の2回めは、日本の午前11時。7時・8時はグアテマラの時刻。",
  (2, "(1)①"): "ちらしに「1月8日（金）」とある。曜日は大文字で書きはじめる。",
  (2, "(1)②"): "グアテマラは「前の日」の午後7時。the day before＝前の日。",
  (2, "(2)"): "アヤの we can introduce Japanese culture（日本の文化をしょうかいできる）から。1月8日だけのプログラム。",
  (2, "(3)"): "アヤは1月8日に参加したいと言い、I want to show them New Year's food. と言っている。",
  (3, "(1)"): "Will you ～? は「～してくれますか」とたのむ言い方。サムが Sure. Go ahead. と答えているのがヒント。",
  (3, "(2)"): "That は、直前の \"Well ...\" や \"Let me see ....\" と言うことを指す。そう言えば考える時間ができる、という流れ。",
  (3, "(3)Ａ"): "Don't worry.（心配しないで）。緊張しているメイをはげますことば。",
  (3, "(3)Ｂ"): "I didn't know that.（知らなかった）。「生徒が教室をそうじしない」と聞いておどろいている。",
  (3, "(4)"): "メイの最後のことば We clean our classroom because we use it every day. から。主語が she なので uses。",
  (4, "(1)"): "時刻をたずねるときは What time is it? カルロスが It's eight in the evening. と時刻を答えている。",
  (4, "(2)"): "「（人）にとって…することは～だ」は It is ～ for（人）to …。",
  (5, "(1)"): "「祖母は英語が話せないので、手伝いが必要だ」という文。すぐあとに祖母の \"Will you help me?\" が続く［イ］が合う。",
  (5, "(2)"): "that は前の文「祖母から書道をたくさん学んでいたので、外国の人たちの質問に答えられた」を指す。",
  (5, "(3)①"): "2段落めの at the community center から。行事は公民館で行われた。",
  (5, "(3)②"): "4段落めの I also want to tell people about Japanese culture in English. から。アの「子どもに書道を教える」は祖母がしていること。",
  (5, "(4)"): "祖母が It will be a good chance for you と言っている。アは練習が月・水・金だけ、イは sometimes strict（ときどききびしい）、エは質問が書道についてなのでちがう。",
  (6, "X(1)"): "これからの予定は be going to ＋動詞の原形。",
  (6, "X(2)"): "things to study で「勉強するべきこと」。to ～ が前の名詞を説明する。",
  (6, "X(3)"): "have to の疑問文は Do で始める。答えも Yes, you do.",
  (6, "X(4)"): "「今～している」は is ＋ ～ing。take a walk＝散歩する。",
  (6, "Y(1)"): "take ＋（人）＋（時間）で「（人）に（時間）がかかる」。",
  (6, "Y(2)"): "make ＋（人）＋（ようすを表す語）で「（人）を～にする」。",
  (6, "Y(3)"): "It is ～ for（人）to … の疑問文は Is it で始める。",
  (6, "Y(4)"): "What ＋ be going to の疑問文。答えの A book about cats. が「あげるもの」。",
  (7, "①"): "be a big fan of ～で「～の大ファンだ」。",
  (7, "②"): "How about you?＝「あなたはどうですか」。",
  (7, "③"): "カルロスが I said, ... と言いなおしているので「何と言いましたか」＝What did you say?",
  (7, "④"): "It was nice talking with you.＝「お話しできてよかったです」。",
}

def key_page(doc):
    P(doc, TITLE + "　解答と解説", 15, True, after=4)
    colw = [12, 44, 6, W - 62]
    for no, title, pt, items in KEY:
        if no == 6: page_break(doc)     # 1ページめ＝大問1〜5、2ページめ＝大問6・7と放送文
        P(doc, "%d　%s（%d点）" % (no, title, pt), 10.5, True, after=1.5, before=0 if no == 6 else 3)
        if no == 6: P(doc, "XコースとYコースは、どちらか一方で12点。", 9, after=1.5)
        t = doc.add_table(rows=len(items) + 1, cols=4); widths(t, colw); cell_borders(t, "333333", 6); cell_margins(t, 0, 0, 50, 50)
        for j, h in enumerate(["問題", "答え", "点", "解説"]):
            c = t.rows[0].cells[j]; shade(c, "E6E6E6"); pp = c.paragraphs[0]; pp.alignment = WD_ALIGN_PARAGRAPH.CENTER; add(pp, h, 9, True)
        for i, (lab, a, p) in enumerate(items):
            cells = t.rows[i + 1].cells
            for j, (v, size, bold, al) in enumerate([(lab, 9, False, "c"), (a, 9.5, True, "l"), (str(p), 9, False, "c"),
                                                     (EXPLAIN[(no, lab)], 8.5, False, "l")]):
                c = cells[j]; vcenter(c); pp = c.paragraphs[0]
                if al == "c": pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
                add(pp, v, size, bold)
            cant = OxmlElement("w:cantSplit"); t.rows[i + 1]._tr.get_or_add_trPr().append(cant)   # 行の途中でページを分けない
        SP(doc, 1)
    P(doc, "放送文（大問1）", 10.5, True, after=1.5, before=6)
    P(doc, "(1)　（それぞれ2回読む）", 9.5, True, after=1)
    for i, (_, ch, _) in enumerate(L1["p1"]):
        for k, s in enumerate(ch): P(doc, ("①②③"[i] if k == 0 else "") + "\t" + KANA[k] + "　" + s, 9, indent=4, after=0, line=1.05).paragraph_format.tab_stops.add_tab_stop(Mm(10))
    P(doc, "(2)　（対話と質問を2回読む）", 9.5, True, after=1, before=4)
    talk(doc, L1["p2_script"], size=9, who_w=16)
    for i, (qq, _, _) in enumerate(L1["p2"]):
        P(doc, ("Questions:" if i == 0 else "") + "\t" + "①②③④"[i] + "　" + qq, 9, after=0, line=1.05).paragraph_format.tab_stops.add_tab_stop(Mm(20))
    P(doc, "(3)　（質問を2回ずつ読む）", 9.5, True, after=1, before=4)
    for i, (qq, _, _) in enumerate(L1["p3"]): P(doc, "①②"[i] + "　" + qq, 9, indent=4, after=0, line=1.05)


def new_doc(page_numbers=False):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.top_margin = Mm(10); sec.bottom_margin = Mm(12); sec.footer_distance = Mm(5)
    sec.left_margin = sec.right_margin = Mm(12)
    st = doc.styles["Normal"]; st.font.name = "Century"; st.font.size = Pt(10.5)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "游ゴシック")
    st.paragraph_format.space_after = Pt(0)
    if doc.paragraphs: doc.paragraphs[0]._element.getparent().remove(doc.paragraphs[0]._element)
    if page_numbers:   # 表紙には番号を出さない。2ページめから「- 2 -」
        sec.different_first_page_header_footer = True
        fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        def run(t=None, fld=None):
            r = fp.add_run(t or ""); font(r, 9)
            if fld:
                for kind, txt in (("begin", None), (None, fld), ("end", None)):
                    if kind:
                        e = OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"), kind); r._element.append(e)
                    else:
                        e = OxmlElement("w:instrText"); e.set(qn("xml:space"), "preserve"); e.text = txt; r._element.append(e)
        run("- "); run(fld=" PAGE "); run(" -")
    return doc

def exact_lines(doc, k=1.0):
    """行の高さを「固定値」にそろえる。倍数のままだと、Word では游ゴシックの行が LibreOffice より高く出て、
    1ページに入っていたものが次のページにあふれる（オモテウラ印刷のページがずれる）。固定値なら両方同じ高さになる。"""
    def paras():
        for p in doc.paragraphs: yield p
        for t in doc.tables:
            for row in t.rows:
                for c in row.cells:
                    for p in c.paragraphs: yield p
        for sec in doc.sections:
            for p in sec.footer.paragraphs: yield p
            for p in sec.first_page_footer.paragraphs: yield p
    seen = {}   # id → 要素。要素を持ちつづけないと id が使い回されて、まだ直していない段落を飛ばすことがある
    for p in paras():
        if id(p._p) in seen: continue
        seen[id(p._p)] = p._p; f = p.paragraph_format
        if f.line_spacing_rule == WD_LINE_SPACING.EXACTLY: continue
        size = max([r.font.size.pt for r in p.runs if r.font.size] or [10.5])
        mult = f.line_spacing if isinstance(f.line_spacing, float) else 1.12
        f.line_spacing_rule = WD_LINE_SPACING.EXACTLY; f.line_spacing = Pt(round(size * 1.25 * mult * k, 1))

def main(outdir):
    check()
    doc = new_doc(page_numbers=True); cover(doc); problems(doc)
    exact_lines(doc, LINE_K); out = os.path.join(outdir, "fuyu_test_c2.docx"); doc.save(out); print("wrote", out)
    doc = new_doc(); answer_sheet(doc)
    exact_lines(doc); out = os.path.join(outdir, "fuyu_test_c2_kaito.docx"); doc.save(out); print("wrote", out)
    doc = new_doc(); key_page(doc)
    exact_lines(doc, KOTAE_K); out = os.path.join(outdir, "fuyu_test_c2_kotae.docx"); doc.save(out); print("wrote", out)


if __name__ == "__main__":
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "mogi", "print", "docx"))
