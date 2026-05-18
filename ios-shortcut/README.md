# iOS Shortcut Integration Blueprint

## Objective

This guide defines a privacy-first iOS Shortcut workflow that captures financial telemetry and submits signed payloads to a private ingress webhook for Hermes processing.

Default route:

`iOS Shortcut -> Private Ingress -> Hermes -> Telegram thread feedback`

## Why Private Ingress Instead of Direct Telegram

- protects Telegram bot token from Shortcut export leaks
- enforces webhook trust verification before ingestion
- enables replay rejection and deterministic event validation

## Shortcut A: Passive Financial Text Forwarding

Use this for SMS-like and wallet notification text forwarding.

### Trigger

- Personal Automation trigger tied to notification content, share-sheet action, or copy-to-shortcut flow.

### Action Flow

1. `Ask for Input` (or capture shared text) as `payload_text`.
2. `Get Current Date` as `sent_at`.
3. `Generate UUID` as `event_id`.
4. `Get Random Number` or generated nonce text as `nonce`.
5. `Text` action to build canonical JSON body.
6. `Get Contents of URL` (POST) to private ingress endpoint.

### Required HTTP Settings

- Method: `POST`
- URL: `https://YOUR_PRIVATE_INGRESS_HOST/webhooks/ios-finops`
- Headers:
  - `Content-Type: application/json`
  - `X-Ingress-Key-Id: YOUR_KEY_ID_HERE`
- Request Body: JSON payload following `payload_schema.json`

## Shortcut B: App-Open Manual Capture (Touch 'n Go / MAE / RYT)

Use this for proactive spend logging when opening target finance apps.

### Trigger

- Personal Automation: `App` -> `Is Opened`
- Apps:
  - Touch 'n Go eWallet
  - MAE by Maybank2u
  - RYT Bank

### Prompt UX Flow

1. Ask: `Log expense now?` options `Log now`, `Defer`, `Skip once`.
2. If `Log now`:
   - Ask amount preset: `MYR 5`, `MYR 10`, `MYR 20`, `MYR 50`, `Custom`.
   - Ask category preset: `food`, `transport`, `groceries`, `bills`, `shopping`, `uncategorized`.
   - Optional note prompt.
3. If `Defer`:
   - set `capture_state = deferred`
   - optional reminder creation for follow-up
4. If `Skip once`:
   - set `capture_state = skipped`

Every branch submits a telemetry payload to preserve missed-capture analytics.

## Signature Generation

iOS Shortcuts can submit payload + key ID to ingress, and ingress computes/validates canonical signatures using server-side secret material.

If client-side signing is enabled, compute:

`signature = HMAC_SHA256(secret, canonical_json)`

Canonical body ordering must be stable across fields.

## Verification Expectations at Ingress

Ingress must reject events when:

- signature is invalid
- `sent_at` is outside replay window
- nonce was already used
- `event_id` already exists
- required fields are missing

## Testing Checklist

- valid signed event accepted
- stale timestamp rejected
- nonce replay rejected
- malformed JSON rejected
- defer/skip manual capture still recorded as telemetry-only events

## Expected Response

Ingress should return deterministic response:

```json
{
  "accepted": true,
  "event_id": "EVENT_ID_PLACEHOLDER",
  "status": "queued_for_processing"
}
```
