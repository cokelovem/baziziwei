/**
 * 四柱八字网站 — 主应用逻辑
 */

import { compute, lunarToSolar } from "./pai-pan.js";
import { analyze } from "./analyzer.js";
import { PROVINCES, formatPlace } from "./regions.js";

const SHICHEN_DATA = [
  { zhi: "子", name: "子时", time: "23-01" },
  { zhi: "丑", name: "丑时", time: "01-03" },
  { zhi: "寅", name: "寅时", time: "03-05" },
  { zhi: "卯", name: "卯时", time: "05-07" },
  { zhi: "辰", name: "辰时", time: "07-09" },
  { zhi: "巳", name: "巳时", time: "09-11" },
  { zhi: "午", name: "午时", time: "11-13" },
  { zhi: "未", name: "未时", time: "13-15" },
  { zhi: "申", name: "申时", time: "15-17" },
  { zhi: "酉", name: "酉时", time: "17-19" },
  { zhi: "戌", name: "戌时", time: "19-21" },
  { zhi: "亥", name: "亥时", time: "21-23" },
];

const PILLAR_LABELS = ["年柱", "月柱", "日柱", "时柱"];
const PILLAR_KEYS = ["year", "month", "day", "hour"];

// 状态
let calendar = "solar";
let sex = "男";
let shichen = "午";
let useExactTime = false;
let shichenUnknown = false;

// DOM
const form = document.getElementById("bazi-form");
const formSection = document.getElementById("form-section");
const loadingSection = document.getElementById("loading-section");
const resultSection = document.getElementById("result-section");
const shichenGrid = document.getElementById("shichen-grid");
const leapRow = document.getElementById("leap-row");
const timeRow = document.getElementById("time-row");
const yearSelect = document.getElementById("year");
const monthSelect = document.getElementById("month");
const daySelect = document.getElementById("day");
const provinceSelect = document.getElementById("province");
const citySelect = document.getElementById("city");

function init() {
  populateYears();
  populateMonths();
  populateDays();
  populateProvinces();
  renderShichenGrid();
  bindEvents();
}

function populateProvinces() {
  provinceSelect.innerHTML = '<option value="">请选择省份</option>';
  for (const p of PROVINCES) {
    const opt = document.createElement("option");
    opt.value = p.name;
    opt.textContent = p.name;
    if (p.name === "辽宁省") opt.selected = true;
    provinceSelect.appendChild(opt);
  }
  populateCities(provinceSelect.value);
}

function populateCities(provinceName) {
  const prev = citySelect.value;
  citySelect.innerHTML = '<option value="">请选择城市</option>';

  if (!provinceName) {
    citySelect.disabled = true;
    return;
  }

  const province = PROVINCES.find((p) => p.name === provinceName);
  if (!province) {
    citySelect.disabled = true;
    return;
  }

  citySelect.disabled = false;
  for (const city of province.cities) {
    const opt = document.createElement("option");
    opt.value = city;
    opt.textContent = city;
    citySelect.appendChild(opt);
  }

  if (prev && province.cities.includes(prev)) {
    citySelect.value = prev;
  } else if (provinceName === "辽宁省" && province.cities.includes("丹东市")) {
    citySelect.value = "丹东市";
  }
}

function populateYears() {
  const now = new Date().getFullYear();
  yearSelect.innerHTML = "";
  for (let y = now; y >= 1920; y--) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    if (y === 1990) opt.selected = true;
    yearSelect.appendChild(opt);
  }
}

function populateMonths() {
  monthSelect.innerHTML = "";
  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    if (m === 5) opt.selected = true;
    monthSelect.appendChild(opt);
  }
}

function populateDays() {
  const y = +yearSelect.value;
  const m = +monthSelect.value;
  const days = new Date(y, m, 0).getDate();
  const current = +daySelect.value || 15;
  daySelect.innerHTML = "";
  for (let d = 1; d <= days; d++) {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    if (d === Math.min(current, days)) opt.selected = true;
    daySelect.appendChild(opt);
  }
}

