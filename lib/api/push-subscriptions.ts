import "server-only";

import { createJobboardClient } from "@/lib/api/jobboard-client";
import {
  mapAlertFiltersRow,
  type AlertFiltersRow,
} from "@/lib/mappers/map-alert-filters";

export type PushSubscriptionRow = {
  id: string;
  phone_activation_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type PushSubscriptionWithFilters = PushSubscriptionRow & {
  /** Alert tags (OR). Empty = push every new offer. */
  terms: string[];
};

export async function upsertPushSubscription(input: {
  phoneActivationId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<PushSubscriptionRow> {
  const phoneActivationId = input.phoneActivationId.trim();
  const endpoint = input.endpoint.trim();
  const p256dh = input.p256dh.trim();
  const auth = input.auth.trim();
  if (!phoneActivationId || !endpoint || !p256dh || !auth) {
    throw new Error("push_subscription_invalid");
  }

  const supabase = createJobboardClient();
  const { data, error } = await supabase
    .from("push_subscriptions")
    .upsert(
      {
        phone_activation_id: phoneActivationId,
        endpoint,
        p256dh,
        auth,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    )
    .select("id, phone_activation_id, endpoint, p256dh, auth")
    .single();

  if (error || !data) {
    throw new Error(
      `push_subscription_upsert_failed:${error?.message ?? "missing"}`,
    );
  }

  return data as PushSubscriptionRow;
}

export async function deletePushSubscription(input: {
  phoneActivationId: string;
  endpoint: string;
}): Promise<void> {
  const phoneActivationId = input.phoneActivationId.trim();
  const endpoint = input.endpoint.trim();
  if (!phoneActivationId || !endpoint) {
    throw new Error("push_subscription_invalid");
  }

  const supabase = createJobboardClient();
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("phone_activation_id", phoneActivationId)
    .eq("endpoint", endpoint);

  if (error) {
    throw new Error(`push_subscription_delete_failed:${error.message}`);
  }
}

export async function deletePushSubscriptionById(id: string): Promise<void> {
  const trimmed = id.trim();
  if (!trimmed) return;
  const supabase = createJobboardClient();
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("id", trimmed);
  if (error) {
    throw new Error(`push_subscription_delete_failed:${error.message}`);
  }
}

export async function listPushSubscriptionsWithFilters(): Promise<
  PushSubscriptionWithFilters[]
> {
  const supabase = createJobboardClient();
  const { data: subs, error: subsError } = await supabase
    .from("push_subscriptions")
    .select("id, phone_activation_id, endpoint, p256dh, auth");

  if (subsError) {
    throw new Error(`push_subscription_list_failed:${subsError.message}`);
  }

  const rows = (subs ?? []) as PushSubscriptionRow[];
  if (rows.length === 0) return [];

  const ids = [...new Set(rows.map((row) => row.phone_activation_id))];
  const { data: filters, error: filtersError } = await supabase
    .from("alert_filters")
    .select("phone_activation_id, keywords, keywords_list")
    .in("phone_activation_id", ids);

  if (filtersError) {
    throw new Error(`alert_filters_list_failed:${filtersError.message}`);
  }

  const termsByPhone = new Map<string, string[]>();
  for (const filter of filters ?? []) {
    const row = filter as AlertFiltersRow & { phone_activation_id: string };
    termsByPhone.set(
      String(row.phone_activation_id),
      mapAlertFiltersRow(row).keywords,
    );
  }

  // Subscribers without tags stay eligible: no filter = every new offer.
  return rows.map((row) => ({
    ...row,
    terms: termsByPhone.get(row.phone_activation_id) ?? [],
  }));
}
