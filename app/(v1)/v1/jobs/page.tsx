import { JobListView } from "@/components/jobs/job-list-view";
import { loadJobListPage } from "@/hooks/pages/load-job-list-page";
import { getVisitorSession } from "@/lib/auth0";
import { prefixJobListItems, V1_BASE_PATH } from "@/lib/site-paths";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function V1JobsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const session = await getVisitorSession();
  const state = await loadJobListPage(params, session.sub);
  return (
    <JobListView
      items={prefixJobListItems(state.data.items, V1_BASE_PATH)}
      total={state.data.total}
      filters={state.data.filters}
      isError={state.isError}
      error={state.error}
      isAuthenticated={session.isAuthenticated}
      savedIds={state.data.savedIds}
      basePath={V1_BASE_PATH}
    />
  );
}
