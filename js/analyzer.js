/**
 * 规则化命理分析引擎 — 基于 bazi-skill 知识库，无 AI 参与
 */

import {
  GAN_WUXING,
  ZHI_WUXING,
  ZHI_SEASON,
  WUXING_SHENG,
  WUXING_KE,
  SHISHEN_DESC,
  SHISHEN_LIUQIN,
  GEJU_BY_SHISHEN,
  TIAOHOU,
  SHENSHA_DESC,
  STRENGTH_RULES,
  DAYUN_TEMPLATES,
  LIUNIAN_TEMPLATES,
  ADVICE_TEMPLATES,
  DISCLAIMERS,
} from "./knowledge.js";

const GAN = "甲乙丙丁戊己庚辛壬癸";
const ZHI = "子丑寅卯辰巳午未申酉戌亥";

const CANGGAN_WEIGHT = {
  子: [["癸", 1]],
  丑: [["己", 0.6], ["癸", 0.3], ["辛", 0.1]],
  寅: [["甲", 0.6], ["丙", 0.3], ["戊", 0.1]],
  卯: [["乙", 1]],
  辰: [["戊", 0.6], ["乙", 0.3], ["癸", 0.1]],
  巳: [["丙", 0.6], ["庚", 0.3], ["戊", 0.1]],
  午: [["丁", 0.7], ["己", 0.3]],
  未: [["己", 0.6], ["丁", 0.3], ["乙", 0.1]],
  申: [["庚", 0.6], ["壬", 0.3], ["戊", 0.1]],
  酉: [["辛", 1]],
  戌: [["戊", 0.6], ["辛", 0.3], ["丁", 0.1]],
  亥: [["壬", 0.7], ["甲", 0.3]],
};

function shishenOf(dayGan, otherGan) {
  const di = GAN.indexOf(dayGan);
  const oi = GAN.indexOf(otherGan);
  if (di < 0 || oi < 0) return "—";
  const rel = ((oi >> 1) - (di >> 1) + 5) % 5;
  const same = (di % 2) === (oi % 2);
  const sameArr = ["比肩", "食神", "偏财", "偏官", "偏印"];
  const diffArr = ["劫财", "伤官", "正财", "正官", "正印"];
  return same ? sameArr[rel] : diffArr[rel];
}

function countWuxing(pillars) {
  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const keys = ["year", "month", "day", "hour"];
  for (const k of keys) {
    const [gan, zhi] = pillars[k];
    if (gan !== "未知") counts[GAN_WUXING[gan]] += 1;
    if (zhi !== "未知") {
      counts[ZHI_WUXING[zhi]] += 0.5;
      for (const [cg, w] of CANGGAN_WEIGHT[zhi] || []) {
        counts[GAN_WUXING[cg]] += w * 0.3;
      }
    }
  }
  return counts;
}

function judgeStrength(dayGan, monthZhi, pillars) {
  const dmWx = GAN_WUXING[dayGan];
  const monthWx = ZHI_WUXING[monthZhi];
  let score = 0;

  // 得令：月令生助日主
  if (monthWx === dmWx) score += 2;
  else if (WUXING_SHENG[monthWx] === dmWx) score += 1.5;
  else if (WUXING_KE[monthWx] === dmWx) score -= 1.5;
  else if (WUXING_KE[dmWx] === monthWx) score -= 1;

  // 得地：地支有根
  for (const k of ["year", "month", "day", "hour"]) {
    const zhi = pillars[k][1];
    if (zhi === "未知") continue;
    const zwx = ZHI_WUXING[zhi];
    if (zwx === dmWx) score += 0.5;
    else if (WUXING_SHENG[zwx] === dmWx) score += 0.3;
    for (const [cg] of CANGGAN_WEIGHT[zhi] || []) {
      if (GAN_WUXING[cg] === dmWx) score += 0.3;
    }
  }

  // 得势：天干比劫印星
  for (const k of ["year", "month", "hour"]) {
    const gan = pillars[k][0];
    if (gan === "未知") continue;
    const ss = shishenOf(dayGan, gan);
    if (["比肩", "劫财", "正印", "偏印"].includes(ss)) score += 0.5;
    if (["食神", "伤官", "偏财", "正财", "正官", "偏官"].includes(ss)) score -= 0.3;
  }

  if (score >= 2) return { level: "身旺", rule: STRENGTH_RULES.strong, score };
  if (score <= -0.5) return { level: "身弱", rule: STRENGTH_RULES.weak, score };
  return { level: "中和", rule: STRENGTH_RULES.balanced, score };
}

