# tools/make_guatemala_docx.py ─ AI会話「グアテマラ交流」の表現プリント（A4 両面1枚：オモテ＝あなうめ、ウラ＝なぞり書き）
# 使い方: python3 tools/make_guatemala_docx.py 出力.docx      （要 python-docx）
#   型はウォーミングアップ版（tools/make_warmup_docx.py・2026-12-14 先生が採用）とまったく同じ：
#   8つのまとまり × 5行、まとまりごとに太線で囲む、右の列にまとまりの番号と名前、1文に1か所の［　］。
#   表現は AI会話「グアテマラ交流」のページの下の表現集（kaiwa/hyogen.js の G_GUATEMALA）から選んだ。
#   答えが1つに決まらない箱には、頭文字を入れてある。
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_warmup_docx import main

TITLE = "グアテマラ交流の表現"

# まとまりごとに (英文 ※箱は {} ・頭文字つきの箱は {W} , 意味, 答え)
TOPICS = [
    ("はじめのあいさつ・\n自己紹介", [
        ("Nice to {} you.",                    "はじめまして",               "meet"),
        ("My {} is ～.",                       "わたしの名前は〜です",       "name"),
        ("Please {} me ～.",                   "〜とよんでください",         "call"),
        ("I {} in Japan.",                     "日本に住んでいます",         "live"),
        ("I'm thirteen years {}.",             "13さいです",                 "old")]),
    ("好きなものを\nたずねる・答える", [
        ("What {} do you like?",               "どんな食べ物が好き？",       "food"),
        ("What {} of music do you like?",      "どんな音楽が好き？",         "kind"),
        ("Who is your {} singer?",             "いちばん好きな歌手はだれ？", "favorite"),
        ("I'm a big {} of soccer.",            "サッカーの大ファンです",     "fan"),
        ("How {} you?",                        "あなたはどう？",             "about")]),
    ("いろいろな質問", [
        ("What did you {} last weekend?",      "先週末は何をした？",         "do"),
        ("{} you play the guitar?",            "ギターはひける？",           "Can"),
        ("Have you {} been to Japan?",         "日本に来たことはある？",     "ever"),
        ("{} do you go to school?",            "どうやって学校に行くの？",   "How"),
        ("{} do you like it?",                 "どうしてそれが好きなの？",   "Why")]),
    ("グアテマラの\nことを聞く", [
        ("What {} do you speak?",              "何語を話すの？",             "language"),
        ("What {} is it in Guatemala now?",    "グアテマラは今、何時？",     "time"),
        ("What food is {} in Guatemala?",      "グアテマラで人気の食べ物は？", "popular"),
        ("What do you do {} school?",          "放課後は何をするの？",       "after"),
        ("Please {} me about your town.",      "あなたの町のことを教えて",   "tell")]),
    ("日本のことを話す", [
        ("In Japan, we {} school uniforms.",   "日本では制服を着ます",       "wear"),
        ("We {} our classroom every day.",     "毎日、教室をそうじします",   "clean"),
        ("I'm {} the soccer team.",            "サッカー部に入っています",   "on"),
        ("Japan has four {}.",                 "日本には四季があります",     "seasons"),
        ("Do you {} any Japanese anime?",      "日本のアニメを何か知ってる？", "know")]),
    ("あいづち・気持ち", [
        ("Me {}!",                             "わたしも！",                 "too"),
        ("That's {n}!",                        "いいね！",                   "nice"),
        ("Sounds {f}!",                        "楽しそう！",                 "fun"),
        ("Tell me {}.",                        "もっと教えて",               "more"),
        ("For {}?",                            "たとえば？",                 "example")]),
    ("こまったとき", [
        ("Sorry, one more {}?",                "ごめん、もう一度？",         "time"),
        ("More {}, please.",                   "もっとゆっくりお願い",       "slowly"),
        ("I don't {}.",                        "分かりません",               "understand"),
        ("What does it {}?",                   "それはどういう意味？",       "mean"),
        ("How do you {} it in English?",       "英語では何と言うの？",       "say")]),
    ("終わるとき", [
        ("It was nice {} with you.",           "話せて楽しかった",           "talking"),
        ("Thank you {} talking with me.",      "話してくれてありがとう",     "for"),
        ("See you {}.",                        "また会おうね",               "again"),
        ("I have to {} now.",                  "もう行かなくちゃ",           "go"),
        ("Have a nice {}.",                    "よい一日を",                 "day")]),
]

if __name__ == "__main__":
    main(sys.argv[1], TITLE, TOPICS)
