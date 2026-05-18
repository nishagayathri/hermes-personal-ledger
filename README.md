# The Invisible Personal Accountant

Privacy-First, iOS-Integrated Personal Fin-Ops Engine powered by `NousResearch/hermes-agent`.

## Overview

The Invisible Personal Accountant is an event-driven personal finance system that ingests unstructured spending signals from iPhone automations, performs deterministic extraction and policy checks, and persists auditable ledger state for analytics and budget control.

The runtime is designed for:

- autonomous parsing of financial SMS and wallet-like alerts
- deterministic extraction loops over brittle regex workflows
- human-in-the-loop authorization gates for risky ledger mutations
- privacy-first data minimization and redacted operational telemetry

## Core Capabilities

- Event-driven telemetry from iOS automations and manual app-open prompts
- Structured extraction of `vendor`, `amount`, `currency`, and `category`
- Budget and threshold evaluation using user-scoped policy context
- Deterministic state persistence with idempotency and replay rejection
- Telegram thread feedback loops with approve/override control paths
- React + Vite dashboard for spending trends, category drift, and anomalies

## System Architecture

```mermaid
flowchart TD
  iOSAutomation[iOSAutomation] --> shortcutPayload[iOSShortcutPayload]
  shortcutPayload --> ingress[PrivateIngressWebhook]
  ingress --> trustGate[HMACNonceTimestampVerification]
  trustGate --> router[EventRouter]
  router --> tgApi[TelegramBotAPI]
  tgApi --> hermesGateway[HermesMessagingGateway]
  hermesGateway --> extractionLoop[DeterministicExtractionLoop]
  extractionLoop --> policyGate[FinancialPolicyContext]
  policyGate --> ledgerState[AppendOnlyLedgerState]
  policyGate --> approvalGate[HumanInTheLoopAuthorization]
  ledgerState --> dashboardAdapter[DashboardDataAdapter]
  dashboardAdapter --> viteDashboard[ReactViteDashboard]
  approvalGate --> tgReply[TelegramThreadReply]
```

## Event Contracts

### Ingress Contract

Incoming events are accepted only when signature and freshness validation pass.

Required fields:

- `event_id`
- `sent_at`
- `nonce`
- `source`
- `payload_text`
- `signature`

### Dashboard Contract

The dashboard ingestion contract from Hermes writes:

- `event_id`
- `occurred_at`
- `amount_minor`
- `currency`
- `category`
- `source`
- `confidence`
- `approval_state`

## Security and Trust Model

### Authentication and Integrity

- iOS payloads are signed with `HMAC-SHA256`
- server validates `timestamp + nonce + canonical_payload`
- replay window is enforced
- duplicate event IDs are rejected

### Privacy and Data Protection

- raw payload retention is bounded by policy
- logs redact account identifiers, tokens, and sensitive payload segments
- secrets are environment-injected only
- no hardcoded credentials in source, docs, or examples

### State Safety

- append-only mutation semantics
- deterministic amount normalization to minor units
- idempotency key strategy for duplicate suppression
- rollback and override operations are audit-tagged

## Human-in-the-Loop Controls

High-risk or low-confidence events are blocked from auto-commit and routed to Telegram confirmation workflows:

- unknown merchant
- confidence below threshold
- high-value transaction boundary exceeded
- currency mismatch against user policy

## iOS Automation Design

Two capture paths are supported:

- passive forwarding of unstructured transaction text
- active app-open prompts for Touch 'n Go, MAE, and RYT

App-open prompt flow is default always-on with friction guards:

- `Log now`
- `Defer`
- `Skip once`

Fast paths include amount/category presets and skip/defer telemetry for missed-capture analytics.

## Architecture Decision Records

### ADR-001: Telegram First

Telegram is chosen for Phase 1 to optimize delivery speed, low integration friction, and interactive inline approval loops while preserving private-chat operational boundaries.

### ADR-002: Deterministic Extraction

The extraction pipeline favors deterministic normalization and policy-gated writes over regex-only parsing to improve robustness under heterogeneous bank message formats and reduce silent classification drift.

### ADR-003: Human Authorization Gates

Financial mutation safety is prioritized over full autonomy. Low-confidence or high-impact events require human confirmation to preserve ledger integrity and trust.

## Repository Layout

```text
.hermes/
  profiles/
    SOUL.md
  context/
    accounting_rules.md
  user.md
ios-shortcut/
  README.md
  payload_schema.json
mock-tests/
  raw_bank_alerts.txt
  expected_output.json
dashboard/
  ...
docker-compose.yml
.env.example
.gitignore
README.md
```

## Local Runtime

Prerequisites:

- Docker and Docker Compose
- Hermes runtime image access
- Telegram bot configuration

Bootstrap:

1. copy `.env.example` to `.env`
2. set required placeholders
3. run `docker compose up -d`

Recommended profiles:

- `docker compose --profile ingress up -d` for secure webhook ingress
- `docker compose --profile dashboard up -d` for React + Vite analytics UI

## Reliability and Operations

- queue-first handling for transient delivery failures
- dead-letter workflow for malformed events
- manual recovery runbook for gateway outages
- parser regression fixtures including adversarial cases

### Retention Baseline

- raw payload retention: `RAW_PAYLOAD_RETENTION_DAYS`
- normalized event retention: `NORMALIZED_EVENT_RETENTION_DAYS`
- dashboard aggregate retention: `DASHBOARD_AGGREGATE_RETENTION_DAYS`

### Redaction Baseline

- redaction mode: `LOG_REDACTION_MODE=strict`
- redaction field list: `LOG_REDACT_FIELDS`
- mandatory redactions include tokens, account references, and raw sensitive payload text

### Failure Mode Baseline

- retries: `QUEUE_MAX_RETRIES`
- retry backoff: `QUEUE_RETRY_BACKOFF_MS`
- dead-letter routing: `DLQ_ENABLED` and `DLQ_STREAM_NAME`
- degraded operation mode: `INCIDENT_FALLBACK_MODE=queue_only`
- manual replay batch size: `MANUAL_RECOVERY_BATCH_SIZE`

### Manual Recovery Runbook

1. Confirm dependency outage scope (Telegram API, Hermes runtime, queue backend).
2. Freeze direct commit path and enforce queue-only incident mode.
3. Validate queue health and dead-letter growth rate.
4. Restore failed dependency and replay dead-letter stream in bounded batches.
5. Reconcile replayed events against idempotency keys and approval states.
6. Publish incident summary including dropped-event count and corrective actions.

## Portfolio Value

This project demonstrates:

- agentic systems design with deterministic execution guarantees
- secure event ingestion and replay-safe state transitions
- production-oriented FinOps automation with human override controls
- full-stack observability and UI analytics integration

## License

For portfolio and educational use. Do not deploy with real credentials or production financial data without dedicated security review.