import events from "./data/mock-events.json";
import KpiCard from "./components/KpiCard";
import SimpleBars from "./components/SimpleBars";
import { validateEventContract } from "./lib/data-contract";
import {
  computeOverview,
  detectAnomalies,
  groupByCategory,
  groupByDay,
  toMajorUnits
} from "./lib/analytics";

const currencyFormatter = new Intl.NumberFormat("en-MY", {
  style: "currency",
  currency: "MYR"
});

function formatMoney(amountMinor) {
  return currencyFormatter.format(toMajorUnits(amountMinor));
}

function toCategoryRows(items) {
  return items.map((item) => ({
    key: item.category,
    category: item.category,
    amountMinor: item.amountMinor,
    value: item.amountMinor
  }));
}

function toTrendRows(items) {
  return items.map((item) => ({
    key: item.day,
    day: item.day,
    amountMinor: item.amountMinor,
    value: item.amountMinor
  }));
}

export default function App() {
  const validation = validateEventContract(events);
  const validEvents = validation.events ?? [];
  const overview = computeOverview(validEvents);
  const byCategory = groupByCategory(validEvents);
  const byDay = groupByDay(validEvents);
  const anomalies = detectAnomalies(validEvents);

  return (
    <main className="container">
      <header className="hero">
        <p className="eyebrow">The Invisible Personal Accountant</p>
        <h1>Spending Patterns Dashboard</h1>
        <p className="subtitle">
          Deterministic event analytics for Hermes ledger outputs with privacy-first local mock adapter.
        </p>
      </header>

      {!validation.valid && (
        <section className="card alert">
          <h2>Contract Validation Errors</h2>
          <ul>
            {validation.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="kpi-grid">
        <KpiCard
          label="Total Spend"
          value={formatMoney(overview.totalMinor)}
          subvalue={`${overview.totalCount} captured events`}
        />
        <KpiCard
          label="Auto-Approved"
          value={String(overview.autoApprovedCount)}
          subvalue="Deterministic pass-through commits"
        />
        <KpiCard
          label="Needs Confirmation"
          value={String(overview.needsConfirmationCount)}
          subvalue="Human-in-the-loop authorization gates"
        />
      </section>

      <section className="content-grid">
        <SimpleBars
          title="Daily Spend Trend"
          rows={toTrendRows(byDay)}
          amountFormatter={formatMoney}
          keyLabel="day"
          amountLabel="amountMinor"
        />
        <SimpleBars
          title="Category Distribution"
          rows={toCategoryRows(byCategory)}
          amountFormatter={formatMoney}
          keyLabel="category"
          amountLabel="amountMinor"
        />
      </section>

      <section className="card">
        <h2>Anomaly Markers</h2>
        {anomalies.length === 0 ? (
          <p>No anomaly markers for this window.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Threshold</th>
                  <th>Approval</th>
                </tr>
              </thead>
              <tbody>
                {anomalies.map((event) => (
                  <tr key={event.event_id}>
                    <td>{event.event_id}</td>
                    <td>{event.category}</td>
                    <td>{formatMoney(event.amount_minor)}</td>
                    <td>{formatMoney(event.threshold_minor)}</td>
                    <td>{event.approval_state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
