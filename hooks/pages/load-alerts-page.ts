import { getAlertFilters } from "@/lib/api/alert-filters";
import { listJobs } from "@/lib/api/jobs";
import type { AlertFiltersDto } from "@/lib/api/types";
import { mapAlertFiltersRow } from "@/lib/mappers/map-alert-filters";
import { mapJobList, type JobListItemVm } from "@/lib/mappers/map-job-list";

const PAGE_SIZE = 20;

export type AlertsPageVm = {
  msisdn: string;
  filters: AlertFiltersDto;
  items: JobListItemVm[];
  total: number;
};

export type AlertsPageState = {
  data: AlertsPageVm;
  isError: boolean;
  error: string | null;
};

/**
 * Tags are optional: without tags the page lists the latest offers; with tags
 * it lists offers matching ANY tag. Sector / experience are stored only
 * (matching is deferred, see TB-026).
 */
export async function loadAlertsPage(
  phoneActivationId: string,
  msisdn: string,
): Promise<AlertsPageState> {
  try {
    const filters = await getAlertFilters(phoneActivationId);
    const result = await listJobs(
      filters.keywords.length > 0
        ? { terms: filters.keywords, limit: PAGE_SIZE, sort: "added_at" }
        : { limit: PAGE_SIZE, sort: "added_at" },
    );
    return {
      data: {
        msisdn,
        filters,
        items: mapJobList(result.items),
        total: result.total,
      },
      isError: false,
      error: null,
    };
  } catch (error) {
    return {
      data: {
        msisdn,
        filters: mapAlertFiltersRow(null),
        items: [],
        total: 0,
      },
      isError: true,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
