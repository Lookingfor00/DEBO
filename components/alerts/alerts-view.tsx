import { AlertFiltersView } from "@/components/alerts/alert-filters-view";
import { PushSubscribeView } from "@/components/alerts/push-subscribe-view";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { SectorOption } from "@/lib/alerts/job-taxonomy";
import type { AlertFiltersDto } from "@/lib/api/types";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";
import { withPrefix } from "@/lib/site-paths";

export type AlertsViewProps = {
  isActivated: boolean;
  msisdn: string | null;
  filters: AlertFiltersDto;
  items: JobListItemVm[];
  total: number;
  isError: boolean;
  error: string | null;
  activateError?: string | null;
  filtersError?: string | null;
  /** Sector → sub-sector choices (labels only), built server-side from the taxonomy. */
  sectorOptions?: SectorOption[];
  saved?: boolean;
  basePath?: string;
};

function formatJobDay(iso: string | null): string {
  if (!iso) {
    return "—";
  }
  const day = iso.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) {
    return iso;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function AlertsView({
  isActivated,
  msisdn,
  filters,
  items,
  total,
  isError,
  error,
  activateError = null,
  filtersError = null,
  sectorOptions = [],
  saved = false,
  basePath = "",
}: AlertsViewProps) {
  const hasTags = filters.keywords.length > 0;

  if (!isActivated) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-heading text-2xl font-medium">Alertes</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Activez votre téléphone avec le code reçu après l’achat premium pour
          personnaliser vos alertes et recevoir les nouvelles offres.
        </p>

        {activateError ? (
          <p className="mt-6 text-destructive">
            {activateError === "code_not_found" ||
            activateError === "code_invalidated"
              ? "Code invalide ou révoqué."
              : activateError === "code_bound_to_other_msisdn"
                ? "Ce code est déjà lié à un autre numéro."
                : "Activation impossible. Vérifiez le numéro et le code."}
          </p>
        ) : null}

        <form
          method="post"
          action="/api/alerts/activate"
          className="mt-8 max-w-md"
        >
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="msisdn">Numéro de téléphone</FieldLabel>
              <Input
                id="msisdn"
                name="msisdn"
                autoComplete="tel"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="code">Code d’activation</FieldLabel>
              <Input id="code" name="code" autoComplete="off" required />
            </Field>
            <button type="submit" className={buttonVariants()}>
              Activer
            </button>
          </FieldGroup>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-heading text-2xl font-medium">Alertes</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Connecté avec {msisdn ?? "votre numéro"}. Les tags sont optionnels :
        sans tag, vous voyez toutes les dernières offres.
      </p>

      {saved ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Filtres enregistrés.
        </p>
      ) : null}

      {isError ? (
        <p className="mt-6 text-destructive">
          {error ?? "Erreur de chargement."}{" "}
          <a href={withPrefix(basePath, "/alerts")} className="underline">
            Réessayer
          </a>
        </p>
      ) : null}

      <AlertFiltersView
        initial={filters}
        filtersError={filtersError}
        sectorOptions={sectorOptions}
      />

      <PushSubscribeView />

      <section className="mt-12" aria-labelledby="alerts-jobs-heading">
        <h2
          id="alerts-jobs-heading"
          className="font-heading text-xl font-medium"
        >
          {hasTags ? "Offres correspondantes" : "Dernières offres"}
        </h2>

        {items.length === 0 ? (
          <Empty className="mt-6 border border-border">
            <EmptyHeader>
              <EmptyTitle>Aucune offre</EmptyTitle>
              <EmptyDescription>
                {hasTags
                  ? `Aucune offre ne correspond à « ${filters.keywords.join(", ")} » pour le moment.`
                  : "Aucune offre pour le moment."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              {total} résultat{total > 1 ? "s" : ""}
            </p>
            <ul className="mt-6 grid gap-4">
              {items.map((job) => (
                <li key={job.id}>
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <a href={job.href} className="hover:underline">
                          {job.title ?? "Sans titre"}
                        </a>
                      </CardTitle>
                      <CardDescription>
                        {[job.company, job.location]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Date d’ajout {formatJobDay(job.addedAt)}
                      </p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