function renderShichenGrid() {
  shichenGrid.innerHTML = "";
  for (const sc of SHICHEN_DATA) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `shichen-btn${sc.zhi === shichen && !shichenUnknown ? " active" : ""}`;
    btn.dataset.shichen = sc.zhi;
    btn.innerHTML = `${sc.zhi}<small>${sc.time}</small>`;
    btn.addEventListener("click", () => selectShichen(sc.zhi));
    shichenGrid.appendChild(btn);
  }
  const unkBtn = document.createElement("button");
  unkBtn.type = "button";
  unkBtn.className = `shichen-btn unknown${shichenUnknown ? " active" : ""}`;
  unkBtn.dataset.shichen = "";
  unkBtn.innerHTML = `未知<small>不确定</small>`;
  unkBtn.addEventListener("click", () => selectShichen(null));
  shichenGrid.appendChild(unkBtn);
}

function selectShichen(zhi) {
  if (zhi === null) {
    shichenUnknown = true;
    useExactTime = false;
    timeRow.classList.add("hidden");
  } else {
    shichenUnknown = false;
    shichen = zhi;
  }
  renderShichenGrid();
}

function bindEvents() {
  // 历法切换
  document.querySelectorAll("[data-calendar]").forEach((btn) => {
    btn.addEventListener("click", () => {
      calendar = btn.dataset.calendar;
      document.querySelectorAll("[data-calendar]").forEach((b) => b.classList.toggle("active", b === btn));
      leapRow.classList.toggle("hidden", calendar !== "lunar");
    });
  });

  // 性别切换
  document.querySelectorAll("[data-sex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sex = btn.dataset.sex;
      document.querySelectorAll("[data-sex]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  yearSelect.addEventListener("change", populateDays);
  monthSelect.addEventListener("change", populateDays);
  provinceSelect.addEventListener("change", () => populateCities(provinceSelect.value));

  document.getElementById("use-shichen").addEventListener("click", () => {
    useExactTime = false;
    timeRow.classList.add("hidden");
    shichenGrid.parentElement.classList.remove("hidden");
  });

  // 双击时辰按钮进入精确时间
  shichenGrid.addEventListener("dblclick", (e) => {
    const btn = e.target.closest(".shichen-btn");
    if (!btn || btn.classList.contains("unknown")) return;
    useExactTime = true;
    shichenUnknown = false;
    shichen = btn.dataset.shichen;
    timeRow.classList.remove("hidden");
    const mid = { 子: 0, 丑: 2, 寅: 4, 卯: 6, 辰: 8, 巳: 10, 午: 12, 未: 14, 申: 16, 酉: 18, 戌: 20, 亥: 22 };
    document.getElementById("hour").value = mid[shichen] ?? 12;
    document.getElementById("minute").value = 0;
  });

  // 提交按钮涟漪
  document.getElementById("submit-btn").addEventListener("click", createRipple);

  form.addEventListener("submit", handleSubmit);
  document.getElementById("back-btn").addEventListener("click", resetForm);
}

function createRipple(e) {
  const btn = e.currentTarget;
  const ripple = btn.querySelector(".btn-ripple");
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  ripple.classList.remove("animate");
  void ripple.offsetWidth;
  ripple.classList.add("animate");
}

async function handleSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim() || "缘主";
  const year = +yearSelect.value;
  const month = +monthSelect.value;
  const day = +daySelect.value;
  const leap = document.getElementById("leap").checked;
  const province = provinceSelect.value;
  const city = citySelect.value;
  if (!province || !city) {
    alert("请选择出生省份和城市。");
    return;
  }
  const place = formatPlace(province, city);

  let solarYear = year, solarMonth = month, solarDay = day;

  if (calendar === "lunar") {
    try {
      const solar = lunarToSolar(year, month, day, leap);
      solarYear = solar.year;
      solarMonth = solar.month;
      solarDay = solar.day;
    } catch (err) {
      alert(err.message || "农历日期转换失败，请检查输入。");
      return;
    }
  }

  const opts = { year: solarYear, month: solarMonth, day: solarDay, sex, place };

  if (useExactTime) {
    const h = document.getElementById("hour").value;
    const m = document.getElementById("minute").value;
    if (h !== "") opts.hour = +h;
    if (m !== "") opts.minute = +m;
  } else if (!shichenUnknown) {
    opts.shichen = shichen;
  }

  showLoading();

  // 模拟排盘步骤动画
  await animateLoading();

  try {
    const result = compute(opts);
    const report = analyze(result, { name, sex });
    showResult(result, report, name);
  } catch (err) {
    alert(err.message || "排盘失败，请检查输入。");
    hideLoading();
  }
}

function showLoading() {
  formSection.classList.add("hidden");
  resultSection.classList.add("hidden");
  loadingSection.classList.remove("hidden");

  const steps = loadingSection.querySelectorAll(".step");
  steps.forEach((s, i) => {
    s.classList.toggle("active", i === 0);
  });
}

async function animateLoading() {
  const steps = loadingSection.querySelectorAll(".step");
  for (let i = 1; i < steps.length; i++) {
    await sleep(400);
    steps.forEach((s, j) => s.classList.toggle("active", j <= i));
  }
  await sleep(300);
}

function hideLoading() {
  loadingSection.classList.add("hidden");
  formSection.classList.remove("hidden");
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function showResult(result, report, name) {
  loadingSection.classList.add("hidden");
  resultSection.classList.remove("hidden");

  document.getElementById("result-name").textContent = `${name} · 命盘`;
  document.getElementById("result-meta").textContent =
    `${result.solar_text} · ${result.lunar_text} · ${sex}`;

  renderPillars(result.pillars);
  renderReport(report);

  resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderPillars(pillars) {
  const grid = document.getElementById("pillars-grid");
  grid.innerHTML = "";

  PILLAR_KEYS.forEach((key, i) => {
    const [gan, zhi, ss, cg] = pillars[key];
    const col = document.createElement("div");
    col.className = "pillar-col";
    col.innerHTML = `
      <div class="pillar-label">${PILLAR_LABELS[i]}</div>
      <div class="pillar-gan">${gan}</div>
      <div class="pillar-zhi">${zhi}</div>
      <div class="pillar-shishen">${ss}</div>
      <div class="pillar-canggan">${cg !== "未知" ? cg : ""}</div>
    `;
    grid.appendChild(col);
  });

  const p = pillars;
  document.getElementById("pillars-summary").textContent =
    `${p.year[0]}${p.year[1]}　${p.month[0]}${p.month[1]}　${p.day[0]}${p.day[1]}　${p.hour[0]}${p.hour[1]}`;
}

function renderReport(report) {
  const container = document.getElementById("report-sections");
  container.innerHTML = "";

  for (const section of report.sections) {
    if (section.id === "pillars") continue;

    const el = document.createElement("div");
    el.className = "card report-section";
    el.style.animationDelay = `${report.sections.indexOf(section) * 0.08}s`;

    let extra = "";

    if (section.id === "wuxing" && section.chart) {
      extra = renderWuxingChart(section.chart);
    }

    if (section.id === "shensha" && section.jiShen !== undefined) {
      extra = `<div class="shensha-tags">
        <span class="shensha-tag ji">吉神 ${section.jiShen} 项</span>
        <span class="shensha-tag xiong">凶煞 ${section.xiongShen} 项</span>
      </div>`;
    }

    el.innerHTML = `
      <div class="card-header">
        <span class="card-icon">${section.icon}</span>
        <h2>${section.title}</h2>
      </div>
      ${extra}
      <div class="report-body">${escapeHtml(section.content)}</div>
    `;
    container.appendChild(el);
  }
}

function renderWuxingChart(counts) {
  const max = Math.max(...Object.values(counts), 1);
  const elements = ["木", "火", "土", "金", "水"];
  const bars = elements.map((wx) => {
    const val = counts[wx] || 0;
    const h = Math.max((val / max) * 80, 4);
    return `<div class="wuxing-bar-wrap">
      <div class="wuxing-value">${val.toFixed(1)}</div>
      <div class="wuxing-bar wx-${wx}" style="height:${h}px"></div>
      <div class="wuxing-label">${wx}</div>
    </div>`;
  }).join("");

  return `<div class="wuxing-chart">${bars}</div>`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
}

function resetForm() {
  resultSection.classList.add("hidden");
  formSection.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

init();
