import { NextResponse } from "next/server";

import { putAlertFilters } from "@/lib/api/alert-filters";
import { validateSectorSelection } from "@/lib/alerts/job-taxonomy";
import { getAlertsSession } from "@/lib/alerts/session";
import { normalizeAlertFiltersInput } from "@/lib/mappers/map-alert-filters";

function unauthorized() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

function isFormPost(request: Request): boolean {
  const type = request.headers.get("content-type") ?? "";
  return (
    type.includes("application/x-www-form-urlencoded") ||
    type.includes("multipart/form-data")
  );
}

function bodyFromForm(form: FormData): Record<string, unknown> {
  // `phone_activation_id` is intentionally never read: identity comes from the session.
  return {
    keywords: form.getAll("keywords").map(String),
    experience_min: form.get("experience_min") ?? "",
    experience_max: form.get("experience_max") ?? "",
    sector_ids: form.getAll("sector_ids").map(String),
    subsector_ids: form.getAll("subsector_ids").map(String),
  };
}

async function saveFilters(
  phoneActivationId: string,
  body: Record<string, unknown>,
  onError: (code: string) => Response,
  onSaved: (filters: Awaited<ReturnType<typeof putAlertFilters>>) => Response,
): Promise<Response> {
  const parsed = normalizeAlertFiltersInput(body);
  if (!parsed.ok) {
    return onError(parsed.error);
  }
  const selection = validateSectorSelection(
    parsed.value.sector_ids,
    parsed.value.subsector_ids,
  );
  if (!selection.ok) {
    return onError(selection.error);
  }
  const filters = await putAlertFilters(phoneActivationId, parsed.value);
  return onSaved(filters);
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => ({}));
  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

const jsonError = (code: string) =>
  NextResponse.json({ error: code }, { status: 400 });

export async function PUT(request: Request) {
  const session = await getAlertsSession();
  if (!session) {
    return unauthorized();
  }
  return saveFilters(
    session.phoneActivationId,
    await readJsonBody(request),
    jsonError,
    (filters) => NextResponse.json(filters),
  );
}

export async function POST(request: Request) {
  const session = await getAlertsSession();
  if (!session) {
    if (isFormPost(request)) {
      return NextResponse.redirect(new URL("/alerts", request.url), 303);
    }
    return unauthorized();
  }

  if (isFormPost(request)) {
    return saveFilters(
      session.phoneActivationId,
      bodyFromForm(await request.formData()),
      (code) =>
        NextResponse.redirect(
          new URL(`/alerts?filters_error=${encodeURIComponent(code)}`, request.url),
          303,
        ),
      () => NextResponse.redirect(new URL("/alerts?saved=1", request.url), 303),
    );
  }

  return saveFilters(
    session.phoneActivationId,
    await readJsonBody(request),
    jsonError,
    (filters) => NextResponse.json(filters),
  );
}
