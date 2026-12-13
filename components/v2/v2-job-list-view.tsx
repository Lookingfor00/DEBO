import { JobListFilterTracker } from "@/components/analytics/job-list-filter-tracker";
import { buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { V2JobCardView } from "@/components/v2/v2-job-card-view";
import type { JobListFilters } from "@/lib/api/types";
import { jobListQueryString } from "@/lib/jobs-query-string";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";
import { cn } from "@/lib/utils";

export type V2JobListViewProps = {
  items: JobListItemVm[];
  total: number;
  filters: JobListFilters;
  isError: boolean;
  error: string | null;
};

export function V2JobListView({
  items,
  total,
  filters,
  isError,
  error,
}: V2JobListViewProps) {
  const retryHref = jobListQueryString(filters);
  const prevHref =
    filters.offset > 0
      ? jobListQueryString(
          filters,
          Math.max(0, filters.offset - filters.limit),
        )
      : null;
  const nextHref =
    filters.offset + items.length < total
      ? jobListQueryString(filters, filters.offset + filters.limit)
      : null;

  return (
    <main className="mx-auto w-[min(1160px,90%)] py-12">
      <p className="text-sm font-bold text-primary">Catalogue gratuit</p>
      <h1 className="font-heading mt-1 text-3xl font-bold">Offres d’emploi</h1>
      <p className="mt-2 text-muted-foreground">
        Mise à jour quotidienne vers 11 h à Bamako
      </p>

      <JobListFilterTracker className="mt-8 rounded-[18px] border border-border bg-card p-4">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="q">Recherche</FieldLabel>
            <Input
              id="q"
              name="q"
              defaultValue={filters.q}
              placeholder="Métier, entreprise, compétence…"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="company">Entreprise</FieldLabel>
            <Input id="company" name="company" defaultValue={filters.company} />
          </Field>
          <Field>
            <FieldLabel htmlFor="location">Ville</FieldLabel>
            <Input id="location" name="location" defaultValue={filters.location} />
          </Field>
          <Field>
            <FieldLabel htmlFor="sort">Trier par</FieldLabel>
            <select
              id="sort"
              name="sort"
              defaultValue={filters.sort}
              className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
            >
              <option value="added_at">Date d’ajout</option>
              <option value="publish_at">Date de publication</option>
            </select>
          </Field>
          <button type="submit" className={cn("sm:col-span-2", buttonVariants())}>
            Filtrer
          </button>
        </FieldGroup>
      </JobListFilterTracker>

      {isError ? (
        <p className="mt-8 text-destructive">
          {error ?? "Erreur de chargement."}{" "}
          <a href={retryHref} className="underline">
            Réessayer
          </a>
        </p>
      ) : null}

      {!isError && items.length === 0 ? (
        <p className="mt-8 text-muted-foreground">Aucune offre pour ces filtres.</p>
      ) : null}

      {!isError && items.length > 0 ? (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {items.map((job) => (
            <li key={job.id}>
              <V2JobCardView job={job} />
            </li>
          ))}
        </ul>
      ) : null}

      {!isError && (prevHref || nextHref) ? (
        <div className="mt-8 flex gap-3">
          {prevHref ? (
            <a href={prevHref} className={buttonVariants({ variant: "outline" })}>
              Précédent
            </a>
          ) : null}
          {nextHref ? (
            <a href={nextHref} className={buttonVariants({ variant: "outline" })}>
              Suivant
            </a>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
