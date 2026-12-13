import { V2LandingView } from "@/components/v2/v2-landing-view";
import { listJobs } from "@/lib/api/jobs";
import { listEnabledPlans } from "@/lib/api/plans";
import { mapJobList } from "@/lib/mappers/map-job-list";
import type { PayPlanVm } from "@/lib/mappers/map-pay-page";

const DEFAULT_FORMSPREE_URL = "https://formspree.io/f/xzblkrvw";

export default async function HomePage() {
  const formspreeUrl =
    process.env.NEXT_PUBLIC_FORMSPREE_URL?.trim() || DEFAULT_FORMSPREE_URL;

  let plans: PayPlanVm[] = [];
  try {
    const rows = await listEnabledPlans();
    plans = rows.map((plan) => ({
      id: plan.id,
      slug: plan.slug,
      displayName: plan.display_name,
      priceXof: plan.price_xof,
      durationDays: plan.duration_days,
    }));
  } catch {
    plans = [];
  }

  let latestJobs = mapJobList([]);
  try {
    const result = await listJobs({ sort: "added_at", limit: 3 });
    latestJobs = mapJobList(result.items);
  } catch {
    latestJobs = [];
  }

  return (
    <V2LandingView
      latestJobs={latestJobs}
      plans={plans}
      formspreeUrl={formspreeUrl}
    />
  );
}
