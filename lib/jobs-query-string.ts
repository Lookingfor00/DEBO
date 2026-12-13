import type { JobListFilters, JobsSort } from "@/lib/api/types";
import { withPrefix } from "@/lib/site-paths";

export function parseJobsSort(raw: string): JobsSort {
  return raw.trim().toLowerCase() === "publish_at" ? "publish_at" : "added_at";
}

export function jobListQueryString(
  filters: JobListFilters,
  offset = filters.offset,
  basePath = "",
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.company) params.set("company", filters.company);
  if (filters.location) params.set("location", filters.location);
  if (filters.publishAfter) params.set("publish_after", filters.publishAfter);
  if (filters.sort && filters.sort !== "added_at") {
    params.set("sort", filters.sort);
  }
  if (filters.limit !== 20) params.set("limit", String(filters.limit));
  if (offset > 0) params.set("offset", String(offset));
  const qs = params.toString();
  const path = withPrefix(basePath, "/jobs");
  return qs ? `${path}?${qs}` : path;
}
