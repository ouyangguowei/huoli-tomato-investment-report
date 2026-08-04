# 活力番茄招商简介页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付一个移动端优先、离线可打开、包含城市门店战报与动态回本测算的活力番茄招商单页。

**Architecture:** 使用原生 HTML、CSS 和 JavaScript，不引入构建工具或在线依赖。回本公式放入可同时被浏览器和 Node.js 使用的独立模块，页面绑定代码只负责 DOM 同步；品牌素材从用户提供的 PDF 渲染页裁切并本地化。

**Tech Stack:** HTML5、CSS3、原生 JavaScript、Node.js `node:test`、Pillow、浏览器视觉验证。

---

## 文件结构

- `index.html`：页面语义结构、城市门店数据、选址与平台文案。
- `styles.css`：品牌视觉、响应式、打印与低动态模式。
- `js/calculator.js`：纯函数测算、输入归一化和结果状态。
- `js/app.js`：滑块、数字输入、情景切换、导航和结果渲染。
- `tests/calculator.test.cjs`：测算公式和边界测试。
- `tests/page.test.cjs`：门店城市、固定成本、资源引用与页面结构测试。
- `assets/hero-gym.webp`：场馆实景首屏图。
- `assets/storefront.webp`：智能门禁与门店入口图。
- `assets/equipment.webp`：器械区图。

### Task 1: 页面合同与真实门店数据

**Files:**
- Create: `tests/page.test.cjs`
- Create: `index.html`

- [ ] **Step 1: 写页面合同失败测试**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('包含 7 家按城市标识的真实门店', () => {
  const stores = ['石家庄','韶关','杭州','绍兴','杭州','郑州','清远'];
  assert.equal((html.match(/class="store-row"/g) || []).length, 7);
  for (const city of new Set(stores)) assert.match(html, new RegExp(city));
});

test('使用确认后的固定经营口径', () => {
  assert.match(html, /data-fixed-utilities="8000"/);
  assert.match(html, /data-fixed-cleaning="3000"/);
  assert.match(html, /data-platform-rate="0.07"/);
});
```

- [ ] **Step 2: 运行测试并确认因 `index.html` 缺失而失败**

Run: `node --test tests/page.test.cjs`

Expected: FAIL，错误包含 `ENOENT`。

- [ ] **Step 3: 创建最小语义页面**

页面必须包含 `header`、`main`、九个内容区、7 个 `.store-row`、回本表单、风险提示和本地 CSS/JS 引用。每条门店记录写入城市、门店、属性、会员数和首月售卡金额，数值以用户截图为准。

- [ ] **Step 4: 运行页面合同测试**

Run: `node --test tests/page.test.cjs`

Expected: 2 tests PASS。

### Task 2: 回本测算核心

**Files:**
- Create: `tests/calculator.test.cjs`
- Create: `js/calculator.js`

- [ ] **Step 1: 写测算失败测试**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePayback } = require('../js/calculator.js');

test('按基准参数计算月流水、结余和回本周期', () => {
  const result = calculatePayback({
    investment: 612000, rent: 13000, members: 800,
    contribution: 163, utilities: 8000, cleaning: 3000,
    reserve: 5000, platformRate: 0.07
  });
  assert.equal(result.revenue, 130400);
  assert.equal(result.platformFee, 9128);
  assert.equal(result.surplus, 92272);
  assert.equal(result.paybackMonths, 6.6);
  assert.equal(result.status, 'viable');
});

test('经营结余不为正时不返回回本月数', () => {
  const result = calculatePayback({
    investment: 612000, rent: 30000, members: 100,
    contribution: 100, utilities: 8000, cleaning: 3000,
    reserve: 5000, platformRate: 0.07
  });
  assert.equal(result.paybackMonths, null);
  assert.equal(result.status, 'non-positive');
});
```

- [ ] **Step 2: 运行测试并确认模块缺失**

Run: `node --test tests/calculator.test.cjs`

Expected: FAIL，错误包含 `MODULE_NOT_FOUND`。

- [ ] **Step 3: 实现纯函数**

```js
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaybackCalculator = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function calculatePayback(input) {
    const revenue = input.members * input.contribution;
    const platformFee = Math.round(revenue * input.platformRate);
    const surplus = revenue - platformFee - input.rent - input.utilities - input.cleaning - input.reserve;
    return {
      revenue, platformFee, surplus,
      paybackMonths: surplus > 0 ? Math.round((input.investment / surplus) * 10) / 10 : null,
      status: surplus > 0 ? 'viable' : 'non-positive'
    };
  }
  return { calculatePayback };
});
```

