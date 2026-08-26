/**
 * 四柱八字排盘（零第三方依赖，ES module）。
 * 时区一律按北京时间 UTC+8。
 */

const J2000 = 2451545.0;
const UNIX_JD = 2440587.5;
const BJ_OFFSET_MS = 8 * 60 * 60 * 1000;
const MS_PER_DAY = 86400000;

const GAN = "甲乙丙丁戊己庚辛壬癸";
const ZHI = "子丑寅卯辰巳午未申酉戌亥";
const GAN_WUXING = "木木火火土土金金水水";
const ZHI_LIST = [...ZHI];
const SHICHEN_SET = new Set(ZHI_LIST);

const JIE_DEFS = [
  [315, "立春", 2],
  [345, "惊蛰", 3],
  [15, "清明", 4],
  [45, "立夏", 5],
  [75, "芒种", 6],
  [105, "小暑", 7],
  [135, "立秋", 8],
  [165, "白露", 9],
  [195, "寒露", 10],
  [225, "立冬", 11],
  [255, "大雪", 0],
  [285, "小寒", 1],
];
const JIE_LONGS = JIE_DEFS.map((item) => item[0]);
const ZHONGQI_LONGS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const YUE_GAN_YIN = {
  0: 2,
  5: 2,
  1: 4,
  6: 4,
  2: 6,
  7: 6,
  3: 8,
  8: 8,
  4: 0,
  9: 0,
};

const ZI_SHI_GAN = {
  0: 0,
  5: 0,
  1: 2,
  6: 2,
  2: 4,
  7: 4,
  3: 6,
  8: 6,
  4: 8,
  9: 8,
};

const CANGGAN = {
  子: [["癸", "水"]],
  丑: [["己", "土"], ["癸", "水"], ["辛", "金"]],
  寅: [["甲", "木"], ["丙", "火"], ["戊", "土"]],
  卯: [["乙", "木"]],
  辰: [["戊", "土"], ["乙", "木"], ["癸", "水"]],
  巳: [["丙", "火"], ["庚", "金"], ["戊", "土"]],
  午: [["丁", "火"], ["己", "土"]],
  未: [["己", "土"], ["丁", "火"], ["乙", "木"]],
  申: [["庚", "金"], ["壬", "水"], ["戊", "土"]],
  酉: [["辛", "金"]],
  戌: [["戊", "土"], ["辛", "金"], ["丁", "火"]],
  亥: [["壬", "水"], ["甲", "木"]],
};

const SHISHEN_SAME = ["比肩", "食神", "偏财", "偏官", "偏印"];
const SHISHEN_DIFF = ["劫财", "伤官", "正财", "正官", "正印"];

const TIANYI = {
  甲: ["丑", "未"],
  戊: ["丑", "未"],
  乙: ["子", "申"],
  己: ["子", "申"],
  丙: ["亥", "酉"],
  丁: ["亥", "酉"],
  壬: ["卯", "巳"],
  癸: ["卯", "巳"],
  庚: ["丑", "未", "寅", "午"],
  辛: ["寅", "午"],
};

const TIANDE = {
  寅: ["gan", "丁"],
  卯: ["zhi", "申"],
  辰: ["gan", "壬"],
  巳: ["gan", "辛"],
  午: ["zhi", "亥"],
  未: ["gan", "甲"],
  申: ["gan", "癸"],
  酉: ["zhi", "寅"],
  戌: ["gan", "丙"],
  亥: ["gan", "乙"],
  子: ["gan", "己"],
  丑: ["gan", "庚"],
};

const YUEDE = {
  寅: "丙",
  午: "丙",
  戌: "丙",
  申: "壬",
  子: "壬",
  辰: "壬",
  亥: "甲",
  卯: "甲",
  未: "甲",
  巳: "庚",
  酉: "庚",
  丑: "庚",
};

const WENCHANG = {
  甲: "巳",
  乙: "午",
  丙: "申",
  丁: "酉",
  戊: "申",
  己: "酉",
  庚: "亥",
  辛: "子",
  壬: "寅",
  癸: "卯",
};

const XUETANG = {
  甲: "亥",
  乙: "午",
  丙: "寅",
  丁: "酉",
  戊: "寅",
  己: "酉",
  庚: "巳",
  辛: "子",
  壬: "申",
  癸: "卯",
};

const CIGUAN = {
  甲: "寅",
  乙: "卯",
  丙: "巳",
  丁: "午",
  戊: "巳",
  己: "午",
  庚: "申",
  辛: "酉",
  壬: "亥",
  癸: "子",
};

const SANHE = {
  寅: "火",
  午: "火",
  戌: "火",
  申: "水",
  子: "水",
  辰: "水",
  巳: "金",
  酉: "金",
  丑: "金",
  亥: "木",
  卯: "木",
  未: "木",
};

const JIANGXING = { 火: "午", 水: "子", 金: "酉", 木: "卯" };
const HUAGAI = { 火: "戌", 水: "辰", 金: "丑", 木: "未" };
const YIMA = { 火: "申", 水: "寅", 金: "亥", 木: "巳" };
const JIESHA = { 水: "巳", 火: "亥", 金: "寅", 木: "申" };
const ZAISHA = { 水: "午", 火: "子", 金: "卯", 木: "酉" };
const WANGSHEN = { 水: "亥", 火: "巳", 金: "申", 木: "寅" };
const TAOHUA = { 火: "卯", 水: "酉", 金: "午", 木: "子" };

