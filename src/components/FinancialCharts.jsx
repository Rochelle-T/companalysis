
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

function formatValue(value, displayUnit) {
  if (value === null || value === undefined) return "N/A";

  const amount = displayUnit === "lakhs"
    ? value / 100000
    : value;

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: displayUnit === "lakhs" ? 2 : 0
  }).format(amount);
}

function formatAxis(value, displayUnit) {
  if (displayUnit === "lakhs") {
    return `${(value / 100000).toFixed(0)}L`;
  }

  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(1)}Cr`;
  }

  if (value >= 100000) {
    return `${(value / 100000).toFixed(0)}L`;
  }

  return value.toLocaleString("en-IN");
}

function FinancialCharts({ yearlyData, displayUnit, onUnitChange }) {
  const chartData = yearlyData.map((item) => ({
    year: item.financial_year,
    revenue: item.revenue ?? item.revenue_inr ?? null,
    profit: item.profit ?? item.profit_inr ?? null
  }));

  function renderTooltip({ active, payload, label }) {
    if (!active || !payload || payload.length === 0) return null;

    return (
      <div className="chart-tooltip">
        <strong>{label}</strong>
        {payload.map((item) => (
          <p key={item.dataKey}>
            {item.name}: ₹{formatValue(item.value, displayUnit)}
            {displayUnit === "lakhs" ? " lakh" : ""}
          </p>
        ))}
      </div>
    );
  }

  function renderChart(title, dataKey, label) {
    return (
      <div className="chart-card">
        <h3>{title}</h3>

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis
              tickFormatter={(value) => formatAxis(value, displayUnit)}
              width={75}
            />
            <Tooltip content={renderTooltip} />

            <Line
              type="monotone"
              dataKey={dataKey}
              name={label}
              stroke={dataKey === "revenue" ? "#2563eb" : "#16a34a"}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <section className="financial-section">
      <div className="section-heading financial-heading">
        <div>
          <h2>Financial performance</h2>
          <p>Revenue and profit across financial years</p>
        </div>

        <label className="unit-selector">
          Display values in
          <select
            value={displayUnit}
            onChange={(event) => onUnitChange(event.target.value)}
          >
            <option value="rupees">Rupees (₹)</option>
            <option value="lakhs">Lakhs (₹)</option>
          </select>
        </label>
      </div>

      <div className="charts-grid">
        {renderChart("Revenue", "revenue", "Revenue")}
        {renderChart("Profit / Loss", "profit", "Profit / Loss")}
      </div>
    </section>
  );
}

export default FinancialCharts;
