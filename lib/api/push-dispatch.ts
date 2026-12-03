import "server-only";

import { listJobs } from "@/lib/api/jobs";
import {
  deletePushSubscriptionById,
  listPushSubscriptionsWithFilters,
} from "@/lib/api/push-subscriptions";
import { hasPushSent, markPushSent } from "@/lib/api/push-sent";
import type { PublicJobDto } from "@/lib/api/types";
import { isGoneStatus, sendJobAlert } from "@/lib/push/web-push";

/** Max individual notifications per subscriber per dispatch; the rest is grouped. */
export const MAX_PUSH_PER_SUBSCRIBER = 5;
const JOBS_PER_SUBSCRIBER = 20;

export type PushDispatchResult = {
  scanned: number;
  /** Offers notified (individually or inside a grouped notification). */
  sent: number;
  skipped: number;
  errors: number;
};

function siteOrigin(): string {
  const base =
    process.env.APP_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "";
  return base.replace(/\/$/, "") || "https://travail.solinet.dev";
}

export async function runPushDispatch(): Promise<PushDispatchResult> {
  const subscriptions = await listPushSubscriptionsWithFilters();
  let scanned = 0;
  let sent = 0;
  let skipped = 0;
  let errors = 0;
  const origin = siteOrigin();

  for (const sub of subscriptions) {
    scanned += 1;
    // No tag = every new offer; tags are OR-ed. pushReady (CL-005): only offers
    // whose AI classification is finished, so the push never goes out too early.
    const result = await listJobs(
      sub.terms.length > 0
        ? { terms: sub.terms, limit: JOBS_PER_SUBSCRIBER, pushReady: true }
        : { limit: JOBS_PER_SUBSCRIBER, pushReady: true },
    );

    const unsent: PublicJobDto[] = [];
    for (const job of result.items) {
      if (await hasPushSent(sub.id, job.id)) {
        skipped += 1;
      } else {
        unsent.push(job);
      }
    }

    const individual = unsent.slice(0, MAX_PUSH_PER_SUBSCRIBER);
    const remainder = unsent.slice(MAX_PUSH_PER_SUBSCRIBER);
    const subscription = {
      endpoint: sub.endpoint,
      p256dh: sub.p256dh,
      auth: sub.auth,
    };
    let isGone = false;

    for (const job of individual) {
      const pushResult = await sendJobAlert({
        subscription,
        title: job.title?.trim() || "Nouvelle offre",
        url: `${origin}/jobs/${job.id}`,
        itemId: job.id,
      });
      if (!pushResult.ok) {
        errors += 1;
        if (isGoneStatus(pushResult.statusCode)) {
          await deletePushSubscriptionById(sub.id);
          isGone = true;
          break;
        }
        continue;
      }
      await markPushSent(sub.id, job.id);
      sent += 1;
    }

    if (isGone || remainder.length === 0) {
      continue;
    }

    const groupedResult = await sendJobAlert({
      subscription,
      title: `et ${remainder.length} autre${remainder.length > 1 ? "s" : ""} nouvelle${remainder.length > 1 ? "s" : ""} offre${remainder.length > 1 ? "s" : ""}`,
      url: `${origin}/alerts`,
      itemId: "batch",
    });
    if (!groupedResult.ok) {
      errors += 1;
      if (isGoneStatus(groupedResult.statusCode)) {
        await deletePushSubscriptionById(sub.id);
      }
      continue;
    }
    for (const job of remainder) {
      await markPushSent(sub.id, job.id);
      sent += 1;
    }
  }

  return { scanned, sent, skipped, errors };
}
