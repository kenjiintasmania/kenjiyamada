# tools/make_warmup_docx.py ─ AI会話「ウォーミングアップ」の表現プリント（A4 両面1枚：オモテ＝あなうめ、ウラ＝なぞり書き）
# 使い方: python3 tools/make_warmup_docx.py 出力.docx      （要 python-docx）
#   同じ型のグアテマラ交流版は tools/make_guatemala_docx.py（main に題と表現をわたす）。
#   お題は AI会話のウォーミングアップと同じ1〜8（kaiwa/kaiwa.js の WARM と同じ順・同じ名前）。お題ごとに主な表現を5つ。
#   表現は WARM の目安の表現（先生のプリント「自由英会話～フリートークのテクニック～」mogi/print/docx/jiyu_eikaiwa.xls が土台）から選んだ。
#   答えが1つに決まらない箱（1語だけの文・感想のことば）には、頭文字を入れてある。
# 型：行の高さ 6.2mm 固定・下余白 2.5mm（Word でも1ページに収まる）。2026-12-14 先生が採用。
#   この型の3枚（ウォーミングアップ・グアテマラ交流・ディベート）にそろえ、前の「英会話とディベートの表現」（kaiwa_debate_nazori）は使わない。
#   右の列が「お題」で、5行ずつ縦につなぎ、太線で囲む（見出しの行を置かないぶん、表現を多く入れられる）。
# ウラの文面は「必要だと思うところのみ、なぞって練習しなさい。」の1行だけ（解答ページも生徒に配るので、作り手向けの注記は書かない）。
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.shared import RGBColor

# ---------- 部品（書体・箱・罫線・幅）。3枚（ウォーミングアップ・グアテマラ交流・ディベート）で共通 ----------
TR = "UD デジタル 教科書体 NK-R"      # なぞり字（手書きに近い形）
EN, JP = "Century", "游ゴシック"
B = "［　　　］"          # 1語ぶんの箱
TRACE_NOTE = "必要だと思うところのみ、なぞって練習しなさい。"

import re
HOLE = re.compile(r"\{([A-Za-z]?)\}")
def front_text(en):
    """オモテ：箱にする。{W} は頭文字つきの箱"""
    return HOLE.sub(lambda m: ("［" + m.group(1) + "　　］") if m.group(1) else B, en)
def fill(en, ans):
    """ウラ：箱に答えを入れた全文を (文字, 答えの語か) の列で返す"""
    words, out, k, pos = ans.split(), [], 0, 0
    for m in HOLE.finditer(en):
        if m.start() > pos: out.append((en[pos:m.start()], False))
        out.append((words[k], True)); k += 1; pos = m.end()
    if pos < len(en): out.append((en[pos:], False))
    assert k == len(words), (en, ans)
    return out

def font(run, size, bold=False, color=None):
    run.font.size = Pt(size); run.bold = bold
    run.font.name = EN
    rpr = run._element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for k in ("w:ascii", "w:hAnsi"): rf.set(qn(k), EN)
    rf.set(qn("w:eastAsia"), JP)
    if color: run.font.color.rgb = RGBColor(*color)

def tfont(run, size, color, underline=False):
    """なぞり字：手書きに近い書体・うすい色"""
    run.font.size = Pt(size); run.font.name = TR; run.font.underline = underline
    rpr = run._element.get_or_add_rPr(); rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for k in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"): rf.set(qn(k), TR)
    run.font.color.rgb = RGBColor(*color)

def cell_borders(table, color="808080", size=4):
    tblPr = table._tbl.tblPr
    b = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement(f"w:{edge}"); e.set(qn("w:val"), "single"); e.set(qn("w:sz"), str(size)); e.set(qn("w:color"), color); b.append(e)
    tblPr.append(b)

def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr(); s = OxmlElement("w:shd")
    s.set(qn("w:val"), "clear"); s.set(qn("w:color"), "auto"); s.set(qn("w:fill"), hexcolor); tcPr.append(s)

def cell_margins(table, top=0, bottom=0, left=60, right=60):
    tblPr = table._tbl.tblPr; m = OxmlElement("w:tblCellMar")
    for k, v in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        e = OxmlElement(f"w:{k}"); e.set(qn("w:w"), str(v)); e.set(qn("w:type"), "dxa"); m.append(e)
    tblPr.append(m)

