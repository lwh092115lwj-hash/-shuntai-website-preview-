// All on-screen text. Times are film seconds (score: 60 bpm, one bar = 4 s).

export const POEM_OPEN = {
  cols: ["落霞与孤鹜齐飞", "秋水共长天一色"],
  by: "王勃《滕王阁序》",
};

export const CHAPTERS = [
  {
    at: 12.6,
    out: 16.3,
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
  lines?: number[]; // absolute start of each Chinese line, synced to the narration
};

export const SAT_CAPTIONS: Cap[] = [
  {
    at: 16.6,
    out: 23.2,
    lines: [16.6, 17.92],
    zh: ["长江南岸，庐山脚下", "是中国最大的淡水湖——鄱阳湖"],
    en: [
      "South of the Yangtze, beneath Mount Lu,",
      "lies China's largest freshwater lake — Poyang",
    ],
    pos: "bottom",
  },
  {
    at: 23.6,
    out: 28.1,
    zh: ["夏秋水涨，烟波浩渺，一望无际"],
    en: ["In summer and autumn the waters swell", "into a boundless expanse"],
    pos: "left",
  },
  {
    at: 33.7,
    out: 39.0,
    lines: [33.7, 35.02],
    zh: ["入冬水落", "草洲与碟形湖，渐次浮出水面"],
    en: ["As winter waters fall,", "meadows and shallow pools slowly emerge"],
    pos: "bottom",
  },
  {
    at: 39.4,
    out: 43.5,
    lines: [39.4, 40.91],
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

export const MIGRATION: Cap = {
  at: 45.9,
  out: 55.2,
  lines: [45.9, 47.08, 51.89],
  zh: [
    "每年冬天，七十余万只候鸟",
    "沿着东亚—澳大利西亚迁飞通道",
    "飞越千山万水，来到这里",
  ],
  en: [
    "Each winter, more than 700,000 migratory birds",
    "follow the East Asian–Australasian Flyway",
    "across mountains and rivers, to arrive here",
  ],
  pos: "free",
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
    key: "crane_pair",
    at: 56,
    out: 60,
    zh: "灰鹤",
    latin: "Grus grus",
    en: "Common Crane",
    move: [0, 1, 1.1, 2, 0, 1.04],
    tone: "light",
  },
  {
    key: "swan_flight",
    at: 60,
    out: 64,
    zh: "小天鹅",
    latin: "Cygnus columbianus",
    en: "Tundra Swan",
    move: [2, 0, 1.06, -2, -1, 1.12],
  },
  {
    key: "siberian_pair",
    at: 64,
    out: 68,
    move: [-1, 1, 1.04, 1, -1, 1.12],
  },
  {
    key: "siberian_flock_ground",
    at: 68,
    out: 72,
    zh: "白鹤",
    latin: "Leucogeranus leucogeranus",
    en: "Siberian Crane",
    move: [0, 1, 1.12, 0, 0, 1.04],
    scrim: 0.78,
  },
  {
    key: "spoonbill_trio",
    at: 72,
    out: 76,
    zh: "白琵鹭",
    latin: "Platalea leucorodia",
    en: "Eurasian Spoonbill",
    move: [-2, 0, 1.1, 2, 0, 1.04],
    tone: "light",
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
  {
    key: "avocet_flock",
    at: 80,
    out: 84,
    zh: "反嘴鹬",
    latin: "Recurvirostra avosetta",
    en: "Pied Avocet",
    move: [0, 0, 1.02, 0, 0, 1.12],
  },
  {
    key: "swan_goose_flight",
    at: 84,
    out: 88.6,
    zh: "鸿雁",
    latin: "Anser cygnoides",
    en: "Swan Goose",
    move: [1, 0, 1.04, -1, -1, 1.12],
    labelPos: "right",
  },
];

export const SIBERIAN_NOTE: Cap = {
  at: 64.6,
  out: 68.5,
  zh: ["这里，是全球最大的白鹤越冬地"],
  en: ["home to the world's largest wintering flock of Siberian Cranes"],
  pos: "bottom",
};

export const WINTER_NOTE: Cap = {
  at: 80.4,
  out: 84.5,
  lines: [80.4, 82.78],
  zh: ["它们在这里觅食、栖息", "度过一整个冬天"],
  en: ["Here they feed and rest", "through the long winter"],
  pos: "bottom",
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
    out: 101.5,
    move: [0, 0, 1.0, 0, -0.5, 1.05],
    grade: "ink",
  },
  {
    key: "birdwatchers",
    at: 101.5,
    out: 104,
    move: [0, 0, 1.08, 0, -1, 1.02],
    grade: "ink",
    scrim: 0.85,
  },
];

export const POEM_INK = {
  at: 89.6,
  out: 94.6,
  cols: ["渔舟唱晚", "响穷彭蠡之滨"],
  note: "彭蠡，是鄱阳湖的古称",
  noteEn: "Pengli — the ancient name of Poyang Lake",
  noteAt: 94.7,
  noteOut: 98.2,
};

export const HARMONY: Cap = {
  at: 98.0,
  out: 104.3,
  lines: [98.0, 101.54],
  zh: ["长江十年禁渔，渔舟停泊", "人与万物，共此一湖"],
  en: [
    "Under the Yangtze's ten-year fishing ban the boats rest ashore;",
    "people and all living things share one lake",
  ],
  pos: "bottom",
};

export const FLOCK: Shot = {
  key: "siberian_takeoff",
  at: 104,
  out: 110.4,
  move: [0, 1, 1.16, 0, -1, 1.04],
};

export const RETURN_NOTE: Cap = {
  at: 105.3,
  out: 109.0,
  zh: ["年复一年，它们如约而至"],
  en: ["Year after year, they return as promised"],
  pos: "bottom",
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
      "小铖 Smalltown · Logan Fu · 桃子 · 冰鹡鸰 · vasiliipavlov (CC BY-NC 4.0)",
    ],
    [
      "",
      "Jiao Sun 孙娇 (CC BY 4.0) · b3x88xjwrdusjs9 (CC BY-SA 4.0) — iNaturalist，经调色",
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
    ["旁白 Narration", "微软 Edge 语音合成 · 云健"],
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
    WINTER_NOTE,
    RETURN_NOTE,
    POEM_INK,
    HARMONY,
    TITLE,
    CREDITS,
  }) +
  "长江湖口庐山南昌鄱阳湖西伯利亚蒙古高原北冰洋太平洋约公里白鹤小天鹅豆雁灰鹤鸿雁东方白鹳哥白尼哨兵号高水位枯水期年月日至";
