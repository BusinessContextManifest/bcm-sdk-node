# bcm-spec

Query the [BCM Registry](https://bcmspec.org) — look up how AI agents should transact with any company.

## Install

```bash
npm install bcm-spec
```

## Usage

```javascript
import { lookup } from 'bcm-spec'

// Look up how to submit an invoice to acme.com
const bcm = await lookup('acme.com', 'invoice_submission')

console.log(bcm.bcm.accepted_formats)    // ["PDF", "UBL 2.1"]
console.log(bcm.bcm.required_fields)     // ["po_number", "invoice_date", "line_items"]
console.log(bcm.bcm.authority_limits)    // { auto_approve_usd: 5000 }
console.log(bcm.meta.verified)           // true
```

## Discovery Protocol

The SDK resolves BCMs using a two-step lookup:

1. **Self-hosted** — Checks `https://{domain}/.well-known/bcm.json` on the company's own domain
2. **Registry fallback** — Falls back to `https://bcmspec.org/api/bcm/{domain}/{transaction_type}`

This means companies can self-host their BCM and agents will find it automatically, with no registry dependency.

## API

### `lookup(domain, transactionType, options?)`

Look up a company's BCM. Throws if not found.

```javascript
const bcm = await lookup('acme.com', 'purchase_order')
```

**Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `registryUrl` | `string` | `https://bcmspec.org` | Override the registry URL |
| `skipWellKnown` | `boolean` | `false` | Skip the self-hosted well-known check |

### `exists(domain, transactionType, options?)`

Check if a BCM exists. Returns `true` or `false`.

```javascript
if (await exists('acme.com', 'invoice_submission')) {
  const bcm = await lookup('acme.com', 'invoice_submission')
}
```

### `TRANSACTION_TYPES`

Array of all supported transaction types:

- `invoice_submission`
- `purchase_order`
- `rfq_response`
- `vendor_qualification`
- `compliance_attestation`
- `contract_amendment`
- `delivery_confirmation`
- `payment_terms`

## TypeScript

Full type definitions included. Import `BCMResponse` for the response type.

```typescript
import { lookup, type BCMResponse } from 'bcm-spec'
```

## License

Apache 2.0