- [ ] **Step 4: 运行测算测试**

Run: `node --test tests/calculator.test.cjs`

Expected: 2 tests PASS。

### Task 3: 交互绑定与三档情景

**Files:**
- Modify: `tests/calculator.test.cjs`
- Modify: `js/calculator.js`
- Create: `js/app.js`

- [ ] **Step 1: 为情景配置写失败测试**

```js
const { SCENARIOS } = require('../js/calculator.js');
test('提供稳健、基准、积极三档情景', () => {
  assert.deepEqual(Object.keys(SCENARIOS), ['conservative','baseline','active']);
  assert.equal(SCENARIOS.baseline.utilities, 8000);
  assert.equal(SCENARIOS.baseline.members, 800);
});
```

- [ ] **Step 2: 运行并确认 `SCENARIOS` 缺失**

Run: `node --test tests/calculator.test.cjs`

Expected: FAIL，断言显示 `SCENARIOS` 为 `undefined`。

- [ ] **Step 3: 添加情景并绑定 DOM**

`SCENARIOS` 固定包含：稳健 `650000/18000/650/150`、基准 `612000/13000/800/163`、积极 `580000/8000/950/175`；所有情景水电 8000、保洁 3000、其他预留 5000、平台费率 0.07。`app.js` 将滑块与数字输入双向同步，调用 `calculatePayback` 并更新月流水、平台费、月结余和回本周期。

- [ ] **Step 4: 运行全部单元测试**

Run: `node --test tests/*.test.cjs`

Expected: 所有测试 PASS。

### Task 4: 品牌素材与响应式视觉

**Files:**
- Create: `assets/hero-gym.webp`
- Create: `assets/storefront.webp`
- Create: `assets/equipment.webp`
- Create: `styles.css`
- Modify: `index.html`

- [ ] **Step 1: 从 PDF 渲染页裁切素材**

使用 Pillow 从手册第 8 页四宫格中裁切器械场馆图，从第 7 页裁切门店入口；统一到 WebP、质量 86、最长边不超过 2000px，并做轻微对比度与色彩增强。不得添加新 Logo、文字或改变门店事实。

- [ ] **Step 2: 实现视觉样式**

颜色使用 `#171714`、`#f4f3ef`、`#ff642a`、`#45bad9`；首屏为无卡片的全宽双栏场景，内容区使用全宽色带和不超过 8px 圆角的数据条目。按钮使用图标或明确命令，字号不随视口宽度连续缩放。

- [ ] **Step 3: 实现移动端与无动画偏好**

在 `760px` 以下切换为单栏，城市门店记录改为纵向条目；输入控件保持至少 44px 高；添加 `@media (prefers-reduced-motion: reduce)` 禁用过渡与滚动动画。

- [ ] **Step 4: 验证资源合同**

在 `tests/page.test.cjs` 中断言三个本地图片路径存在，并运行：`node --test tests/*.test.cjs`。

Expected: 所有测试 PASS，资源文件均存在。

### Task 5: 浏览器与多端验收

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `js/app.js`

- [ ] **Step 1: 启动本地静态服务器**

Run: `python -m http.server 8127 --directory F:\workspace-leke\huoli-tomato-investment-report`

- [ ] **Step 2: 桌面端验证**

在 1440×900 检查首屏、门店城市、计算结果、图片加载、控制台错误和页面水平溢出；操作四项输入并切换三档情景。

- [ ] **Step 3: 移动端验证**

在 390×844 检查文字不遮挡、门店数据完整、滑块和按钮可操作、固定导航不覆盖内容；截图首屏和回本区域。

- [ ] **Step 4: 最终自动验证**

Run: `node --test tests/*.test.cjs`

Expected: 所有测试 PASS、0 FAIL。

- [ ] **Step 5: 需求复核**

逐项核对设计说明：城市门店数据准确；水电 8000、保洁 3000、平台费 7%；首月售卡和长期收入有明确区分；风险提示紧邻测算结果；页面无外部网络依赖。

## 版本控制说明

`F:\workspace-leke` 当前不是可用的 Git 仓库，因此本计划不执行初始化、提交或推送，避免扩大用户授权范围。
