import type { PrismaService } from '../prisma/prisma.service';
import { FournisseurService } from './fournisseur.service';

describe('FournisseurService', () => {
  const findFirst = jest.fn();
  const findMany = jest.fn();
  const create = jest.fn();
  const service = new FournisseurService({
    fournisseur: { findFirst, findMany, create },
  } as unknown as PrismaService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists only the requested supplier type in the current company', async () => {
    findMany.mockResolvedValue([]);

    await service.findByType('company-1', 'MATERIAUX');

    expect(findMany).toHaveBeenCalledWith({
      where: { companyId: 'company-1', type: 'MATERIAUX' },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, type: true },
    });
  });

  it('creates a supplier under the authenticated company', async () => {
    create.mockResolvedValue({
      id: 'supplier-1',
      name: 'Matériaux Dupont',
      type: 'MATERIAUX',
    });

    await service.create('company-1', {
      name: ' Matériaux Dupont ',
      type: 'MATERIAUX',
    });

    expect(create).toHaveBeenCalledWith({
      data: {
        companyId: 'company-1',
        name: 'Matériaux Dupont',
        type: 'MATERIAUX',
      },
      select: { id: true, name: true, type: true },
    });
  });

  it('looks up supplier details in the authenticated company', async () => {
    const fournisseur = {
      id: 'supplier-1',
      name: 'Matériaux A',
      type: 'MATERIAUX',
    };
    findFirst.mockResolvedValue(fournisseur);

    await expect(
      service.findOne('supplier-1', 'company-1'),
    ).resolves.toEqual(fournisseur);
    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'supplier-1', companyId: 'company-1' },
      select: { id: true, name: true, type: true },
    });
  });
});
