
function DataQualityReport({ cleanedData }) {
  const issues = cleanedData.issues || [];
  const missingYears = cleanedData.missingFinancialYears || [];
  const filings = cleanedData.filings || [];

  const duplicateCount = issues.filter((issue) => issue.type === "duplicate").length;
  const errorCount = issues.filter((issue) => issue.severity === "error").length;
  const warningCount = issues.filter((issue) => issue.severity === "warning").length;
  const infoCount = issues.filter((issue) => issue.severity === "info").length;

  function getStatus(severity) {
    if (severity === "error") return "Needs review";
    if (severity === "warning") return "Warning";
    return "Handled";
  }

  return (
    <section className="data-quality-section">
      <div className="section-heading">
        <h2>Data quality report</h2>
        <p>Problems identified while processing the company&apos;s filings</p>
      </div>

      <div className="quality-summary">
        <div className="quality-stat">
          <strong>{issues.length}</strong>
          <span>Issues detected</span>
        </div>
        <div className="quality-stat">
          <strong>{duplicateCount}</strong>
          <span>Duplicates removed</span>
        </div>
        <div className="quality-stat">
          <strong>{warningCount}</strong>
          <span>Warnings</span>
        </div>
        <div className="quality-stat">
          <strong>{errorCount}</strong>
          <span>Errors</span>
        </div>
      </div>

      <div className="quality-note">
        <h3>How we processed the data</h3>
        <ul>
          <li>Exact duplicate filings were identified and one copy retained.</li>
          <li>Filing dates were converted into YYYY-MM-DD format.</li>
          <li>Financial values were converted into INR for consistent calculations.</li>
          <li>Revised accounts were preferred over original filings.</li>
          <li>Missing financial years were left blank instead of estimated.</li>
          <li>Suspicious records were flagged without changing their original values.</li>
        </ul>
      </div>

      {missingYears.length > 0 && (
        <div className="quality-warning">
          <h3>Missing financial years</h3>
          <p>No accounts filing was found for:</p>
          <div className="year-tags">
            {missingYears.map((year) => (
              <span key={year}>{year}</span>
            ))}
          </div>
        </div>
      )}

      <div className="quality-issues">
        <h3>Detected issues ({issues.length})</h3>

        {issues.length === 0 ? (
          <p>No data quality issues detected.</p>
        ) : (
          issues.map((issue, index) => (
            <article className="issue-item" key={index}>
              <div className="issue-header">
                <h4>{issue.title || issue.type}</h4>
                <span className={`issue-status ${issue.severity}`}>
                  {getStatus(issue.severity)}
                </span>
              </div>

              <p>{issue.description}</p>

              {issue.filingIds?.length > 0 && (
                <p className="issue-source">
                  Filing IDs: {issue.filingIds.join(", ")}
                </p>
              )}

              <div className="issue-action">
                <strong>How handled:</strong>
                <p>{issue.action || "Flagged for review."}</p>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="quality-footer">
        <p>
          {filings.length} unique filing records retained for the dashboard.
          {" "}{infoCount} informational issues, {warningCount} warnings and {errorCount} errors were identified.
        </p>
      </div>
    </section>
  );
}

export default DataQualityReport;
