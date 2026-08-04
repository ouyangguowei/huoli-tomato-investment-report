(function () {
  'use strict';

  const calculator = document.getElementById('calculator');
  if (!calculator || !window.PaybackCalculator) return;

  const { calculatePayback, SCENARIOS, FIXED_PARAMETERS } = window.PaybackCalculator;
  const inputs = {
    investment: document.getElementById('investment'),
    rent: document.getElementById('rent'),
    propertyFee: document.getElementById('property-fee'),
    members: document.getElementById('members'),
    contribution: document.getElementById('contribution'),
    dailyOperating: document.getElementById('daily-operating')
  };
  const displays = {
    investment: document.getElementById('investment-display'),
    rent: document.getElementById('rent-display'),
    propertyFee: document.getElementById('property-fee-display'),
    members: document.getElementById('members-display'),
    contribution: document.getElementById('contribution-display'),
    dailyOperating: document.getElementById('daily-operating-display')
  };
  const results = {
    payback: document.getElementById('payback-months'),
    revenue: document.getElementById('monthly-revenue'),
    platformFee: document.getElementById('platform-fee'),
    fixedExpenses: document.getElementById('fixed-expenses'),
    surplus: document.getElementById('monthly-surplus'),
    fiveYearReturn: document.getElementById('five-year-return'),
    fiveYearAnnualizedReturn: document.getElementById('five-year-annualized-return'),
    status: document.getElementById('result-status')
  };

  const currency = new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0
  });
  const integer = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 });

  function formatMoney(value) {
    return currency.format(value).replace('CN¥', '¥');
  }

  function readValues() {
    return {
      investment: Number(inputs.investment.value),
      rent: Number(inputs.rent.value),
      propertyFee: Number(inputs.propertyFee.value),
      members: Number(inputs.members.value),
      contribution: Number(inputs.contribution.value),
      dailyOperating: Number(inputs.dailyOperating.value),
      platformRate: FIXED_PARAMETERS.platformRate
    };
  }

  function updateRangeFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const progress = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty('--range-progress', `${progress}%`);
  }

  function updateDisplays(values) {
    displays.investment.textContent = formatMoney(values.investment);
    displays.rent.textContent = formatMoney(values.rent);
    displays.propertyFee.textContent = formatMoney(values.propertyFee);
    displays.members.textContent = `${integer.format(values.members)} 人`;
    displays.contribution.textContent = formatMoney(values.contribution);
    displays.dailyOperating.textContent = formatMoney(values.dailyOperating);
  }

  function render() {
    const values = readValues();
    const result = calculatePayback(values);
    updateDisplays(values);
    Object.values(inputs).forEach(updateRangeFill);

    results.revenue.textContent = formatMoney(result.revenue);
    results.platformFee.textContent = `− ${formatMoney(result.platformFee)}`;
    results.fixedExpenses.textContent = `− ${formatMoney(result.fixedExpenses)}`;
    results.surplus.textContent = formatMoney(result.surplus);
    results.fiveYearReturn.textContent = formatMoney(result.fiveYearReturn);
    results.fiveYearAnnualizedReturn.textContent = result.fiveYearAnnualizedReturn === null
      ? '—'
      : `${result.fiveYearAnnualizedReturn.toFixed(1)}%`;

    if (result.status === 'viable') {
      results.payback.textContent = result.paybackMonths.toFixed(1);
      results.status.textContent = '当前参数下经营结余为正，可继续进行点位和成本尽调。';
      calculator.classList.remove('non-positive');
    } else {
      results.payback.textContent = '—';
      results.status.textContent = '当前参数下月经营结余不为正，需要降低成本或提高有效会员贡献。';
      calculator.classList.add('non-positive');
    }
  }

  function setScenario(name) {
    const scenario = SCENARIOS[name];
    if (!scenario) return;

    for (const key of Object.keys(inputs)) {
      inputs[key].value = String(scenario[key]);
    }
    document.querySelectorAll('[data-scenario]').forEach((button) => {
      const selected = button.dataset.scenario === name;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    render();
  }

  Object.values(inputs).forEach((input) => input.addEventListener('input', render));
  document.querySelectorAll('[data-scenario]').forEach((button) => {
    button.addEventListener('click', () => setScenario(button.dataset.scenario));
  });

  setScenario('baseline');
})();
