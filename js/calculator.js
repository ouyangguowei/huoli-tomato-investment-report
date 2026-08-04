(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PaybackCalculator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const FIXED_PARAMETERS = Object.freeze({
    propertyFee: 4000,
    dailyOperating: 16000,
    platformRate: 0.07
  });

  const SCENARIOS = Object.freeze({
    conservative: Object.freeze({
      investment: 650000,
      rent: 18000,
      members: 650,
      contribution: 150,
      ...FIXED_PARAMETERS
    }),
    baseline: Object.freeze({
      investment: 612000,
      rent: 13000,
      members: 800,
      contribution: 163,
      ...FIXED_PARAMETERS
    }),
    active: Object.freeze({
      investment: 580000,
      rent: 8000,
      members: 950,
      contribution: 175,
      ...FIXED_PARAMETERS
    })
  });

  function toNonNegativeNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  function clampRate(value) {
    const rate = Number(value);
    if (!Number.isFinite(rate)) return 0;
    return Math.min(1, Math.max(0, rate));
  }

  function calculatePayback(input) {
    const investment = toNonNegativeNumber(input.investment);
    const rent = toNonNegativeNumber(input.rent);
    const propertyFee = toNonNegativeNumber(input.propertyFee);
    const members = toNonNegativeNumber(input.members);
    const contribution = toNonNegativeNumber(input.contribution);
    const dailyOperating = toNonNegativeNumber(input.dailyOperating);
    const platformRate = clampRate(input.platformRate);

    const revenue = Math.round(members * contribution);
    const platformFee = Math.round(revenue * platformRate);
    const fixedExpenses = rent + propertyFee + dailyOperating;
    const surplus = revenue - platformFee - fixedExpenses;
    const fiveYearReturn = Math.round((surplus * 60) - investment);
    const fiveYearAnnualizedReturn = investment > 0
      ? Math.round((fiveYearReturn / investment / 5) * 1000) / 10
      : null;

    return {
      revenue,
      platformFee,
      fixedExpenses,
      surplus,
      fiveYearReturn,
      fiveYearAnnualizedReturn,
      paybackMonths: surplus > 0
        ? Math.round((investment / surplus) * 10) / 10
        : null,
      status: surplus > 0 ? 'viable' : 'non-positive'
    };
  }

  return { calculatePayback, SCENARIOS, FIXED_PARAMETERS };
});
