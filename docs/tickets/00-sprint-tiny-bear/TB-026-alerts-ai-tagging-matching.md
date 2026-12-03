# TB-026 — AI classification of offers (umbrella)

| Field | Value |
|-------|--------|
| **Status** | `done` |
| **Depends on** | TB-024, TB-025 |
| **S refs** | S1, S6, S12 |
| **Suggested PR title** | `docs(tickets): AI classification umbrella (TB-026)` |
| **Repo** | `AI-scrapper` (worker + admin public jobs) + `DEBO` |

---

## Goal

Classify every scraped `jobs` offer with an AI (sector, sub-sector, skills as tags, experience min / max, required diploma and certificate), keep track of which offers are classified, retry failures, and release Web Push only once an offer is classified or has used its 3 attempts.

## Scope

This ticket is the **umbrella**: it freezes the product decisions and points to the engine slices. The work is done in the AI-scrapper sprint [`06-sprint-class-bear`](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/00-INDEX.md), one ticket per PR:

| Slice | Content |
|-------|---------|
| [CL-001](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/CL-001-item-classifications-sql.md) | Table `item_classifications` |
| [CL-002](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/CL-002-retry-state-machine.md) | Retry state machine (pure) |
| [CL-003](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/CL-003-llm-classifier.md) | LLM classifier, taxonomy validation |
| [CL-004](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/CL-004-worker-classification-pass.md) | Worker pass, timer, retries |
| [CL-005](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/CL-005-push-gating.md) | Push gating (admin API + worker trigger + DEBO dispatch) |

## Context

Frozen decisions (2026-12-02), full table in [`context.md`](../../../../AI-scrapper/docs/tickets/06-sprint-class-bear/context.md):

- Classification runs **after** the upsert, in a separate pass; scraping and classification stay independent.
- Output: sector + sub-sector (taxonomy [`job-categories-taxonomy-v0.json`](../../alerts/job-categories-taxonomy-v0.json)), experience min / max, **all** skills as tags, required diploma / certificate.
- 3 attempts: right after the scrape, then +2 h, then +4 h; after the third failure the offer is pushed anyway. No end-of-day cutoff.
- Results go to a separate table (`item_classifications`), never `payload` (a re-scrape rewrites `payload`).
- Accepted automatically, no human review. `/jobs` and `/alerts` show offers immediately; only push waits.
- Unclassified offers stay queryable so a later batch retry is possible.

Impact on DEBO is small: the push dispatch asks the public jobs API for push-ready offers only (CL-005). Matching alerts on sector, skills or experience is **not** part of this ticket (see backlog in the sprint folder).

## Change

None in this ticket itself; see the slices above. DEBO touches are limited to CL-005 (`listJobs` `pushReady`, `runPushDispatch`).

## Acceptance

- CL-001 to CL-005 are `done` in the sprint index.
- An unclassified offer is visible on `/jobs` and `/alerts` but not pushed; it is pushed after classification or after the third failed attempt.

---

## Definition of Done

- [x] CL-001 to CL-005 done and deployed (admin, worker, DEBO deployed; 26 offers classified in production)
- [x] `00-INDEX.md` status updated for this ticket

## Out of scope

Everything in TB-024 and TB-025. Alert matching on sector / skills / experience, the « Cet offre est mal classifiée » button, the classify / retry button and backfill (sprint backlog).
