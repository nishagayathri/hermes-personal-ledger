function barWidth(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  return `${clamped}%`;
}

export default function SimpleBars({ title, rows, amountFormatter, keyLabel, amountLabel }) {
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <section className="card">
      <h2>{title}</h2>
      <div className="bars">
        {rows.map((row) => {
          const percent = (row.value / max) * 100;

          return (
            <article className="bar-row" key={row.key}>
              <div className="bar-row-header">
                <span>{row[keyLabel]}</span>
                <span>{amountFormatter(row[amountLabel])}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: barWidth(percent) }} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
