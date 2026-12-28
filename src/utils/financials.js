
function getYearStart(financialYear) {
  const match = financialYear.match(/^(\d{4})-\d{2}$/);
  return match ? Number(match[1]) : null;
}


// Calculate percentage change
function calculateGrowth(current, previous) {
  if (previous === null || previous <= 0 || current === null) {
    return null;
  }

  return ((current - previous) / previous) * 100;
}


// Prepare financial data for charts
export function prepareFinancials(accounts) {

  if (!accounts || accounts.length === 0) {
    return {
      yearlyData: [],
      latestYear: null,
      summary: null
    };
  }

  // Sort accounts chronologically
  const sortedAccounts = [...accounts].sort(
    (a, b) =>
      getYearStart(a.financial_year) -
      getYearStart(b.financial_year)
  );

  const accountsByYear = {};

  sortedAccounts.forEach((account) => {
    accountsByYear[getYearStart(account.financial_year)] = account;
  });

  const firstYear = getYearStart(sortedAccounts[0].financial_year);
  const lastYear = getYearStart(
    sortedAccounts[sortedAccounts.length - 1].financial_year
  );

  const yearlyData = [];

  // Include missing years as gaps
  for (let year = firstYear; year <= lastYear; year++) {

    const financialYear =
      `${year}-${String((year + 1) % 100).padStart(2, "0")}`;

    const account = accountsByYear[year];

    if (!account) {
      yearlyData.push({
        financial_year: financialYear,
        year,
        revenue_inr: null,
        profit_inr: null,
        revenue_growth: null,
        profit_growth: null,
        profit_margin: null,
        hasData: false
      });

      continue;
    }

    const previousYear = accountsByYear[year - 1];

    const revenueGrowth = previousYear
      ? calculateGrowth(
          account.revenue_inr,
          previousYear.revenue_inr
        )
      : null;

    const profitGrowth = previousYear
      ? calculateGrowth(
          account.profit_inr,
          previousYear.profit_inr
        )
      : null;

    const profitMargin =
      account.revenue_inr > 0
        ? (account.profit_inr / account.revenue_inr) * 100
        : null;

    yearlyData.push({
      financial_year: financialYear,
      year,

      revenue_inr: account.revenue_inr,
      profit_inr: account.profit_inr,

      revenue_growth: revenueGrowth,
      profit_growth: profitGrowth,
      profit_margin: profitMargin,

      hasData: true,
      filing_id: account.id
    });
  }

  // Find the latest year with available financial data
  const availableYears = yearlyData.filter(
    (item) => item.hasData
  );

  const latestYear = availableYears[availableYears.length - 1];

  // Calculate overall summary
  const firstAvailableYear = availableYears[0];

  const summary = {
    totalYears: availableYears.length,

    firstYear: firstAvailableYear.financial_year,
    latestYear: latestYear.financial_year,

    latestRevenue: latestYear.revenue_inr,
    latestProfit: latestYear.profit_inr,

    latestProfitMargin: latestYear.profit_margin,

    totalRevenueGrowth: calculateGrowth(
      latestYear.revenue_inr,
      firstAvailableYear.revenue_inr
    )
  };

  return {
    yearlyData,
    latestYear,
    summary
  };
}