def widths(table, mm):
    """LibreOffice も Word も同じ幅で出るよう、tblW・固定レイアウト・tblGrid・各セル幅をそろえる"""
    table.autofit = False
    tbl = table._tbl; tblPr = tbl.tblPr
    tw = lambda v: str(int(round(v * 56.7)))          # mm → twip
    for tag in ("w:tblW", "w:tblLayout"):
        old = tblPr.find(qn(tag))
        if old is not None: tblPr.remove(old)
    tW = OxmlElement("w:tblW"); tW.set(qn("w:w"), tw(sum(mm))); tW.set(qn("w:type"), "dxa"); tblPr.append(tW)
    lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblPr.append(lay)
    for gc, w in zip(tbl.tblGrid.findall(qn("w:gridCol")), mm): gc.set(qn("w:w"), tw(w))
    for row in table.rows:
        for c, w in zip(row.cells, mm): c.width = Mm(w)

def vcenter(cell):
    tcPr = cell._tc.get_or_add_tcPr(); v = OxmlElement("w:vAlign"); v.set(qn("w:val"), "center"); tcPr.append(v)


TITLE = "ウォーミングアップの表現"

# お題ごとに (英文 ※箱は {} ・頭文字つきの箱は {W} , 意味, 答え)
TOPICS = [
    ("あいさつ", [
        ("How {} you?",                    "元気？",               "are"),
        ("How's it {}?",                   "調子はどう？",         "going"),
        ("What's {}?",                     "最近どう？",           "up"),
        ("Nice to {} you again.",          "また会えてうれしい",   "see"),
        ("Long {} no see.",                "ひさしぶり",           "time")]),
    ("言葉につまったとき", [
        ("{W} ...",                        "ええと…",              "Well"),
        ("Let me {} ...",                  "ええと、そうだなあ…",  "see"),
        ("Just a {}.",                     "ちょっと待って",       "minute"),
        ("I {} ...",                       "つまり…",              "mean"),
        ("You {} ...",                     "ほら（分かるでしょ）…", "know")]),
    ("あいづち・おどろき", [
        ("I {}.",                          "なるほど",             "see"),
        ("{S}.",                           "もちろん",             "Sure"),
        ("{R}?",                           "ほんとう？",           "Really"),
        ("Is that {}?",                    "そうなの？",           "so"),
        ("I didn't {} that.",              "それは知らなかった",   "know")]),
    ("賛成・反対", [
        ("I {}.",                          "賛成です",             "agree"),
        ("I think {} too.",                "わたしもそう思う",     "so"),
        ("That's {}.",                     "そのとおり",           "right"),
        ("I don't {} so.",                 "そうは思わない",       "think"),
        ("Why {}?",                        "なぜだめなの？",       "not")]),
    ("聞こえなかったとき", [
        ("{P}?",                           "もう一度言って？",     "Pardon"),
        ("What did you {}?",               "何て言ったの？",       "say"),
        ("I didn't {} that.",              "聞こえなかった",       "hear"),
        ("Please say it {}.",              "もう一度言ってください", "again"),
        ("Could you {} that?",             "もう一度言ってもらえますか", "repeat")]),
    ("よびかけ・\n話題を変える", [
        ("Come {}!",                       "ねえ、ほら！",         "on"),
        ("{W}!",                           "待って！",             "Wait"),
        ("{} to me!",                      "聞いて！",             "Listen"),
        ("By the {}, ...",                 "ところで、…",          "way"),
        ("{} of sports, ...",              "スポーツといえば、…",  "Speaking")]),
    ("感想のことば", [
        ("It's {f}.",                      "楽しい",               "fun"),
        ("It's {i}.",                      "おもしろい（興味がわく）", "interesting"),
        ("That's {g}!",                    "すごい！",             "great"),
        ("It's {d}.",                      "むずかしい",           "difficult"),
        ("Not too {}.",                    "悪くない",             "bad")]),
    ("終わりのあいさつ", [
        ("{} you.",                        "またね",               "See"),
        ("Have a nice {}.",                "よい一日を",           "day"),
        ("You {}.",                        "あなたもね",           "too"),
        ("I have to {} now.",              "もう行かなくちゃ",     "go"),
        ("Nice {} you.",                   "会えてよかった",       "meeting")]),
]

W = [8, 143, 37]
G = (0xA6, 0xA6, 0xA6)
ROW = 6.2


THICK = 16      # 太線（8分の1ポイント単位＝2pt）。お題ごとの5行を、この線で囲む


