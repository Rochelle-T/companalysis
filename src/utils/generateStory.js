
function formatYear(year) {
  return year || "Unknown year";
}


// Generate financial insights
function generateFinancialInsights(yearlyData) {
  const insights = [];
  const available = yearlyData.filter((item) => item.hasData);

  if (available.length === 0) return insights;

  const first = available[0];
  const latest = available[available.length - 1];

  const highestRevenue = available.reduce((best, item) =>
    item.revenue_inr > best.revenue_inr ? item : best
  );

  const highestProfit = available.reduce((best, item) =>
    item.profit_inr > best.profit_inr ? item : best
  );

  if (first.revenue_inr > 0) {
    const growth =
      ((latest.revenue_inr - first.revenue_inr) / first.revenue_inr) * 100;

    insights.push({
      category: "Revenue",
      severity: growth >= 0 ? "positive" : "warning",
      title: growth >= 0
        ? "Revenue increased over the reporting period"
        : "Revenue declined over the reporting period",
      description: `Revenue changed by ${Math.abs(growth).toFixed(1)}% between FY ${first.financial_year} and FY ${latest.financial_year}.`,
      filingIds: [first.filing_id, latest.filing_id]
    });
  }

  if (first.profit_inr < 0 && latest.profit_inr > 0) {
    insights.push({
      category: "Profitability",
      severity: "positive",
      title: "Moved from loss to profit",
      description: `The company reported a loss of ₹${Math.abs(first.profit_inr).toLocaleString("en-IN")} in FY ${first.financial_year}, compared with a profit of ₹${latest.profit_inr.toLocaleString("en-IN")} in FY ${latest.financial_year}.`,
      filingIds: [first.filing_id, latest.filing_id]
    });
  }

  insights.push({
    category: "Performance",
    severity: "positive",
    title: "Highest reported revenue",
    description: `FY ${highestRevenue.financial_year} recorded the highest revenue among the available accounts.`,
    filingIds: [highestRevenue.filing_id]
  });

  insights.push({
    category: "Performance",
    severity: "positive",
    title: "Highest reported profit",
    description: `FY ${highestProfit.financial_year} recorded the highest profit among the available accounts.`,
    filingIds: [highestProfit.filing_id]
  });

  let declineInsight = null;

  for (let i = 1; i < available.length; i++) {
    const previous = available[i - 1];
    const current = available[i];

    if (current.year !== previous.year + 1) continue;
    if (previous.revenue_inr <= 0) continue;

    const change =
      ((current.revenue_inr - previous.revenue_inr) /
        previous.revenue_inr) * 100;

    if (change <= -50) {
      declineInsight = {
        category: "Revenue",
        severity: "warning",
        title: "Significant revenue decline",
        description: `Revenue fell by ${Math.abs(change).toFixed(1)}% in FY ${current.financial_year} compared with the previous year.`,
        filingIds: [previous.filing_id, current.filing_id]
      };
      insights.push(declineInsight);
    }

    if (change >= 50) {
      insights.push({
        category: "Revenue",
        severity: "positive",
        title: "Strong revenue increase",
        description: `Revenue increased by ${change.toFixed(1)}% in FY ${current.financial_year} compared with the previous year.`,
        filingIds: [previous.filing_id, current.filing_id]
      });
    }
  }

  if (declineInsight) {
    const declineIndex = available.findIndex(
      (item) => item.filing_id === declineInsight.filingIds[1]
    );
    const next = declineIndex >= 0 ? available[declineIndex + 1] : null;

    if (
      next &&
      next.year === available[declineIndex].year + 1 &&
      next.revenue_inr > available[declineIndex].revenue_inr
    ) {
      insights.push({
        category: "Revenue",
        severity: "information",
        title: "Revenue showed significant volatility",
        description: `Revenue fell sharply in FY ${available[declineIndex].financial_year} before recovering in FY ${next.financial_year}. Both reported figures have been retained without adjustment.`,
        filingIds: [declineInsight.filingIds[0], declineInsight.filingIds[1], next.filing_id]
      });
    }
  }

  const lossYears = available.filter((item) => item.profit_inr < 0);

  if (lossYears.length > 0) {
    insights.push({
      category: "Profitability",
      severity: "warning",
      title: "Loss-making financial years",
      description: `The company reported losses in ${lossYears.map((item) => `FY ${item.financial_year}`).join(", ")}.`,
      filingIds: lossYears.map((item) => item.filing_id)
    });
  }

  return insights;
}


// Generate company event timeline
function generateTimeline(filings) {

  const events = [];

  filings.forEach((filing) => {

    let event = null;

    switch (filing.form) {

      case "Incorporation":
        event = {
          category: "milestone",
          title: "Company incorporated",
          description:
            `The company was incorporated with initial capital of ₹${filing.capital_inr?.toLocaleString("en-IN") || "unknown"}.`
        };
        break;

      case "Share allotment":
        event = {
          category: "capital",
          title: "Shares allotted",
          description:
            `${filing.shares} shares were allotted, raising ₹${filing.raised_inr?.toLocaleString("en-IN") || "an undisclosed amount"}.`
        };
        break;

      case "Director joined":
        event = {
          category: "leadership",
          title: "New director appointed",
          description: `${filing.name} joined the board of directors.`
        };
        break;

      case "Director left":
        event = {
          category: "leadership",
          title: "Director departure",
          description: `${filing.name} left the board of directors.`
        };
        break;

      case "Loan registered":
        event = {
          category: "loan",
          title: "Loan registered",
          description:
            `A loan of ₹${filing.amount_inr?.toLocaleString("en-IN")} was registered with ${filing.lender}.`
        };
        break;

      case "Loan repaid":
        event = {
          category: "loan",
          title: "Loan repayment recorded",
          description:
            `A repayment of ₹${filing.amount_inr?.toLocaleString("en-IN")} to ${filing.lender} was recorded.`
        };
        break;

      case "Annual return":
        event = {
          category: "ownership",
          title: "Annual return filed",
          description:
            `The company reported ${filing.shareholders} shareholders.`
        };
        break;

      default:
        break;
    }

    if (event) {
      events.push({
        ...event,
        filing_id: filing.id,
        filed: filing.filed,
        originalFiled: filing.originalFiled
      });
    }
  });

  // Sort events by filing date
  return events.sort((a, b) => {
    if (!a.filed) return 1;
    if (!b.filed) return -1;

    return a.filed.localeCompare(b.filed);
  });
}


// Main function
export function generateStory(cleanedData, financials) {

  const financialInsights = generateFinancialInsights(
    financials.yearlyData
  );

  const timeline = generateTimeline(cleanedData.filings);

  return {
    financialInsights,
    timeline
  };
}
