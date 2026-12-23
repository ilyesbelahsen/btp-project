import { z } from 'zod';

const ApiErrorSchema = z.object({
  message: z.union([z.string(), z.array(z.string())]).optional(),
});

const apiBaseUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ??
  'http://localhost:3000/api';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  signal?: AbortSignal;
};

export async function apiRequest(
  path: string,
  options: RequestOptions = {},
): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    signal: options.signal,
    headers: {
      'X-BTP-Backoffice': '1',
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
  });

  const responseText = await response.text();
  const responseBody: unknown = responseText
    ? JSON.parse(responseText)
    : undefined;

  if (!response.ok) {
    const parsedError = ApiErrorSchema.safeParse(responseBody);
    const rawMessage = parsedError.success
      ? parsedError.data.message
      : undefined;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage ?? 'Une erreur est survenue. Réessayez.';
    throw new ApiError(message, response.status);
  }

  return responseBody;
}
