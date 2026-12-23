function normalizeConfiguredOrigin(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Origine back-office invalide : ${value}`);
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(`Origine back-office invalide : ${value}`);
  }

  return url.origin;
}

function normalizeRequestOrigin(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export function getAllowedBackofficeOrigins(
  configuredOrigins = process.env.BACKOFFICE_ORIGIN,
  environment = process.env.NODE_ENV,
): string[] {
  const isProduction = environment === 'production';
  const values = (configuredOrigins ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const origins = new Set(
    (values.length || isProduction ? values : ['http://localhost:3002']).map(
      normalizeConfiguredOrigin,
    ),
  );

  if (!isProduction) {
    for (const origin of [...origins]) {
      const url = new URL(origin);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
        url.hostname =
          url.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
        origins.add(url.origin);
      }
    }
  }

  return [...origins];
}

export function isAllowedBackofficeOrigin(
  origin: string | undefined,
  configuredOrigins = process.env.BACKOFFICE_ORIGIN,
  environment = process.env.NODE_ENV,
): boolean {
  if (!origin) return true;

  const normalizedOrigin = normalizeRequestOrigin(origin);
  return (
    normalizedOrigin !== undefined &&
    getAllowedBackofficeOrigins(configuredOrigins, environment).includes(
      normalizedOrigin,
    )
  );
}
