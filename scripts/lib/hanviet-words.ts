/**
 * Which Hán Việt reading a character has in a word. Thiều Chửu lists a character's readings in its own order, but the
 * word decides: 银行 is ngân hàng, 行动 is hành động. In this order:
 *
 * 1. WORDS: words listed by hand;
 * 2. the word's own Vietnamese, when it contains exactly one combination of the readings (银行 "ngân hàng");
 * 3. BY_PINYIN: the reading that goes with the Mandarin pronunciation (行 háng → hàng), or with every one of them.
 *
 * Only the order changes: every reading stays, and each one is in the source. 1 and 3 are ours (made with Claude,
 * checked against the 5,700 words of 2).
 */

/** Character → reading, for every pronunciation; "字|pinyin" → reading, for one. A reading the source lacks is ignored. */
const BY_PINYIN: Record<string, string> = Object.fromEntries(
  `中|zhong4 trúng; 假|jia4 giá; 几|ji3 kỉ; 分|fen4 phận; 场 trường; 好|hao4 hiếu; 妈 ma; 姐 thư; 少|shao4 thiếu; 山 sơn; 差 sai;
  干|gan1 can; 弟 đệ; 时 thời; 本 bản; 机 cơ; 椅 ỷ; 校 hiệu; 正 chính; 的|di4 đích; 累|lei3 lũy; 累|lei4 lụy; 行|hang2 hàng;
  重|chong2 trùng; 钱 tiền; 难|nan4 nạn; 生 sinh; 兴|xing4 hứng; 为|wei4 vị; 乐|le4 lạc; 乐|yue4 nhạc; 单 đơn;
  占|zhan4 chiếm; 司 tư; 处|chu4 xứ; 处|chu5 xứ; 应|ying1 ưng; 当|dang4 đáng; 数 số; 数|shu3 sổ; 更|geng4 cánh; 相|xiang4 tướng;
  称|chen4 xứng; 空|kong4 khống; 般 ban; 传|chuan2 truyền; 创|chuang4 sáng; 台 đài; 强|qiang3 cưỡng; 彩 thái; 采 thái;
  属 thuộc; 将|jiang4 tướng; 担 đảm; 朝|chao2 triều; 散|san3 tản; 烟 yên; 示 thị; 调|diao4 điệu; 退 thoái; 较 giảo; 访 phỏng;
  与|yu4 dự; 刺 thích; 县 huyện; 帅 soái; 弹|tan2 đàn; 恶|wu4 ố; 懒 lãn; 抬 đài; 扮 ban; 挑|tiao3 khiêu; 治 trị; 料 liệu; 汇 hối; 彙 vựng;
  综 tổng; 载 tải; 降|jiang4 giáng; 仿 phỏng; 冠|guan4 quán; 匹 thất; 咐 phó; 咨 tư; 幅 bức; 档 đáng; 眉 mi; 藏|zang4 tạng;
  闲 nhàn; 肠 trường; 丧|sang4 táng; 予 dữ; 冲 xung; 塞|sai4 tái; 据 cứ; 探 thám; 援 viện; 泄 tiết; 歹 đãi; 监 giám; 遥 dao;
  铺|pu4 phố; 霸 bá; 辐 bức; 裸 khỏa; 禅 thiền; 屯 đồn; 只|zhi3 chỉ; 未 vị; 王 vương; 易|yi4 dịch; 断 đoạn; 使 sử; 和 hòa; 觉 giác;
  长|chang2 trường; 长|zhang3 trưởng; 分|fen5 phận; 政 chính; 实 thực; 容 dung; 任 nhiệm; 顶 đỉnh; 矿 khoáng; 间|jian4 gián;
  庸 dung; 延 diên; 领 lĩnh; 尽 tận; 会|kuai4 cối;
  大 đại; 不 bất; 过 quá; 下 hạ; 观 quan; 复 phục; 复|fu4 phục; 複 phức; 復 phục`
    .split(";")
    .map((x) => x.trim().split(" ") as [string, string]),
);

