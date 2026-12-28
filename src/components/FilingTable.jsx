
import { useState } from "react";

function formatDate(date) {
  if (!date) return "—";

  const parts = date.split("-");

  if (parts.length === 3) {
    return new Date(
      `${parts[0]}-${parts[1]}-${parts[2]}T00:00:00`
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  return date;
}

function FilingTable({ filings }) {
  const [search, setSearch] = useState("");
  const [selectedForm, setSelectedForm] = useState("All");

  const formTypes = [
    "All",
    ...new Set(filings.map((filing) => filing.form).filter(Boolean))
  ];

  const filteredFilings = filings.filter((filing) => {
    const searchText = JSON.stringify(filing).toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesForm =
      selectedForm === "All" || filing.form === selectedForm;

    return matchesSearch && matchesForm;
  });

  return (
    <section className="filing-section">
      <div className="section-heading">
        <h2>Filing details</h2>
        <p>Explore the records available for this company</p>
      </div>

      <div className="filing-controls">
        <input
          type="text"
          placeholder="Search filings..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={selectedForm}
          onChange={(event) => setSelectedForm(event.target.value)}
        >
          {formTypes.map((form) => (
            <option key={form} value={form}>
              {form === "All" ? "All filing types" : form}
            </option>
          ))}
        </select>
      </div>

      <p className="filing-count">
        Showing {filteredFilings.length} of {filings.length} records
      </p>

      <div className="table-wrapper">
        <table className="filing-table">
          <thead>
            <tr>
              <th>Filing ID</th>
              <th>Filing type</th>
              <th>Financial year</th>
              <th>Filed on</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {filteredFilings.map((filing, index) => (
              <tr key={`${filing.id}-${index}`}>
                <td>{filing.id || "—"}</td>
                <td>{filing.form || "—"}</td>
                <td>{filing.financial_year || "—"}</td>
                <td>{formatDate(filing.filed)}</td>
                <td>
                  {filing.note ||
                    filing.name ||
                    filing.lender ||
                    "—"}
                </td>
              </tr>
            ))}

            {filteredFilings.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-table">
                  No matching filings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default FilingTable;
