# TB-026 — AI tagging at scrape + sector / experience matching (reserved)

| Field | Value |
|-------|--------|
| **Status** | `todo` |
| **Depends on** | TB-024, TB-025 |
| **S refs** | S1, S6, S12 |
| **Suggested PR title** | `feat(jobs): tag offers by sector with AI and filter alerts by tags` |
| **Repo** | `AI-scrapper` (worker + admin public jobs) + `DEBO` |

---

## Goal

Make sector, sub-sector and experience selections actually filter offers.

## Scope

Reserved, not started. To be shaped later.

## Context

Decision (2026-12-02): an AI will classify offers into the taxonomy sectors and extract `experience_years`; this is explicitly postponed. Scraper `payload.tags` from `item_tag_rules` already exists (SC-005).

## Change

Placeholder. Expected: AI classification at scrape into `payload.tags` / sector ids, `experience_years` extraction, public jobs `tags` and experience params, backfill of already scraped offers, DEBO alerts and push using them.

## Acceptance

To be defined when shaped.

---

## Definition of Done

- [ ] Change implemented as above
- [ ] Acceptance checks pass
- [ ] `00-INDEX.md` status updated for this ticket

## Out of scope

Everything in TB-024 and TB-025.
