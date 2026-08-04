const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(projectRoot, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(projectRoot, 'js', 'app.js'), 'utf8');

test('包含 7 家按城市标识的真实门店', () => {
  const cities = ['石家庄', '韶关', '杭州', '绍兴', '郑州', '清远'];
  assert.equal((html.match(/class="store-row"/g) || []).length, 7);
  for (const city of cities) assert.match(html, new RegExp(city));
});

test('使用确认后的固定经营口径', () => {
  assert.match(html, /data-default-daily-operating="16000"/);
  assert.match(html, /data-platform-rate="0.07"/);
  assert.match(html, /id="investment"[^>]*step="1000"[^>]*value="612000"/);
  assert.match(html, /id="rent"[^>]*min="5000"[^>]*max="30000"[^>]*step="1000"/);
});

test('包含本地样式、脚本和风险提示', () => {
  assert.match(html, /href="styles\.css\?v=20260803-9"/);
  assert.match(html, /src="js\/calculator\.js\?v=20260803-9"/);
  assert.match(html, /src="js\/app\.js\?v=20260803-9"/);
  assert.match(html, /不构成收益承诺/);
});

test('三个本地品牌图片资源存在', () => {
  for (const file of ['hero-gym.webp', 'storefront.webp', 'equipment.webp']) {
    assert.equal(fs.existsSync(path.join(projectRoot, 'assets', file)), true, file);
    assert.match(html, new RegExp(`assets/${file.replace('.', '\\.')}`));
  }
});

test('手机首屏保留下一段提示且滑块不产生局部溢出', () => {
  assert.match(css, /\.hero-media\s*\{[^}]*height:\s*215px/s);
  assert.match(css, /input\[type="range"\]\s*\{[^}]*width:\s*calc\(100% - 4px\)/s);
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.hero-media\s*\{[^}]*min-height:\s*240px;[^}]*height:\s*240px/s);
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.section-dark\.intro\s*\{[^}]*padding-top:\s*30px/s);
});

test('calculator exposes an adjustable monthly property fee', () => {
  assert.match(html, /id="property-fee"[^>]*min="0"[^>]*max="20000"[^>]*step="500"[^>]*value="4000"/);
  assert.match(html, /id="property-fee-display">¥4,000</);
});

test('support step titles align with their numbers without negative offsets', () => {
  assert.match(css, /\.support-path h3\s*\{[^}]*margin:\s*0 0 7px/s);
  assert.doesNotMatch(css, /\.support-path h3\s*\{[^}]*margin:\s*-1\.65em/s);
});

test('support intro text uses a readable dark color on the blue section', () => {
  assert.match(css, /\.section-blue \.inverse\.split-heading > p\s*\{[^}]*color:\s*var\(--ink\)/s);
});

test('property checklist uses the requested hard requirement heading', () => {
  assert.match(html, /<div class="checklist-head"><p>硬性门槛<\/p>/);
  assert.doesNotMatch(html, /先过硬门槛/);
});

test('monthly daily operating input merges utilities cleaning and reserve', () => {
  assert.match(html, /id="daily-operating"[^>]*min="5000"[^>]*max="41000"[^>]*step="1000"[^>]*value="16000"/);
  assert.match(html, /id="daily-operating-display">¥16,000</);
  assert.match(html, /<div class="range-labels"><span>¥5,000<\/span><span>¥41,000<\/span>/);
  assert.doesNotMatch(html, /id="reserve"/);
  assert.doesNotMatch(html, /data-fixed-utilities|data-fixed-cleaning/);
  assert.doesNotMatch(html, /水电\s*<b>|保洁\s*<b>/);
});

test('calculator labels and control order match the requested operating sequence', () => {
  assert.match(html, /<label for="rent">租金（月）/);
  assert.match(html, /<label for="daily-operating">日常运营（水电\/保洁\/广告）/);

  const dailyOperating = html.indexOf('id="daily-operating"');
  const contribution = html.indexOf('id="contribution"');
  const members = html.indexOf('id="members"');
  assert.ok(dailyOperating < contribution && contribution < members);
});

test('removed comparison and closing modules leave no dead rendering code', () => {
  assert.doesNotMatch(html, /class="comparison\b/);
  assert.doesNotMatch(html, /class="closing\b/);
  assert.doesNotMatch(html, /07 \/ 情景比较|08 \/ 下一步/);
  assert.doesNotMatch(appJs, /renderScenarioPaybacks|closest\('\.comparison'\)/);
});

test('store report uses the presale member label without an aggregate summary', () => {
  assert.match(html, /class="store-table-head"[^>]*>[^<]*<span>城市 \/ 门店<\/span><span>属性<\/span><span>预售会员数<\/span>/);
  assert.doesNotMatch(html, /首月预售会员数/);
  assert.doesNotMatch(html, /class="proof-summary\b/);
  assert.doesNotMatch(css, /\.proof-summary\b/);
});

test('desktop calculator puts a compact result panel below two-column controls', () => {
  assert.match(css, /\.calculator-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(css, /\.calculator-controls\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(css, /\.calculator-result\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(220px, \.7fr\) minmax\(0, 1\.3fr\)/s);
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.calculator-controls\s*\{[^}]*grid-template-columns:\s*1fr/s);
});

test('calculator result grid shows five-year return and annualized return', () => {
  assert.match(html, /<span>5年回报总收入<\/span><strong id="five-year-return">¥4,684,320<\/strong>/);
  assert.match(html, /<span>5年年化收益率<\/span><strong id="five-year-annualized-return">153\.1%<\/strong>/);
  assert.match(appJs, /fiveYearReturn:\s*document\.getElementById\('five-year-return'\)/);
  assert.match(appJs, /fiveYearAnnualizedReturn:\s*document\.getElementById\('five-year-annualized-return'\)/);
});

test('mobile calculator result grid stretches to the available width', () => {
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.calculator-result\s*\{[^}]*align-items:\s*stretch/s);
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.result-grid\s*\{[^}]*width:\s*100%/s);
});
