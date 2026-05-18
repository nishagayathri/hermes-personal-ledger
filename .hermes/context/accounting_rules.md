# Accounting Rules: Deterministic Policy Context

## Purpose

This file defines operational guardrails for event parsing, classification, and ledger mutation to ensure deterministic extraction loops and replay-safe financial state persistence.

## Trusted Ingress Requirements

Only process payloads marked trusted by ingress verification.

Minimum trust checks required before parsing:

1. Valid HMAC signature over canonical payload.
2. Timestamp freshness within configured skew window.
3. Nonce unused within nonce retention TTL.
4. Event ID not previously committed.

If any trust check fails:

- `approval_state = rejected`
- emit reason code `TRUST_VALIDATION_FAILED`
- do not mutate ledger state

## Canonical Parsing Rules

Normalize in this order:

1. currency symbol/code
2. numeric amount formatting
3. vendor token cleanup
4. timestamp extraction
5. channel/source tagging

Hard constraints:

- `amount_minor` must be integer and positive.
- `currency` must be in user allowlist.
- missing `vendor` defaults to `UNKNOWN_VENDOR` with manual gate.

## Confidence and Approval Policy

Confidence bands:

- `>= 0.92`: eligible for auto-approval if no risk flags
- `0.75 - 0.91`: requires confirmation unless vendor is allowlisted
- `< 0.75`: always `needs_confirmation`

Mandatory manual confirmation triggers:

- unknown merchant
- amount above user high-value threshold
- currency mismatch against preferred currency
- category uncertainty or multi-category tie
- potential duplicate near current time window

## Category Boundaries

Allowed categories:

- food
- transport
- groceries
- bills
- subscriptions
- shopping
- healthcare
- education
- transfer
- income
- uncategorized

Category assignment behavior:

- map using normalized vendor aliases first
- fallback to semantic intent from payload text
- if unresolved, assign `uncategorized` and request user override

## Idempotency and Duplicate Suppression

Construct idempotency key using:

`sha256(normalized_payload_text + source + time_bucket_5m + amount_minor + currency)`

Duplicate policy:

- exact idempotency key match: reject as duplicate
- near-duplicate heuristic match: `needs_confirmation` with reason code `POTENTIAL_DUPLICATE`

## Ledger Mutation Semantics

Ledger is append-only.

Supported mutation modes:

- `commit_transaction`
- `flag_duplicate`
- `override_category`
- `reverse_transaction`

Rules:

- never delete committed events
- reversals must reference prior `event_id`
- overrides create a new compensating record with `parent_event_id`

## Budget and Threshold Evaluation

After extraction:

1. evaluate category budget remaining
2. evaluate daily and monthly burn rate thresholds
3. compute post-commit projected balance
4. include concise policy verdict in response

If projected state breaches user hard limit:

- set `approval_state = needs_confirmation`
- include reason code `BUDGET_LIMIT_RISK`

## Telegram Interaction Protocol

For `needs_confirmation`, reply with:

- parsed summary
- confidence score
- budget impact delta
- inline actions: `approve`, `override_category`, `mark_duplicate`, `reject`

For `auto_approved`, reply with:

- committed status
- updated category remaining budget

## Logging and Retention Policy

- redact account identifiers, tokens, and exact sensitive references in logs
- keep raw payloads only for configured retention period
- keep derived normalized ledger entries for analytics retention horizon
- include structured reason codes for each policy decision

## Failure Handling and Recovery

Transient failure policy:

- enqueue failed deliveries for retry with bounded retry count
- apply exponential or fixed backoff according to runtime config
- avoid duplicate commits by re-checking idempotency key before each retry

Dead-letter policy:

- if retries exceed maximum, move event to dead-letter stream
- include failure reason, attempt count, and original event envelope
- never drop malformed or failed events silently

Manual recovery policy:

- recover dead-letter events in bounded batches
- re-run trust validation and schema validation before replay
- if replay succeeds, tag replayed event with recovery metadata
- if replay fails repeatedly, mark as permanently rejected with reason code

Outage behavior:

- when Telegram or Hermes downstream is unavailable, switch to queue-only fallback mode
- continue accepting trusted ingress events when storage/queue is healthy
- return deterministic degraded-mode response without mutating ledger directly