const GUCHEN = {
  亥: "寅",
  子: "寅",
  丑: "寅",
  寅: "巳",
  卯: "巳",
  辰: "巳",
  巳: "申",
  午: "申",
  未: "申",
  申: "亥",
  酉: "亥",
  戌: "亥",
};

const GUASU = {
  亥: "戌",
  子: "戌",
  丑: "戌",
  寅: "丑",
  卯: "丑",
  辰: "丑",
  巳: "辰",
  午: "辰",
  未: "辰",
  申: "未",
  酉: "未",
  戌: "未",
};

const JINYU = {
  甲: "辰",
  乙: "巳",
  丙: "未",
  丁: "申",
  戊: "未",
  己: "申",
  庚: "戌",
  辛: "亥",
  壬: "丑",
  癸: "寅",
};

const YANGBLADE = {
  甲: "卯",
  乙: "寅",
  丙: "午",
  丁: "巳",
  戊: "午",
  己: "巳",
  庚: "酉",
  辛: "子",
  壬: "子",
  癸: "亥",
};

const YUANCHEN_FORWARD = {
  子: "未",
  丑: "申",
  寅: "酉",
  卯: "戌",
  辰: "亥",
  巳: "子",
  午: "丑",
  未: "寅",
  申: "卯",
  酉: "辰",
  戌: "巳",
  亥: "午",
};

const YUANCHEN_REVERSE = {
  子: "巳",
  丑: "午",
  寅: "未",
  卯: "申",
  辰: "酉",
  巳: "戌",
  午: "亥",
  未: "子",
  申: "丑",
  酉: "寅",
  戌: "卯",
  亥: "辰",
};

const XUEREN = {
  寅: "午",
  卯: "未",
  辰: "申",
  巳: "酉",
  午: "戌",
  未: "亥",
  申: "子",
  酉: "丑",
  戌: "寅",
  亥: "卯",
  子: "辰",
  丑: "巳",
};

const GAN_LABELS = ["年干", "月干", "日干", "时干"];
const ZHI_LABELS = ["年支", "月支", "日支", "时支"];
const MDH_ZHI_LABELS = ["月支", "日支", "时支"];

const SHICHEN_MID = {
  子: [0, 0],
  丑: [2, 0],
  寅: [4, 0],
  卯: [6, 0],
  辰: [8, 0],
  巳: [10, 0],
  午: [12, 0],
  未: [14, 0],
  申: [16, 0],
  酉: [18, 0],
  戌: [20, 0],
  亥: [22, 0],
};

const SHICHEN_BOUNDARIES_MIN = [60, 180, 300, 420, 540, 660, 780, 900, 1020, 1140, 1260, 1380];

const LUNAR_DAY_NAMES = {
  1: "初一",
  2: "初二",
  3: "初三",
  4: "初四",
  5: "初五",
  6: "初六",
  7: "初七",
  8: "初八",
  9: "初九",
  10: "初十",
  11: "十一",
  12: "十二",
  13: "十三",
  14: "十四",
  15: "十五",
  16: "十六",
  17: "十七",
  18: "十八",
  19: "十九",
  20: "二十",
  21: "廿一",
  22: "廿二",
  23: "廿三",
  24: "廿四",
  25: "廿五",
  26: "廿六",
  27: "廿七",
  28: "廿八",
  29: "廿九",
  30: "三十",
};

const LUNAR_MONTH_NAMES = {
  1: "正月",
  2: "二月",
  3: "三月",
  4: "四月",
  5: "五月",
  6: "六月",
  7: "七月",
  8: "八月",
  9: "九月",
  10: "十月",
  11: "十一月",
  12: "十二月",
};

function mod(n, m) {
  return ((n % m) + m) % m;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function makeDate(year, month, day) {
  return { year, month, day };
}

function beijingToMs(year, month, day, hour = 0, minute = 0, second = 0) {
  return Date.UTC(year, month - 1, day, hour - 8, minute, second);
}

function msToBeijing(ms) {
  const utc = ms + BJ_OFFSET_MS;
  const d = new Date(utc);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    getTime() {
      return ms;
    },
  };
}

function beijing(year, month, day, hour = 0, minute = 0, second = 0) {
  const ms = beijingToMs(year, month, day, hour, minute, second);
  return msToBeijing(ms);
}

function dateToMs(d) {
  return beijingToMs(d.year, d.month, d.day);
}

function addDays(d, days) {
  const ms = dateToMs(d) + days * MS_PER_DAY;
  const bj = msToBeijing(ms);
  return makeDate(bj.year, bj.month, bj.day);
}

function dateGte(a, b) {
  return dateToMs(a) >= dateToMs(b);
}

function dateLt(a, b) {
  return dateToMs(a) < dateToMs(b);
}

function daysBetween(a, b) {
  return Math.round((dateToMs(b) - dateToMs(a)) / MS_PER_DAY);
}

function nowBeijing() {
  const ms = Date.now();
  return msToBeijing(ms);
}

