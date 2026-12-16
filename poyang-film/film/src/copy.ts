// All on-screen text. Times are film seconds (score: 60 bpm, one bar = 4 s).

export const POEM_OPEN = {
  cols: ["落霞与孤鹜齐飞", "秋水共长天一色"],
  by: "王勃《滕王阁序》",
};

export const CHAPTERS = [
  {
    at: 12.8,
    out: 17.2,
    num: "其一",
    word: "水",
    en: "I · WATER",
    pos: "bottom" as const,
    backing: 0.5,
  },
  {
    at: 56.3,
    out: 59.4,
    num: "其二",
    word: "羽",
    en: "II · WINGS",
    pos: "top" as const,
    tone: "light" as const,
  },
  {
    at: 88.6,
    out: 92.6,
    num: "其三",
    word: "和",
    en: "III · HARMONY",
    pos: "top" as const,
    backing: 0.16,
  },
];

export type Cap = {
  at: number;
  out: number;
  zh: string[];
  en: string[];
  pos: "left" | "bottom" | "free";
};

export const SAT_CAPTIONS: Cap[] = [
  {
    at: 17.6,
    out: 23.0,
    zh: ["长江南岸，庐山脚下", "中国最大的淡水湖"],
    en: [
      "South of the Yangtze, beneath Mount Lu —",
      "China's largest freshwater lake",
    ],
    pos: "bottom",
  },
  {
    at: 23.6,
    out: 28.0,
    zh: ["夏秋水涨，烟波浩渺"],
    en: ["In summer and autumn the waters swell", "into a boundless expanse"],
    pos: "left",
  },
  {
    at: 34.2,
    out: 39.3,
    zh: ["冬日水落", "草洲与碟形湖浮出水面"],
    en: ["As winter waters fall,", "meadows and shallow pools emerge"],
    pos: "bottom",
  },
  {
    at: 39.6,
    out: 44.0,
    zh: ["为远方的客人", "备下一场盛宴"],
    en: ["A feast laid out", "for guests from afar"],
    pos: "bottom",
  },
];

export const FLOOD = {
  at: 28.5,
  out: 33.7,
  cols: ["洪水一片", "枯水一线"],
  en: "A sea in flood · a thread in drought",
};

export const MIGRATION = {
  at: 48.6,
  out: 55.4,
  zh: ["每年冬天，七十余万只候鸟", "沿东亚—澳大利西亚迁飞通道而来"],
  en: [
    "Each winter, more than 700,000 migratory birds",
    "arrive along the East Asian–Australasian Flyway",
  ],
};

export type Shot = {
  key: string;
  at: number; // dissolve centre
  out: number;
  zh?: string;
  latin?: string;
  en?: string;
  move: [number, number, number, number, number, number]; // x0,y0,s0 -> x1,y1,s1 (percent offsets, scale)
  grade?: "ink";
  tone?: "light"; // bright frame: set type in ink instead of paper
  scrim?: number; // strength of the bottom shade behind type
  labelPos?: "right";
};

export const BIRDS: Shot[] = [
  {
    key: "common_cranes_sky",
    at: 56,
    out: 60,
    zh: "灰鹤",
    latin: "Grus grus",
    en: "Common Crane",
    move: [3, 1, 1.12, -2, 0, 1.06],
    tone: "light",
  },
  {
    key: "tundra_swans",
    at: 60,
    out: 64,
    zh: "小天鹅",
    latin: "Cygnus columbianus",
    en: "Tundra Swan",
    move: [2, 0, 1.06, -3, -1, 1.12],
    tone: "light",
  },
  {
    key: "siberian_family",
    at: 64,
    out: 72,
    zh: "白鹤",
    latin: "Leucogeranus leucogeranus",
    en: "Siberian Crane",
    move: [0, 1.5, 1.04, 2, -1, 1.16],
    scrim: 0.74,
  },
  {
    key: "spoonbills",
    at: 72,
    out: 76,
    zh: "白琵鹭",
    latin: "Platalea leucorodia",
    en: "Eurasian Spoonbill",
    move: [-2, 0, 1.1, 2, 0, 1.04],
    scrim: 0.66,
  },
  {
    key: "stork_flight",
    at: 76,
    out: 80,
    zh: "东方白鹳",
    latin: "Ciconia boyciana",
    en: "Oriental Stork",
    move: [-3, 0, 1.08, 3, -1, 1.14],
    tone: "light",
    labelPos: "right",
  },
  { key: "crane_takeoff", at: 80, out: 84, move: [0, 2, 1.18, 0, -2, 1.06] },
  {
    key: "swan_geese",
    at: 84,
    out: 88.6,
    zh: "鸿雁",
    latin: "Anser cygnoides",
    en: "Swan Goose",
    move: [1, 0, 1.04, -1, -1, 1.12],
    scrim: 0.8,
  },
];

