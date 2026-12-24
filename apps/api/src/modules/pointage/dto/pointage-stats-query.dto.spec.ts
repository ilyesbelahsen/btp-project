import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PointageStatsQueryDto } from './pointage-stats-query.dto';

describe('PointageStatsQueryDto', () => {
  it('accepts valid calendar months and an omitted month', async () => {
    for (const input of [{ mois: '2026-01' }, { mois: '2026-12' }, {}]) {
      const dto = plainToInstance(PointageStatsQueryDto, input);

      await expect(validate(dto)).resolves.toHaveLength(0);
    }
  });

  it('rejects malformed or out-of-range months', async () => {
    for (const mois of ['2026-00', '2026-13', '2026-1']) {
      const dto = plainToInstance(PointageStatsQueryDto, { mois });

      const errors = await validate(dto);

      expect(errors.map(({ property }) => property)).toContain('mois');
    }
  });
});
