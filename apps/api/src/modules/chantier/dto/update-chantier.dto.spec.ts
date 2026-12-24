import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateChantierDto } from './update-chantier.dto';

describe('UpdateChantierDto', () => {
  it('rejects null as a chantier start date', async () => {
    const dto = plainToInstance(UpdateChantierDto, { startDate: null });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('startDate');
  });

  it('allows clearing the optional end date', async () => {
    const dto = plainToInstance(UpdateChantierDto, { endDate: null });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
