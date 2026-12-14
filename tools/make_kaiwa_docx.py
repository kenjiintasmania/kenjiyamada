# tools/make_kaiwa_docx.py ─ 英会話とディベートの表現プリント（A4 両面1枚：オモテ＝あなうめ、ウラ＝なぞり書き）
# 使い方: python3 tools/make_kaiwa_docx.py 出力.docx      （要 python-docx）
#   書体・罫線・幅などの部品は tools/make_warmup_docx.py（ウォーミングアップ版）も使う。
#   上半分＝会話の定番・時間かせぎ・リアクション ／ 下半分＝ディベートの表現（I think that ～・I agree. など）。
#   表現は先生のプリント「自由英会話～フリートークのテクニック～」（mogi/print/docx/jiyu_eikaiwa.xls）と、
#   AI会話（kaiwa/）の例文音読・ウォーミングアップで使っているものにそろえてある。
# 型は tools/make_write_docx.py（同じ動詞で全文法）と同じ：行の高さ 6.2mm 固定・下余白 2.5mm（Word でも1ページに収まる）。
# ウラの文面は「必要だと思うところのみ、なぞって練習しなさい。」の1行だけ（解答ページも生徒に配るので、作り手向けの注記は書かない）。
import sys
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

TR = "UD デジタル 教科書体 NK-R"      # なぞり字（手書きに近い形）
EN, JP = "Century", "游ゴシック"
B = "［　　　］"          # 1語ぶんの箱
TITLE = "英会話とディベートの表現"
TRACE_NOTE = "必要だと思うところのみ、なぞって練習しなさい。"

# (英文 ※箱は {} ・頭文字つきの箱は {W} , 意味, 場面, 答え)
#   1語だけの文（Well ... など）は答えが1つに決まらないので、箱に頭文字を入れてある。
KAIWA = [
    ("How's it {}?",                                 "調子はどう？",               "あいさつ",       "going"),
    ("Nice to {} you again.",                        "また会えてうれしい",         "あいさつ",       "see"),
    ("Long {} no see.",                              "ひさしぶり",                 "あいさつ",       "time"),
    ("Let's {} about sports.",                       "〜について話そう",           "話題を出す",     "talk"),
    ("{} of sports, what sport do you like?",        "〜といえば",                 "話題を出す",     "Speaking"),
    ("How {} you?",                                  "あなたはどう？",             "相手にふる",     "about"),
    ("{W} ...",                                      "ええと…",                    "時間かせぎ",     "Well"),
    ("Let me {} ...",                                "ええと、そうだなあ…",        "時間かせぎ",     "see"),
    ("Just a {}.",                                   "ちょっと待って",             "時間かせぎ",     "minute"),
    ("I {} ...",                                     "つまり…",                    "時間かせぎ",     "mean"),
    ("You {} ...",                                   "ほら（分かるでしょ）…",      "時間かせぎ",     "know"),
    ("I {}.",                                        "なるほど",                   "あいづち",       "see"),
    ("{R}?",                                         "ほんとう？",                 "おどろき",       "Really"),
    ("Is {} so?",                                    "そうなの？",                 "おどろき",       "that"),
    ("I didn't {} that.",                            "それは知らなかった",         "おどろき",       "know"),
    ("Please {} it again.",                          "もう一度言ってください",     "聞き返す",       "say"),
    ("I have to {} now.",                            "もう行かなくちゃ",           "終わりのあいさつ", "go"),
    ("Have a nice {}.",                              "よい一日を",                 "終わりのあいさつ", "day"),
]
DEBATE = [
    ("I {} that we need school uniforms.",           "〜だと思う",                 "主張",           "think"),
    ("In my {}, we need school uniforms.",           "私の意見では",               "主張",           "opinion"),
    ("I have two {}.",                               "理由が2つあります",          "理由",           "reasons"),
    ("{}, we can save money.",                       "1つ目に",                    "理由",           "First"),
    ("{}, we can save time.",                        "2つ目に",                    "理由",           "Second"),
    ("For {}, I can get ready in five minutes.",     "たとえば",                   "例",             "example"),
    ("We need homework {} it is useful.",            "なぜなら",                   "理由",           "because"),
    ("I {} with you.",                               "あなたに賛成です",           "賛成",           "agree"),
    ("I think {} too.",                              "私もそう思う",               "賛成",           "so"),
    ("That's {}.",                                   "そのとおり",                 "賛成",           "right"),
    ("Me {}.",                                       "私も",                       "賛成",           "too"),
    ("I {} {}.",                                     "賛成しません",               "反対",           "don't agree"),
    ("You {} that we need homework.",                "あなたは〜と言いました",     "反論",           "said"),
    ("I see your {}, but I think differently.",      "言いたいことは分かるけれど", "反論",           "point"),
    ("{} do you think so?",                          "なぜそう思うのですか",       "質問",           "Why"),
    ("{} do you think?",                             "どう思いますか",             "質問",           "What"),
    ("{} {}?",                                       "なぜちがうの？",             "質問",           "Why not"),
    ("Thank you for {}.",                            "聞いてくれてありがとう",     "しめ",           "listening"),
]
PARTS = [("会話　定番の言い方・時間かせぎ・リアクション", KAIWA), ("ディベート　主張・賛成と反対・反論", DEBATE)]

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

