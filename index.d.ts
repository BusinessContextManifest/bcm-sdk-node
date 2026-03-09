export interface BCMResponse {
  domain: string;
  transaction_type: string;
  bcm: {
    transaction_type: string;
    version: string;
    domain: string;
    last_updated: string;
    accepted_formats?: string[];
    required_fields?: string[];
    authority_limits?: {
      auto_approve_usd?: number;
      requires_manager_approval_usd?: number;
      requires_legal_review_usd?: number;
      requires_cfo_approval_usd?: number;
    };
    compliance_requirements?: string[];
    submission_endpoint?: {
      email?: string;
      portal_url?: string;
      api_endpoint?: string;
      preferred_channel?: string;
    };
    response_sla?: {
      acknowledgment_hours?: number;
      processing_hours?: number;
      escalation_hours?: number;
    };
    escalation_path?: {
      contact_email?: string;
      contact_role?: string;
    };
    data_residency?: string;
  };
  meta: {
    verified: boolean;
    last_updated: string;
    version: number;
  };
}

export interface LookupOptions {
  registryUrl?: string;
  skipWellKnown?: boolean;
}

export function lookup(domain: string, transactionType: string, options?: LookupOptions): Promise<BCMResponse>;
export function exists(domain: string, transactionType: string, options?: LookupOptions): Promise<boolean>;
export const TRANSACTION_TYPES: string[];
