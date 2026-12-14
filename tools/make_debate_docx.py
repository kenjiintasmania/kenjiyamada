# tools/make_debate_docx.py ─ ディベートの表現プリント（A4 両面1枚：オモテ＝あなうめ、ウラ＝なぞり書き）
# 使い方: python3 tools/make_debate_docx.py 出力.docx      （要 python-docx）
#   型はウォーミングアップ版（tools/make_warmup_docx.py・2026-12-14 先生が採用）とまったく同じ：
#   8つのまとまり × 5行、まとまりごとに太線で囲む、右の列にまとまりの番号と名前、1文に1か所の［　］。
#   まとまりは授業のミニディベートの順（主張 → 質疑・応答 → 反論 → まとめ）。
#   表現は AI会話の表現集（kaiwa/hyogen.js の G_ONDOKU と、ディベート実践の流れにそった助言 ADVICE）から選んだ。
#   答えが1つに決まらない箱には、頭文字を入れてある。
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_warmup_docx import main

TITLE = "ディベートの表現"

# まとまりごとに (英文 ※箱は {} ・頭文字つきの箱は {W} , 意味, 答え)
TOPICS = [
    ("立場を言う\n（主張）", [
        ("Today's {} is school uniforms.",                  "今日のトピックは制服です",       "topic"),
        ("I {} we need school uniforms.",                   "制服は必要だと思います",         "think"),
        ("In my {}, we need homework.",                     "わたしの意見では",               "opinion"),
        ("I am {} school uniforms.",                        "制服に賛成です",                 "for"),
        ("I am {} homework.",                               "宿題に反対です",                 "against")]),
    ("理由を言う\n（主張）", [
        ("I have two {}.",                                  "理由は2つあります",              "reasons"),
        ("{}, we can save money.",                          "1つ目に",                        "First"),
        ("{}, we can save time.",                           "2つ目に",                        "Second"),
        ("We need homework {} it is useful.",               "なぜなら",                       "because"),
        ("That is {} I think so.",                          "だから、そう思うのです",         "why")]),
    ("例を出す・くらべる\n（主張）", [
        ("For {}, I can get ready in five minutes.",        "たとえば",                       "example"),
        ("In my {}, I study at night.",                     "わたしの場合は",                 "case"),
        ("Cities are {} convenient.",                       "都会のほうが便利だ",             "more"),
        ("Uniforms are {c} than other clothes.",            "制服はほかの服より安い",         "cheaper"),
        ("Homework is as {} as clubs.",                     "宿題は部活と同じくらい大切だ",   "important")]),
    ("質問する\n（質疑）", [
        ("{} do you think so?",                             "なぜそう思うのですか",           "Why"),
        ("What do you {}?",                                 "どういう意味ですか",             "mean"),
        ("Can you {} me an example?",                       "例をあげてくれますか",           "give"),
        ("Is that {} for everyone?",                        "それは、みんなに当てはまりますか", "true"),
        ("How {} students with big families?",              "家族が多い生徒はどうですか",     "about")]),
    ("答える\n（応答）", [
        ("{} we wear them for three years.",                "3年間着るからです",              "Because"),
        ("Good {}.",                                        "いい質問ですね",                 "question"),
        ("Not {}.",                                         "いつもそうとは限りません",       "always"),
        ("{W} ...",                                         "ええと…",                        "Well"),
        ("Sorry, one more {}?",                             "ごめん、もう一度？",             "time")]),
    ("受けとめて\n言い返す（反論）", [
        ("I see your {}, but I think differently.",         "言いたいことは分かりますが",     "point"),
        ("That may be {}, but it's hot in summer.",         "それは本当かもしれませんが",     "true"),
        ("You {} that uniforms are cheap.",                 "あなたは〜と言いました",         "said"),
        ("I {}, but homework takes a lot of time.",         "分かります。でも",               "understand"),
        ("Some students don't {} a computer.",              "コンピュータがない生徒もいます", "have")]),
    ("賛成する・\n反対する", [
        ("I agree {} you.",                                 "あなたに賛成です",               "with"),
        ("You are {}.",                                     "あなたの言うとおりです",         "right"),
        ("I think so {}.",                                  "わたしもそう思います",           "too"),
        ("I {} with you.",                                  "あなたに反対です",               "disagree"),
        ("I don't think {}.",                               "そうは思いません",               "so")]),
    ("まとめる・しめる", [
        ("For these {}, I think we need uniforms.",         "これらの理由から",               "reasons"),
        ("In {}, homework is useful.",                      "結論として",                     "conclusion"),
        ("That's {}.",                                      "以上です",                       "all"),
        ("Thank you for {}.",                               "聞いてくれてありがとうございました", "listening"),
        ("Good {}!",                                        "よくやったね！",                 "job")]),
]

if __name__ == "__main__":
    main(sys.argv[1], TITLE, TOPICS)
