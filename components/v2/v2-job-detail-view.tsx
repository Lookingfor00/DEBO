import Markdown from "react-markdown";

import { JobViewTracker } from "@/components/analytics/job-view-tracker";
import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { FavoriteToggleView } from "@/components/jobs/favorite-toggle-view";
import { buttonVariants } from "@/components/ui/button";
import { formatExperienceYears } from "@/lib/alerts/experience-options";
import { formatJobDay } from "@/lib/format-job-day";
import type { JobDetailVm } from "@/lib/mappers/map-job-detail";
import { cn } from "@/lib/utils";

export type V2JobDetailViewProps = {
  job: JobDetailVm;
  isAuthenticated?: boolean;
  isSaved?: boolean;
};

function experienceLabel(min: number | null, max: number | null): string | null {
  if (min == null && max == null) {
    return null;
  }
  if (min != null && max != null) {
    return min === max
      ? formatExperienceYears(min)
      : `${formatExperienceYears(min)} – ${formatExperienceYears(max)}`;
  }
  if (min != null) {
    return `À partir de ${formatExperienceYears(min)}`;
  }
  return `Jusqu’à ${formatExperienceYears(max!)}`;
}

export function V2JobDetailView({
  job,
  isAuthenticated = false,
  isSaved = false,
}: V2JobDetailViewProps) {
  const classification = job.classification;
  const exp = classification
    ? experienceLabel(classification.experienceMin, classification.experienceMax)
    : null;

  return (
    <main className="mx-auto w-[min(1160px,90%)] py-12">
      <JobViewTracker itemId={job.id} />
      <TrackedAnchor
        href="/jobs"
        ctaId="job_detail_back"
        location="job_detail"
        className="font-bold"
      >
        ← Retour aux offres
      </TrackedAnchor>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <article className="rounded-[18px] border border-border bg-card p-6">
          <p className="font-bold">{job.company ?? "Entreprise"}</p>
          <h1 className="font-heading mt-2 text-3xl font-bold">
            {job.title ?? "Sans titre"}
          </h1>
          <p className="mt-2 text-muted-foreground">{job.location ?? "Mali"}</p>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
            <b>Ajoutée sur Debo le {formatJobDay(job.addedAt)}</b>
            <small>Publiée le {formatJobDay(job.publishAt)}</small>
          </div>
          <div className="mt-4">
            <FavoriteToggleView
              itemId={job.id}
              isAuthenticated={isAuthenticated}
              isSaved={isSaved}
            />
          </div>
          {classification ? (
            <section className="mt-8">
              <h2 className="font-heading text-xl font-bold">Profil recherché</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {classification.sectors.map((s) => (
                  <span
                    key={s.id}
                    className="rounded-full bg-[#e7f4ef] px-3 py-1 text-sm font-bold text-primary"
                  >
                    {s.label}
                  </span>
                ))}
                {exp ? (
                  <span className="rounded-full border border-border px-3 py-1 text-sm">
                    {exp}
                  </span>
                ) : null}
              </div>
              {classification.skills.length > 0 ? (
                <>
                  <p className="mt-4 font-bold">Compétences</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {classification.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-border px-3 py-1 text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              ) : null}
              <p className="mt-3 text-sm text-muted-foreground">
                Éléments repérés par l’IA. Vérifiez les critères dans l’annonce
                d’origine.
              </p>
            </section>
          ) : null}
          {job.descriptionMd ? (
            <article className="prose mt-8 max-w-none">
              <Markdown>{job.descriptionMd}</Markdown>
            </article>
          ) : null}
        </article>
        <aside className="h-fit rounded-[18px] border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-bold">Comment postuler ?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Consultez la date limite et les pièces à fournir sur le site
            d’origine.
          </p>
          {job.sourceUrl ? (
            <TrackedAnchor
              href={job.sourceUrl}
              ctaId="job_source"
              location="job_detail"
              outbound
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), "mt-4 w-full")}
            >
              Offre d’origine
            </TrackedAnchor>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
