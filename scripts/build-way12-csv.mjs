import { writeFile } from "node:fs/promises";

const out = "vocabulary/enhanced/way_to_go_12_vocabulary_enhanced.csv";
const images = {
  p01: "Scan_20260913_204851.jpg", p02: "Scan_20260913_204931.jpg", p03: "Scan_20260913_205024.jpg",
  p04: "Scan_20260913_205047.jpg", p05: "Scan_20260913_205212.jpg", p06: "Scan_20260913_205223.jpg",
  p07: "Scan_20260913_205252.jpg", p08: "Scan_20260913_205304.jpg", p09: "Scan_20260913_205318.jpg",
  p10: "Scan_20260913_205329.jpg", p11: "Scan_20260913_205134.jpg",
  s01: "way_to_go_12_s2_p01.jpg", s02: "way_to_go_12_s2_p02.jpg", s03: "way_to_go_12_s2_p03.jpg",
  s04: "way_to_go_12_s2_p04.jpg", s05: "way_to_go_12_s2_p05.jpg", s06: "way_to_go_12_s2_p06.jpg",
  s07: "way_to_go_12_s2_p07.jpg", s08: "way_to_go_12_s2_p08.jpg", s09: "way_to_go_12_s2_p09.jpg",
  s10: "way_to_go_12_s2_p10.jpg"
};
let currentSemester = "First Semester";
let currentSourceFile = "way_to_go_12_images_20260913";
const rows = [];
const add = (src, cls, unit, page, english, chinese, pos, type = "word", extra = {}) => rows.push({ src, sourceFile: currentSourceFile, cls: `Class ${cls}`, semester: currentSemester, unit, page: `p.${page}`, english, chinese, pos, type, ...extra });
const list = (src, cls, unit, page, entries, pos = "noun") => entries.forEach(([e, c, p = pos, t = "word", x = {}]) => add(src, cls, unit, page, e, c, p, t, x));
const v = (src, cls, unit, page, e, c, forms, x = {}) => add(src, cls, unit, page, e, c, "verb", "irregular_verb", { forms, ...x });
const g = (src, cls, unit, page, e, c, x = {}) => add(src, cls, unit, page, e, c, "grammar", "grammar_form", { confidence: "0.96", notes: "文法模板或插槽", ...x });

