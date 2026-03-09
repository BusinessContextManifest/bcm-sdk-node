const BCM_REGISTRY_URL = "https://bcmspec.org";

/**
 * Look up a company's BCM for a specific transaction type.
 *
 * @param {string} domain - Company domain (e.g. "acme.com")
 * @param {string} transactionType - Transaction type (e.g. "invoice_submission")
 * @param {object} [options] - Optional settings
 * @param {string} [options.registryUrl] - Override the registry URL
 * @returns {Promise<object>} The BCM response
 *
 * @example
 * import { lookup } from 'bcm-spec'
 * const bcm = await lookup('acme.com', 'invoice_submission')
 * console.log(bcm.bcm.accepted_formats) // ["PDF", "UBL 2.1"]
 */
export async function lookup(domain, transactionType, options = {}) {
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
