
function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function CompanyTimeline({ timeline }) {
  if (!timeline || timeline.length === 0) {
    return (
      <section className="timeline-section">
        <h2>Company journey</h2>
        <p>No major events were found in the available filings.</p>
      </section>
    );
  }

  return (
    <section className="timeline-section">
      <div className="section-heading">
        <h2>Company journey</h2>
        <p>Important milestones recorded in company filings</p>
      </div>

      <div className="timeline">
        {timeline.map((event, index) => (
          <div className="timeline-item" key={`${event.filing_id}-${index}`}>
            <div className="timeline-marker" />

            <div className="timeline-content">
              <p className="timeline-date">
                {formatDate(event.date || event.filed)}
              </p>

              <h3>{event.title || event.form || "Company filing"}</h3>

              <p>{event.description || "A company filing was recorded."}</p>

              {event.filing_id && (
                <span className="filing-id">Filing ID: {event.filing_id}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default CompanyTimeline;
