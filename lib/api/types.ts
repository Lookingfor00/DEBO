export type JobsSort = "publish_at" | "added_at";

/** AI tags from the public jobs API (only when the offer is classified). */
export type PublicJobClassificationDto = {
  sector_ids: string[];
  subsector_ids: string[];
  skills: string[];
  experience_min: number | null;
  experience_max: number | null;
  education_level: string | null;
};

export type PublicJobDto = {
  id: string;
  source_url: string | null;
  title: string | null;
  company: string | null;
  location: string | null;
  publish_at: string | null;
  /** First catalogue insert (items.created_at). */
  added_at?: string | null;
  description_md: string | null;
  external_id: string | null;
  deadline: string | null;
  classification?: PublicJobClassificationDto | null;
};

/** Alert filters stored per activated phone (tags OR-ed, all optional). */
export type AlertFiltersDto = {
  keywords: string[];
  experience_min: number | null;
  experience_max: number | null;
  sector_ids: string[];
  subsector_ids: string[];
};

export type ListJobsInput = {
  q?: string | null;
  /** Several terms OR-ed together (sent as repeated `q`). Takes precedence over `q`. */
  terms?: string[] | null;
  company?: string | null;
  location?: string | null;
  publishAfter?: string | null;
  sort?: JobsSort | null;
  /** CL-005: only offers whose AI classification is done (or given up). */
  pushReady?: boolean;
  limit?: number;
  offset?: number;
};

export type ListJobsResult = {
  items: PublicJobDto[];
  total: number;
};

export type JobListFilters = {
  q: string;
  company: string;
  location: string;
  publishAfter: string;
  sort: JobsSort;
  limit: number;
  offset: number;
};

export type WalletDto = {
  payer_msisdn: string | null;
  balance_xof: number | null;
};

export type PaymentMethodPublicDto = {
  display_name: string;
  merchant_msisdn: string | null;
};

export type PlanDto = {
  id: string;
  slug: string;
  display_name: string;
  price_xof: number;
  duration_days: number;
};

export type SubscriptionDto = {
  id: string;
  auth0_sub: string;
  plan_id: string;
  starts_at: string;
  ends_at: string;
};

export type PurchasePlanResult = {
  balance_xof: number;
  subscription: SubscriptionDto;
};
