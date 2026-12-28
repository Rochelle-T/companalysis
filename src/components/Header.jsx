
function Header({
  companyName,
  reportingPeriod,
  isCustomData,
  onFileUpload,
  onReset
}) {
  return (
    <header className="dashboard-header">

      <div className="header-content">
        <div>
          <p className="eyebrow">COMPANY STORY</p>

          <h1>{companyName || "Company Dashboard"}</h1>

          <p className="reporting-period">
            {reportingPeriod
              ? `Financial records: ${reportingPeriod}`
              : "Explore the company's journey"}
          </p>
        </div>

        <div className="header-actions">

          {isCustomData && (
            <button
              className="secondary-button"
              onClick={onReset}
            >
              View sample company
            </button>
          )}

          <label className="upload-button">
            <span>↑ Upload JSON</span>

            <input
              type="file"
              accept=".json,application/json"
              onChange={onFileUpload}
              hidden
            />
          </label>

        </div>
      </div>

      <div className="header-subtitle">
        Understand the company's financial performance,
        important milestones and filing history.
      </div>

    </header>
  );
}

export default Header;
