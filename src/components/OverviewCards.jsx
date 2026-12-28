function formatCurrency(value, displayUnit) {
  if (value === null || value === undefined) return "N/A";

  const amount = displayUnit === "lakhs"
    ? value / 100000
    : value;

  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: displayUnit === "lakhs" ? 2 : 0
  }).format(amount);

  return displayUnit === "lakhs"
    ? `₹${formatted} lakh`
    : `₹${formatted}`;
}

function OverviewCards({ financials, incorporationDate, displayUnit }) {

  const summary = financials?.summary;

  const cards = [
    {
      label: "Latest Revenue",
      value: formatCurrency(summary?.latestRevenue, displayUnit),
      description: summary?.latestYear || "No data available",
      className: "revenue-card"
    },
    {
      label: "Latest Profit",
      value: formatCurrency(summary?.latestProfit, displayUnit),
      description: summary?.latestYear || "No data available",
      className: "profit-card"
    },
    {
      label: "Financial Years",
      value: summary?.totalYears ?? 0,
      description: "Years with reported accounts",
      className: "years-card"
    },
    {
      label: "Incorporated On",
      value: incorporationDate
        ? new Date(incorporationDate + "T00:00:00")
            .toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric"
            })
        : "Not available",
      description: "Company incorporation",
      className: "date-card"
    }
  ];

  return (
    <section className="overview-section">

      <div className="section-heading">
        <h2>Company at a glance</h2>
        <p>Key information from the available filings</p>
      </div>

      <div className="overview-grid">

        {cards.map((card) => (

          <div
            className={`overview-card ${card.className}`}
            key={card.label}
          >
            <p className="card-label">{card.label}</p>

            <h3>{card.value}</h3>

            <p className="card-description">
              {card.description}
            </p>

          </div>

        ))}

      </div>

    </section>
  );
}

export default OverviewCards;
