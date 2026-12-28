
// Convert different date formats into YYYY-MM-DD
function normalizeDate(date) {
  if (!date) return null;

  // Already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) {
      return date;
    }
    return null;
  }

  // Handle DD/MM/YYYY format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
    const parts = date.split("/");
    const day = Number(parts[0]);
    const month = Number(parts[1]);
    const year = Number(parts[2]);

    const parsed = new Date(year, month - 1, day);

    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  return null;
}


// Convert financial values into INR
function convertToINR(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }

  switch (unit.toLowerCase()) {
    case "rupees":
      return value;

    case "lakhs":
      return value * 100000;

    case "crores":
      return value * 10000000;

    default:
      return null;
  }
}


// Get the starting year of a financial year
function getYearStart(financialYear) {
  if (!financialYear) return null;

  const match = financialYear.match(/^(\d{4})-\d{2}$/);

  return match ? Number(match[1]) : null;
}


// Main data-cleaning function
export function cleanFilings(rawFilings) {

  const issues = [];
  const uniqueFilings = [];
  const seenRecords = new Set();
  const seenIds = {};

  // STEP 1: Normalize dates and remove exact duplicates

  rawFilings.forEach((filing) => {

    const normalizedDate = normalizeDate(filing.filed);

    const cleanedFiling = {
      ...filing,
      filed: normalizedDate,
      originalFiled: filing.filed
    };

    if (!normalizedDate) {
      issues.push({
        type: "invalid_date",
        severity: "warning",
        title: "Invalid filing date",
        description: `Filing ${filing.id} has an invalid or missing date.`,
        filingIds: [filing.id],
        action: "Date could not be normalized. Original value preserved."
      });
    }

    // Compare complete records after date normalization
    // const signature = JSON.stringify(cleanedFiling);
    // Ignore original date formatting when comparing records
    const { originalFiled, ...comparableFiling } = cleanedFiling;

    const signature = JSON.stringify(comparableFiling);

    if (seenRecords.has(signature)) {
      issues.push({
        type: "duplicate",
        severity: "info",
        title: "Duplicate filing detected",
        description: `Filing ${filing.id} appears more than once.`,
        filingIds: [filing.id],
        action: "Kept one copy and ignored the exact duplicate."
      });

      return;
    }

    seenRecords.add(signature);

    // Same ID with different contents is not automatically a duplicate
    if (seenIds[filing.id]) {
      issues.push({
        type: "id_conflict",
        severity: "error",
        title: "Conflicting filing ID",
        description: `Filing ID ${filing.id} is used by records with different contents.`,
        filingIds: [filing.id],
        action: "Both records retained for manual review."
      });
    }

    seenIds[filing.id] = true;
    uniqueFilings.push(cleanedFiling);
  });


  // STEP 2: Normalize financial values

  const accountFilings = [];

  uniqueFilings.forEach((filing) => {

    if (filing.form !== "Accounts") return;

    const unit = filing.unit || "";

    const revenueINR = convertToINR(filing.revenue, unit);
    const profitINR = convertToINR(filing.profit, unit);

    if (revenueINR === null || profitINR === null) {
      issues.push({
        type: "invalid_unit",
        severity: "error",
        title: "Unknown financial unit",
        description: `Could not convert financial values in filing ${filing.id}.`,
        filingIds: [filing.id],
        action: "Original values retained; excluded from normalized financial data."
      });

      return;
    }

    accountFilings.push({
      ...filing,
      revenue_inr: revenueINR,
      profit_inr: profitINR
    });
  });


  // STEP 3: Select the correct account for each financial year

  const groupedAccounts = {};

  accountFilings.forEach((account) => {

    const year = account.financial_year;

    if (!groupedAccounts[year]) {
      groupedAccounts[year] = [];
    }

    groupedAccounts[year].push(account);
  });

  const accounts = [];

  Object.keys(groupedAccounts).forEach((year) => {

    const candidates = groupedAccounts[year];

    // Prefer revised filings
    candidates.sort((a, b) => {

      const aRevised = /revised/i.test(a.note || "");
      const bRevised = /revised/i.test(b.note || "");

      if (aRevised !== bRevised) {
        return aRevised ? -1 : 1;
      }

      return (b.filed || "").localeCompare(a.filed || "");
    });

    const selected = candidates[0];

    accounts.push({
      ...selected,
      selection_reason:
        /revised/i.test(selected.note || "")
          ? "Revised filing preferred"
          : candidates.length > 1
            ? "Latest available filing selected"
            : "Only available filing"
    });

    if (candidates.length > 1) {
      issues.push({
        type: "revised_filing",
        severity: "info",
        title: "Multiple account filings",
        description: `Multiple accounts filings exist for FY ${year}.`,
        filingIds: candidates.map((item) => item.id),
        action: `Selected ${selected.id}: ${selected.selection_reason}.`
      });
    }
  });

  // Sort accounts chronologically
  accounts.sort((a, b) =>
    getYearStart(a.financial_year) - getYearStart(b.financial_year)
  );


  // STEP 4: Identify missing financial years

  const availableYears = accounts
    .map((account) => getYearStart(account.financial_year))
    .filter((year) => year !== null);

  const missingFinancialYears = [];

  if (availableYears.length > 0) {

    const firstYear = Math.min(...availableYears);
    const lastYear = Math.max(...availableYears);

    for (let year = firstYear; year <= lastYear; year++) {

      const financialYear =
        `${year}-${String((year + 1) % 100).padStart(2, "0")}`;

      if (!availableYears.includes(year)) {

        missingFinancialYears.push(financialYear);

        issues.push({
          type: "missing_year",
          severity: "warning",
          title: "Missing financial year",
          description: `No accounts filing was found for FY ${financialYear}.`,
          filingIds: [],
          action: "Left the year blank. No financial values were estimated."
        });
      }
    }
  }


  // STEP 5: Detect unusual revenue drops

  for (let i = 1; i < accounts.length; i++) {

    const previous = accounts[i - 1];
    const current = accounts[i];

    const previousYear = getYearStart(previous.financial_year);
    const currentYear = getYearStart(current.financial_year);

    // Only compare consecutive financial years
    if (currentYear !== previousYear + 1) continue;

    if (previous.revenue_inr > 0) {

      const change =
        ((current.revenue_inr - previous.revenue_inr) /
          previous.revenue_inr) * 100;

      if (change < -50) {
        issues.push({
          type: "revenue_drop",
          severity: "warning",
          title: "Significant revenue decline",
          description:
            `Revenue dropped by ${Math.abs(change).toFixed(1)}% in FY ${current.financial_year}.`,
          filingIds: [previous.id, current.id],
          action: "Both reported values retained. No correction or assumption applied."
        });
      }
    }
  }


  // STEP 6: Check loan registration and repayment chronology

  const loansRegistered = uniqueFilings.filter(
    (filing) => filing.form === "Loan registered"
  );

  const loansRepaid = uniqueFilings.filter(
    (filing) => filing.form === "Loan repaid"
  );

  loansRepaid.forEach((repayment) => {

    const registration = loansRegistered.find(
      (loan) =>
        loan.lender === repayment.lender &&
        loan.amount_inr === repayment.amount_inr
    );

    if (
      registration &&
      repayment.filed &&
      registration.filed &&
      repayment.filed < registration.filed
    ) {
      issues.push({
        type: "loan_date_conflict",
        severity: "warning",
        title: "Loan chronology inconsistency",
        description:
          `Loan repayment is dated ${repayment.filed}, before its registration on ${registration.filed}.`,
        filingIds: [registration.id, repayment.id],
        action: "Both dates preserved and flagged for verification."
      });
    }
  });


  // STEP 7: Return processed data

  return {
    filings: uniqueFilings,
    accountFilings,
    accounts,
    missingFinancialYears,
    issues
  };
}
