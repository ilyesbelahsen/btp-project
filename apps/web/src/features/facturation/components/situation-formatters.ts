import { isAxiosError } from "axios";

export function formatEuro(amount: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("fr-FR").format(date);
}

export function formatMonth(period: string) {
  const [year, month] = period.slice(0, 7).split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

export function currentPeriod() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftPeriod(period: string, offset: number) {
  const [year, month] = period.split("-").map(Number);
  const shiftedDate = new Date(year, month - 1 + offset, 1);
  return `${shiftedDate.getFullYear()}-${String(
    shiftedDate.getMonth() + 1,
  ).padStart(2, "0")}`;
}

export function localDateInputValue() {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

export function dateInputToIso(value: string) {
  return new Date(`${value}T12:00:00`).toISOString();
}

export function getFacturationErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return error instanceof Error
    ? error.message
    : "Une erreur inattendue est survenue.";
}