export const SIBERIAN_NOTE = {
  at: 66.2,
  out: 71.4,
  zh: ["这里是全球最大的白鹤越冬地"],
  en: ["The world's largest wintering ground of the Siberian Crane"],
};

export const INK: Shot[] = [
  {
    key: "cormorant_mist",
    at: 88.6,
    out: 94,
    move: [0, 0, 1.03, 0, -1, 1.1],
    grade: "ink",
  },
  {
    key: "heron_landing",
    at: 94,
    out: 98.6,
    move: [2, 0, 1.12, -1, 0, 1.05],
    grade: "ink",
  },
  {
    key: "egret_mist",
    at: 98.6,
    out: 104,
    move: [0, 0, 1.0, 0, -0.5, 1.08],
    grade: "ink",
  },
];

export const POEM_INK = {
  at: 89.6,
  out: 94.6,
  cols: ["渔舟唱晚", "响穷彭蠡之滨"],
  note: "彭蠡，鄱阳湖古称",
  noteEn: "Pengli — the ancient name of Poyang Lake",
};

export const HARMONY: Cap = {
  at: 98.4,
  out: 103.6,
  zh: ["长江十年禁渔，渔舟泊岸", "人与万物，共此一湖"],
  en: [
    "Under the Yangtze's ten-year fishing ban the boats rest ashore;",
    "people and all living things share one lake",
  ],
  pos: "bottom",
};

export const FLOCK: Shot = {
  key: "crane_flock",
  at: 104,
  out: 110.4,
  move: [0, -1, 1.16, 0, 1, 1.02],
};

export const TITLE = {
  at: 110.0,
  stamp: 112.0,
  out: 116.2,
  zh: "鄱阳湖",
  sub: "万羽来归",
  en: "POYANG LAKE",
  enSub: "Where ten thousand wings return",
  seal: ["鄱", "湖"],
};

export const CREDITS = {
  at: 116.4,
  lines: [
    [
      "摄影 Photography",
      "Jiao Sun (孙娇) · CC BY 4.0　|　iNaturalist user b3x88xjwrdusjs9 · CC BY-SA 4.0　(经调色 colour-graded)",
    ],
    [
      "卫星影像 Imagery",
      "Contains modified Copernicus Sentinel data 2020, 2024",
    ],
    [
      "鹤鸣录音 Field recordings",
      "Garuda1982 · Soundholder · soundbytez (CC BY) · joakgust (CC0) — freesound.org",
    ],
    ["地图 Map data", "Natural Earth"],
    ["音乐 Music", "原创配乐 Original score"],
  ],
};

// every glyph used with the serif CJK face (for subsetting the 25 MB font)
export const ALL_TEXT =
  JSON.stringify({
    POEM_OPEN,
    CHAPTERS,
    SAT_CAPTIONS,
    FLOOD,
    MIGRATION,
    BIRDS,
    SIBERIAN_NOTE,
    POEM_INK,
    HARMONY,
    TITLE,
    CREDITS,
  }) +
  "长江湖口庐山南昌鄱阳湖西伯利亚蒙古高原北冰洋太平洋约公里白鹤小天鹅豆雁灰鹤鸿雁东方白鹳哥白尼哨兵号高水位枯水期年月日至";
