import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RequestSituationCorrectionDto } from './request-situation-correction.dto';

describe('RequestSituationCorrectionDto', () => {
  it('accepts a string correction reason', async () => {
    const dto = plainToInstance(RequestSituationCorrectionDto, {
      motif: 'Montant à vérifier',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects a non-string correction reason', async () => {
    const dto = plainToInstance(RequestSituationCorrectionDto, {
      motif: { reason: 'invalid' },
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('motif');
  });
});
