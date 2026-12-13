import Markdown from "react-markdown";

import { JobViewTracker } from "@/components/analytics/job-view-tracker";
import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { FavoriteToggleView } from "@/components/jobs/favorite-toggle-view";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatExperienceYears } from "@/lib/alerts/experience-options";
import type {
  JobDetailClassificationVm,
  JobDetailVm,
} from "@/lib/mappers/map-job-detail";
import { withPrefix } from "@/lib/site-paths";

export type JobDetailViewProps = {
  job: JobDetailVm;
  isAuthenticated?: boolean;
  isSaved?: boolean;
  basePath?: string;
};

function formatExperienceRange(
  min: number | null,
  max: number | null,
): string | null {
  if (min == null && max == null) {
    return null;
  }
  if (min != null && max != null) {
    if (min === max) {
      return formatExperienceYears(min);
    }
    return `${formatExperienceYears(min)} – ${formatExperienceYears(max)}`;
  }
  if (min != null) {
    return `À partir de ${formatExperienceYears(min)}`;
  }
  return `Jusqu’à ${formatExperienceYears(max!)}`;
}

function ClassificationTags({
  classification,
}: {
  classification: JobDetailClassificationVm;
}) {
  const experience = formatExperienceRange(
    classification.experienceMin,
    classification.experienceMax,
  );
  return (
    <section className="mb-8" aria-labelledby="job-tags-heading">
      <h2 id="job-tags-heading" className="font-heading text-lg font-medium">
        Tags
      </h2>
      {classification.sectors.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-muted-foreground">Secteurs</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {classification.sectors.map((sector) => (
              <li key={sector.id}>
                <Badge variant="secondary">{sector.label}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {classification.subsectors.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-muted-foreground">Sous-secteurs</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {classification.subsectors.map((subsector) => (
              <li key={subsector.id}>
                <Badge variant="outline">{subsector.label}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {classification.skills.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-muted-foreground">Compétences</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {classification.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="outline">{skill}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {experience || classification.educationLevel ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {experience ? <Badge variant="outline">{experience}</Badge> : null}
          {classification.educationLevel ? (
            <Badge variant="outline">{classification.educationLevel}</Badge>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export function JobDetailView({
  job,
  isAuthenticated = false,
  isSaved = false,
  basePath = "",
}: JobDetailViewProps) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <JobViewTracker itemId={job.id} />
      <p>
        <TrackedAnchor
          href={withPrefix(basePath, "/jobs")}
          ctaId="job_detail_back"
          location="job_detail"
          className={buttonVariants({ variant: "link" })}
        >
          Retour à la liste
        </TrackedAnchor>
      </p>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">
            {job.title ?? "Sans titre"}
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            {job.company ? (
              <Badge variant="secondary">{job.company}</Badge>
            ) : null}
            {job.location ? (
              <Badge variant="outline">{job.location}</Badge>
            ) : null}
            {job.publishAt ? (
              <Badge variant="outline">{job.publishAt}</Badge>
            ) : null}
          </div>
          <FavoriteToggleView
            itemId={job.id}
            isAuthenticated={isAuthenticated}
            isSaved={isSaved}
          />
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          {job.sourceUrl ? (
            <p className="mb-6 text-sm">
              <TrackedAnchor
                href={job.sourceUrl}
                ctaId="job_source"
                location="job_detail"
                outbound
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Offre d’origine
              </TrackedAnchor>
            </p>
          ) : null}
          {job.classification ? (
            <ClassificationTags classification={job.classification} />
          ) : null}
          {job.descriptionMd ? (
            <article className="prose max-w-none text-foreground">
              <Markdown>{job.descriptionMd}</Markdown>
            </article>
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
