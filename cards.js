// 模块 1：初始化牌组 —— 78 张韦特塔罗牌
const MAJOR = [
  ["The Fool", "愚者", "☉"], ["The Magician", "魔术师", "∞"], ["The High Priestess", "女祭司", "☾"],
  ["The Empress", "皇后", "♀"], ["The Emperor", "皇帝", "♈"], ["The Hierophant", "教皇", "♉"],
  ["The Lovers", "恋人", "♊"], ["The Chariot", "战车", "♋"], ["Strength", "力量", "♌"],
  ["The Hermit", "隐士", "♍"], ["Wheel of Fortune", "命运之轮", "☸"], ["Justice", "正义", "♎"],
  ["The Hanged Man", "倒吊人", "♆"], ["Death", "死神", "♏"], ["Temperance", "节制", "♐"],
  ["The Devil", "恶魔", "♑"], ["The Tower", "高塔", "♂"], ["The Star", "星星", "★"],
  ["The Moon", "月亮", "☽"], ["The Sun", "太阳", "☀"], ["Judgement", "审判", "♇"], ["The World", "世界", "♄"]
];
const ROMAN = ["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
const SUITS = [
  { en: "Wands", zh: "权杖", glyph: "🜂", color: "#e0894a" },
  { en: "Cups", zh: "圣杯", glyph: "🜄", color: "#5aa7d8" },
  { en: "Swords", zh: "宝剑", glyph: "🜁", color: "#b9c3d6" },
  { en: "Pentacles", zh: "星币", glyph: "🜃", color: "#d6b44a" }
];
const RANKS = [
  ["Ace", "王牌", "A"], ["Two", "二", "2"], ["Three", "三", "3"], ["Four", "四", "4"], ["Five", "五", "5"],
  ["Six", "六", "6"], ["Seven", "七", "7"], ["Eight", "八", "8"], ["Nine", "九", "9"], ["Ten", "十", "10"],
  ["Page", "侍从", "P"], ["Knight", "骑士", "Kn"], ["Queen", "王后", "Q"], ["King", "国王", "K"]
];

const TAROT_DECK = [
  ...MAJOR.map(([en, zh, glyph], i) => ({
    id: i, arcana: "major", name: en, chineseName: zh, glyph, numeral: ROMAN[i], color: "#c9a7ff"
  })),
  ...SUITS.flatMap((s, si) => RANKS.map(([en, zh, short], ri) => ({
    id: 22 + si * 14 + ri, arcana: "minor", suit: s.en,
    name: `${en} of ${s.en}`, chineseName: `${s.zh}${zh}`,
    glyph: s.glyph, numeral: short, color: s.color
  })))
];
