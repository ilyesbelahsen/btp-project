function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
  separator = ", ",
): string {
  if (!isRecord(error) || !isRecord(error.response)) return fallback;
  const { data } = error.response;
  if (!isRecord(data)) return fallback;

  const { message } = data;
  if (typeof message === "string") return message;
  if (!Array.isArray(message)) return fallback;

  const messages = message.filter(
    (entry: unknown): entry is string => typeof entry === "string",
  );
  return messages.length === message.length
    ? messages.join(separator)
    : fallback;
}
