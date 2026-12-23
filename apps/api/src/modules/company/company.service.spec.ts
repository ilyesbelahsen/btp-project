import { NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CompanyService } from './company.service';

describe('CompanyService', () => {
  const company = {
    findUnique: jest.fn<Promise<unknown>, [Prisma.CompanyFindUniqueArgs]>(),
    update: jest.fn<Promise<unknown>, [Prisma.CompanyUpdateArgs]>(),
  };
  const service = new CompanyService({ company } as unknown as PrismaService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('scopes profile reads to the authenticated company id', async () => {
    company.findUnique.mockResolvedValue({ name: 'Entreprise Exemple' });

    await service.findProfile('company-1');

    expect(company.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'company-1' } }),
    );
  });

  it('trims profile fields and clears empty optional values', async () => {
    company.findUnique.mockResolvedValue({ id: 'company-1' });
    company.update.mockResolvedValue({ name: 'BTP Exemple', city: null });

    await service.updateProfile('company-1', {
      name: ' BTP Exemple ',
      city: '   ',
    });

    const updateArgs = company.update.mock.calls[0]?.[0];
    expect(updateArgs?.where).toEqual({ id: 'company-1' });
    expect(updateArgs?.data.name).toBe('BTP Exemple');
    expect(updateArgs?.data.city).toBeNull();
  });

  it('rejects profile changes when the company does not exist', async () => {
    company.findUnique.mockResolvedValue(null);

    await expect(
      service.updateProfile('company-missing', { name: 'BTP Exemple' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(company.update).not.toHaveBeenCalled();
  });
});
