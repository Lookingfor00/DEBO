# TB-024 — Alerts: optional stacked tags, experience range, push without filter

| Field | Value |
|-------|--------|
| **Status** | `done` |
| **Commit** | `6ee600a` (DEBO `update-next`, with TB-025) |
| **Depends on** | TB-021, TB-023, LB-006 |
| **S refs** | S0, S1, S4, S6, S10, S12 |
| **Suggested PR title** | `feat(jobboard): optional stacked alert tags, experience range, push without filter` |
| **Repo** | `DEBO` (`update-next`) + `AI-scrapper` (admin public jobs OR search) |

---

## Goal

Make `/alerts` filters usable without any tag: tags are optional, each added tag stacks below the previous ones (OR semantics), “nombre d’expérience” becomes a min and max select, and Web Push works even when no filter is set.

## Scope

Filter model + storage + `/alerts` UI + list loading + push dispatch. Sector / sub-sector choice is TB-025. Sector and experience **matching** are out of scope (TB-026).

## Context

- Today `jobboard.alert_filters.keywords` is a single text and the whole string is matched as one phrase. Empty keywords hide the list and block push (`keywords_required`).
- Decisions (2026-12-02): no tag → show latest catalogue offers (sorted by `publish_at` desc, 20 per page); several tags → **OR**; no filter → push for all new offers, capped per dispatch.
- Product SQL stays in `DEBO/docs/sql/` on schema `jobboard` (instance `ai-scrapper`), never under `AI-scrapper/worker/sql/`.

## Change

1. SQL `012_jobboard_alert_filters_v2.sql`: `keywords_list text[]`, `experience_min int`, `experience_max int`, `sector_ids text[]`, `subsector_ids text[]` on `jobboard.alert_filters`; migrate old `keywords` text into the list; check `experience_max >= experience_min`.
2. Pure mapper to normalise tags (trim, case-insensitive dedupe, max length and count) and validate the experience range; legacy string → list.
3. `alert-filters` API + `/api/alerts/filters` accept and return `{ keywords: string[], experience_min, experience_max, sector_ids, subsector_ids }`.
4. Multi-term OR search: admin `listPublicJobs` accepts several `q` terms; DEBO `listJobs` accepts `terms`.
5. `loadAlertsPage`: no tag → latest offers (no empty “Aucun filtre” state).
6. `/alerts` view: “Ajouter un tag” stacks chips (removable); two selects “Expérience minimale” / “Expérience maximale” (no free text); title “Dernières offres” when no tag.
7. Push: remove `keywords_required`; subscriptions without keywords stay eligible; dispatch uses OR terms; cap notifications per subscriber per dispatch and group the rest; `push_sent` dedupe unchanged. Update TB-023 note.

## Acceptance

- With zero tags, `/alerts` lists the latest offers and push can be enabled.
- Two “ajouter un tag” clicks leave two stacked tags; several tags match with OR.
- Experience is two selects (min, max); max below min is rejected.
- No `service_role` / scrape secret in `NEXT_PUBLIC_*`; client never passes scraper `project`.

---

## Definition of Done

- [x] Change implemented as above
- [x] Acceptance checks pass (automated: map/load/push tests green). Pending manual check on `/alerts`: zero tags, two stacked tags, experience max below min blocked
- [x] `00-INDEX.md` status updated for this ticket
- [x] SQL 012 applied on `ai-scrapper` (columns verified in production)

## Out of scope

Sector / experience matching, AI tagging, `tags` query param, re-tag of old offers, WhatsApp, admin blast UI.
