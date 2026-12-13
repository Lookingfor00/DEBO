import type { JobListItemVm } from "@/lib/mappers/map-job-list";

export const V1_BASE_PATH = "/v1";

/** Prefix in-app paths. Auth routes stay absolute at the site root. */
export function withPrefix(basePath: string, path: string): string {
  const prefix = basePath.replace(/\/$/, "");
  if (!path.startsWith("/")) {
    return path;
  }
  if (path === "/auth" || path.startsWith("/auth/")) {
    return path;
  }
  if (!prefix) {
    return path;
  }
  if (path === "/") {
    return prefix;
  }
  return `${prefix}${path}`;
}

export function prefixJobListItems(
  items: JobListItemVm[],
  basePath: string,
): JobListItemVm[] {
  if (!basePath) {
    return items;
  }
  return items.map((item) => ({
    ...item,
    href: withPrefix(basePath, item.href),
  }));
}
