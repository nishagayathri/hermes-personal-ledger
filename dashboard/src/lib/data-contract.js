const REQUIRED_FIELDS = [
  "event_id",
  "occurred_at",
  "amount_minor",
  "currency",
  "category",
  "source",
  "confidence",
  "approval_state"
];

export function validateEventContract(events) {
  if (!Array.isArray(events)) {
    return { valid: false, errors: ["Payload must be an array"] };
  }

  const errors = [];
  const sanitizedEvents = [];

  for (let index = 0; index < events.length; index += 1) {
    const event = events[index];
    const missing = REQUIRED_FIELDS.filter((field) => !(field in event));

    if (missing.length > 0) {
      errors.push(`events[${index}] missing required fields: ${missing.join(", ")}`);
      continue;
    }

    if (!Number.isInteger(event.amount_minor) || event.amount_minor < 0) {
      errors.push(`events[${index}] amount_minor must be a non-negative integer`);
      continue;
    }

    if (typeof event.confidence !== "number" || event.confidence < 0 || event.confidence > 1) {
      errors.push(`events[${index}] confidence must be within 0..1`);
      continue;
    }

    sanitizedEvents.push(event);
  }

  return {
    valid: errors.length === 0,
    errors,
    events: sanitizedEvents
  };
}
