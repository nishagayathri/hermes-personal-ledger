# User Financial State Template

## Purpose

This mock schema represents user budgets, limits, and policy thresholds consumed by Hermes during extraction and ledger decisioning.

Use placeholders only. Never store live secrets or real account identifiers in this file.

## User Profile Schema (Mock)

```yaml
user:
  user_id: "YOUR_TELEGRAM_ID_HERE"
  display_name: "YOUR_NAME_HERE"
  timezone: "Asia/Kuala_Lumpur"
  base_currency: "MYR"
  allowed_currencies:
    - "MYR"
    - "USD"
  locale_amount_format: "1,234.56"

policy:
  auto_approve_confidence_min: 0.92
  confirm_confidence_min: 0.75
  high_value_threshold_minor: 200000
  duplicate_window_minutes: 5
  replay_window_seconds: 120
  allow_unknown_vendor_auto_commit: false
  require_confirmation_on_currency_mismatch: true

budgets:
  monthly_total_minor: 500000
  category_limits_minor:
    food: 120000
    transport: 70000
    groceries: 90000
    bills: 130000
    subscriptions: 40000
    shopping: 70000
    healthcare: 50000
    education: 40000
    uncategorized: 30000

alerts:
  warn_at_budget_usage_percent: 80
  critical_at_budget_usage_percent: 95
  notify_on_high_value_spend: true
  notify_on_duplicate_suspected: true
  notify_on_unknown_vendor: true

manual_capture:
  app_open_targets:
    - "Touch 'n Go eWallet"
    - "MAE by Maybank2u"
    - "RYT Bank"
  prompt_mode: "always"
  quick_amount_presets_minor:
    - 500
    - 1000
    - 2000
    - 5000
  quick_categories:
    - "food"
    - "transport"
    - "groceries"
    - "bills"
    - "shopping"
    - "uncategorized"
  defer_enabled: true
  skip_once_enabled: true
  capture_skip_telemetry: true

retention:
  raw_payload_days: 30
  normalized_event_days: 365
  dashboard_aggregate_days: 730

state:
  month_to_date_spend_minor: 0
  category_spend_minor:
    food: 0
    transport: 0
    groceries: 0
    bills: 0
    subscriptions: 0
    shopping: 0
    healthcare: 0
    education: 0
    uncategorized: 0
  last_event_id: "EVENT_ID_PLACEHOLDER"
  ledger_revision: 0
```

## Notes

- `*_minor` fields represent minor currency units (for MYR, sen).
- Tune thresholds after observing at least two weeks of capture quality.
- Keep `prompt_mode: always` for Phase 1; optimize with defer/skip telemetry insights in later iterations.