def main(OUT):
    global doc
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.top_margin = Mm(9)
    sec.bottom_margin = Mm(2.5)          # Word は行が高く出るので、下余白はこれ（make_write_docx.py と同じ）
    sec.left_margin = sec.right_margin = Mm(11)
    st = doc.styles["Normal"]; st.font.name = EN; st.font.size = Pt(10)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), JP)
    st.paragraph_format.space_after = Pt(0); st.paragraph_format.space_before = Pt(0)

    W = [8, 141, 39]
    G = (0xA6, 0xA6, 0xA6)
    def sheet(trace):
        """1ページぶんの表。trace=False はオモテ（箱）、True はウラ（うすい字の全文。答えの語は下線）"""
        n = sum(len(rows) for _, rows in PARTS)
        t = doc.add_table(rows=len(PARTS) + n, cols=3); cell_borders(t, "A0A0A0", 4); cell_margins(t, 0, 0, 70, 50)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        widths(t, W)                      # 先に幅を決めてから、見出しの行をつなげる
        ri, no = 0, 0
        for head, rows in PARTS:
            r = t.rows[ri]; ri += 1
            r.height = Mm(6.2); r.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
            c = r.cells[0].merge(r.cells[2]); shade(c, "E4E4E4"); vcenter(c)
            font(c.paragraphs[0].add_run(head), 10, True)
            font(c.paragraphs[0].add_run("　　（　）は意味。右は使う場面。" if not trace else "　　下線＝答えの語"), 8.5, color=(0x55, 0x55, 0x55))
            for en, ja, scene, ans in rows:
                no += 1
                r = t.rows[ri]; ri += 1
                r.height = Mm(6.2); r.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
                c0, c1, c2 = r.cells
                for c in (c0, c1, c2): vcenter(c)
                p0 = c0.paragraphs[0]; p0.alignment = WD_ALIGN_PARAGRAPH.CENTER; font(p0.add_run(str(no)), 9)
                p1 = c1.paragraphs[0]
                if trace:
                    for txt, is_ans in fill(en, ans): tfont(p1.add_run(txt), 12.5, G, underline=is_ans)
                else:
                    font(p1.add_run(front_text(en)), 11)
                font(p1.add_run("　（" + ja + "）"), 8.5, color=(0x55, 0x55, 0x55))
                font(c2.paragraphs[0].add_run(scene), 8.5)

    # ---------- オモテ：あなうめ ----------
    p = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
    font(p.add_run(TITLE), 15, True)
    font(p.add_run("　　　　年　　組　　番　名前　　　　　　　　　　　"), 10.5)
    p.paragraph_format.space_after = Pt(2)
    q = doc.add_paragraph(); q.paragraph_format.space_after = Pt(4)
    font(q.add_run("［　　］に1語ずつ入れて、（　）の意味の英語にしよう。字が入っている［　］は、その字で始まる語。"), 9.5)
    sheet(False)

    # ---------- ウラ：なぞり書き ----------
    doc.add_page_break()
    p = doc.add_paragraph(); font(p.add_run("なぞり書き　" + TITLE), 15, True); p.paragraph_format.space_after = Pt(2)
    q = doc.add_paragraph(); q.paragraph_format.space_after = Pt(4)
    font(q.add_run(TRACE_NOTE), 10.5, True)
    sheet(True)

    doc.save(OUT)
    print("saved", OUT, "rows", sum(len(r) for _, r in PARTS))

if __name__ == "__main__":
    main(sys.argv[1])
