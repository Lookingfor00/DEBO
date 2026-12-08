import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { alertsMatchedJobsFixture } from "@/components/alerts/fixtures";
import { AlertsView } from "@/components/alerts/alerts-view";
import { listSectorOptions } from "@/lib/alerts/job-taxonomy";
import type { AlertFiltersDto } from "@/lib/api/types";

const noFilters: AlertFiltersDto = {
  keywords: [],
  experience_min: null,
  experience_max: null,
  sector_ids: [],
  subsector_ids: [],
};

const baseProps = {
  isActivated: true,
  msisdn: "22372148718",
  filters: noFilters,
  items: [],
  total: 0,
  isError: false,
  error: null,
};

describe("AlertsView", () => {
  it("gates with activate form when not activated", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        isActivated: false,
        msisdn: null,
      }),
    );
    expect(html).toContain("Alertes");
    expect(html).toContain('action="/api/alerts/activate"');
    expect(html).toContain('name="msisdn"');
    expect(html).toContain('name="code"');
    expect(html).not.toContain('action="/api/alerts/filters"');
    expect(html).not.toContain("Offres correspondantes");
    expect(html).not.toContain("Dernières offres");
  });

  it("shows latest offers without any tag and no 'Aucun filtre' state", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        items: alertsMatchedJobsFixture,
        total: 1,
      }),
    );
    expect(html).toContain("22372148718");
    expect(html).toContain('action="/api/alerts/filters"');
    expect(html).toContain("Dernières offres");
    expect(html).not.toContain("Offres correspondantes");
    expect(html).not.toContain("Aucun filtre");
    expect(html).not.toContain("Ajoutez des mots-clés");
    expect(html).toContain("Développeur React");
    expect(html).toContain('href="/jobs/job-1"');
    expect(html).toContain("Date d’ajout");
    expect(html).toContain("02/10/2026");
    expect(html).not.toContain("Publié le");
    expect(html).not.toContain('action="/api/alerts/activate"');
  });

  it("offers an add-tag control and keeps tags optional", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, { ...baseProps }),
    );
    expect(html).toContain("Ajouter un tag");
    expect(html).not.toMatch(/<input[^>]*name="keywords"[^>]*required/);
    expect(html).not.toMatch(/name="keywords"/);
  });

  it("stacks each saved tag as its own field and titles matches", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        filters: { ...noFilters, keywords: ["react", "bamako"] },
        items: alertsMatchedJobsFixture,
        total: 1,
      }),
    );
    expect(html.match(/name="keywords"/g)).toHaveLength(2);
    expect(html).toContain('value="react"');
    expect(html).toContain('value="bamako"');
    expect(html).toContain("Offres correspondantes");
    expect(html.indexOf("react")).toBeLessThan(html.indexOf("bamako"));
  });

  it("renders experience as min and max selects, not free text", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        filters: { ...noFilters, experience_min: 2, experience_max: 5 },
      }),
    );
    expect(html).toContain("Expérience minimale");
    expect(html).toContain("Expérience maximale");
    expect(html).toMatch(/<select[^>]*name="experience_min"/);
    expect(html).toMatch(/<select[^>]*name="experience_max"/);
    expect(html).toMatch(/<option value="2"[^>]*selected/);
    expect(html).toMatch(/<option value="5"[^>]*selected/);
    expect(html).toContain("Sans limite");
    expect(html).not.toMatch(/<input[^>]*name="experience/);
  });

  it("shows sector choices and only the sub-sectors of selected sectors", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        filters: {
          ...noFilters,
          sector_ids: ["sante"],
          subsector_ids: ["sante_medecine_generale"],
        },
        sectorOptions: listSectorOptions(),
      }),
    );
    expect(html).toContain("Secteurs d’activité");
    expect(html).toContain("Ajouter un secteur");
    expect(html).toMatch(/<input[^>]*name="sector_ids"[^>]*value="sante"/);
    expect(html).toMatch(
      /<input[^>]*name="subsector_ids"[^>]*value="sante_medecine_generale"/,
    );
    expect(html).toMatch(
      /<input[^>]*name="subsector_ids"[^>]*checked=""[^>]*value="sante_medecine_generale"/,
    );
    expect(html).toContain("Médecine générale");
    // Sub-sectors of unselected sectors are hidden.
    expect(html).not.toContain('value="it_dev_web"');
    expect(html).toContain("bientôt");
  });

  it("does not offer an already selected sector in the add select", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        filters: { ...noFilters, sector_ids: ["sante"] },
        sectorOptions: listSectorOptions(),
      }),
    );
    const addSelect = html.slice(html.indexOf('id="sector-add"'));
    expect(addSelect.slice(0, addSelect.indexOf("</select>"))).not.toContain(
      'value="sante"',
    );
  });

  it("shows the experience range error from the save redirect", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, {
        ...baseProps,
        filtersError: "experience_range_invalid",
      }),
    );
    expect(html).toContain("maximale doit être supérieure");
  });

  it("shows an empty state when there are no offers", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, { ...baseProps }),
    );
    expect(html).toContain("Aucune offre");
  });

  it("always offers push notifications (no keyword requirement)", () => {
    const html = renderToStaticMarkup(
      createElement(AlertsView, { ...baseProps }),
    );
    expect(html).toContain("Activer les notifications");
  });
});
