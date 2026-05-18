export default function KpiCard({ label, value, subvalue }) {
  return (
    <section className="card kpi-card">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className="kpi-subvalue">{subvalue}</p>
    </section>
  );
}
