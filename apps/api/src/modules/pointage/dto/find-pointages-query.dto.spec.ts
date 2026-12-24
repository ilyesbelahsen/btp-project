import { PointageStatus } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { FindPointagesQueryDto } from './find-pointages-query.dto';

describe('FindPointagesQueryDto', () => {
  it('accepts a known pointage status', async () => {
    const dto = plainToInstance(FindPointagesQueryDto, {
      status: PointageStatus.VALIDE,
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects unknown pointage statuses', async () => {
    const dto = plainToInstance(FindPointagesQueryDto, {
      status: 'UNKNOWN',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('status');
  });
});
