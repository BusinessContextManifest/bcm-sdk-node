const BCM_REGISTRY_URL = "https://bcmspec.org";

/**
 * Try to fetch a BCM from the company's self-hosted well-known path.
 * Returns null if not found or on any error.
 */
async function fetchFromWellKnown(domain, transactionType) {
  try {
    const url = `https://${domain}/.well-known/bcm.json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;

    const data = await res.json();
    const txn = data.transaction_types?.[transactionType];
    if (!txn) return null;

    // Normalize into the standard BCMResponse shape
    const { _meta, ...bcmContent } = txn;
    return {
      domain: data.domain || domain,
      transaction_type: transactionType,
      bcm: {
        transaction_type: transactionType,
        domain: data.domain || domain,
        ...bcmContent,
      },
      meta: {
        verified: data.verified ?? false,
        last_updated: _meta?.last_updated || data.last_updated || null,
        version: _meta?.version ?? 1,
      },
    };
  } catch {
    return null;
  }
}

/**
 * Look up a company's BCM for a specific transaction type.
 *
 * Discovery order:
 *   1. Self-hosted: https://{domain}/.well-known/bcm.json
 *   2. Registry fallback: https://bcmspec.org/api/bcm/{domain}/{transactionType}
 *
 * @param {string} domain - Company domain (e.g. "acme.com")
 * @param {string} transactionType - Transaction type (e.g. "invoice_submission")
 * @param {object} [options] - Optional settings
 * @param {string} [options.registryUrl] - Override the registry URL
 * @param {boolean} [options.skipWellKnown] - Skip the well-known check
 * @returns {Promise<object>} The BCM response
 *
 * @example
 * import { lookup } from 'bcm-spec'
 * const bcm = await lookup('acme.com', 'invoice_submission')
 * console.log(bcm.bcm.accepted_formats) // ["PDF", "UBL 2.1"]
 */
export async function lookup(domain, transactionType, options = {}) {
  // Step 1: Try self-hosted well-known
  if (!options.skipWellKnown) {
    const wellKnown = await fetchFromWellKnown(domain, transactionType);
    if (wellKnown) return wellKnown;
  }

  // Step 2: Fall back to registry
  const baseUrl = options.registryUrl || BCM_REGISTRY_URL;
  const url = `${baseUrl}/api/bcm/${encodeURIComponent(domain)}/${encodeURIComponent(transactionType)}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) {
    const err = new Error(data.message || data.error || "BCM not found");
    err.status = res.status;
    err.hint = data.hint;
    throw err;
  }

  return data;
}

/**
 * Check if a company has a published BCM for a transaction type.
 *
 * @param {string} domain
 * @param {string} transactionType
 * @param {object} [options]
 * @returns {Promise<boolean>}
 */
export async function exists(domain, transactionType, options = {}) {
  try {
    await lookup(domain, transactionType, options);
    return true;
  } catch {
    return false;
  }
}

/**
 * Supported transaction types.
 */
export const TRANSACTION_TYPES = [
  "invoice_submission",
  "purchase_order",
  "rfq_response",
  "vendor_qualification",
  "compliance_attestation",
  "contract_amendment",
  "delivery_confirmation",
  "payment_terms",
];

export default { lookup, exists, TRANSACTION_TYPES };
