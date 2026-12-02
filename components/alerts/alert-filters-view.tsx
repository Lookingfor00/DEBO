"use client";

import { useState } from "react";

import { SectorPickerView } from "@/components/alerts/sector-picker-view";
import { buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { addTag, removeTag } from "@/lib/alerts/alert-tags";
import {
  EXPERIENCE_YEARS_OPTIONS,
  formatExperienceYears,
  isExperienceRangeValid,
} from "@/lib/alerts/experience-options";
import type { SectorOption } from "@/lib/alerts/job-taxonomy";
import type { AlertFiltersDto } from "@/lib/api/types";

export type AlertFiltersViewProps = {
  initial: AlertFiltersDto;
  filtersError?: string | null;
  sectorOptions?: SectorOption[];
};

const FILTERS_ERROR_MESSAGES: Record<string, string> = {
  sector_invalid: "Secteur invalide.",
  subsector_invalid: "Sous-secteur invalide.",
  subsector_sector_mismatch:
    "Un sous-secteur doit appartenir à un secteur choisi.",
  too_many_selected: "Trop de secteurs ou de sous-secteurs sélectionnés.",
  experience_range_invalid:
    "L’expérience maximale doit être supérieure ou égale à l’expérience minimale.",
  experience_invalid: "Valeur d’expérience invalide.",
};

function toYears(value: string): number | null {
  return value === "" ? null : Number(value);
}

export function AlertFiltersView({
  initial,
  filtersError = null,
  sectorOptions = [],
}: AlertFiltersViewProps) {
  const [tags, setTags] = useState<string[]>(initial.keywords);
  const [draft, setDraft] = useState("");
  const [experienceMin, setExperienceMin] = useState(
    initial.experience_min === null ? "" : String(initial.experience_min),
  );
  const [experienceMax, setExperienceMax] = useState(
    initial.experience_max === null ? "" : String(initial.experience_max),
  );

  const isRangeValid = isExperienceRangeValid(
    toYears(experienceMin),
    toYears(experienceMax),
  );
  const serverError = filtersError
    ? (FILTERS_ERROR_MESSAGES[filtersError] ?? "Filtres invalides.")
    : null;
  const errorMessage = isRangeValid
    ? serverError
    : FILTERS_ERROR_MESSAGES.experience_range_invalid;

  function commitDraft() {
    if (draft.trim()) {
      setTags((current) => addTag(current, draft));
    }
    setDraft("");
  }

  return (
    <form
      method="post"
      action="/api/alerts/filters"
      className="mt-8 max-w-xl"
    >
      <FieldGroup className="gap-6">
        <Field>
          <FieldLabel htmlFor="tag-draft">Tags (optionnel)</FieldLabel>
          <p className="text-sm text-muted-foreground">
            Sans tag, vous voyez toutes les dernières offres. Avec plusieurs
            tags, une offre qui en contient un seul est affichée.
          </p>
          {tags.length > 0 ? (
            <ul className="grid gap-2" aria-label="Tags enregistrés">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5 text-sm"
                >
                  <span>{tag}</span>
                  <input type="hidden" name="keywords" value={tag} />
                  <button
                    type="button"
                    className="text-muted-foreground underline"
                    aria-label={`Retirer le tag ${tag}`}
                    onClick={() => setTags((current) => removeTag(current, tag))}
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex gap-2">
            <Input
              id="tag-draft"
              value={draft}
              maxLength={60}
              placeholder="ex. développeur, bamako"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitDraft();
                }
              }}
            />
            <button
              type="button"
              className={buttonVariants({ variant: "outline" })}
              onClick={commitDraft}
            >
              Ajouter un tag
            </button>
          </div>
          {draft.trim() ? (
            <input type="hidden" name="keywords" value={draft.trim()} />
          ) : null}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="experience_min">Expérience minimale</FieldLabel>
            <NativeSelect
              id="experience_min"
              name="experience_min"
              value={experienceMin}
              aria-invalid={!isRangeValid}
              onChange={(event) => setExperienceMin(event.target.value)}
            >
              <option value="">Sans limite</option>
              {EXPERIENCE_YEARS_OPTIONS.map((years) => (
                <option key={years} value={years}>
                  {formatExperienceYears(years)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="experience_max">Expérience maximale</FieldLabel>
            <NativeSelect
              id="experience_max"
              name="experience_max"
              value={experienceMax}
              aria-invalid={!isRangeValid}
              onChange={(event) => setExperienceMax(event.target.value)}
            >
              <option value="">Sans limite</option>
              {EXPERIENCE_YEARS_OPTIONS.map((years) => (
                <option key={years} value={years}>
                  {formatExperienceYears(years)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <SectorPickerView
          options={sectorOptions}
          initial={{
            sectorIds: initial.sector_ids,
            subsectorIds: initial.subsector_ids,
          }}
        />

        {errorMessage ? (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          className={buttonVariants()}
          disabled={!isRangeValid}
        >
          Enregistrer
        </button>
      </FieldGroup>
    </form>
  );
}
