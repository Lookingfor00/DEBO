import {
  labelForSector,
  labelForSubsector,
} from "@/lib/alerts/job-taxonomy";
import type { PublicJobDto } from "@/lib/api/types";

export type JobDetailTagVm = {
  id: string;
  label: string;
};

export type JobDetailClassificationVm = {
  sectors: JobDetailTagVm[];
  subsectors: JobDetailTagVm[];
  skills: string[];
  experienceMin: number | null;
  experienceMax: number | null;
  educationLevel: string | null;
};

export type JobDetailVm = {
  id: string;
  title: string | null;
  company: string | null;
  location: string | null;
  publishAt: string | null;
  addedAt: string | null;
  sourceUrl: string | null;
  descriptionMd: string | null;
  classification: JobDetailClassificationVm | null;
};

function mapClassification(
  dto: PublicJobDto["classification"],
): JobDetailClassificationVm | null {
  if (!dto) {
    return null;
  }
  const sectors = dto.sector_ids.map((id) => ({
    id,
    label: labelForSector(id),
  }));
  const subsectors = dto.subsector_ids.map((id) => ({
    id,
    label: labelForSubsector(id),
  }));
  const skills = dto.skills.map((skill) => skill.trim()).filter(Boolean);
  const hasTags =
    sectors.length > 0 ||
    subsectors.length > 0 ||
    skills.length > 0 ||
    dto.experience_min != null ||
    dto.experience_max != null ||
    Boolean(dto.education_level?.trim());
  if (!hasTags) {
    return null;
  }
  return {
    sectors,
    subsectors,
    skills,
    experienceMin: dto.experience_min,
    experienceMax: dto.experience_max,
    educationLevel: dto.education_level?.trim() || null,
  };
}

export function mapJobDetail(dto: PublicJobDto): JobDetailVm {
  return {
    id: dto.id,
    title: dto.title,
    company: dto.company,
    location: dto.location,
    publishAt: dto.publish_at,
    addedAt: dto.added_at ?? null,
    sourceUrl: dto.source_url,
    descriptionMd: dto.description_md,
    classification: mapClassification(dto.classification),
  };
}