list(images.p01, 1, "U1", 2, [
  ["supposed to", "應該 (= should)", "verb_phrase", "grammar_form"], ["slip <Sb's> mind", "忘記 (= forget)", "verb_phrase", "phrase", { exampleSentence: "Did you do the laundry? No, it slipped my mind." }],
  ["a bit", "有點 (= a little)", "adverb", "phrase"], ["Better late than never!", "晚比沒有好！", "phrase", "phrase", { notes: "固定句，不造句" }], ["medicine", "藥；（尤其）藥水", "noun"], ["laundry", "（要洗的／正在洗的／洗好的）衣物", "noun"], ["dryer", "烘衣機"], ["garbage", "垃圾", "noun", "word"], ["letter", "信件", "noun", "word", { notes: "不造句" }], ["mail", "郵寄", "verb"], ["do <Sb's> best", "盡力而為", "verb_phrase", "phrase", { exampleSentence: "I’ll do my best to study English." }]
]);
v(images.p01, 1, "U1", 2, "take out", "拿出去", "take out|took out|taken out", { notes: "各造一句" });
list(images.p01, 2, "U1", 3, [["invent", "發明", "verb"], ["roll the dice", "擲骰子", "verb_phrase", "phrase"], ["Confucius", "孔子", "noun", "word", { notes: "不造句" }], ["alright", "好吧 (= all right)", "interjection"], ["among", "在……之中", "preposition", "word", { notes: "不造句" }], ["clue", "線索"], ["space", "空格"], ["rule", "規則"], ["telephone", "電話"], ["correctly", "正確地", "adverb"], ["fair", "公平的", "adjective"], ["double", "兩倍的；雙倍的", "adjective"]]);
list(images.p02, 3, "U1", 4, [["celebrate", "慶祝", "verb"], ["walk the dog", "遛狗", "verb_phrase", "phrase"], ["passive voice", "被動語態", "noun", "phrase", { notes: "不造句" }], ["active voice", "主動語態", "noun", "phrase", { notes: "不造句" }], ["French", "法文"], ["Canada", "加拿大"], ["Britain", "不列顛（地名）"], ["Thanksgiving", "感恩節"], ["Iceland", "冰島"], ["durian", "榴槤"]]);
v(images.p02, 3, "U1", 4, "speak", "講（語言）", "speak|spoke|spoken", { notes: "各造一句" });
list(images.p02, 4, "U1", 5, [["popular", "受歡迎的", "adjective"], ["discover", "發現", "verb"], ["play", "劇本；戲劇", "noun"], ["America", "美國"]]);
v(images.p02, 4, "U1", 5, "rob", "搶劫", "rob|robbed|robbed", { notes: "各造一句" }); v(images.p02, 4, "U1", 5, "write", "寫；書寫", "write|wrote|written", { notes: "各造一句" }); v(images.p02, 4, "U1", 5, "steal", "偷竊", "steal|stole|stolen", { notes: "各造一句" });
list(images.p03, 5, "U1", 6, [["repair", "修理 (= fix)", "verb"], ["announce", "宣佈", "verb"], ["serve", "（給某人）端上；提供", "verb"], ["invite", "邀請", "verb"], ["type", "用電腦打字", "verb"], ["restaurant", "餐廳"], ["secretary", "秘書"], ["bill", "帳單"], ["news", "新聞；消息"], ["later", "較晚地", "adverb"]]);
v(images.p03, 5, "U1", 6, "pay", "付款", "pay|paid|paid", { notes: "各造一句" });
list(images.p03, 6, "U1", 7, [["mean", "刻薄的", "adjective", "word", { notes: "不造句" }], ["scary", "嚇人的；恐怖的", "adjective"], ["haunted", "鬧鬼的", "adjective"], ["miserable", "悲慘的", "adjective"], ["kind", "仁慈的", "adjective"], ["bright", "明亮的", "adjective"], ["manor", "莊園宅邸"], ["mansion", "豪宅", "noun", "word", { notes: "不造句" }], ["great-grandson", "曾孫"], ["plan", "計畫"], ["heat", "暖氣", "noun", "word"], ["cover", "覆蓋", "verb", "word", { notes: "不造句" }]]);
add(images.p03, "Class 6".replace("Class ", ""), "U1", 7, "leaf", "樹葉", "noun", "spelling_change", { singularForm: "leaf", pluralForm: "leaves", notes: "不造句" });
add(images.p03, 6, "U1", 7, "workman", "工人", "noun", "spelling_change", { singularForm: "workman", pluralForm: "workmen", notes: "各造一句" });
v(images.p03, 6, "U1", 7, "build", "建造", "build|built|built", { notes: "只造 Vpp" }); g(images.p03, 6, "U1", 7, "<A> <BeV> covered with <B>", "A 被 B 覆蓋");
list(images.p04, 7, "U1", 8, [["following", "（時間上）接著的", "adjective", "word", { notes: "不造句" }], ["local", "當地的", "adjective"], ["huge", "巨大的", "adjective"], ["proud", "驕傲的；自豪的", "adjective"], ["proudly", "驕傲地；自豪地", "adverb"], ["cloth", "布；布料"], ["darkness", "黑暗；暗處", "noun", "word", { exampleSentence: "I can’t see anything in the darkness." }], ["difference", "不同處；區別", "noun", "word", { exampleSentence: "Can you tell us the difference between a horse and a donkey?" }], ["rope", "繩子"], ["fall away", "掉落", "verb_phrase", "phrase"], ["pull", "拉；扯", "verb"], ["redecorate", "重新裝潢", "verb"], ["seem", "似乎", "verb", "word", { exampleSentence: "He seemed very happy yesterday." }], ["gasp", "（驚奇、痛苦或震驚而）倒抽一口氣", "verb", "word", { exampleSentence: "Everyone gasped when they saw the superstar." }], ["What is going on?", "發生什麼事？", "phrase", "phrase", { notes: "不造句" }]]);
list(images.p04, 8, "U1", 9, [["introduction", "介紹", "noun", "word", { notes: "不造句" }], ["wood", "木頭"], ["truck", "卡車"], ["van", "廂型車"], ["hammer", "槌子"], ["nail", "釘子"], ["brush", "刷子"], ["colorful", "顏色鮮豔的", "adjective"], ["alone", "獨自地", "adverb"], ["then", "然後", "adverb"], ["finally", "最後", "adverb"], ["first", "首先；起初；一開始", "adverb"]]);
list(images.p05, 11, "U2", 11, [["hand-washed", "手洗的", "adjective", "word", { notes: "不造句" }], ["flat", "平放地", "adverb"], ["certainly", "當然；沒問題；確實", "adverb"], ["dry", "（把……）弄乾", "verb"], ["dry-clean", "乾洗", "verb", "word", { notes: "不造句" }], ["babysitter", "褓姆"], ["parrot", "鸚鵡"], ["decorate", "裝飾", "verb"], ["water", "澆水", "verb"], ["watch", "（短時間內）看護；照顧", "verb"], ["fall over", "翻倒", "verb_phrase", "phrase"]]);
v(images.p05, 11, "U2", 11, "sweep", "掃（地）", "sweep|swept|swept", { notes: "各造一句" });
list(images.p05, 12, "U2", 13, [["foggy", "有霧的", "adjective"], ["pregnant", "懷孕的", "adjective"], ["jeans", "牛仔褲"], ["security", "保全部門", "noun"], ["university", "大學"], ["flight", "班機"], ["symphony", "交響樂"], ["airport", "機場"], ["accept", "接受；認可入學", "verb"], ["return", "歸還", "verb"], ["on time", "準時", "adverb", "phrase"]]);
add(images.p05, 12, "U2", 13, "woman", "女人", "noun", "spelling_change", { singularForm: "woman", pluralForm: "women", notes: "各造一句" }); g(images.p05, 12, "U2", 13, "helping V: do, does, did, will, can, should, could, would, may, might, must", "助動詞；不造句");
list(images.p06, 13, "U2", 13, [["check", "檢查", "verb"], ["cancel", "取消；刪除", "verb"], ["luggage", "行李", "noun"], ["interview", "面試", "noun"], ["airline", "航空公司", "noun"], ["language", "語言", "noun"], ["class leader", "班長", "noun_phrase", "phrase"], ["street vendor", "攤販", "noun_phrase", "phrase"], ["born", "出生", "adjective"], ["pronounce", "發音", "verb"], ["how", "如何", "adverb"]]);
v(images.p06, 13, "U2", 14, "choose", "選擇", "choose|chose|chosen", { notes: "造 Vpp" }); v(images.p06, 13, "U2", 14, "show", "展示", "show|showed|shown", { notes: "造 Vpp" });
list(images.p06, 14, "U2", 15, [["decide <to V>", "決定", "verb_phrase", "phrase"], ["give a ride", "搭便車", "verb_phrase", "phrase"], ["excellent", "太棒了", "adjective"], ["pleased", "高興的", "adjective"], ["weekly", "每週的", "adjective"], ["on special", "特價中", "phrase"], ["section", "區域"], ["list", "清單"], ["canned food", "罐頭食品", "noun_phrase", "phrase"], ["sweet corn", "甜玉米", "noun_phrase", "phrase"]]);
list(images.p07, 15, "U2", 15, [["at least", "至少", "adverb", "phrase"], ["sell out", "售完", "verb_phrase", "phrase"], ["stand in line", "排隊", "verb_phrase", "phrase"], ["whisper", "低聲說；小聲說", "verb"], ["coupon", "折價券", "noun", "word", { notes: "不造句" }], ["shoplifter", "從商店裡偷商品的小偷"], ["guard", "守衛；警衛"], ["gift voucher", "禮券", "noun_phrase", "phrase"], ["free", "免費的", "adjective"], ["suddenly", "突然地", "adverb"]]);
add(images.p07, 15, "U2", 16, "shelf", "架子", "noun", "spelling_change", { singularForm: "shelf", pluralForm: "shelves", notes: "各造一句" }); add(images.p07, 15, "U2", 16, "thief", "偷東西的小偷", "noun", "spelling_change", { singularForm: "thief", pluralForm: "thieves", notes: "各造一句" });
list(images.p07, 15, "U2", 16, [["dairy", "牛奶的；奶製的；乳品的", "adjective"], ["lovely", "令人愉快的；極好的", "adjective"], ["completely", "完全地；全部地", "adverb"], ["instead", "代替地", "adverb"], ["brand", "品牌"], ["radio", "無線電收發機"]]);
list(images.p07, 16, "U2", 17, [["cashier", "收銀員"], ["cart", "手推車；手拉車"], ["checkout", "收銀台"], ["experience", "經驗"], ["relief", "寬慰；輕鬆；解脫", "noun", "word", { exampleSentence: "After he found his dog, he smiled with relief." }], ["crowded", "擁擠的", "adjective"], ["at last", "最終；終於", "adverb", "phrase"], ["push", "推動", "verb"], ["wave", "揮手", "verb"]]);
v(images.p07, 16, "U2", 17, "hold", "拿著", "hold|held|held", { notes: "各造一句" });
list(images.p08, 17, "U3", 18, [["water pipe", "水管", "noun_phrase", "phrase"], ["electrician", "電工；電器技師"], ["plumber", "水管工人；鉛管工人"], ["moment", "時刻"], ["builder", "建築工人"], ["painter", "油漆工人"], ["roof", "屋頂"], ["carpenter", "木匠"], ["wiring", "線路", "noun"], ["replace", "更換", "verb"]]);
list(images.p08, 18, "U3", 19, [["drop <Sth> off", "把……放下", "verb_phrase", "phrase"], ["alter", "改變；修改", "verb"], ["leave <Sth> with <Sb>", "留（某物）給（某人）", "verb_phrase", "phrase"], ["develop", "沖洗（底片）", "verb"], ["hang on", "（電話中）等一下", "verb_phrase", "phrase", { notes: "口語；不造句" }], ["pick <Sth> up", "取回某物", "verb_phrase", "phrase"], ["order", "訂購", "verb"], ["absolutely", "一點不錯；完全對", "adverb", "word", { notes: "口語對答；造對話" }], ["film", "底片", "noun"], ["business hours", "營業時間", "noun_phrase", "phrase", { exampleSentence: "Could you tell me your business hours?" }], ["a roll of", "一卷（卷狀物）", "phrase"]]);
list(images.p09, 19, "U3", 20, [["police station", "警察局", "noun_phrase", "phrase", { notes: "不造句" }], ["antique", "古董"], ["flood", "洪水"], ["century", "世紀"], ["wallet", "皮夾"], ["bridge", "橋；橋樑"], ["traffic jam", "塞車", "noun_phrase", "phrase", { exampleSentence: "There’s a traffic jam on Smith Road." }], ["awful", "糟糕的", "adjective"], ["wash away", "沖走", "verb_phrase", "phrase"], ["try on", "試穿", "verb_phrase", "phrase"], ["iron", "（用熨斗）熨燙；熨平", "verb"], ["collect", "收集", "verb"], ["annoy", "使惱怒", "verb"]]);
v(images.p09, 19, "U3", 20, "catch", "抓；趕上", "catch|caught|caught", { notes: "造 Vpp" });
list(images.p09, 20, "U3", 21, [["science fiction", "科幻小說（或影片）", "noun_phrase", "phrase", { exampleSentence: "I like science fiction movies more than action movies.", exampleChinese: "我喜歡科幻電影勝過動作電影。" }], ["lemonade", "檸檬水", "noun"], ["chef", "主廚"], ["hair dryer", "吹風機", "noun_phrase", "phrase"], ["V = volts", "伏特", "noun", "contraction_phrase"], ["plug in", "把……插入插頭", "verb_phrase", "phrase"], ["tow", "拖吊", "verb"], ["mix", "混合", "verb"], ["thousands of <Ns>", "數以千計的", "phrase"]]);
add(images.p09, 20, "U3", 21, "mouse", "老鼠", "noun", "spelling_change", { singularForm: "mouse", pluralForm: "mice", notes: "各造一句" });
list(images.p10, 21, "U3", 22, [["by the time", "當……的時候", "conjunction", "phrase"], ["front", "在前的；前面的", "adjective"], ["shot", "鉛球", "noun", "word", { notes: "不造句" }], ["meter", "公尺"], ["row", "排；行；列"], ["seat", "座位", "noun", "word", { notes: "不造句" }], ["grocery store", "雜貨店", "noun_phrase", "phrase"], ["principal", "校長"], ["palace", "皇宮；宮殿"], ["banquet", "宴會"], ["own", "擁有（尤其指買來的東西）", "verb"], ["prepare", "準備", "verb"]]);
add(images.p10, 21, "U3", 22, "copy", "複製品", "noun", "spelling_change", { singularForm: "copy", pluralForm: "copies", notes: "各造一句" }); v(images.p10, 21, "U3", 22, "throw", "丟；擲", "throw|threw|thrown", { notes: "造 Vpp" });
list(images.p10, 22, "U3", 15, [["dairy", "牛奶的；奶製的；乳品的", "adjective"], ["lovely", "令人愉快的；極好的", "adjective"], ["completely", "完全地；全部地", "adverb"], ["section", "區；區域"], ["brand", "品牌"], ["radio", "無線電收發機"]]);
list(images.p11, 9, "U2", 10, [["had better <Vr>", "應該；最好", "verb_phrase", "grammar_form", { notes: "告訴別人應該做的事" }], ["discount", "折扣"], ["pear", "梨子"], ["quality", "品質", "noun", "word", { exampleSentence: "These clothes are of good quality." }], ["wool rug", "羊毛地毯", "noun_phrase", "phrase"], ["pickpocket", "扒手"], ["elegant", "優雅的", "adjective"], ["relaxing", "令人放鬆的", "adjective"], ["watch out (for <N>)", "注意", "verb_phrase", "phrase"], ["import (from)", "從……進口", "verb"], ["produce", "生產；製造", "verb"], ["record", "錄音；錄製", "verb"]]);
list(images.p11, 10, "U2", 11, [["exchange", "換貨", "verb"], ["refund", "退貨", "verb"], ["separately", "分開地", "adverb"], ["coincidence", "巧合"], ["cash", "現金", "noun", "word", { exampleSentence: "He bought the diamond ring in cash." }], ["credit card", "信用卡", "noun_phrase", "phrase", { exampleSentence: "Could I pay for the meal by credit card?" }], ["silk top", "絲質上衣", "noun_phrase", "phrase"], ["tuxedo", "男士晚禮服；燕尾服"], ["cardigan", "無領有扣的毛衣"], ["wool sweater", "羊毛衫（沒扣子）", "noun_phrase", "phrase", { notes: "不造句" }], ["evening gown", "（女人的）晚禮服", "noun_phrase", "phrase", { notes: "不造句" }], ["care label", "洗滌標", "noun_phrase", "phrase", { notes: "不造句" }], ["sale", "特價；大減價；大拍賣"]]);

