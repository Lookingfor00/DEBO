import { beforeEach, describe, expect, it, vi } from "vitest";

const getAlertsSession = vi.fn();
const putAlertFilters = vi.fn();

vi.mock("@/lib/alerts/session", () => ({
  getAlertsSession: (...args: unknown[]) => getAlertsSession(...args),
}));

vi.mock("@/lib/api/alert-filters", () => ({
  putAlertFilters: (...args: unknown[]) => putAlertFilters(...args),
}));

const emptyFilters = {
  keywords: [],
  experience_min: null,
  experience_max: null,
  sector_ids: [],
  subsector_ids: [],
};

describe("POST/PUT /api/alerts/filters", () => {
  beforeEach(() => {
    getAlertsSession.mockReset();
    putAlertFilters.mockReset();
  });

  it("rejects JSON without alerts session", async () => {
    getAlertsSession.mockResolvedValue(null);
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const response = await PUT(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ keywords: ["dev"] }),
      }),
    );
    expect(response.status).toBe(401);
    expect(putAlertFilters).not.toHaveBeenCalled();
  });

  it("saves tags and experience from session and ignores client phone_activation_id", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    const saved = {
      ...emptyFilters,
      keywords: ["dev", "bamako"],
      experience_min: 1,
      experience_max: 5,
    };
    putAlertFilters.mockResolvedValue(saved);
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const response = await PUT(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          keywords: ["dev", "bamako"],
          experience_min: 1,
          experience_max: 5,
          phone_activation_id: "phone-attacker",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(putAlertFilters).toHaveBeenCalledWith("phone-1", saved);
    await expect(response.json()).resolves.toEqual(saved);
  });

  it("accepts an empty filter (tags optional)", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    putAlertFilters.mockResolvedValue(emptyFilters);
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const response = await PUT(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(response.status).toBe(200);
    expect(putAlertFilters).toHaveBeenCalledWith("phone-1", emptyFilters);
  });

  it("rejects JSON with experience max below min", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const response = await PUT(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ experience_min: 5, experience_max: 2 }),
      }),
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "experience_range_invalid",
    });
    expect(putAlertFilters).not.toHaveBeenCalled();
  });

  it("rejects unknown sector ids and mismatched sub-sectors", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const put = (body: unknown) =>
      PUT(
        new Request("http://jobboard.test/api/alerts/filters", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        }),
      );

    const unknown = await put({ sector_ids: ["nope"] });
    expect(unknown.status).toBe(400);
    await expect(unknown.json()).resolves.toEqual({ error: "sector_invalid" });

    const mismatch = await put({
      sector_ids: ["informatique"],
      subsector_ids: ["sante_medecine_generale"],
    });
    expect(mismatch.status).toBe(400);
    await expect(mismatch.json()).resolves.toEqual({
      error: "subsector_sector_mismatch",
    });
    expect(putAlertFilters).not.toHaveBeenCalled();
  });

  it("stores valid sector and sub-sector selections", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    putAlertFilters.mockResolvedValue(emptyFilters);
    const { PUT } = await import("@/app/api/alerts/filters/route");
    const response = await PUT(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sector_ids: ["sante"],
          subsector_ids: ["sante_medecine_generale"],
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(putAlertFilters).toHaveBeenCalledWith("phone-1", {
      ...emptyFilters,
      sector_ids: ["sante"],
      subsector_ids: ["sante_medecine_generale"],
    });
  });

  it("form POST collects repeated tags and redirects to /alerts?saved=1", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    putAlertFilters.mockResolvedValue(emptyFilters);
    const { POST } = await import("@/app/api/alerts/filters/route");
    const form = new URLSearchParams();
    form.append("keywords", "java");
    form.append("keywords", "react");
    form.append("experience_min", "2");
    form.append("experience_max", "");
    form.append("phone_activation_id", "evil");
    const response = await POST(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
        },
        body: form,
      }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "http://jobboard.test/alerts?saved=1",
    );
    expect(putAlertFilters).toHaveBeenCalledWith("phone-1", {
      ...emptyFilters,
      keywords: ["java", "react"],
      experience_min: 2,
    });
  });

  it("form POST with invalid range redirects with an error", async () => {
    getAlertsSession.mockResolvedValue({
      phoneActivationId: "phone-1",
      msisdn: "22372148718",
    });
    const { POST } = await import("@/app/api/alerts/filters/route");
    const form = new URLSearchParams({
      experience_min: "7",
      experience_max: "2",
    });
    const response = await POST(
      new Request("http://jobboard.test/api/alerts/filters", {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
        },
        body: form,
      }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "http://jobboard.test/alerts?filters_error=experience_range_invalid",
    );
    expect(putAlertFilters).not.toHaveBeenCalled();
  });
});
