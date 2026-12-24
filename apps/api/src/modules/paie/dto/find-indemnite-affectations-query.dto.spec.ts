import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { FindIndemniteAffectationsQueryDto } from './find-indemnite-affectations-query.dto';

describe('FindIndemniteAffectationsQueryDto', () => {
  it('accepts an optional UUID user filter', async () => {
    const dto = plainToInstance(FindIndemniteAffectationsQueryDto, {
      userId: '00000000-0000-4000-8000-000000000001',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects malformed user identifiers', async () => {
    const dto = plainToInstance(FindIndemniteAffectationsQueryDto, {
      userId: 'not-a-uuid',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('userId');
  });
});
