import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { formatJobDay } from "@/lib/format-job-day";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";

export function V2JobCardView({ job }: { job: JobListItemVm }) {
  return (
    <article className="flex flex-col gap-3 rounded-[18px] border border-border bg-card p-5 shadow-sm">
      <p className="text-sm font-bold">{job.company ?? "Entreprise"}</p>
      <h3 className="font-heading text-lg font-bold">
        <TrackedAnchor
          href={job.href}
          ctaId="job_list_item"
          location="job_list"
          eventName="job_click"
          itemId={job.id}
          className="hover:underline"
        >
          {job.title ?? "Sans titre"}
        </TrackedAnchor>
      </h3>
      <p className="text-sm text-muted-foreground">
        {job.location ?? "Mali"}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-sm">
        <b>Ajoutée le {formatJobDay(job.addedAt)}</b>
        <small className="text-muted-foreground">
          Publiée le {formatJobDay(job.publishAt)}
        </small>
      </div>
    </article>
  );
}
