import {
  getAllowedBackofficeOrigins,
  isAllowedBackofficeOrigin,
} from './backoffice-origin';

describe('back-office origins', () => {
  it('allows the localhost and loopback IP aliases in development', () => {
    expect(
      getAllowedBackofficeOrigins('http://localhost:3002', 'development'),
    ).toEqual(['http://localhost:3002', 'http://127.0.0.1:3002']);
    expect(
      isAllowedBackofficeOrigin(
        'http://127.0.0.1:3002',
        'http://localhost:3002',
        'development',
      ),
    ).toBe(true);
  });

  it('normalizes a trailing slash in configured origins', () => {
    expect(
      isAllowedBackofficeOrigin(
        'http://localhost:3002',
        'http://localhost:3002/',
        'production',
      ),
    ).toBe(true);
  });

  it('does not add the loopback alias in production', () => {
    expect(
      isAllowedBackofficeOrigin(
        'http://127.0.0.1:3002',
        'http://localhost:3002',
        'production',
      ),
    ).toBe(false);
  });
});