// Second Semester (p.1/12 ~ p.10/12, Class 1 ~ Class 20)
currentSemester = "Second Semester";
currentSourceFile = "way_to_go_12_second_semester_images_20261213";

// p.1/12 — Class 1 & Class 2
list(images.s01, 1, "U3", 23, [
  ["Even though..., ... = ...even though...", "即使……仍然還是……", "conjunction", "grammar_form", { notes: "各×2，造第一句" }],
  ["itself", "它／牠自己", "pronoun"],
  ["channel", "頻道"],
  ["stereo system", "立體音響系統", "noun_phrase", "phrase"],
  ["clerk", "店員"],
  ["however", "然而", "adverb"],
  ["agree", "同意", "verb"],
  ["eject", "退出；彈出（按鍵後，光碟片或錄音帶退出、彈出）", "verb", "word", { notes: "不造句" }],
  ["fantastic", "（口語）極好的；了不起的", "adjective"],
  ["strange", "奇怪的", "adjective"]
]);
v(images.s01, 1, "U3", 23, "keep", "持續（做某事）（keep <Ving>）", "keep|kept|kept", { notes: "用法：keep <Ving>；各造一句" });
list(images.s01, 2, "U3", "23-24", [
  ["at the same time", "同時", "adverb_phrase", "phrase", { notes: "不造句" }],
  ["press", "按（某裝置）使啟動", "verb"],
  ["solve", "解決", "verb"],
  ["knock <N> off <place>", "把……從（某地方）撞下……", "verb_phrase", "phrase"],
  ["loud", "大聲的", "adjective"],
  ["on", "（電源）開啟的", "adjective", "word", { notes: "各造一句" }],
  ["off", "（電源）關掉的", "adjective", "word", { notes: "各造一句" }],
  ["accidentally", "意外地", "adverb"],
  ["piece", "一塊；一片；一張"],
  ["remote control", "遙控器", "noun_phrase", "phrase"],
  ["air-conditioner", "冷氣機"],
  ["button", "按鈕"],
  ["mess", "混亂的狀況", "noun", "word", { notes: "不造句" }]
]);
v(images.s01, 2, "U3", "23-24", "grab", "猛然地抓取；突然地搶奪", "grab|grabbed|grabbed", { notes: "各造一句" });