function memoize(fn, maxSize = 4096) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    cache.set(key, result);
    return result;
  };
}

function deltaTSeconds(year) {
  const y = Number(year);
  const t = y - 2000.0;
  if (y < 1920) {
    const t1 = y - 1900.0;
    return -2.79 + 1.494119 * t1 - 0.0598939 * t1 ** 2 + 0.0061966 * t1 ** 3 - 0.000197 * t1 ** 4;
  }
  if (y < 1941) {
    const t1 = y - 1920.0;
    return 21.2 + 0.84493 * t1 - 0.0761 * t1 ** 2 + 0.0020936 * t1 ** 3;
  }
  if (y < 1961) {
    const t1 = y - 1950.0;
    return 29.07 + 0.407 * t1 - (t1 ** 2) / 233.0 + (t1 ** 3) / 2547.0;
  }
  if (y < 1986) {
    const t1 = y - 1975.0;
    return 45.45 + 1.067 * t1 - (t1 ** 2) / 260.0 - (t1 ** 3) / 718.0;
  }
  if (y < 2005) {
    const t1 = y - 2000.0;
    return (
      63.86 +
      0.3345 * t1 -
      0.060374 * t1 ** 2 +
      0.0017275 * t1 ** 3 +
      0.000651814 * t1 ** 4 +
      0.00002373599 * t1 ** 5
    );
  }
  if (y < 2050) {
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  return -20.0 + 32.0 * ((y - 1820.0) / 100.0) ** 2 - 0.5628 * (2150.0 - y);
}

function jdFromDatetimeUtc(ms) {
  return UNIX_JD + ms / MS_PER_DAY;
}

function datetimeUtcFromJd(jd) {
  return (jd - UNIX_JD) * MS_PER_DAY;
}

function jdTtToBeijing(jdTt) {
  const year = 2000.0 + (jdTt - J2000) / 365.242189;
  const utcJd = jdTt - deltaTSeconds(year) / 86400.0;
  const ms = datetimeUtcFromJd(utcJd);
  return msToBeijing(ms);
}

function jdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function sunApparentLongitude(jdTt) {
  const T = (jdTt - J2000) / 36525.0;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const mr = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2.0 * mr) +
    0.000289 * Math.sin(3.0 * mr);
  const omega = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin((omega * Math.PI) / 180);
  return mod(lam, 360.0);
}

function lonDelta(actual, target) {
  return mod(actual - target + 180.0, 360.0) - 180.0;
}

