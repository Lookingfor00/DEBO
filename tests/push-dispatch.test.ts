import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const listPushSubscriptionsWithFilters = vi.fn();
const deletePushSubscriptionById = vi.fn();
const listJobs = vi.fn();
const hasPushSent = vi.fn();
const markPushSent = vi.fn();
const sendJobAlert = vi.fn();

vi.mock("@/lib/api/push-subscriptions", () => ({
  listPushSubscriptionsWithFilters: (...args: unknown[]) =>
    listPushSubscriptionsWithFilters(...args),
  deletePushSubscriptionById: (...args: unknown[]) =>
    deletePushSubscriptionById(...args),
}));

vi.mock("@/lib/api/jobs", () => ({
  listJobs: (...args: unknown[]) => listJobs(...args),
}));

vi.mock("@/lib/api/push-sent", () => ({
  hasPushSent: (...args: unknown[]) => hasPushSent(...args),
  markPushSent: (...args: unknown[]) => markPushSent(...args),
}));

vi.mock("@/lib/push/web-push", () => ({
  sendJobAlert: (...args: unknown[]) => sendJobAlert(...args),
  isGoneStatus: (code: number) => code === 404 || code === 410,
}));

function sub(terms: string[]) {
  return {
    id: "sub-1",
    phone_activation_id: "phone-1",
    endpoint: "https://push.example/1",
    p256dh: "p",
    auth: "a",
    terms,
  };
}

function job(id: string) {
  return {
    id,
    title: `Job ${id}`,
    source_url: null,
    company: null,
    location: null,
    publish_at: "2026-01-01",
    description_md: null,
    external_id: null,
    deadline: null,
  };
}

describe("runPushDispatch", () => {
  beforeEach(() => {
    listPushSubscriptionsWithFilters.mockReset();
    deletePushSubscriptionById.mockReset();
    listJobs.mockReset();
    hasPushSent.mockReset();
    markPushSent.mockReset();
    sendJobAlert.mockReset();
    hasPushSent.mockResolvedValue(false);
    sendJobAlert.mockResolvedValue({ ok: true });
  });

  it("skips already-sent items and does not resend", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([sub(["dev"])]);
    listJobs.mockResolvedValue({ items: [job("job-1")], total: 1 });
    hasPushSent.mockResolvedValue(true);

    const { runPushDispatch } = await import("@/lib/api/push-dispatch");
    const result = await runPushDispatch();
    expect(result).toEqual({ scanned: 1, sent: 0, skipped: 1, errors: 0 });
    expect(sendJobAlert).not.toHaveBeenCalled();
    expect(markPushSent).not.toHaveBeenCalled();
  });

  it("does not list jobs when there are no subscriptions", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([]);
    const { runPushDispatch } = await import("@/lib/api/push-dispatch");
    const result = await runPushDispatch();
    expect(result.scanned).toBe(0);
    expect(listJobs).not.toHaveBeenCalled();
  });

  it("searches with OR terms when the subscriber has tags", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([
      sub(["react", "java"]),
    ]);
    listJobs.mockResolvedValue({ items: [], total: 0 });
    const { runPushDispatch } = await import("@/lib/api/push-dispatch");
    await runPushDispatch();
    expect(listJobs).toHaveBeenCalledWith({
      terms: ["react", "java"],
      limit: 20,
      pushReady: true,
    });
  });

  it("pushes the latest offers for a subscriber without any tag", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([sub([])]);
    listJobs.mockResolvedValue({ items: [job("job-1")], total: 1 });
    const { runPushDispatch } = await import("@/lib/api/push-dispatch");
    const result = await runPushDispatch();
    expect(listJobs).toHaveBeenCalledWith({ limit: 20, pushReady: true });
    expect(sendJobAlert).toHaveBeenCalledTimes(1);
    expect(markPushSent).toHaveBeenCalledWith("sub-1", "job-1");
    expect(result).toEqual({ scanned: 1, sent: 1, skipped: 0, errors: 0 });
  });

  it("caps individual notifications and groups the rest in one push", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([sub([])]);
    const items = Array.from({ length: 8 }, (_, i) => job(`job-${i}`));
    listJobs.mockResolvedValue({ items, total: 8 });
    const { runPushDispatch, MAX_PUSH_PER_SUBSCRIBER } = await import(
      "@/lib/api/push-dispatch"
    );
    expect(MAX_PUSH_PER_SUBSCRIBER).toBe(5);
    const result = await runPushDispatch();

    expect(sendJobAlert).toHaveBeenCalledTimes(6);
    const grouped = sendJobAlert.mock.calls[5]?.[0] as {
      title: string;
      url: string;
    };
    expect(grouped.title).toBe("et 3 autres nouvelles offres");
    expect(grouped.url).toMatch(/\/alerts$/);
    expect(markPushSent).toHaveBeenCalledTimes(8);
    expect(result).toEqual({ scanned: 1, sent: 8, skipped: 0, errors: 0 });
  });

  it("stops for a subscriber whose endpoint is gone and deletes it", async () => {
    listPushSubscriptionsWithFilters.mockResolvedValue([sub([])]);
    listJobs.mockResolvedValue({
      items: [job("job-1"), job("job-2")],
      total: 2,
    });
    sendJobAlert.mockResolvedValue({ ok: false, statusCode: 410, body: "gone" });
    const { runPushDispatch } = await import("@/lib/api/push-dispatch");
    const result = await runPushDispatch();
    expect(sendJobAlert).toHaveBeenCalledTimes(1);
    expect(deletePushSubscriptionById).toHaveBeenCalledWith("sub-1");
    expect(markPushSent).not.toHaveBeenCalled();
    expect(result.errors).toBe(1);
  });
});
