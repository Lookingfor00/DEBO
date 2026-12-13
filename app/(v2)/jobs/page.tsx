import { V2JobListView } from "@/components/v2/v2-job-list-view";
import { loadJobListPage } from "@/hooks/pages/load-job-list-page";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function JobsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const state = await loadJobListPage(params);
  return (
    <V2JobListView
      items={state.data.items}
      total={state.data.total}
      filters={state.data.filters}
      isError={state.isError}
      error={state.error}
    />
  );
}