def edge(cell, sides, size=THICK, color="000000"):
    """セルの決まった辺だけを太線にする（tcBorders は表の罫線より優先される）"""
    tcPr = cell._tc.get_or_add_tcPr()
    b = tcPr.find(qn("w:tcBorders"))
    if b is None:
        b = OxmlElement("w:tcBorders"); tcPr.append(b)
    for side in sides:
        old = b.find(qn("w:" + side))
        if old is not None: b.remove(old)
        e = OxmlElement("w:" + side); e.set(qn("w:val"), "single"); e.set(qn("w:sz"), str(size)); e.set(qn("w:color"), color); b.append(e)


def sheet(doc, trace, topics=None):
    topics = topics or TOPICS
    """1ページぶんの表。trace=False はオモテ（箱）、True はウラ（うすい字の全文。答えの語は下線）。右の列はお題（5行ずつ縦につなぐ）"""
    n = sum(len(rows) for _, rows in topics)
    t = doc.add_table(rows=n, cols=3); cell_borders(t, "A0A0A0", 4); cell_margins(t, 0, 0, 70, 50)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    widths(t, W)
    ri, no = 0, 0
    for k, (topic, rows) in enumerate(topics):
        top = ri
        for en, ja, ans in rows:
            no += 1
            r = t.rows[ri]; ri += 1
            r.height = Mm(ROW); r.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
            c0, c1 = r.cells[0], r.cells[1]
            for c in (c0, c1): vcenter(c)
            p0 = c0.paragraphs[0]; p0.alignment = WD_ALIGN_PARAGRAPH.CENTER; font(p0.add_run(str(no)), 9)
            p1 = c1.paragraphs[0]
            if trace:
                for txt, is_ans in fill(en, ans): tfont(p1.add_run(txt), 12.5, G, underline=is_ans)
            else:
                font(p1.add_run(front_text(en)), 11)
            font(p1.add_run("　（" + ja + "）"), 8.5, color=(0x55, 0x55, 0x55))
        for j in range(top, ri):                          # お題の5行を太線で囲む（左・右・上・下）
            edge(t.cell(j, 0), ["left"]); edge(t.cell(j, 2), ["right"])
            for col in range(3):
                if j == top: edge(t.cell(j, col), ["top"])
                if j == ri - 1: edge(t.cell(j, col), ["bottom"])
        c = t.cell(top, 2).merge(t.cell(ri - 1, 2))      # お題：5行を縦につなぐ
        edge(c, ["top", "bottom", "right"])
        if k % 2 == 0: shade(c, "F0F0F0")
        vcenter(c)
        p = c.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        font(p.add_run(str(k + 1)), 13, True)
        for part in topic.split("\n"):                 # 長いお題は「・」のあとで改行してある
            q = c.add_paragraph(); q.alignment = WD_ALIGN_PARAGRAPH.CENTER
            font(q.add_run(part), 9, True)
    return t


def main(out, title=TITLE, topics=None):
    topics = topics or TOPICS
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.top_margin = Mm(9)
    sec.bottom_margin = Mm(2.5)          # Word は行が高く出るので、下余白はこれ（make_write_docx.py と同じ）
    sec.left_margin = sec.right_margin = Mm(11)
    st = doc.styles["Normal"]; st.font.name = EN; st.font.size = Pt(10)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), JP)
    st.paragraph_format.space_after = Pt(0); st.paragraph_format.space_before = Pt(0)

    # ---------- オモテ：あなうめ ----------
    p = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
    font(p.add_run(title), 15, True)
    font(p.add_run("　　　　　年　　組　　番　名前　　　　　　　　　　　"), 10.5)
    p.paragraph_format.space_after = Pt(2)
    q = doc.add_paragraph(); q.paragraph_format.space_after = Pt(4)
    font(q.add_run("［　　］に1語ずつ入れて、（　）の意味の英語にしよう。字が入っている［　］は、その字で始まる語。"), 9.5)
    sheet(doc, False, topics)

    # ---------- ウラ：なぞり書き ----------
    doc.add_page_break()
    p = doc.add_paragraph(); font(p.add_run("なぞり書き　" + title), 15, True); p.paragraph_format.space_after = Pt(2)
    q = doc.add_paragraph(); q.paragraph_format.space_after = Pt(4)
    font(q.add_run(TRACE_NOTE), 10.5, True)
    sheet(doc, True, topics)

    doc.save(out)
    print("saved", out, "rows", sum(len(r) for _, r in topics))


if __name__ == "__main__":
    main(sys.argv[1])
