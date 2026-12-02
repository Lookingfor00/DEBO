import "server-only";

import { createJobboardClient } from "@/lib/api/jobboard-client";
import type { AlertFiltersDto } from "@/lib/api/types";
import { mapAlertFiltersRow } from "@/lib/mappers/map-alert-filters";

export type { AlertFiltersDto } from "@/lib/api/types";

const FILTER_COLUMNS =
  "keywords, keywords_list, experience_min, experience_max, sector_ids, subsector_ids";

export async function getAlertFilters(
  phoneActivationId: string,
): Promise<AlertFiltersDto> {
  const id = phoneActivationId.trim();
  if (!id) {
    return mapAlertFiltersRow(null);
  }
  const supabase = createJobboardClient();
  const { data, error } = await supabase
    .from("alert_filters")
    .select(FILTER_COLUMNS)
    .eq("phone_activation_id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`alert_filters_get_failed:${error.message}`);
  }
  return mapAlertFiltersRow(data);
}

export async function putAlertFilters(
  phoneActivationId: string,
  filters: AlertFiltersDto,
): Promise<AlertFiltersDto> {
  const id = phoneActivationId.trim();
  if (!id) {
    throw new Error("phone_activation_id_required");
  }
  const supabase = createJobboardClient();
  const values = {
    // Legacy text column kept in sync for older readers.
    keywords: filters.keywords.join(" "),
    keywords_list: filters.keywords,
    experience_min: filters.experience_min,
    experience_max: filters.experience_max,
    sector_ids: filters.sector_ids,
    subsector_ids: filters.subsector_ids,
  };

  const { data: existing, error: lookupError } = await supabase
    .from("alert_filters")
    .select("phone_activation_id")
    .eq("phone_activation_id", id)
    .maybeSingle();
  if (lookupError) {
    throw new Error(`alert_filters_get_failed:${lookupError.message}`);
  }

  if (existing) {
    const { error } = await supabase
      .from("alert_filters")
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq("phone_activation_id", id);
    if (error) {
      throw new Error(`alert_filters_put_failed:${error.message}`);
    }
  } else {
    const { error } = await supabase
      .from("alert_filters")
      .insert({ phone_activation_id: id, ...values });
    if (error) {
      throw new Error(`alert_filters_put_failed:${error.message}`);
    }
  }

  return filters;
}
