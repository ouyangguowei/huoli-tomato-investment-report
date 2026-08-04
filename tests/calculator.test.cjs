const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePayback, SCENARIOS } = require('../js/calculator.js');

test('按基准参数计算月流水、结余和回本周期', () => {
  const result = calculatePayback({
    investment: 612000,
    rent: 13000,
    propertyFee: 4000,
    members: 800,
    contribution: 163,
    dailyOperating: 16000,
    platformRate: 0.07
  });

  assert.equal(result.revenue, 130400);
  assert.equal(result.platformFee, 9128);
  assert.equal(result.fixedExpenses, 33000);
  assert.equal(result.surplus, 88272);
  assert.equal(result.paybackMonths, 6.9);
  assert.equal(result.fiveYearReturn, 4684320);
  assert.equal(result.fiveYearAnnualizedReturn, 153.1);
  assert.equal(result.status, 'viable');
});

test('five-year return subtracts the initial investment before annualizing', () => {
  const result = calculatePayback({
    investment: 600000,
    rent: 10000,
    propertyFee: 4000,
    members: 500,
    contribution: 200,
    dailyOperating: 16000,
    platformRate: 0.07
  });

  assert.equal(result.surplus, 63000);
  assert.equal(result.fiveYearReturn, 3180000);
  assert.equal(result.fiveYearAnnualizedReturn, 106);
});

test('经营结余不为正时不返回回本月数', () => {
  const result = calculatePayback({
    investment: 612000,
    rent: 30000,
    members: 100,
    contribution: 100,
    dailyOperating: 16000,
    platformRate: 0.07
  });

  assert.equal(result.paybackMonths, null);
  assert.equal(result.status, 'non-positive');
});

test('负数与非数字输入归零，费率限制在 0 到 1', () => {
  const result = calculatePayback({
    investment: 'bad',
    rent: -1,
    members: 100,
    contribution: 100,
    dailyOperating: 0,
    platformRate: 2
  });

  assert.equal(result.revenue, 10000);
  assert.equal(result.platformFee, 10000);
  assert.equal(result.surplus, 0);
  assert.equal(result.paybackMonths, null);
});

test('提供稳健、基准、积极三档情景', () => {
  assert.deepEqual(Object.keys(SCENARIOS), ['conservative', 'baseline', 'active']);
  assert.equal(SCENARIOS.baseline.dailyOperating, 16000);
  assert.equal(SCENARIOS.baseline.platformRate, 0.07);
  assert.equal(SCENARIOS.baseline.members, 800);
});

test('property fee is included in monthly fixed expenses and payback', () => {
  const result = calculatePayback({
    investment: 612000,
    rent: 13000,
    propertyFee: 6500,
    members: 800,
    contribution: 163,
    dailyOperating: 16000,
    platformRate: 0.07
  });

  assert.equal(result.fixedExpenses, 35500);
  assert.equal(result.surplus, 85772);
  assert.equal(result.paybackMonths, 7.1);
});

test('all scenarios provide an adjustable property fee default', () => {
  for (const scenario of Object.values(SCENARIOS)) {
    assert.equal(scenario.propertyFee, 4000);
  }
});
