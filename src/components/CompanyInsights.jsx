function CompanyInsights({ insights }) {
  if (!insights || insights.length === 0) {
    return (
      <section className="insights-section">
        <h2>What the numbers tell us</h2>
        <p>Not enough financial information to generate insights.</p>
      </section>
    );
  }

  return (
    <section className="insights-section">
      <div className="section-heading">
        <h2>What the numbers tell us</h2>
        <p>Important observations from the company&apos;s financial history</p>
      </div>

      <div className="insights-grid">
        {insights.map((insight, index) => (
          <article
            className={`insight-card ${insight.severity}`}
            key={`${insight.category}-${index}`}
          >
            <div className="insight-card-top">
              <span className="insight-category">{insight.category}</span>
              <span className={`insight-status ${insight.severity}`}>
                {insight.severity === "positive"
                  ? "Positive"
                  : insight.severity === "warning"
                    ? "Attention"
                    : "Information"}
              </span>
            </div>

            <h3>{insight.title}</h3>
            <p>{insight.description}</p>

            {insight.filingIds?.length > 0 && (
              <span className="insight-source">
                Source: {insight.filingIds.join(", ")}
              </span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default CompanyInsights;
