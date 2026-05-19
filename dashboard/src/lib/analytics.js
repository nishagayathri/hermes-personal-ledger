function formatDateKey(iso) {
  return new Date(iso).toISOString().slice(0, 10);
}

export function toMajorUnits(amountMinor) {
  return amountMinor / 100;
}

export function computeOverview(events) {
  const totals = {
    totalMinor: 0,
    totalCount: events.length,
    needsConfirmationCount: 0,
    autoApprovedCount: 0
  };

  for (const event of events) {
    totals.totalMinor += event.amount_minor;

    if (event.approval_state === "needs_confirmation") {
      totals.needsConfirmationCount += 1;
    } else if (event.approval_state === "auto_approved") {
      totals.autoApprovedCount += 1;
    }
  }

  return totals;
}

export function groupByCategory(events) {
  const map = new Map();

  for (const event of events) {
    const current = map.get(event.category) ?? 0;
    map.set(event.category, current + event.amount_minor);
  }

  return [...map.entries()]
    .map(([category, amountMinor]) => ({ category, amountMinor }))
    .sort((a, b) => b.amountMinor - a.amountMinor);
}

export function groupByDay(events) {
  const map = new Map();

  for (const event of events) {
    const day = formatDateKey(event.occurred_at);
    const current = map.get(day) ?? 0;
    map.set(day, current + event.amount_minor);
  }

  return [...map.entries()]
    .map(([day, amountMinor]) => ({ day, amountMinor }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

export function detectAnomalies(events, multiplier = 2.5) {
  if (events.length === 0) {
    return [];
  }

  const values = events.map((event) => event.amount_minor);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const threshold = average * multiplier;

  return events
    .filter((event) => event.amount_minor >= threshold)
    .sort((a, b) => b.amount_minor - a.amount_minor)
    .map((event) => ({
      ...event,
      threshold_minor: Math.round(threshold)
    }));
}