// p.2/12 — Class 3 & Class 4
list(images.s02, 3, "U3", 25, [
  ["luck", "運氣"],
  ["earphone", "耳機"],
  ["drop", "落下", "verb"],
  ["explain", "解釋", "verb"],
  ["turn round", "轉身（= turn around）", "verb_phrase", "phrase", { acceptedAnswers: "turn round|turn around", notes: "造句造 turn round 即可" }],
  ["shocked", "感到震驚的", "adjective"],
  ["therefore", "所以；因此", "adverb", "word", { notes: "作文常用字整理" }]
]);
list(images.s02, 4, "U4", 26, [
  ["<BeV> excited about <N/Ving>", "對……感到很興奮", "adjective_phrase", "grammar_form"],
  ["shy", "內向的；害羞的", "adjective", "word", { notes: "不造句" }],
  ["outgoing", "外向的；活潑的", "adjective"],
  ["set", "固定的；固執的", "adjective", "word", { notes: "不造句" }],
  ["talkative", "愛說話的", "adjective"],
  ["quiet", "文靜的；話不多的", "adjective", "word", { notes: "不造句" }],
  ["stingy", "吝嗇的", "adjective", "word", { notes: "不造句" }],
  ["generous", "慷慨的", "adjective"],
  ["lazy", "懶惰的", "adjective", "word", { notes: "不造句" }],
  ["hardworking", "辛勤的；工作努力的", "adjective"],
  ["kind", "慈祥的；待人友好的", "adjective"],
  ["reunion", "（很久沒見面的人所參加的）聚會；重逢；團聚"],
  ["used to <Vr>", "（過去持續／過去經常發生）曾經", "grammar", "grammar_form", { notes: "past tense" }],
  ["didn't use to <Vr>", "過去不曾", "grammar", "grammar_form", { notes: "補充：used to <Vr> 的否定用法" }]
]);

