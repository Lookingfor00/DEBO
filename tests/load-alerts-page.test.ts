import { beforeEach, describe, expect, it, vi } from "vitest";

const getAlertFilters = vi.fn();
const listJobs = vi.fn();

vi.mock("@/lib/api/alert-filters", () => ({
  getAlertFilters: (...args: unknown[]) => getAlertFilters(...args),
}));

vi.mock("@/lib/api/jobs", () => ({
  listJobs: (...args: unknown[]) => listJobs(...args),
}));

const baseFilters = {
  keywords: [] as string[],
  experience_min: null,
  experience_max: null,
  sector_ids: [] as string[],
  subsector_ids: [] as string[],
};

const jobDto = {
  id: "job-1",
  source_url: null,
  title: "Dev",
  company: "Co",
  location: "Bamako",
  publish_at: null,
  description_md: null,
  external_id: null,
  deadline: null,
};

describe("loadAlertsPage", () => {
  beforeEach(() => {
    getAlertFilters.mockReset();
    listJobs.mockReset();
  });

  it("lists the latest jobs when there are no tags", async () => {
    getAlertFilters.mockResolvedValue(baseFilters);
    listJobs.mockResolvedValue({ items: [jobDto], total: 12 });
    const { loadAlertsPage } = await import("@/hooks/pages/load-alerts-page");
    const state = await loadAlertsPage("phone-1", "22372148718");
    expect(listJobs).toHaveBeenCalledWith({ limit: 20, sort: "added_at" });
    expect(state.isError).toBe(false);
    expect(state.data.filters.keywords).toEqual([]);
    expect(state.data.items[0]?.href).toBe("/jobs/job-1");
    expect(state.data.total).toBe(12);
  });

  it("loads matched jobs with OR terms only (no project)", async () => {
    getAlertFilters.mockResolvedValue({
      ...baseFilters,
      keywords: ["react", "bamako"],
    });
    listJobs.mockResolvedValue({ items: [jobDto], total: 1 });
    const { loadAlertsPage } = await import("@/hooks/pages/load-alerts-page");
    const state = await loadAlertsPage("phone-1", "22372148718");
    expect(listJobs).toHaveBeenCalledWith({
      terms: ["react", "bamako"],
      limit: 20,
      sort: "added_at",
    });
    const call = listJobs.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(call).not.toHaveProperty("project");
    expect(state.data.filters.keywords).toEqual(["react", "bamako"]);
    expect(state.data.total).toBe(1);
  });

  it("does not use sector or experience for the job query (matching deferred)", async () => {
    getAlertFilters.mockResolvedValue({
      ...baseFilters,
      experience_min: 2,
      experience_max: 5,
      sector_ids: ["sante"],
    });
    listJobs.mockResolvedValue({ items: [], total: 0 });
    const { loadAlertsPage } = await import("@/hooks/pages/load-alerts-page");
    const state = await loadAlertsPage("phone-1", "22372148718");
    expect(listJobs).toHaveBeenCalledWith({ limit: 20, sort: "added_at" });
    expect(state.data.filters.sector_ids).toEqual(["sante"]);
    expect(state.data.filters.experience_min).toBe(2);
  });

  it("returns an error state with empty filters when loading fails", async () => {
    getAlertFilters.mockRejectedValue(new Error("boom"));
    const { loadAlertsPage } = await import("@/hooks/pages/load-alerts-page");
    const state = await loadAlertsPage("phone-1", "22372148718");
    expect(state.isError).toBe(true);
    expect(state.error).toBe("boom");
    expect(state.data.filters.keywords).toEqual([]);
  });
});
