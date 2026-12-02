"use client";

import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";
import {
  addSector,
  removeSector,
  toggleSubsector,
  type SectorSelection,
} from "@/lib/alerts/sector-selection";
import type { SectorOption } from "@/lib/alerts/job-taxonomy";

export type SectorPickerViewProps = {
  options: SectorOption[];
  initial: SectorSelection;
};

/**
 * Cascading choice: pick a sector, then tick its sub-sectors.
 * Stored only for now; sector filtering is not active yet (TB-026).
 */
export function SectorPickerView({ options, initial }: SectorPickerViewProps) {
  const [selection, setSelection] = useState<SectorSelection>(initial);
  const [pending, setPending] = useState("");

  if (options.length === 0) {
    return null;
  }

  const selectedSectors = selection.sectorIds
    .map((id) => options.find((option) => option.id === id))
    .filter((option): option is SectorOption => option !== undefined);
  const availableSectors = options.filter(
    (option) => !selection.sectorIds.includes(option.id),
  );

  return (
    <Field>
      <FieldLabel htmlFor="sector-add">Secteurs d’activité (optionnel)</FieldLabel>
      <p className="text-sm text-muted-foreground">
        Le filtrage par secteur sera bientôt disponible. Vos choix sont
        enregistrés dès maintenant.
      </p>

      {selectedSectors.length > 0 ? (
        <ul className="grid gap-3" aria-label="Secteurs choisis">
          {selectedSectors.map((sector) => (
            <li
              key={sector.id}
              className="rounded-lg border border-border p-3 text-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{sector.label}</span>
                <input type="hidden" name="sector_ids" value={sector.id} />
                <button
                  type="button"
                  className="text-muted-foreground underline"
                  aria-label={`Retirer le secteur ${sector.label}`}
                  onClick={() =>
                    setSelection((current) =>
                      removeSector(
                        current,
                        sector.id,
                        sector.subsectors.map((sub) => sub.id),
                      ),
                    )
                  }
                >
                  Retirer
                </button>
              </div>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {sector.subsectors.map((sub) => (
                  <li key={sub.id}>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="subsector_ids"
                        value={sub.id}
                        checked={selection.subsectorIds.includes(sub.id)}
                        onChange={() =>
                          setSelection((current) =>
                            toggleSubsector(current, sub.id),
                          )
                        }
                      />
                      <span>{sub.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex gap-2">
        <NativeSelect
          id="sector-add"
          value={pending}
          onChange={(event) => setPending(event.target.value)}
        >
          <option value="">Choisir un secteur…</option>
          {availableSectors.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
        <button
          type="button"
          className={buttonVariants({ variant: "outline" })}
          disabled={!pending}
          onClick={() => {
            setSelection((current) => addSector(current, pending));
            setPending("");
          }}
        >
          Ajouter un secteur
        </button>
      </div>
    </Field>
  );
}
