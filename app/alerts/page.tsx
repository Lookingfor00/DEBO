import { AlertsView } from "@/components/alerts/alerts-view";
import { loadAlertsPage } from "@/hooks/pages/load-alerts-page";
import { listSectorOptions } from "@/lib/alerts/job-taxonomy";
import { getAlertsSession } from "@/lib/alerts/session";
import { mapAlertFiltersRow } from "@/lib/mappers/map-alert-filters";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export default async function AlertsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const session = await getAlertsSession();
  const activateError = firstParam(params.activate_error) ?? null;
  const saved = firstParam(params.saved) === "1";
  const filtersError = firstParam(params.filters_error) ?? null;

  if (!session) {
    return (
      <AlertsView
        isActivated={false}
        msisdn={null}
        filters={mapAlertFiltersRow(null)}
        items={[]}
        total={0}
        isError={false}
        error={null}
        activateError={activateError}
      />
    );
  }

  const state = await loadAlertsPage(
    session.phoneActivationId,
    session.msisdn,
  );

  return (
    <AlertsView
      isActivated
      msisdn={state.data.msisdn}
      filters={state.data.filters}
      items={state.data.items}
      total={state.data.total}
      isError={state.isError}
      error={state.error}
      filtersError={filtersError}
      sectorOptions={listSectorOptions()}
      saved={saved}
    />
  );
}
