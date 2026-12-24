export type ReportingPreset =
  | "semaine"
  | "mois"
  | "annee"
  | "personnalisee";

export type ReportingFilters = {
  preset: ReportingPreset;
  dateFrom: string;
  dateTo: string;
  chantierId: string;
};

export type ReportingSearchParams = {
  retour?: string | string[];
  preset?: string | string[];
  dateFrom?: string | string[];
  dateTo?: string | string[];
  chantierId?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isReportingPreset(value: string | undefined): value is ReportingPreset {
  return (
    value === "semaine" ||
    value === "mois" ||
    value === "annee" ||
    value === "personnalisee"
  );
}

function isDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

export function parseReportingFilters(
  params: ReportingSearchParams,
): ReportingFilters | undefined {
  const preset = firstValue(params.preset);
  const dateFrom = firstValue(params.dateFrom);
  const dateTo = firstValue(params.dateTo);
  const chantierId = firstValue(params.chantierId) ?? "all";

  if (
    !isReportingPreset(preset) ||
    !isDate(dateFrom) ||
    !isDate(dateTo) ||
    dateFrom > dateTo ||
    chantierId.length > 128
  ) {
    return undefined;
  }

  return { preset, dateFrom, dateTo, chantierId };
}

export function createReportingReturnQuery(filters: ReportingFilters) {
  return new URLSearchParams({
    retour: "reporting",
    ...filters,
  }).toString();
}

export function getReportingReturnHref(
  params: ReportingSearchParams,
): string | null {
  if (firstValue(params.retour) !== "reporting") return null;

  const filters = parseReportingFilters(params);
  if (!filters) return "/dashboard/reporting";

  return `/dashboard/reporting?${new URLSearchParams(filters).toString()}`;
}
