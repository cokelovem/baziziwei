# 四柱八字 · 命理排盘

传统四柱八字排盘与命理分析网站，纯前端实现，可一键托管至 [GitHub Pages](https://pages.github.com/)。

- **无需服务器** — 静态页面，打开即用
- **无需 AI** — 排盘与解读全部由规则引擎完成
- **典籍为据** — 知识库来自 [bazi-skill](https://github.com/jinchenma94/bazi-skill)

---

## 预览

### 录入生辰

选择阳历/农历、出生日期、时辰、性别与出生地，界面简洁，带有传统中国风设计。

![录入生辰界面](./docs/images/form.png)

### 四柱命盘

排盘完成后展示年、月、日、时四柱，附十神与藏干信息。

![四柱命盘展示](./docs/images/result-pillars.png)

### 命理分析

依据知识库自动生成日主分析、十神解读、五行平衡等完整报告。

![命理分析报告](./docs/images/result-analysis.png)

---

## 功能特性

| 模块 | 说明 |
|------|------|
| 生辰录入 | 支持阳历/农历、十二时辰点选、省市区联动选择出生地 |
| 四柱排盘 | 年柱、月柱、日柱、时柱，含十神与藏干 |
| 大运流年 | 自动计算大运顺逆、起运年龄与流年干支 |
| 神煞 | 天乙贵人、文昌、驿马等吉神凶煞 |
| 命理解读 | 日主旺衰、格局、喜用神、事业财运感情健康建议 |

分析流程完全基于规则模板与经典命理典籍，**不调用任何 AI 接口**。

---

## 快速开始

### 本地预览

项目使用 ES Module，需通过 HTTP 服务访问（不能直接双击打开 HTML）。

```bash
# 方式一：Python
python -m http.server 8080

# 方式二：Node.js
npx serve .
```

浏览器访问 `http://localhost:8080` 即可。

### 部署到 GitHub Pages

1. 在 GitHub 创建新仓库，将本项目推送上去
2. 进入仓库 **Settings → Pages**
3. **Source** 选择 `Deploy from a branch`
4. **Branch** 选 `main`，文件夹选 `/ (root)`
5. 保存后等待 1～2 分钟，访问：

```
https://<你的用户名>.github.io/<仓库名>/
```

---

## 项目结构

```
baziziwei/
├── index.html              # 主页面
├── css/
│   └── style.css           # 传统中国风样式
├── js/
│   ├── pai-pan.js          # 排盘引擎（移植自 bazi-skill）
│   ├── knowledge.js        # 命理知识库
│   ├── analyzer.js         # 规则化分析引擎
│   ├── regions.js          # 省市区数据
│   └── app.js              # 界面交互逻辑
├── docs/
│   └── images/             # README 预览截图
└── README.md
```

---

## 技术说明

### 排盘引擎

`js/pai-pan.js` 由 [bazi-skill](https://github.com/jinchenma94/bazi-skill) 的 `scripts/pai_pan.py` 忠实移植而来，包含：

- 立春分年、节气分月、早晚子时日界
- 大运顺逆与起运年龄计算
- 农历公历互转（定气定朔）
- 神煞查法（与 bazi-skill 同一口径）

### 知识库与分析

`js/knowledge.js` 收录十神、调候、格局、神煞等规则，源自 bazi-skill 参考典籍：

| 典籍 | 内容 |
|------|------|
| 《穷通宝典》 | 日主调候用神 |
| 《三命通会》 | 格局与神煞 |
| 《滴天髓》 | 五行旺衰 |
| 《渊海子平》 | 十神六亲 |
| 《千里命稿》 | 大运流年断法 |
| 《子平真诠》 | 用神格局 |

`js/analyzer.js` 根据排盘结果匹配知识库条目，以固定话术模板拼装分析报告。

---

## 使用说明

1. 填写姓名（可选）
2. 选择阳历或农历，并选定出生年月日
3. 点选出生时辰（双击可输入精确时间）
4. 选择性别与出生地（省份 + 城市）
5. 点击「开始排盘」，查看命盘与分析报告

---

## 免责声明

本网站仅供**传统文化学习与娱乐参考**，分析结果不构成任何决策依据。

- 健康问题请以医学诊断为准
- 财务问题请理性决策
- 人生在于自身的努力和选择

---

## 致谢

- 排盘算法与命理知识库：[bazi-skill](https://github.com/jinchenma94/bazi-skill) by [@jinchenma94](https://github.com/jinchenma94)

## License

MIT