// p.3/12 — Class 5 & Class 6
list(images.s03, 5, "U4", 27, [
  ["describe", "形容", "verb"],
  ["skinny", "皮包骨的；極瘦的", "adjective"],
  ["petite", "嬌小玲瓏的", "adjective"],
  ["bald", "禿頭的", "adjective"],
  ["actually", "事實上 (= in fact)", "adverb"],
  ["also", "也；同樣", "adverb"],
  ["assistance", "協助 (= help)"],
  ["S + have/has a beard", "某人有落腮鬍子（含臉頰以及下巴）", "grammar", "grammar_form", { notes: "抄一次，並造一句" }],
  ["S + have/has a mustache", "某人有八字鬍（長在鼻子下面的小鬍子）", "grammar", "grammar_form", { notes: "抄一次，並造一句" }],
  ["S + BeV of average height", "某人是一般身高", "grammar", "grammar_form", { notes: "抄一次，並造一句" }],
  ["S + BeV of average weight", "某人是一般體重", "grammar", "grammar_form", { notes: "抄一次，並造一句" }],
  ["S + have/has freckles", "某人有雀斑", "grammar", "grammar_form", { notes: "抄一次，並造一句" }]
]);
list(images.s03, 6, "U4", 28, [
  ["your <N> = yours", "你（們）的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["my <N> = mine", "我的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["his <N> = his", "他的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["her <N> = hers", "她的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["our <N> = ours", "我們的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["their <N> = theirs", "他／她／牠們的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["its <N> = its", "牠的東西", "pronoun", "grammar_form", { notes: "review W9 U1；各抄兩次，造句只造 = 右邊的字" }],
  ["after all", "到底還是……；最後還是……", "adverb_phrase", "phrase", { exampleSentence: "He said he wanted to go to Japan, but he went to America after all.", notes: "不造句" }],
  ["program", "電視節目"],
  ["stapler", "訂書機"],
  ["drawer", "抽屜"],
  ["scary", "嚇人的", "adjective"],
  ["introduce", "介紹", "verb"]
]);

// p.4/12 — Class 7 & Class 8
list(images.s04, 7, "U4", 29, [
  ["punish", "處罰", "verb"],
  ["hunt", "獵殺", "verb"],
  ["marry", "與某人結婚", "verb"],
  ["endangered", "瀕臨絕種的", "adjective"],
  ["sweetheart", "情人"],
  ["high school", "高中", "noun_phrase", "phrase"],
  ["antecedent", "先行詞", "noun", "word", { notes: "不造句" }],
  ["relative pronoun", "關係代名詞", "noun_phrase", "phrase", { notes: "不造句" }]
]);
list(images.s04, 8, "U4", 30, [
  ["professor", "教授"],
  ["pigtail", "馬尾（綁兩邊的那種）", "noun", "word", { exampleSentence: "Her hair is in pigtails." }],
  ["composition", "作文"],
  ["helmet", "安全帽", "noun", "word", { notes: "不造句" }],
  ["scooter", "輕型機車", "noun", "word", { notes: "不造句" }],
  ["painting", "畫作"],
  ["artist", "藝術家"],
  ["course", "課程", "noun", "word", { notes: "不造句" }],
  ["take <Sb's> class / course", "上（某人的）課", "verb_phrase", "grammar_form", { notes: "不需抄寫，用 class 造一句" }],
  ["take ... class / course", "上某門課", "verb_phrase", "grammar_form", { notes: "不需抄寫，用 course 造一句" }],
  ["purple", "紫色的", "adjective", "word", { notes: "不造句" }],
  ["blond", "金黃色的（通常形容頭髮）", "adjective"],
  ["talented", "有天份的", "adjective"]
]);

// p.5/12 — Class 9 & Class 10
list(images.s05, 9, "U4", 31, [
  ["die", "死亡", "verb"],
  ["affect", "影響", "verb"],
  ["notice", "注意到", "verb"],
  ["get along with <Sb>", "跟（某人）相處", "verb_phrase", "phrase"],
  ["make friends", "交朋友", "verb_phrase", "phrase"],
  ["deeply", "深深地", "adverb", "word", { notes: "不造句" }],
  ["often", "時常；常常", "adverb"],
  ["rude", "無禮的；粗魯的", "adjective"],
  ["clumsy", "笨手笨腳的", "adjective"],
  ["talent", "天份", "noun", "word", { exampleSentence: "He had a talent for music." }],
  ["musician", "音樂家"],
  ["childhood", "孩童時期；童年"],
  ["while", "當……的時候", "conjunction", "word", { exampleSentence: "While I was eating dinner, he came home." }],
  ["at that time", "在那時", "adverb_phrase", "phrase", { notes: "不造句" }],
  ["<Sb> has/have trouble <Ving>", "（某人）對於（做某事）有困難", "grammar", "grammar_form"],
  ["<A> and <B> have something/much in common.", "A 跟 B 有一些／很多共同點", "grammar", "grammar_form", { notes: "不造句" }],
  ["Though _______, _______.", "雖然……但是……", "grammar", "grammar_form", { notes: "句子中不能有 but" }]
]);
list(images.s05, 10, "U4", "31-32", [
  ["find", "發現（某事屬實）", "verb"],
  ["serious", "嚴重的", "adjective"],
  ["deaf", "聾的", "adjective"],
  ["starry", "充滿星星的", "adjective", "word", { notes: "不造句" }],
  ["sunflower", "向日葵"],
  ["behavior", "行為舉止"],
  ["fame", "名聲；名氣", "noun", "word", { notes: "不造句" }],
  ["depression", "憂鬱症；沮喪", "noun", "word", { exampleSentence: "He suffered from depression." }],
  ["hardly", "幾乎不", "adverb", "word", { exampleSentence: "I hardly studied when I was 10." }],
  ["hundreds of", "數以百計的……（+ 複數 N）", "phrase", "phrase", { exampleSentence: "There are hundreds of people in the park." }],
  ["in <Sb's> lifetime", "在（某人的）有生之年", "phrase", "phrase"]
]);

// p.6/12 — Class 11 & Class 12
list(images.s06, 11, "U4", 32, [
  ["cut off", "切下來", "verb_phrase", "phrase"],
  ["behave", "表現出來", "verb", "word", { exampleSentence: "Tom behaves well every time." }],
  ["gamble away", "賭光", "verb_phrase", "phrase"],
  ["depressed", "感到沮喪的", "adjective"],
  ["strangely", "奇怪地", "adverb"]
]);
list(images.s06, 11, "U4", 33, [
  ["recently", "最近", "adverb", "word", { exampleSentence: "Recently, Mary has behaved strangely.", notes: "通常用 present perfect tense" }],
  ["ponytail", "馬尾（指將大部分的頭髮往後部集中，將其紮起來豎在半空中的造型。）"],
  ["no longer", "不再", "adverb_phrase", "phrase", { exampleSentence: "They no longer lived in this town." }],
  ["each other", "兩人彼此", "pronoun", "phrase", { exampleSentence: "Mr. and Mrs. Lin love each other." }]
]);
list(images.s06, 12, "U4", 33, [
  ["recognize", "認出來", "verb"],
  ["run into", "碰巧遇到", "verb_phrase", "phrase"],
  ["chat with", "和……閒談；聊天", "verb_phrase", "phrase"],
  ["change", "改變", "verb"],
  ["wavy", "波浪形的", "adjective"],
  ["bold", "大膽自信的；敢於表達情感的", "adjective"],
  ["suit", "西裝"],
  ["What does <Sb> do?", "（某人的）職業是？", "sentence", "grammar_form", { notes: "造對話" }]
]);

// p.7/12 — Class 13 & Class 14
list(images.s07, 13, "U5", 34, [
  ["Asia", "亞洲"],
  ["North America", "北美洲", "noun_phrase", "phrase", { notes: "不造句" }],
  ["South America", "南美洲", "noun_phrase", "phrase"],
  ["Europe", "歐洲", "noun", "word", { notes: "不造句" }],
  ["part", "部分"],
  ["world", "世界"],
  ["antler", "鹿角", "noun", "word", { notes: "不造句" }],
  ["moose", "麋鹿（單複數同形）", "noun", "word", { notes: "不管單數或是複數都是這個字" }],
  ["pouch", "袋鼠育兒袋", "noun", "word", { notes: "不造句" }],
  ["kangaroo", "袋鼠"],
  ["hump", "駝峰", "noun", "word", { notes: "不造句" }],
  ["huge", "巨大的", "adjective"],
  ["cruel", "殘忍的", "adjective"],
  ["treat", "對待", "verb"]
]);
list(images.s07, 14, "U5", 34, [
  ["nicely", "美妙地；美好地", "adverb"],
  ["protect", "保護", "verb"],
  ["species", "物種（單複數同形）", "noun", "word", { notes: "不管單數或是複數都是這個字" }],
  ["feather", "羽毛", "noun", "word", { notes: "不造句" }],
  ["peacock", "孔雀", "noun", "word", { notes: "不造句" }],
  ["spine", "脊刺", "noun", "word", { notes: "不造句" }],
  ["hedgehog", "刺蝟", "noun", "word", { notes: "不造句" }],
  ["camel", "駱駝", "noun", "word", { notes: "不造句" }]
]);
list(images.s07, 14, "U5", 35, [
  ["adventure", "冒險", "noun", "word", { notes: "不造句" }],
  ["rhino", "犀牛"],
  ["illegal", "非法的", "adjective"],
  ["gone", "沒有了；消失了", "adjective"]
]);
v(images.s07, 14, "U5", 35, "hear", "聽見；聽說", "hear|heard|heard", { notes: "各造一句" });

// p.8/12 — Class 15 & Class 16
v(images.s08, 15, "U5", 35, "trap", "使用陷阱抓……", "trap|trapped|trapped", { notes: "各造一句" });
list(images.s08, 15, "U5", 35, [
  ["ivory", "牙齒材質的物品", "noun", "word", { notes: "不造句" }],
  ["fur", "獸毛", "noun", "word", { notes: "不造句" }],
  ["leopard", "美洲豹", "noun", "word", { notes: "不造句" }],
  ["horn", "（羊、牛等動物的）角", "noun", "word", { notes: "不造句" }],
  ["gibbon", "長臂猿", "noun", "word", { notes: "不造句" }]
]);
list(images.s08, 15, "U5", 36, [
  ["model", "模型"],
  ["film", "電影 (= movie)"],
  ["gossip", "八卦；閒話"],
  ["direct", "導演（某片或某劇）", "verb"],
  ["cheer for", "為……歡呼", "verb_phrase", "phrase"],
  ["support", "支持", "verb"]
]);
v(images.s08, 15, "U5", 36, "star", "（在某片或某劇中）上演", "star|starred|starred", { notes: "各造一句" });
list(images.s08, 16, "U5", 37, [
  ["jewelry", "珠寶首飾的總稱（美國特有用語）"],
  ["guy", "（口語）男人；人"],
  ["pop singer", "流行歌手", "noun_phrase", "phrase"],
  ["thank <Sb>", "對（某人）感到感謝；謝謝（某人）", "verb_phrase", "phrase"],
  ["miss", "想念", "verb"]
]);

// p.9/12 — Class 17 & Class 18
list(images.s09, 17, "U5", 38, [
  ["background", "出生背景"],
  ["recipe", "食譜"],
  ["toe", "腳趾頭"],
  ["apologize to <Sb>", "向（某人）道歉", "verb_phrase", "phrase"],
  ["step on", "踩；踏", "verb_phrase", "phrase"],
  ["interview", "訪問", "verb"],
  ["admire", "欽佩；仰慕；讚賞", "verb"],
  ["<BeV> curious about", "對……感到好奇", "adjective_phrase", "grammar_form"]
]);
v(images.s09, 18, "U5", 39, "dig", "挖；掘", "dig|dug|dug", { notes: "各造一句" });
add(images.s09, 18, "U5", 39, "attack", "攻擊", "verb");
v(images.s09, 18, "U5", 39, "fight", "打架", "fight|fought|fought", { notes: "各造一句" });
list(images.s09, 18, "U5", 39, [
  ["tool", "工具"],
  ["deer", "鹿（一種動物）（單複數同形）"],
  ["wolf", "野狼", "noun", "word", { notes: "不造句" }],
  ["lip", "嘴唇", "noun", "word", { notes: "不造句" }],
  ["cutter", "切割器", "noun", "word", { notes: "不造句" }],
  ["thorn bush", "棘叢；多刺植物叢", "noun_phrase", "phrase", { notes: "不造句" }],
  ["square-shaped", "正方形的", "adjective", "word", { notes: "不造句" }],
  ["triangle-shaped", "三角形的", "adjective"],
  ["perfect", "完美的", "adjective"],
  ["yummy", "好吃的 (= delicious)", "adjective"],
  ["in contrast", "相對來說", "adverb_phrase", "phrase", { notes: "不造句" }],
  ["each", "每一個 (= every)", "determiner"]
]);

// p.10/12 — Class 19 & Class 20
v(images.s10, 19, "U5", "39-40", "carry", "攜帶", "carry|carried|carried", { notes: "各造一句" });
v(images.s10, 19, "U5", "39-40", "spot", "注意到", "spot|spotted|spotted", { notes: "各造一句" });
list(images.s10, 19, "U5", "39-40", [
  ["crawl", "爬行；匍匐行進", "verb"],
  ["extra", "額外的", "adjective"],
  ["safe", "安全的", "adjective"],
  ["fat", "脂肪", "noun", "word", { notes: "不造句" }],
  ["desert", "沙漠"],
  ["tummy", "肚子"]
]);
add(images.s10, 19, "U5", "39-40", "life", "生活", "noun", "spelling_change", { singularForm: "life", pluralForm: "lives", notes: "單數→複數；各造一句" });
list(images.s10, 19, "U5", "39-40", [
  ["<A BeV> filled with <B>", "A 裡面充滿了 B", "grammar", "grammar_form"],
  ["<A BeV> like <B>.", "A 像 B", "grammar", "grammar_form", { exampleSentence: "I am like my mother.", notes: "句子要背；比較：I like my mother.（我喜歡我媽媽。）" }],
  ["because of <N>", "因為 N", "preposition", "grammar_form"]
]);
list(images.s10, 20, "U5", 41, [
  ["collar", "項圈"],
  ["owner", "主人"],
  ["pet", "寵物"],
  ["take ... for a walk", "帶……去散步", "verb_phrase", "phrase"],
  ["lick", "舔；舐", "verb"]
]);
add(images.s10, 20, "U5", 40, "foot", "腳；足", "noun", "spelling_change", { singularForm: "foot", pluralForm: "feet", notes: "單數→複數；各造一句" });
add(images.s10, 20, "U5", 40, "beside", "在旁邊", "preposition");

const headers = ["English","Chinese","PartOfSpeech","type","Class","Semester","Unit","Page","VocabularyId","ConceptId","ContentKind","AudioText","AcceptedAnswers","QuizModes","ExampleSentence","ExampleChinese","ExampleStatus","BaseForm","PastTense","PastParticiple","FullForm","ShortForm","RelationType","RelatedTerms","SingularForm","PluralForm","ClozePrompt","ClozeAnswer","NeedsReview","ReviewNotes","SourceKind","SourceFile","SourceImage","OCRConfidence"];
const exampleTranslations = {
  "Did you do the laundry? No, it slipped my mind.": "你洗衣服了嗎？沒有，我忘了。",
  "I’ll do my best to study English.": "我會盡力學習英文。",
  "I can’t see anything in the darkness.": "我在黑暗中什麼都看不見。",
  "Can you tell us the difference between a horse and a donkey?": "你能告訴我們馬和驢的不同嗎？",
  "He seemed very happy yesterday.": "他昨天似乎很開心。",
  "Everyone gasped when they saw the superstar.": "每個人看到那位巨星時都倒抽一口氣。",
  "After he found his dog, he smiled with relief.": "找到狗後，他寬慰地笑了。",
  "Could you tell me your business hours?": "請問你們的營業時間是幾點？",
  "There’s a traffic jam on Smith Road.": "Smith 路上有塞車。",
  "I like science fiction movies more than action movies.": "我喜歡科幻電影勝過動作電影。",
  "These clothes are of good quality.": "這些衣服的品質很好。",
  "He bought the diamond ring in cash.": "他用現金買了鑽戒。",
  "Could I pay for the meal by credit card?": "我可以用信用卡付餐費嗎？",
  "He said he wanted to go to Japan, but he went to America after all.": "他說他想去日本，但最後還是去了美國。",
  "Her hair is in pigtails.": "她綁著雙馬尾。",
  "He had a talent for music.": "他對音樂很有天份。",
  "While I was eating dinner, he came home.": "當我在吃晚餐的時候，他回家了。",
  "He suffered from depression.": "他患了憂鬱症。",
  "I hardly studied when I was 10.": "我十歲時幾乎不讀書的。",
  "There are hundreds of people in the park.": "公園裡有數以百計的人。",
  "Tom behaves well every time.": "Tom 每次都表現得很好。",
  "Recently, Mary has behaved strangely.": "最近 Mary 表現怪異。",
  "They no longer lived in this town.": "他們不再住在這個城鎮了。",
  "Mr. and Mrs. Lin love each other.": "林先生和林太太深愛彼此。",
  "I am like my mother.": "我像我媽媽。"
};
const esc = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replaceAll('"','""')}"` : s; };
const csv = [headers.join(","), ...rows.map((r) => {
  const forms = r.forms ? r.forms.split("|") : [];
  const structural = /待確認|詞性需確認/.test(r.notes || "");
  const content = r.type === "grammar_form" ? "grammar_pattern" : r.type === "spelling_change" ? "spelling_change" : r.type === "irregular_verb" ? "verb_forms" : r.type === "contraction_phrase" ? "contraction" : r.type === "word" ? "word" : "phrase";
  const nonNatural = /[<>=→/+]|_{2,}|\.{3}/.test(r.english);
  const audio = structural || nonNatural ? "" : r.english;
  const answers = r.acceptedAnswers || (forms.length ? forms.join("|") : r.english);
  const modes = r.type === "irregular_verb"
    ? "en_zh_choice|zh_en_choice|listening|spelling|verb_forms"
    : r.type === "spelling_change"
      ? "en_zh_choice|zh_en_choice|listening|spelling|form_change_choice"
      : structural || nonNatural
        ? "en_zh_choice|zh_en_choice"
        : "en_zh_choice|zh_en_choice|listening|spelling";
  const exampleChinese = r.exampleChinese || exampleTranslations[r.exampleSentence] || "";
  const vals = [r.english,r.chinese,r.pos,r.type,r.cls,r.semester,r.unit,r.page,"","",content,audio,answers,modes,r.exampleSentence || "",exampleChinese,r.exampleSentence ? "source_phrase" : "missing",forms[0] || "",forms[1] || "",forms[2] || "",r.type === "contraction_phrase" ? r.english.split("=")[1]?.trim() || "" : "",r.type === "contraction_phrase" ? r.english.split("=")[0]?.trim() || "" : "",r.type === "spelling_change" ? "spelling_change" : "","",r.singularForm || "",r.pluralForm || "","","",structural ? "Yes" : "No",r.notes || "","ocr",r.sourceFile,r.src,r.confidence || "0.96"];
  return vals.map(esc).join(",");
})].join("\n") + "\n";
await writeFile(out, csv, "utf8");
console.log(`Wrote ${rows.length} Way to Go 12 records to ${out}`);
