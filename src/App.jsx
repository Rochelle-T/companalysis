
import { useEffect, useState } from "react";

import Header from "./components/Header";
import OverviewCards from "./components/OverviewCards";

import { cleanFilings } from "./utils/cleanData";
import { prepareFinancials } from "./utils/financials";
import { generateStory } from "./utils/generateStory";
import FinancialCharts from "./components/FinancialCharts";
import CompanyTimeline from "./components/CompanyTimeline";
import DataQualityReport from "./components/DataQuality";
import FilingTable from "./components/FilingTable";
import CompanyInsights from "./components/CompanyInsights";
import "./App.css";


// Check whether uploaded JSON has the expected structure
function validateCompanyData(data) {

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid JSON structure.");
  }

  if (
    typeof data.company !== "string" ||
    !data.company.trim()
  ) {
    throw new Error("Company name is missing.");
  }

  if (!Array.isArray(data.filings)) {
    throw new Error("The JSON must contain a filings array.");
  }

  if (data.filings.length === 0) {
    throw new Error("No filings were found in the uploaded file.");
  }

  const validFilings = data.filings.every(
    (filing) =>
      filing &&
      typeof filing === "object" &&
      !Array.isArray(filing) &&
      typeof filing.id === "string" &&
      typeof filing.form === "string"
  );

  if (!validFilings) {
    throw new Error(
      "Some filings are missing required fields such as ID or form type."
    );
  }

  return true;
}


// Process raw company data
function processCompanyData(data) {

  validateCompanyData(data);

  const cleanedData = cleanFilings(data.filings);

  const financials = prepareFinancials(cleanedData.accounts);

  const story = generateStory(cleanedData, financials);

  const incorporation = cleanedData.filings.find(
    (filing) => filing.form === "Incorporation"
  );

  return {
    company: data.company,
    cleanedData,
    financials,
    story,
    incorporationDate: incorporation?.filed || null
  };
}


function App() {

  const [dashboardData, setDashboardData] = useState(null);

  const [isCustomData, setIsCustomData] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [displayUnit, setDisplayUnit] = useState("rupees");


  // Load default sample company
  async function loadSampleData() {

    setLoading(true);
    setError("");

    try {

      const response = await fetch("/filings.json");

      if (!response.ok) {
        throw new Error("Could not load sample company data.");
      }

      const data = await response.json();

      const processed = processCompanyData(data);

      setDashboardData(processed);
      setIsCustomData(false);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  }


  // Load sample data when application starts
  useEffect(() => {
    loadSampleData();
  }, []);


  // Handle user JSON upload
  async function handleFileUpload(event) {

    const file = event.target.files?.[0];

    // Allow selecting the same file again
    event.target.value = "";

    if (!file) return;

    setError("");

    try {

      if (!file.name.toLowerCase().endsWith(".json")) {
        throw new Error("Please upload a JSON file.");
      }

      const text = await file.text();

      const data = JSON.parse(text);

      const processed = processCompanyData(data);

      setDashboardData(processed);
      setIsCustomData(true);

    } catch (err) {

      setError(
        err instanceof SyntaxError
          ? "Invalid JSON file. Please check its formatting."
          : err.message
      );

    }
  }


  // Display loading state
  if (loading) {
    return <div className="status-message">Loading company data...</div>;
  }


  // Display initial loading error
  if (!dashboardData) {
    return (
      <div className="status-message">
        <h2>Unable to load company data</h2>
        <p>{error}</p>

        <button onClick={loadSampleData}>
          Try again
        </button>
      </div>
    );
  }


  const { company, cleanedData, financials, story, incorporationDate } =
    dashboardData;


  const availableYears = financials.yearlyData.filter(
    (item) => item.hasData
  );

  const reportingPeriod = availableYears.length > 0
    ? `${availableYears[0].financial_year} – ${
        availableYears[availableYears.length - 1].financial_year
      }`
    : null;


  return (

    <main className="dashboard-container">

      <Header
        companyName={company}
        reportingPeriod={reportingPeriod}
        isCustomData={isCustomData}
        onFileUpload={handleFileUpload}
        onReset={loadSampleData}
      />


      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      <OverviewCards
        financials={financials}
        incorporationDate={incorporationDate}
        displayUnit={displayUnit}
      />


      {/* More dashboard sections will be added here */}

      <div className="placeholder-section">
        {/* <h2>Financial performance</h2>
        <p>Revenue and profit charts will appear here.</p> */}
        <FinancialCharts
        yearlyData={financials.yearlyData}
        displayUnit={displayUnit}
        onUnitChange={setDisplayUnit}
/>
      </div>

      <div className="placeholder-section">
        {/* <h2>Company journey</h2>
        <p>Important company milestones will appear here.</p> */}
        <CompanyTimeline timeline={story.timeline} />
      </div>

      <DataQualityReport cleanedData={cleanedData} />

      <CompanyInsights insights={story.financialInsights} />

      <FilingTable filings={cleanedData.filings} />

    </main>
  );
}

export default App;
