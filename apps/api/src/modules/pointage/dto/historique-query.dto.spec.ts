import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { HistoriqueQueryDto } from './historique-query.dto';

describe('HistoriqueQueryDto', () => {
  it.each(['2026-00', '2026-13'])('rejects invalid month %s', async (mois) => {
    const dto = plainToInstance(HistoriqueQueryDto, { mois });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('mois');
  });

  it('limits page size to 100 results', async () => {
    const dto = plainToInstance(HistoriqueQueryDto, { limit: '101' });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('limit');
  });
});
