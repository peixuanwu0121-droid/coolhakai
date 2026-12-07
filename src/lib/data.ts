export type Vocab = { word: string; pinyin: string; meaning: string };
export type Lesson = {
  id: string; category: string; title: string; hakkaText: string; pinyin: string;
  mandarinText: string; audioUrl?: string | null; vocabularyJson: Vocab[];
  duration?: string; color?: string;
};

export const lessons: Lesson[] = [
  { id: "tea-break", category: "職場", title: "茶水間的新朋友", hakkaText: "你食飽吂？來𠊎這位坐。", pinyin: "ngiˇ siidˋ bauˋ mangˇ? loiˇ ngaiˇ liaˊ vi cuˇ.", mandarinText: "你吃飽了嗎？來我這邊坐。", duration: "3 分鐘", color: "peach", vocabularyJson: [{ word: "食飽吂", pinyin: "siidˋ bauˋ mangˇ", meaning: "吃飽了嗎？日常親切問候" }, { word: "這位", pinyin: "liaˊ vi", meaning: "這裡、這邊" }, { word: "坐", pinyin: "cuˇ", meaning: "坐下來聊聊" }] },
  { id: "drink-order", category: "生活", title: "手搖飲點一杯", hakkaText: "𠊎愛一杯珍珠奶茶，半糖少冰。", pinyin: "ngaiˇ oiˋ idˋ biˊ zhinˊ zuˊ naiˋ caˇ, banˋ tongˇ soˋ bingˊ.", mandarinText: "我要一杯珍珠奶茶，半糖少冰。", duration: "3 分鐘", color: "lavender", vocabularyJson: [{ word: "𠊎愛", pinyin: "ngaiˇ oiˋ", meaning: "我要、我想要" }, { word: "半糖", pinyin: "banˋ tongˇ", meaning: "半份甜度" }, { word: "少冰", pinyin: "soˋ bingˊ", meaning: "少一點冰塊" }] },
  { id: "weekend-home", category: "生活", title: "週末返鄉報平安", hakkaText: "拜六𠊎會轉屋下，毋使愁。", pinyin: "baiˋ liugˋ ngaiˇ voiˊ zhonˋ vugˋ haˊ, mˇ siiˋ seuˇ.", mandarinText: "星期六我會回家，不用擔心。", duration: "3 分鐘", color: "mint", vocabularyJson: [{ word: "拜六", pinyin: "baiˋ liugˋ", meaning: "星期六" }, { word: "轉屋下", pinyin: "zhonˋ vugˋ haˊ", meaning: "回家、返鄉" }, { word: "毋使愁", pinyin: "mˇ siiˋ seuˇ", meaning: "不用擔心" }] },
  { id: "meeting", category: "職場", title: "會議上的好提案", hakkaText: "𠊎有一個想法，大家來討論。", pinyin: "ngaiˇ iuˊ idˋ geˋ xiongˋ faˊ, taiˋ gaˊ loiˇ toˋ lunˋ.", mandarinText: "我有一個想法，大家一起來討論。", duration: "3 分鐘", color: "blue", vocabularyJson: [{ word: "想法", pinyin: "xiongˋ faˊ", meaning: "提議、點子" }, { word: "大家", pinyin: "taiˋ gaˊ", meaning: "所有人、我們一起" }, { word: "討論", pinyin: "toˋ lunˋ", meaning: "交換意見" }] },
  { id: "after-work", category: "娛樂", title: "下班約個晚餐", hakkaText: "暗晡下班後，一起去食飯好無？", pinyin: "amˊ buˊ haˊ banˊ heu, idˋ hiˊ heˊ siidˋ fanˋ hoˋ moˇ?", mandarinText: "今晚下班後，一起去吃飯好嗎？", duration: "3 分鐘", color: "yellow", vocabularyJson: [{ word: "暗晡", pinyin: "amˊ buˊ", meaning: "晚上、今晚" }, { word: "食飯", pinyin: "siidˋ fanˋ", meaning: "吃飯" }, { word: "好無", pinyin: "hoˋ moˇ", meaning: "好嗎？" }] },
];

export const media = { id: "sorais", title: "何年何月", artist: "黃子軒與山平快", youtubeId: "4gVf9sXpPSk", lyricsJson: [
  { time: 0, hakka: "日頭出來𠊎就行", pinyin: "ngidˋ teuˇ chudˋ loiˇ ngaiˇ qiuˋ hangˇ", mandarin: "太陽出來我就出發", words: [{ word: "日頭", meaning: "太陽" }, { word: "行", meaning: "走、出發" }] },
  { time: 12, hakka: "行過城市个每一條街", pinyin: "hangˇ goˋ siiˊ siiˇ geˋ moiˊ idˋ tiauˇ gaiˊ", mandarin: "走過城市的每一條街", words: [{ word: "城市", meaning: "都市" }, { word: "街", meaning: "街道" }] },
  { time: 24, hakka: "心肝肚有一蕊花", pinyin: "simˊ gonˊ duˋ iuˊ idˋ luiˊ faˊ", mandarin: "心裡開著一朵花", words: [{ word: "心肝肚", meaning: "心裡" }, { word: "蕊", meaning: "朵，花朵的量詞" }] },
  { time: 36, hakka: "照著𠊎兜行落去", pinyin: "zhauˋ zhe ngaiˇ deuˊ hangˇ logˋ hiˋ", mandarin: "照亮我們繼續走下去", words: [{ word: "𠊎兜", meaning: "我們" }, { word: "落去", meaning: "繼續下去" }] },
] };