function findYongShen(dayGan, monthZhi, strength) {
  const dmWx = GAN_WUXING[dayGan];
  const season = ZHI_SEASON[monthZhi];
  const tiaohou = TIAOHOU[dayGan]?.[season] || "";
  let yong = "";
  let ji = "";

  if (strength.level === "身旺") {
    const drain = WUXING_SHENG[dmWx];
    const control = WUXING_KE[dmWx];
    yong = `${drain}（食伤泄秀）、${control}（财星）`;
    ji = `${dmWx}（比劫）、${WUXING_SHENG[WUXING_KE[dmWx]] || ""}（印星）`;
  } else if (strength.level === "身弱") {
    yong = `${WUXING_KE[dmWx] ? Object.entries(WUXING_SHENG).find(([, v]) => v === dmWx)?.[0] || "" : ""}（印星）、${dmWx}（比劫）`;
    ji = `${WUXING_KE[dmWx]}（官杀）、${WUXING_SHENG[dmWx]}（食伤）`;
  } else {
    yong = "随大运流年灵活取用";
    ji = "忌偏枯失衡";
  }

  return { yong, ji, tiaohou };
}

function getCurrentDayun(result, birthYear) {
  const now = new Date();
  const age = now.getFullYear() - birthYear;
  const rows = result.dayun_rows || [];
  for (const row of rows) {
    const [, ageRange, gz] = row;
    const m = ageRange.match(/(\d+)-(\d+)岁/);
    if (m && age >= +m[1] && age <= +m[2]) {
      return { seq: row[0], ageRange, gz: gz.replace(/（小运）/, ""), isCurrent: true };
    }
    if (ageRange.includes("0岁") && ageRange.includes("岁") && !ageRange.includes("-")) {
      const pre = ageRange.match(/0岁-(\d+)岁/);
      if (pre && age < +pre[1]) {
        return { seq: row[0], ageRange, gz: gz.replace(/（小运）/, ""), isCurrent: true };
      }
    }
  }
  const last = rows[rows.length - 1];
  return last ? { seq: last[0], ageRange: last[1], gz: last[2], isCurrent: false } : null;
}

function parseShensha(lines) {
  return (lines || []).map((line) => {
    const m = line.match(/^- (.+?) — 见于(.+?) — (.+)$/);
    if (!m) return { name: line, positions: "", method: "" };
    return { name: m[1], positions: m[2], method: m[3] };
  });
}

function wuxingBalanceText(counts) {
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = sorted[0];
  const min = sorted[sorted.length - 1];
  const lacking = sorted.filter(([, v]) => v < 0.5).map(([k]) => k);
  const excess = sorted.filter(([, v]) => v >= 2.5).map(([k]) => k);

  let text = `命局五行分布：木${counts.木.toFixed(1)}、火${counts.火.toFixed(1)}、土${counts.土.toFixed(1)}、金${counts.金.toFixed(1)}、水${counts.水.toFixed(1)}。`;
  if (excess.length) text += `其中${excess.join("、")}偏旺；`;
  if (lacking.length) text += `${lacking.join("、")}偏弱，宜在生活中适当补充；`;
  text += `最旺为${max[0]}，最弱为${min[0]}。`;
  return text;
}

/**
 * 生成完整分析报告
 */
