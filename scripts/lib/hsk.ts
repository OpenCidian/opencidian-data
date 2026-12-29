/** The HSK word lists (complete-hsk-vocabulary, complete.min.json). Only levels are used. */

interface HskWordRaw {
  s: string; // simplified
  l: string[]; // levels: o1..o6 (HSK 2.0), n1..n7 (HSK 3.0; n7 = levels 7-9), t* (undocumented, not used)
  f: { t: string; i: { n: string } }[]; // forms: traditional, numeric pinyin
}

export interface HskWord {
  simp: string;
  forms: { trad: string; pinyinNum: string }[];
  hsk2?: number;
  hsk3?: number;
}

export function parseHsk(text: string): HskWord[] {
  const raw = JSON.parse(text) as HskWordRaw[];
  return raw.map((w) => {
    const lv = (prefix: string) => {
      const levels = w.l.filter((l) => l.startsWith(prefix)).map((l) => Number(l.slice(1)));
      return levels.length ? Math.min(...levels) : undefined;
    };
    const word: HskWord = { simp: w.s, forms: w.f.map((f) => ({ trad: f.t, pinyinNum: f.i.n })) };
    const h2 = lv("o");
    const h3 = lv("n");
    if (h2 !== undefined) word.hsk2 = h2;
    if (h3 !== undefined) word.hsk3 = h3;
    return word;
  });
}

/**
 * The list gives a word's level to every reading of its spelling, but the HSK word is one of them: 东西 is dōng xi
 * (thing), not dōng xī (east and west). These readings (simp|CC-CEDICT pinyin) are the other ones and get no level,
 * so the everyday reading ranks first. Checked by hand among the HSK words with two ordinary readings; words where
 * both are everyday ones (过去, 出来, 精神, 转向) are left alone. No source ranks these: the choice is ours (made with Claude).
 *
 * The second part has the traditional form too (simp|trad|pinyin): words that sound the same and share the simplified
 * form. 后 is 後 (after), not 后 (empress); 面 is 面 (face, side) before 麵 (noodles). 佛 is Fó, not the fú of 仿佛.
 */
export const NOT_THE_HSK_READING = new Set([
  "上头|shang4 tou2", "下调|xia4 diao4", "世故|shi4 gu4", "东西|dong1 xi1", "为人|wei4 ren2", "人家|ren2 jia1", "便宜|bian4 yi2",
  "冷战|leng3 zhan5", "出息|chu1 xi1", "分量|fen1 liang4", "卷子|juan3 zi5", "口音|kou3 yin1", "告诉|gao4 su4", "土地|tu3 di5",
  "地方|di4 fang1", "地道|di4 dao4", "多少|duo1 shao3", "大夫|da4 fu1", "大方|da4 fang1", "大爷|da4 ye2", "女人|nu:3 ren5",
  "好事|hao4 shi4", "好吃|hao4 chi1", "好处|hao3 chu3", "妻子|qi1 zi3", "工夫|gong1 fu1", "开通|kai1 tong5", "得罪|de2 zui4",
  "恶心|e4 xin1", "所长|suo3 chang2", "把手|ba3 shou3", "摆设|bai3 she4", "教学|jiao1 xue2", "故事|gu4 shi4", "本事|ben3 shi4",
  "本色|ben3 shai3", "正当|zheng4 dang1", "温和|wen1 huo5", "澄清|deng4 qing1", "片子|pian4 zi5", "琢磨|zhuo2 mo2", "生意|sheng1 yi4",
  "看好|kan1 hao3", "省事|xing3 shi4", "空地|kong1 di4", "结实|jie1 shi2", "结果|jie1 guo3", "罢了|ba4 liao3", "老公|lao3 gong5",
  "裁缝|cai2 feng2", "说法|shuo1 fa3", "重点|chong2 dian3", "高中|gao1 zhong4",

  "佛|佛|fu2", "佛|彿|fu2", "佛|髴|fu2", "帆|颿|fan1", "糊|餬|hu2", "下面|下麵|xia4 mian4", "丑|丑|chou3",
  "并|併|bing4", "干|干|gan1", "了|瞭|liao3", "于|于|yu2", "云|云|yun2", "仿佛|仿佛|fang3 fu2", "伙|伙|huo3",
  "余|余|yu2", "你|妳|ni3", "局|侷|ju2", "局|跼|ju2", "系|係|xi4", "系|繫|xi4", "伞|繖|san3",
  "家|傢|jia1", "拟|儗|ni3", "冬|鼕|dong1", "几|几|ji1", "刮|颳|gua1", "制|製|zhi4", "剃|薙|ti4",
  "汇|彙|hui4", "千|韆|qian1", "只|秖|zhi1", "台|台|tai2", "台|檯|tai2", "台|颱|tai2", "吊|弔|diao4",
  "后|后|hou4", "向|嚮|xiang4", "周|周|zhou1", "咸|咸|xian2", "当|噹|dang1", "回|迴|hui2", "困|困|kun4",
  "团|糰|tuan2", "坝|垻|ba4", "坛|罈|tan2", "夸|夸|kua1", "奶|嬭|nai3", "它|牠|ta1", "年|秊|nian2",
  "录|彔|lu4", "雕|鵰|diao1", "复合|復合|fu4 he2", "愿|愿|yuan4", "蒙|懞|meng2", "蒙|濛|meng2", "蒙|矇|meng2",
  "扎|紮|zha1", "托|託|tuo1", "扣|釦|kou4", "拐|枴|guai3", "采|采|cai3", "搜|蒐|sou1", "摆|襬|bai3",
  "考|攷|kao3", "暗|闇|an4", "暂|蹔|zan4", "曲|麴|qu1", "望|朢|wang4", "松|松|song1", "板|闆|ban3",
  "机制|機製|ji1 zhi4", "毁|燬|hui3", "冲|沖|chong1", "注|註|zhu4", "游|遊|you2", "熏|薰|xun1", "获|穫|huo4",
  "秋|鞦|qiu1", "筑|筑|zhu4", "签|籤|qian1", "粗|麤|cu1", "糖|醣|tang2", "编制|編製|bian1 zhi4", "致|緻|zhi4",
  "腿|骽|tui3", "台风|臺風|tai2 feng1", "药|葯|yao4", "表|錶|biao3", "里|里|li3", "证|証|zheng4", "钟|鍾|zhong1",
  "闲|閑|xian2", "面|麵|mian4", "面子|麵子|mian4 zi5", "须|鬚|xu1", "鲜|鱻|xian1",
]);

/** Does an entry match a key of the list: "simp|pinyin" (any traditional form) or "simp|trad|pinyin"? */
export function listedReading(key: string): (e: { id: string; simp: string; pinyinNum: string }) => boolean {
  return (e) => e.id === key || `${e.simp}|${e.pinyinNum}` === key;
}

/**
 * The reading to put first where text frequency misleads, because it counts the character inside words: 长 is cháng
 * (long) on its own, though zhǎng is more frequent. Ours (made with Claude), like the list above.
 */
export const MAIN_READING: Record<string, string> = { 长: "cháng", 教: "jiāo", 脏: "zāng", 挣: "zhèng", 漂: "piāo", 切: "qiē", 咳: "ké", 呵: "hē", 哄: "hǒng" };