function solarTermJdUncached(year, longitude) {
  year = Math.trunc(year);
  longitude = mod(Number(longitude), 360.0);
  const deltaLon = mod(longitude - 280.46646, 360.0);
  const jd0 = J2000 + (year - 2000) * 365.242189 + deltaLon / 0.98564736;
  let lo = jd0 - 8.0;
  let hi = jd0 + 8.0;
  for (let i = 0; i < 52; i += 1) {
    const mid = (lo + hi) / 2.0;
    if (lonDelta(sunApparentLongitude(mid), longitude) < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2.0;
}

const solarTermJd = memoize(solarTermJdUncached, 4096);

function solarTermBeijing(year, longitude) {
  return jdTtToBeijing(solarTermJd(year, longitude));
}

function jieEventsAround(year) {
  const events = [];
  for (const y of [year - 1, year, year + 1]) {
    for (const [lon, name, zhiI] of JIE_DEFS) {
      const dt = solarTermBeijing(y, lon);
      events.push([dt, name, zhiI, lon, y]);
    }
  }
  events.sort((a, b) => a[0].getTime() - b[0].getTime());
  return events;
}

function newMoonJde(k) {
  const T = k / 1236.85;
  let jde =
    2451550.09766 +
    29.530588861 * k +
    0.00015437 * T * T -
    0.00000015 * T * T * T +
    0.00000000073 * T * T * T * T;
  const E = 1.0 - 0.002516 * T - 0.0000074 * T * T;
  const M = ((2.5534 + 29.1053567 * k - 0.0000014 * T * T - 0.00000011 * T * T * T) * Math.PI) / 180;
  const Mp =
    ((201.5643 +
      385.81693528 * k +
      0.0107582 * T * T +
      0.00001238 * T * T * T -
      0.000000058 * T * T * T * T) *
      Math.PI) /
    180;
  const F =
    ((160.7108 +
      390.67050284 * k -
      0.0016118 * T * T -
      0.00000227 * T * T * T +
      0.000000011 * T * T * T * T) *
      Math.PI) /
    180;
  const omega = ((124.7746 - 1.56375588 * k + 0.0020672 * T * T + 0.00000215 * T * T * T) * Math.PI) / 180;
  const args = [
    Mp,
    M,
    2 * Mp,
    2 * F,
    Mp - M,
    Mp + M,
    2 * M,
    Mp - 2 * F,
    Mp + 2 * F,
    2 * Mp + M,
    3 * Mp,
    M + 2 * F,
    M - 2 * F,
    2 * Mp - M,
    omega,
    Mp + 2 * M,
    2 * Mp - 2 * F,
    3 * M,
    Mp + M - 2 * F,
    2 * Mp + 2 * F,
    Mp + M + 2 * F,
    Mp - M + 2 * F,
    Mp - M - 2 * F,
    3 * Mp + M,
    4 * Mp,
  ];
  const coef = [
    -0.4072,
    0.17241 * E,
    0.01608,
    0.01039,
    0.00739 * E,
    -0.00514 * E,
    0.00208 * E * E,
    -0.00111,
    -0.00057,
    0.00056 * E,
    -0.00042,
    0.00042 * E,
    0.00038 * E,
    -0.00024 * E,
    -0.00017,
    -0.00007,
    0.00004,
    0.00004,
    0.00003,
    0.00003,
    -0.00003,
    0.00003,
    -0.00002,
    -0.00002,
    0.00002,
  ];
  for (let i = 0; i < coef.length; i += 1) {
    jde += coef[i] * Math.sin(args[i]);
  }
  const A = [
    299.77 + 0.107408 * k - 0.009173 * T * T,
    251.88 + 0.016321 * k,
    251.83 + 26.651886 * k,
    349.42 + 36.412478 * k,
    84.66 + 18.206239 * k,
    141.74 + 53.303771 * k,
    207.14 + 2.453732 * k,
    154.84 + 7.30686 * k,
    34.52 + 27.261239 * k,
    207.19 + 0.121824 * k,
    291.34 + 1.844379 * k,
    161.72 + 24.198154 * k,
    239.56 + 25.513099 * k,
    331.55 + 3.592518 * k,
  ];
  const Ac = [325, 165, 164, 126, 110, 62, 60, 56, 47, 42, 40, 37, 35, 23];
  for (let i = 0; i < Ac.length; i += 1) {
    jde += Ac[i] * 1e-6 * Math.sin((A[i] * Math.PI) / 180);
  }
  return jde;
}

function kNear(jd) {
  return Math.round((jd - 2451550.09766) / 29.530588861);
}

function lastNewMoonKOnOrBefore(jdTt) {
  let k = kNear(jdTt);
  while (newMoonJde(k) > jdTt) k -= 1;
  while (newMoonJde(k + 1) <= jdTt) k += 1;
  return k;
}

function zhongqiJds(year) {
  const out = [];
  for (const y of [year - 1, year, year + 1]) {
    for (const lon of ZHONGQI_LONGS) {
      out.push(solarTermJd(y, lon));
    }
  }
  return out;
}

function lunarMonthsBetweenDongzhiUncached(dongzhiYear) {
  const y = Math.trunc(dongzhiYear);
  const dz0 = solarTermJd(y, 270);
  const dz1 = solarTermJd(y + 1, 270);
  const k0 = lastNewMoonKOnOrBefore(dz0);
  const k1 = lastNewMoonKOnOrBefore(dz1);
  const moons = [];
  for (let k = k0; k <= k1; k += 1) {
    moons.push(newMoonJde(k));
  }
  const n = moons.length - 1;
  const zhong = zhongqiJds(y);
  let leapIndex = null;
  if (n === 13) {
    for (let i = 0; i < n; i += 1) {
      let has = false;
      for (const z of zhong) {
        if (moons[i] <= z && z < moons[i + 1]) {
          has = true;
          break;
        }
      }
      if (!has) {
        leapIndex = i;
        break;
      }
    }
  }
  const months = [];
  let monthNum = 11;
  let lunarYear = y;
  for (let i = 0; i < n; i += 1) {
    const isLeap = leapIndex !== null && i === leapIndex;
    if (i > 0 && !isLeap) {
      monthNum += 1;
      if (monthNum === 13) {
        monthNum = 1;
        lunarYear = y + 1;
      }
    }
    const startBj = jdTtToBeijing(moons[i]);
    const start = makeDate(startBj.year, startBj.month, startBj.day);
    const nextBj = jdTtToBeijing(moons[i + 1]);
    const next = makeDate(nextBj.year, nextBj.month, nextBj.day);
    const days = daysBetween(start, next);
    months.push({
      year: lunarYear,
      month: monthNum,
      leap: isLeap,
      start,
      days,
      shuo_jd: moons[i],
    });
  }
  return months;
}

const lunarMonthsBetweenDongzhi = memoize(lunarMonthsBetweenDongzhiUncached, 256);

function lunarMonthsCoveringSolarYear(solarYear) {
  const a = lunarMonthsBetweenDongzhi(solarYear - 1);
  const b = lunarMonthsBetweenDongzhi(solarYear);
  const seen = new Set();
  const out = [];
  for (const m of [...a, ...b]) {
    const key = `${m.start.year}-${m.start.month}-${m.start.day}-${m.year}-${m.month}-${m.leap}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(m);
  }
  out.sort((x, y) => dateToMs(x.start) - dateToMs(y.start));
  return out;
}

export function solarToLunar(y, m, d) {
  const target = makeDate(y, m, d);
  let months = lunarMonthsCoveringSolarYear(y);
  if (y - 1 >= 1890) {
    const extra = lunarMonthsBetweenDongzhi(y - 2);
    months = [...extra, ...months];
  }
  for (const info of months) {
    const start = info.start;
    const end = addDays(start, info.days);
    if (dateGte(target, start) && dateLt(target, end)) {
      return {
        year: info.year,
        month: info.month,
        day: daysBetween(start, target) + 1,
        leap: info.leap,
      };
    }
  }
  throw new Error(`无法把 ${String(y).padStart(4, "0")}-${pad2(m)}-${pad2(d)} 换成农历（超出推算范围）`);
}

export function lunarToSolar(ly, lm, ld, leap = false) {
  const months = [...lunarMonthsBetweenDongzhi(ly - 1), ...lunarMonthsBetweenDongzhi(ly)];
  let found = null;
  for (const info of months) {
    if (info.year === ly && info.month === lm && Boolean(info.leap) === Boolean(leap)) {
      found = info;
      break;
    }
  }
  if (found === null) {
    if (leap) {
      throw new Error(`农历 ${ly}年没有闰${LUNAR_MONTH_NAMES[lm] || `${lm}月`}`);
    }
    throw new Error(`找不到农历 ${ly}年${LUNAR_MONTH_NAMES[lm] || `${lm}月`}`);
  }
  if (ld < 1 || ld > found.days) {
    throw new Error(
      `农历 ${ly}年${leap ? "闰" : ""}${LUNAR_MONTH_NAMES[lm] || `${lm}月`}只有 ${found.days} 天`,
    );
  }
  return addDays(found.start, ld - 1);
}

function formatLunar(ly, lm, ld, leap) {
  return `${ly}年${leap ? "闰" : ""}${LUNAR_MONTH_NAMES[lm] || `${lm}月`}${LUNAR_DAY_NAMES[ld] || String(ld)}`;
}

function gzFromIndex(idx) {
  idx = mod(Math.trunc(idx), 60);
  return [GAN[idx % 10], ZHI[idx % 12]];
}

function yearGzIndex(year) {
  return mod(Math.trunc(year) - 4, 60);
}

function dayGzIndex(year, month, day) {
  return mod(jdn(year, month, day) + 49, 60);
}

function shishenOf(dayGan, otherGan) {
  if (otherGan === null || otherGan === undefined) return "—";
  const rel = mod(Math.floor(otherGan / 2) - Math.floor(dayGan / 2), 5);
  if (dayGan % 2 === otherGan % 2) return SHISHEN_SAME[rel];
  return SHISHEN_DIFF[rel];
}

function formatCanggan(zhi) {
  const parts = CANGGAN[zhi] || [];
  return parts.map(([g, wx]) => `${g}${wx}`).join("、");
}

function shenshaPositions(needles, values, labels) {
  const need = new Set(Array.isArray(needles) ? needles : [needles]);
  const out = [];
  for (let i = 0; i < values.length; i += 1) {
    const val = values[i];
    if (val !== null && val !== undefined && need.has(val)) {
      out.push(labels[i]);
    }
  }
  return out;
}

function sanheNeedles(yearZhi, dayZhi, table) {
  return new Set([table[SANHE[yearZhi]], table[SANHE[dayZhi]]]);
}

function kongwangZhi(dayGan, dayZhi) {
  const start = mod(ZHI.indexOf(dayZhi) - GAN.indexOf(dayGan), 12);
  return [ZHI[mod(start - 2, 12)], ZHI[mod(start - 1, 12)]];
}

function computeShensha(yearGan, yearZhi, monthGan, monthZhi, dayGan, dayZhi, hourGan, hourZhi, sex) {
  const gans = [yearGan, monthGan, dayGan, hourGan];
  const zhis = [yearZhi, monthZhi, dayZhi, hourZhi];
  const mdhZhis = [monthZhi, dayZhi, hourZhi];
  const lines = [];

  function add(name, positions, method) {
    if (positions.length) {
      lines.push(`- ${name} — 见于${positions.join("、")} — ${method}`);
    }
  }

  const tianyiNeed = new Set([...TIANYI[yearGan], ...TIANYI[dayGan]]);
  add("天乙贵人", shenshaPositions(tianyiNeed, zhis, ZHI_LABELS), "年干/日干查地支");

  const [tdKind, tdWord] = TIANDE[monthZhi];
  if (tdKind === "gan") {
    add("天德", shenshaPositions(tdWord, gans, GAN_LABELS), "月支查天干");
  } else {
    add("天德", shenshaPositions(tdWord, zhis, ZHI_LABELS), "月支查地支");
  }

  add("月德", shenshaPositions(YUEDE[monthZhi], gans, GAN_LABELS), "月支三合");

  const wenchangNeed = new Set([WENCHANG[yearGan], WENCHANG[dayGan]]);
  add("文昌", shenshaPositions(wenchangNeed, zhis, ZHI_LABELS), "年干/日干查地支");
  add("学堂", shenshaPositions(XUETANG[dayGan], zhis, ZHI_LABELS), "日干长生");
  add("词馆", shenshaPositions(CIGUAN[dayGan], zhis, ZHI_LABELS), "日干临官");

  add("将星", shenshaPositions(sanheNeedles(yearZhi, dayZhi, JIANGXING), zhis, ZHI_LABELS), "年支/日支三合");
  add("华盖", shenshaPositions(sanheNeedles(yearZhi, dayZhi, HUAGAI), zhis, ZHI_LABELS), "年支/日支");
  add("驿马", shenshaPositions(sanheNeedles(yearZhi, dayZhi, YIMA), zhis, ZHI_LABELS), "年支/日支");

  const tianyiPrev = ZHI[mod(ZHI.indexOf(monthZhi) - 1, 12)];
  add("天医", shenshaPositions(tianyiPrev, zhis, ZHI_LABELS), "月支前一位");
  add("禄神", shenshaPositions(CIGUAN[dayGan], zhis, ZHI_LABELS), "日干");
  add("金舆", shenshaPositions(JINYU[dayGan], zhis, ZHI_LABELS), "日干");
  add("羊刃", shenshaPositions(YANGBLADE[dayGan], zhis, ZHI_LABELS), "日干");
  add("劫煞", shenshaPositions(sanheNeedles(yearZhi, dayZhi, JIESHA), zhis, ZHI_LABELS), "年支/日支");
  add("灾煞", shenshaPositions(sanheNeedles(yearZhi, dayZhi, ZAISHA), zhis, ZHI_LABELS), "年支/日支");
  add("亡神", shenshaPositions(sanheNeedles(yearZhi, dayZhi, WANGSHEN), zhis, ZHI_LABELS), "年支/日支");
  add("桃花/咸池", shenshaPositions(sanheNeedles(yearZhi, dayZhi, TAOHUA), zhis, ZHI_LABELS), "年支/日支");
  add("孤辰", shenshaPositions(GUCHEN[yearZhi], zhis, ZHI_LABELS), "年支");
  add("寡宿", shenshaPositions(GUASU[yearZhi], zhis, ZHI_LABELS), "年支");
  add("空亡/旬空", shenshaPositions(kongwangZhi(GAN.indexOf(dayGan), dayZhi), zhis, ZHI_LABELS), "日柱旬空");

  const yangYear = GAN.indexOf(yearGan) % 2 === 0;
  const yuanMap = yangYear === (sex === "男") ? YUANCHEN_FORWARD : YUANCHEN_REVERSE;
  add("元辰", shenshaPositions(yuanMap[yearZhi], mdhZhis, MDH_ZHI_LABELS), "年支阴阳男女");
  add("血刃", shenshaPositions(XUEREN[monthZhi], zhis, ZHI_LABELS), "月支");
  return lines;
}

function hourToShichen(hour, minute) {
  const total = hour * 60 + minute;
  if (total >= 23 * 60 || total < 60) return "子";
  const idx = Math.floor((hour + 1) / 2) % 12;
  return ZHI[idx];
}

function nearShichenBoundary(hour, minute) {
  const total = hour * 60 + minute;
  for (const b of SHICHEN_BOUNDARIES_MIN) {
    if (Math.abs(total - b) <= 15) return true;
  }
  return false;
}

function resolveYearPillar(birthDt) {
  const calYear = birthDt.year;
  const lichun = solarTermBeijing(calYear, 315);
  const yearNum = birthDt.getTime() >= lichun.getTime() ? calYear : calYear - 1;
  const [gan, zhi] = gzFromIndex(yearGzIndex(yearNum));
  return [yearNum, gan, zhi, lichun];
}

function resolveMonthPillar(birthDt, yearGan) {
  const events = jieEventsAround(birthDt.year);
  let current = null;
  let nextJie = null;
  let prevJie = null;
  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    if (ev[0].getTime() <= birthDt.getTime()) {
      current = ev;
    } else if (nextJie === null) {
      nextJie = ev;
      if (i >= 1) prevJie = events[i - 1];
      break;
    }
  }
  if (current === null) {
    throw new Error("找不到出生时刻之前的节气");
  }
  if (prevJie === null) {
    prevJie = current;
    const later = jieEventsAround(birthDt.year + 1);
    for (const ev of later) {
      if (ev[0].getTime() > birthDt.getTime()) {
        nextJie = ev;
        break;
      }
    }
  }
  const [, name, zhiI, lon] = current;
  const yueZhi = ZHI[zhiI];
  const step = mod(zhiI - 2, 12);
  const yueGan = GAN[mod(YUE_GAN_YIN[yearGan] + step, 10)];
  return [yueGan, yueZhi, name, lon, prevJie[0], nextJie ? nextJie[0] : null];
}

function resolveDayPillar(solarDate, hour, minute) {
  let used = makeDate(solarDate.year, solarDate.month, solarDate.day);
  let zishi = "无";
  if (hour !== null && hour !== undefined) {
    if (hour >= 23) {
      used = addDays(used, 1);
      zishi = "夜子时";
    } else if (hour === 0) {
      zishi = "早子时";
    }
  }
  const idx = dayGzIndex(used.year, used.month, used.day);
  const [gan, zhi] = gzFromIndex(idx);
  return [gan, zhi, idx, used, zishi];
}

function resolveHourPillar(dayGan, shichen) {
  if (!shichen) return [null, null];
  const zhiI = ZHI.indexOf(shichen);
  const ganI = mod(ZI_SHI_GAN[dayGan] + zhiI, 10);
  return [GAN[ganI], ZHI[zhiI]];
}

function qiyunFromDays(days) {
  days = Math.abs(Number(days));
  const whole = Math.floor(days);
  const frac = days - whole;
  const years = Math.floor(whole / 3);
  const rem = whole % 3;
  let months = rem * 4 + Math.round(frac * 4);
  if (months >= 12) {
    const extraYears = Math.floor(months / 12);
    return [years + extraYears, months % 12];
  }
  return [years, months];
}

function buildDayun(monthGan, monthZhi, forward, qiyunYears, qiyunMonths, steps = 8) {
  let gi = GAN.indexOf(monthGan);
  let zi = ZHI.indexOf(monthZhi);
  const delta = forward ? 1 : -1;
  const rows = [];
  const startAge = qiyunYears;
  if (qiyunYears > 0 || qiyunMonths > 0) {
    const preEnd = qiyunMonths === 0 ? `${qiyunYears}岁` : `${qiyunYears}岁${qiyunMonths}个月`;
    rows.push(["起运前", `0岁-${preEnd}`, `${monthGan}${monthZhi}（小运）`]);
  }
  for (let n = 1; n <= steps; n += 1) {
    gi = mod(gi + delta, 10);
    zi = mod(zi + delta, 12);
    const a0 = startAge + (n - 1) * 10;
    const a1 = a0 + 9;
    rows.push([String(n), `${a0}-${a1}岁`, GAN[gi] + ZHI[zi]]);
  }
  return rows;
}

function liunianGz(year) {
  const [g, z] = gzFromIndex(yearGzIndex(year));
  return g + z;
}

export function compute({
  year,
  month,
  day,
  hour,
  minute,
  shichen,
  sex = "男",
  place,
  deceasedYear,
  lunarDisplay,
  now,
} = {}) {
  const solarDate = makeDate(year, month, day);
  const warnings = [];
  const clockKnown = hour !== null && hour !== undefined;
  let shichenKnown = Boolean(shichen);

  if (clockKnown) {
    shichen = hourToShichen(hour, minute ?? 0);
    shichenKnown = true;
  } else if (shichenKnown) {
    [hour, minute] = SHICHEN_MID[shichen];
  } else {
    hour = 12;
    minute = 0;
    warnings.push("时辰未知");
  }

  const birthDt = beijing(solarDate.year, solarDate.month, solarDate.day, hour, minute);

  const [yearNum, yearGan, yearZhi, lichun] = resolveYearPillar(birthDt);
  const [monthGan, monthZhi, jieName, , prevJieDt, nextJieDt] = resolveMonthPillar(birthDt, GAN.indexOf(yearGan));

  let dGan;
  let dZhi;
  let dIdx;
  let dayUsed;
  let zishi;
  if (clockKnown) {
    [dGan, dZhi, dIdx, dayUsed, zishi] = resolveDayPillar(solarDate, hour, minute);
  } else if (shichenKnown && shichen === "子") {
    [dGan, dZhi, dIdx, dayUsed, zishi] = resolveDayPillar(solarDate, 0, 0);
    warnings.push("未提供具体时刻，子时按早子时（当日日柱）处理");
  } else {
    [dGan, dZhi, dIdx, dayUsed, zishi] = resolveDayPillar(solarDate, null, null);
  }

  let hGan;
  let hZhi;
  let hourUnknown;
  if (clockKnown || shichenKnown) {
    [hGan, hZhi] = resolveHourPillar(GAN.indexOf(dGan), shichen);
    hourUnknown = false;
  } else {
    hGan = null;
    hZhi = null;
    hourUnknown = true;
    zishi = "无";
  }

  const dayGanI = GAN.indexOf(dGan);
  const pillars = {
    year: [yearGan, yearZhi, shishenOf(dayGanI, GAN.indexOf(yearGan)), formatCanggan(yearZhi)],
    month: [monthGan, monthZhi, shishenOf(dayGanI, GAN.indexOf(monthGan)), formatCanggan(monthZhi)],
    day: [dGan, dZhi, "—", formatCanggan(dZhi)],
    hour: hourUnknown
      ? ["未知", "未知", "未知", "未知"]
      : [hGan, hZhi, shishenOf(dayGanI, GAN.indexOf(hGan)), formatCanggan(hZhi)],
  };

  const yearGanI = GAN.indexOf(yearGan);
  const yangYear = yearGanI % 2 === 0;
  const forward = sex === "男" ? yangYear : !yangYear;

  const jieForQiyun = forward ? nextJieDt : prevJieDt;
  if (jieForQiyun === null) {
    throw new Error("无法定位起运所用的节");
  }
  const deltaSec = (jieForQiyun.getTime() - birthDt.getTime()) / 1000;
  const qiyunDays = Math.abs(deltaSec) / 86400.0;
  const [qy, qm] = qiyunFromDays(qiyunDays);
  const dayunRows = buildDayun(monthGan, monthZhi, forward, qy, qm);

  if (nextJieDt !== null && Math.abs((birthDt.getTime() - nextJieDt.getTime()) / 1000) <= 86400) {
    warnings.push("节气交界");
  }
  if (Math.abs((birthDt.getTime() - prevJieDt.getTime()) / 1000) <= 86400) {
    if (!warnings.includes("节气交界")) warnings.push("节气交界");
  }
  if (Math.abs((birthDt.getTime() - lichun.getTime()) / 1000) <= 86400) {
    warnings.push("立春前后");
  } else {
    for (const y of [birthDt.year - 1, birthDt.year + 1]) {
      const lc = solarTermBeijing(y, 315);
      if (Math.abs((birthDt.getTime() - lc.getTime()) / 1000) <= 86400) {
        warnings.push("立春前后");
        break;
      }
    }
  }

  if (place && clockKnown && nearShichenBoundary(hour, minute)) {
    warnings.push("校正后可能跨时辰");
  }

  const nowBj = now ?? nowBeijing();
  const currentYear = nowBj.year;
  let endYear;
  let showCurrentYear;
  if (deceasedYear !== null && deceasedYear !== undefined) {
    endYear = Math.trunc(deceasedYear);
    showCurrentYear = endYear;
  } else {
    endYear = currentYear;
    showCurrentYear = currentYear;
  }
  const birthYear = solarDate.year;
  if (endYear < birthYear) endYear = birthYear;

  const liunianYears = [];
  for (let y = birthYear; y <= endYear; y += 1) {
    liunianYears.push(y);
  }

  let lunarText = lunarDisplay;
  if (lunarText === null || lunarText === undefined) {
    try {
      const lunar = solarToLunar(solarDate.year, solarDate.month, solarDate.day);
      lunarText = formatLunar(lunar.year, lunar.month, lunar.day, lunar.leap);
    } catch (err) {
      lunarText = "未知";
      warnings.push(String(err.message || err));
    }
  }

  let solarText;
  let shichenText;
  if (clockKnown) {
    solarText = `${String(solarDate.year).padStart(4, "0")}-${pad2(solarDate.month)}-${pad2(solarDate.day)} ${pad2(hour)}:${pad2(minute)}`;
    shichenText = `${shichen} / ${pad2(hour)}:${pad2(minute)}`;
  } else if (shichenKnown) {
    solarText = `${String(solarDate.year).padStart(4, "0")}-${pad2(solarDate.month)}-${pad2(solarDate.day)}`;
    shichenText = shichen;
  } else {
    solarText = `${String(solarDate.year).padStart(4, "0")}-${pad2(solarDate.month)}-${pad2(solarDate.day)}`;
    shichenText = "未知";
  }

  const qiyunText = qm ? `${qy}岁${qm}个月` : `${qy}岁`;

  const shenshaLines = computeShensha(yearGan, yearZhi, monthGan, monthZhi, dGan, dZhi, hGan, hZhi, sex);

  return {
    solar_text: solarText,
    lunar_text: lunarText,
    shichen_text: shichenText,
    sex,
    place: place ?? null,
    zishi,
    pillars,
    forward,
    qiyun_text: qiyunText,
    qiyun_years: qy,
    qiyun_months: qm,
    dayun_rows: dayunRows,
    liunian_years: liunianYears,
    current_year: showCurrentYear,
    current_gz: liunianGz(showCurrentYear),
    warnings,
    hour_unknown: hourUnknown,
    year_num: yearNum,
    jie_name: jieName,
    birth_dt: birthDt,
    shensha_lines: shenshaLines,
  };
}

export function formatReport(result) {
  const p = result.pillars;
  const lines = [];
  lines.push("## 输入");
  lines.push(`- 阳历：${result.solar_text}`);
  lines.push(`- 农历：${result.lunar_text}`);
  lines.push(`- 时辰：${result.shichen_text}`);
  lines.push(`- 性别：${result.sex}`);
  if (result.place) lines.push(`- 出生地：${result.place}`);
  lines.push(`- 子时：${result.zishi}`);
  lines.push("");
  lines.push("## 四柱");
  lines.push("| | 年柱 | 月柱 | 日柱 | 时柱 |");
  lines.push("|---|---|---|---|---|");
  lines.push(`| 天干 | ${p.year[0]} | ${p.month[0]} | ${p.day[0]} | ${p.hour[0]} |`);
  lines.push(`| 地支 | ${p.year[1]} | ${p.month[1]} | ${p.day[1]} | ${p.hour[1]} |`);
  lines.push(`| 十神 | ${p.year[2]} | ${p.month[2]} | ${p.day[2]} | ${p.hour[2]} |`);
  lines.push(`| 藏干 | ${p.year[3]} | ${p.month[3]} | ${p.day[3]} | ${p.hour[3]} |`);
  lines.push("");
  lines.push("## 大运");
  lines.push(`- 方向：${result.forward ? "顺排" : "逆排"}`);
  lines.push(`- 起运：${result.qiyun_text}`);
  lines.push("| 大运序 | 年龄范围 | 干支 |");
  lines.push("|---|---|---|");
  for (const [seq, ages, gz] of result.dayun_rows) {
    lines.push(`| ${seq} | ${ages} | ${gz} |`);
  }
  lines.push("");
  lines.push("## 流年");
  lines.push(`- 当前：${result.current_year}年${result.current_gz}`);
  for (const y of result.liunian_years) {
    lines.push(`- ${y}年${liunianGz(y)}`);
  }
  lines.push("");
  lines.push("## 神煞");
  lines.push(...result.shensha_lines);
  lines.push("");
  lines.push("## 警告");
  if (result.warnings.length) {
    const seen = new Set();
    for (const w of result.warnings) {
      if (seen.has(w)) continue;
      seen.add(w);
      lines.push(`- ${w}`);
    }
  } else {
    lines.push("- 无");
  }
  lines.push("");
  return lines.join("\n");
}