export function analyze(result, options = {}) {
  const { name = "缘主", sex = "男" } = options;
  const p = result.pillars;
  const dayGan = p.day[0];
  const dayZhi = p.day[1];
  const monthZhi = p.month[1];
  const monthShishen = p.month[2];

  const strength = judgeStrength(dayGan, monthZhi, p);
  const wuxing = countWuxing(p);
  const yongShen = findYongShen(dayGan, monthZhi, strength);
  const geju = GEJU_BY_SHISHEN[monthShishen] || {
    name: "普通格局",
    desc: "月令十神未形成典型格局，以日主旺衰和用神为分析主线。",
    source: "《子平真诠》",
  };

  const birthYear = parseInt(result.solar_text.slice(0, 4), 10);
  const currentDayun = getCurrentDayun(result, birthYear);
  const liunianSs = shishenOf(dayGan, result.current_gz[0]);

  const shenshaList = parseShensha(result.shensha_lines);
  const jiShen = shenshaList.filter((s) => SHENSHA_DESC[s.name]?.type === "吉");
  const xiongShen = shenshaList.filter((s) => SHENSHA_DESC[s.name]?.type === "凶");

  const dmWx = GAN_WUXING[dayGan];
  const yongWx = strength.level === "身旺"
    ? WUXING_SHENG[dmWx]
    : Object.entries(WUXING_SHENG).find(([, v]) => v === dmWx)?.[0] || dmWx;

  const sections = [];

  // 开篇
  sections.push({
    id: "intro",
    title: "命盘总览",
    icon: "命",
    content: [
      `${name}，依据您提供的出生信息，排得四柱八字如下。`,
      `阳历：${result.solar_text}　农历：${result.lunar_text}　性别：${sex}`,
      result.place ? `出生地：${result.place}` : null,
      result.zishi !== "无" ? `子时归属：${result.zishi}` : null,
    ].filter(Boolean).join("\n"),
  });

  // 四柱展示数据
  sections.push({
    id: "pillars",
    title: "四柱八字",
    icon: "盘",
    pillars: p,
    content: `年柱 ${p.year[0]}${p.year[1]}（${p.year[2]}）　月柱 ${p.month[0]}${p.month[1]}（${p.month[2]}）　日柱 ${p.day[0]}${p.day[1]}（日主）　时柱 ${p.hour[0]}${p.hour[1]}（${p.hour[2]}）`,
  });

  // 日主分析
  sections.push({
    id: "daymaster",
    title: "日主分析",
    icon: "主",
    content: [
      `【日主】${dayGan}${dayZhi}，五行属${dmWx}。`,
      `【旺衰】${strength.level}。${strength.rule}`,
      `【调候】《穷通宝典》论${dayGan}生于${ZHI_SEASON[monthZhi]}：${yongShen.tiaohou}`,
    ].join("\n"),
  });

  // 十神分析
  const shishenLines = ["year", "month", "day", "hour"].map((k, i) => {
    const labels = ["年柱", "月柱", "日柱", "时柱"];
    const ss = p[k][2];
    if (ss === "—" || ss === "未知") return null;
    const desc = SHISHEN_DESC[ss] || "";
    const liuqin = SHISHEN_LIUQIN[ss] || "";
    return `${labels[i]}${ss}：${desc}六亲：${liuqin}。`;
  }).filter(Boolean);

  sections.push({
    id: "shishen",
    title: "十神分析",
    icon: "神",
    content: [
      "以日干为中心，据《渊海子平》十神体系分析：",
      ...shishenLines,
      `月令${monthShishen}，为命局提纲，影响最大。`,
    ].join("\n"),
  });

  // 五行平衡
  sections.push({
    id: "wuxing",
    title: "五行平衡",
    icon: "行",
    content: [
      wuxingBalanceText(wuxing),
      `【喜用神】${yongShen.yong}`,
      `【忌神】${yongShen.ji}`,
      "取用原则参考《渊海子平》：扶抑、调候、通关、顺势。",
    ].join("\n"),
    chart: wuxing,
  });

  // 格局判定
  sections.push({
    id: "geju",
    title: "格局判定",
    icon: "格",
    content: [
      `【格局】${geju.name}。${geju.desc}`,
      `出处：${geju.source}`,
      "《子平真诠》论格局：用神有力、相神辅佐则成格；用神受克、忌神当道则破格。",
    ].join("\n"),
  });

  // 神煞
  if (shenshaList.length) {
    const ssLines = shenshaList.map((s) => {
      const info = SHENSHA_DESC[s.name];
      const tag = info ? `〔${info.type}〕` : "";
      const text = info?.text || "";
      return `${s.name}${tag}（见于${s.positions}）：${text}`;
    });
    sections.push({
      id: "shensha",
      title: "神煞",
      icon: "煞",
      content: [
        "神煞为辅助参考，不可单独论命。以日主旺衰、格局、用神为主（《协纪辨方书》）。",
        ...ssLines,
      ].join("\n"),
      jiShen: jiShen.length,
      xiongShen: xiongShen.length,
    });
  }

  // 大运
  const dayunLines = (result.dayun_rows || []).map(
    ([seq, ages, gz]) => `${seq === "起运前" ? "起运前" : `第${seq}步`}（${ages}）：${gz}`
  );
  let dayunComment = DAYUN_TEMPLATES.neutral;
  if (currentDayun) {
    const dyGan = currentDayun.gz[0];
    const dySs = shishenOf(dayGan, dyGan);
    if (["正印", "偏印", "比肩", "劫财"].includes(dySs) && strength.level === "身弱") {
      dayunComment = DAYUN_TEMPLATES.good;
    } else if (["食神", "伤官", "偏财", "正财"].includes(dySs) && strength.level === "身旺") {
      dayunComment = DAYUN_TEMPLATES.good;
    } else if (["偏官", "正官"].includes(dySs) && strength.level === "身弱") {
      dayunComment = DAYUN_TEMPLATES.caution;
    }
  }

  sections.push({
    id: "dayun",
    title: "大运分析",
    icon: "运",
    content: [
      `大运${result.forward ? "顺排" : "逆排"}，起运${result.qiyun_text}。`,
      ...dayunLines,
      currentDayun
        ? `\n【当前大运】${currentDayun.gz}（${currentDayun.ageRange}）。${dayunComment}`
        : "",
    ].join("\n"),
    currentDayun,
  });

  // 流年
  sections.push({
    id: "liunian",
    title: "流年分析",
    icon: "年",
    content: [
      `【${result.current_year}年】流年${result.current_gz}，十神为${liunianSs}。`,
      LIUNIAN_TEMPLATES[liunianSs] || "流年运势需结合大运与原局综合判断。",
      "《千里命稿》：先看格局高低，再看用神有力无力，大运是否帮扶用神。",
    ].join("\n"),
  });

  // 综合建议
  const loveKey = sex === "男" ? "male" : "female";
  const monthSs = p.month[2];
  const loveTpl = ADVICE_TEMPLATES.love[loveKey];
  const loveText = loveTpl[monthSs] || loveTpl.default;

  sections.push({
    id: "advice",
    title: "综合建议",
    icon: "谏",
    content: [
      `【事业】${ADVICE_TEMPLATES.career[dmWx] || ADVICE_TEMPLATES.career.木}`,
      `【财运】${ADVICE_TEMPLATES.wealth[strength.level === "身旺" ? "strong" : strength.level === "身弱" ? "weak" : "balanced"]}`,
      `【感情】${loveText}`,
      `【健康】${ADVICE_TEMPLATES.health[dmWx]}`,
      `【吉祥色】${ADVICE_TEMPLATES.colors[yongWx] || "依用神而定"}`,
      `【吉祥方位】${ADVICE_TEMPLATES.directions[yongWx] || "依用神而定"}`,
    ].join("\n"),
  });

  // 警告
  if (result.warnings?.length) {
    sections.push({
      id: "warnings",
      title: "特别提醒",
      icon: "警",
      content: result.warnings.map((w) => `· ${w}`).join("\n"),
    });
  }

  // 免责声明
  sections.push({
    id: "disclaimer",
    title: "免责声明",
    icon: "注",
    content: DISCLAIMERS.join("\n"),
  });

  return {
    sections,
    meta: {
      dayGan,
      dayZhi,
      strength: strength.level,
      geju: geju.name,
      yongWx,
      wuxing,
      currentDayun,
      currentLiunian: result.current_gz,
    },
  };
}
