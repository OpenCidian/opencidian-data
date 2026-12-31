/** Builds from the pinned sources (run npm run fetch-sources first; CI does). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import { build, loadSources, type BuildResult } from "../scripts/lib/build.ts";
import { compare, EXPLAINED, HV_EXPLAINED, type HchWord } from "../scripts/lib/compare.ts";
import { loadCorrections } from "../scripts/lib/corrections.ts";
import { HANVIET_TABLES } from "../scripts/lib/hanviet-words.ts";
import { listedReading, NOT_THE_HSK_READING } from "../scripts/lib/hsk.ts";
import type { Entry } from "../scripts/lib/model.ts";

let r: BuildResult;
let src: ReturnType<typeof loadSources>;
const entry = (id: string): Entry => {
  const e = r.entries.find((x) => x.id === id);
  assert.ok(e, `${id} is missing`);
  return e;
};

before(() => {
  src = loadSources();
  r = build(src, loadCorrections().corrections);
});

test("a word gets Hán Việt for every character, Vietnamese, English, HSK", () => {
  const e = entry("觉得|覺得|jue2 de5");
  assert.equal(e.pinyin, "jué de");
  assert.deepEqual(e.hanviet.map((h) => h.readings[0]), ["giác", "đắc"]);
  assert.equal(e.vi?.src, "cvdict");
  assert.ok(e.vi!.senses.some((s) => s.includes("cảm thấy")));
  assert.ok(e.en.senses.includes("to feel (uncomfortable etc)"));
  assert.ok(e.hsk?.hsk2);
});

test("Hán Việt is per character, the same for both pronunciations of 觉", () => {
  assert.equal(entry("觉|覺|jiao4").hanviet[0]!.readings[0], "giác");
  assert.equal(entry("觉|覺|jue2").hanviet[0]!.readings[0], "giác");
});

test("common characters Unihan lacks get Thiều Chửu readings, through the traditional form when needed", () => {
  const hv = (ch: string) => r.chars.find((c) => c.char === ch)?.hanviet;
  assert.deepEqual(hv("父")?.readings.slice(0, 1), ["phụ"]);
  assert.equal(hv("电")?.readings[0], "điện");
  assert.equal(hv("这")?.readings[0], "giá");
  assert.equal(hv("细")?.readings[0], "tế", "Thiều Chửu over Unihan's Nôm reading (tới)");
  assert.equal(hv("值")?.via, "値", "glyph variant");
});

test("a correction is applied and marked", () => {
  const ban = r.chars.find((c) => c.char === "办")!;
  assert.deepEqual(ban.hanviet, { readings: ["biện", "bạn"], src: "correction" });
  const e = entry("办法|辦法|ban4 fa3");
  assert.equal(e.hanviet[0]!.src, "correction");
  assert.deepEqual(e.corrected, ["hanviet.0.readings"]);
  assert.ok(r.report.corrections.every((o) => o.status === "applied"));
});

test("classifiers are structured, not left in the Vietnamese", () => {
  const e = entry("觉|覺|jiao4");
  assert.deepEqual(e.classifiers?.items.map((c) => c.simp), ["场"]);
  assert.ok(!e.vi!.senses.some((s) => s.includes("LT:")));
});

test("the HSK level stays off a proper noun when an ordinary reading has it", () => {
  assert.equal(entry("高|高|Gao1").hsk, undefined);
  assert.equal(entry("高|高|gao1").hsk?.hsk3, 1);
  assert.ok(entry("北京|北京|Bei3 jing1").hsk, "the only reading keeps it");
});

test("the HSK level is on the everyday reading, and every listed exception exists", () => {
  assert.equal(entry("东西|東西|dong1 xi1").hsk, undefined);
  assert.ok(entry("东西|東西|dong1 xi5").hsk);
  assert.equal(entry("后|后|hou4").hsk, undefined);
  assert.ok(entry("后|後|hou4").hsk);
  assert.ok(entry("佛|佛|Fo2").hsk, "a proper noun that is the HSK word");
  for (const key of NOT_THE_HSK_READING) {
    const isListed = listedReading(key);
    const group = r.entries.filter((e) => e.simp === key.split("|")[0]);
    assert.ok(group.some((e) => isListed(e) && !e.hsk), key);
    assert.ok(group.some((e) => !isListed(e) && e.hsk), `${key}: no other reading has the level`);
  }
});

test("a character has every reading, the most used first, and says where the added ones come from", () => {
  const py = (ch: string) => r.chars.find((c) => c.char === ch)!.pinyin!;
  assert.deepEqual(py("行").readings.slice(0, 2), ["xíng", "háng"]);
  assert.deepEqual(py("觉"), { readings: ["jué", "jiào"], src: "makemeahanzi", extra: { readings: ["jiào"], src: "cc-cedict" } });
  assert.equal(py("还").readings[0], "hái");
  assert.equal(py("长").readings[0], "cháng");
  assert.equal(py("長").readings[0], "cháng");
  assert.equal(entry("那|那|nuo2").hsk, undefined, "a rare reading has no HSK level");
});

test("a variant form takes the main entry's Vietnamese, a different word doesn't", () => {
  assert.equal(entry("鸡|鷄|ji1").vi?.via, "鸡|雞|ji1");
  assert.ok(!entry("糖|醣|tang2").vi?.senses.includes("kẹo"));
});

test("Hán Việt: the reading that fits the word comes first, none is lost", () => {
  const hv = (id: string) => entry(id).hanviet.map((h) => h.readings[0]).join(" ");
  const want: Record<string, string> = {
    "银行|銀行|yin2 hang2": "ngân hàng", "行动|行動|xing2 dong4": "hành động", "音乐|音樂|yin1 yue4": "âm nhạc", "快乐|快樂|kuai4 le4": "khoái lạc",
    "长大|長大|zhang3 da4": "trưởng đại", "长城|長城|Chang2 cheng2": "trường thành", "调查|調查|diao4 cha2": "điều tra", "容易|容易|rong2 yi4": "dung dị",
    "交易|交易|jiao1 yi4": "giao dịch", "判断|判斷|pan4 duan4": "phán đoán", "政治|政治|zheng4 zhi4": "chính trị", "实现|實現|shi2 xian4": "thực hiện",
    "词汇|詞彙|ci2 hui4": "từ vựng", "汇率|匯率|hui4 lu:4": "hối suất", "由于|由於|you2 yu2": "do ư", "大使馆|大使館|da4 shi3 guan3": "đại sứ quán",
  };
  for (const [id, words] of Object.entries(want)) assert.equal(hv(id), words, id);
  assert.deepEqual([...entry("银行|銀行|yin2 hang2").hanviet[1]!.readings].sort(), ["hành", "hàng", "hạng", "hạnh"].sort());
});

test("the hand-made Hán Việt tables have no dead lines", () => {
  const words = new Set(r.entries.map((e) => e.simp));
  const readings = new Map<string, Set<string>>();
  for (const e of r.entries) for (const h of e.hanviet) for (const c of [h.char, h.trad]) if (c) readings.set(c, new Set([...(readings.get(c) ?? []), ...h.readings]));
  for (const [k, v] of Object.entries(HANVIET_TABLES.BY_PINYIN)) assert.ok(readings.get(k.split("|")[0]!)?.has(v), `${k} has no reading ${v}`);
  for (const [w, v] of Object.entries(HANVIET_TABLES.WORDS)) {
    assert.ok(words.has(w), `${w} is not in the dictionary`);
    const syl = v.split(" ");
    assert.equal(syl.length, [...w].length, w);
    syl.forEach((s, i) => s === "_" || assert.ok(readings.get([...w][i]!)!.has(s), `${w}: ${[...w][i]} has no reading ${s}`));
  }
});

test("HSK words have Hán Việt and Vietnamese", () => {
  assert.deepEqual(r.report.hanvietMissingHsk, {});
  assert.deepEqual(r.entries.filter((e) => e.hsk && !e.vi).map((e) => e.id), []);
});

test("coverage does not regress", () => {
  assert.ok(r.report.withVi / r.report.entries > 0.94, "Vietnamese meaning for > 94% of entries");
  assert.ok(r.report.withHanvietAllChars / r.report.entries > 0.95, "Hán Việt for every character in > 95% of entries");
});

test("every difference from hieu-chu-han's dictionary.json (sample) is explained", () => {
  const sample = JSON.parse(readFileSync(new URL("./fixtures/hieu-chu-han-sample.json", import.meta.url), "utf8")) as HchWord[];
  const { rows, hanviet } = compare(sample, r.entries, src.cvdict);
  const bad = rows.filter((x) => !(x.kind in EXPLAINED));
  assert.deepEqual(bad.map((x) => `${x.word.s} [${x.word.pt}] ${x.kind}`), []);
  const badHv = Object.keys(hanviet).filter((k) => !(k in HV_EXPLAINED));
  assert.deepEqual(badHv, [], "Hán Việt: hieu-chu-han had a reading OpenCidian lacks, or a difference with no explanation");
});

test("a pinyin correction changes the reading, not the id", () => {
  const e = entry("搕|搕|ke4");
  assert.deepEqual([e.pinyin, e.pinyinNum, e.corrected], ["kē", "ke1", ["pinyin"]]);
  const c = { reason: "r", evidence: "e", by: "x", date: "2026-12-31", target: { entry: "觉得|覺得|jue2 de5" }, field: "pinyin", set: ["jué dé"] };
  const w = build(src, [{ file: "t.yml", c }]).entries.find((x) => x.id === "觉得|覺得|jue2 de5")!;
  assert.deepEqual([w.pinyin, w.pinyinNum], ["jué dé", "jue2 de2"]);
});
