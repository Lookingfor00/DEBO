# TB-025 — Alerts: sector and sub-sector selection (storage only)

| Field | Value |
|-------|--------|
| **Status** | `todo` |
| **Depends on** | TB-024 |
| **S refs** | S0, S4, S10, S12 |
| **Suggested PR title** | `feat(jobboard): choose job sectors and sub-sectors on alerts` |
| **Repo** | `DEBO` (`update-next`) |

---

## Goal

Let an activated visitor choose job sectors and sub-sectors on `/alerts` from the shared taxonomy.

## Scope

Typed taxonomy module, server-side id validation, cascading selection UI, persistence via the TB-024 filters API. **No filtering by sector yet**: the UI says it will be active soon.

## Context

Source list: [`../../alerts/job-categories-taxonomy-v0.json`](../../alerts/job-categories-taxonomy-v0.json) (28 sectors, 205 sub-sectors). Matching is deferred to TB-026 (AI tagging).

## Change

1. `lib/alerts/job-taxonomy.ts`: `listSectors()`, `listSubsectors(sectorId)`, `isValidSector`, `isValidSubsector`, selection validation.
2. `/api/alerts/filters` rejects unknown ids and sub-sectors that do not belong to a selected sector.
3. Cascading selector in the alerts filters form with a selection cap; notice that sector filtering is coming.
4. Persist `sector_ids` and `subsector_ids` (columns from TB-024 SQL).

## Acceptance

- Choosing a sector reveals only its sub-sectors; selections persist after save and reload.
- Unknown ids are rejected by the API.
- Job list results are not changed by sector selection.

---

## Definition of Done

- [ ] Change implemented as above
- [ ] Acceptance checks pass
- [ ] `00-INDEX.md` status updated for this ticket

## Out of scope

Sector matching or tagging, experience extraction, per-sector push rules.