/** Word → its Hán Việt, syllable by syllable; "_" leaves a character to the other rules. */
const WORDS: Record<string, string> = Object.fromEntries(
  `判断 _ đoán; 诊断 _ đoán; 决断 _ đoán; 断定 đoán _; 断言 đoán _; 果断 _ đoán; 独断 _ đoán; 武断 _ đoán; 论断 _ đoán;
  容易 _ dị; 好容易 _ _ dị; 好不容易 _ _ _ dị; 简易 _ dị; 轻易 _ dị; 平易近人 _ dị _ _; 不易 _ dị; 来之不易 _ _ _ dị;
  调查 điều _; 调动 điều _; 调度 điều _; 调研 điều _; 调换 điều _; 抽调 _ điều; 强调 cường điệu; 单调 đơn điệu;
  大使 _ sứ; 使馆 sứ _; 大使馆 _ sứ _; 天使 _ sứ; 使者 sứ _; 使节 sứ _; 使命 sứ _; 出使 _ sứ; 仿佛 phảng _;
  比例 tỉ _; 比率 tỉ _; 比重 tỉ _; 对比 _ tỉ; 比价 tỉ _; 解放 giải phóng; 音乐 âm nhạc; 快乐 khoái lạc; 银行 ngân hàng; 重要 trọng yếu;
  领导 lãnh đạo; 领事 lãnh sự; 领事馆 lãnh sự quán; 首领 _ lãnh; 推理 suy _; 推论 suy _; 推测 suy _; 推断 suy đoán; 推想 suy _; 股份 _ phần; 责任 _ nhiệm; 会计 cối kế;
  要求 yêu cầu; 长城 trường thành; 校长 hiệu trưởng; 重复 trùng phục; 复杂 phức tạp; 复习 phục tập; 会议 hội nghị; 便宜 tiện nghi;
  发行 phát hành; 旅行 lữ hành; 行李 hành _; 作为 _ vi; 成为 _ vi; 认为 _ vi; 行为 _ vi; 为了 vị _; 因为 _ vị; 作乐 _ nhạc; 乐观 lạc quan`
    .split(";")
    .map((x) => { const [w, ...r] = x.trim().split(/\s+/); return [w!, r.join(" ")]; }),
);

interface Item { char: string; trad?: string; readings: string[] }

const first = (readings: string[], r: string) => [r, ...readings.filter((x) => x !== r)];

/** The combination of readings the Vietnamese contains, when it contains exactly one. */
function inMeaning(items: Item[], senses: string[]): string[] | null {
  if (items.length < 2 || items.length > 4) return null;
  const text = ` ${senses.join(" ; ").normalize("NFC").toLowerCase().replace(/[^\p{L}]+/gu, " ")} `;
  let combos: string[][] = [[]];
  for (const it of items) combos = combos.flatMap((c) => it.readings.map((r) => [...c, r]));
  const hits = combos.filter((c) => c.length === items.length && text.includes(` ${c.join(" ")} `));
  return hits.length === 1 ? hits[0]! : null;
}

/** The same items, each with the reading that fits the word first. */
export function orderHanviet<T extends Item>(word: string, pinyinNum: string, items: T[], senses: string[]): T[] {
  const py = pinyinNum.toLowerCase().split(" ");
  const aligned = py.length === items.length;
  const listed = WORDS[word]?.split(" ");
  const meant = inMeaning(items, senses);
  return items.map((it, i) => {
    if (it.readings.length < 2) return it;
    const at = (ch: string | undefined) => (ch ? ((aligned ? BY_PINYIN[`${ch}|${py[i]}`] : undefined) ?? BY_PINYIN[ch]) : undefined);
    const pick = [listed?.[i], meant?.[i], at(it.trad), at(it.char)].find((r) => r && it.readings.includes(r));
    return pick && pick !== it.readings[0] ? { ...it, readings: first(it.readings, pick) } : it;
  });
}

export const HANVIET_TABLES = { BY_PINYIN, WORDS };
