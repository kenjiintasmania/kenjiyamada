# -*- coding: utf-8 -*-
"""tools/booklet_pdf.py ─ A4×6ページの問題（表紙＋5ページ）を、折るだけで冊子になる2つのPDFに分ける

使い方:  python3 tools/booklet_pdf.py <A4・6ページのPDF> <A3の出力.pdf> <A4の出力.pdf>

  A3（横）オモテ：P2 | P5      A3 ウラ：P6 | P1      → 両面「短辺とじ」で印刷して半分に折る
  A4 オモテ：P3　　ウラ：P4                          → 両面「長辺とじ」で印刷して、折ったA3のあいだにはさむ
（先生の指示 2026-12-18。DOCX を PDF にしてから使う。例：soffice --headless --convert-to pdf fuyu_test_c2.docx）
"""
import sys
from pypdf import PdfReader, PdfWriter, PageObject, Transformation

def main(src, out_a3, out_a4):
    r = PdfReader(src)
    assert len(r.pages) == 6, "6ページのPDFにしてください（いま %d ページ）" % len(r.pages)
    P = lambda n: r.pages[n - 1]
    w, h = float(P(1).mediabox.width), float(P(1).mediabox.height)
    a3 = PdfWriter()
    for left, right in ((2, 5), (6, 1)):
        sheet = PageObject.create_blank_page(width=2 * w, height=h)
        sheet.merge_transformed_page(P(left), Transformation())
        sheet.merge_transformed_page(P(right), Transformation().translate(w, 0))
        a3.add_page(sheet)
    a3.write(out_a3)
    a4 = PdfWriter(); a4.add_page(P(3)); a4.add_page(P(4)); a4.write(out_a4)
    print("wrote", out_a3, "and", out_a4)

if __name__ == "__main__":
    main(*sys.argv[1:4])
