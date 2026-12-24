import { NotFoundException } from '@nestjs/common';
import { TacheChantierService } from './tache-chantier.service';

describe('TacheChantierService', () => {
  function createService() {
    const prisma = {
      tacheChantier: {
        findUnique: jest.fn(),
        updateMany: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        deleteMany: jest.fn(),
      },
      facture: { findFirst: jest.fn() },
    };

    return {
      service: new TacheChantierService(prisma as never),
      prisma,
    };
  }

  it('scopes task updates to the current company and chantier', async () => {
    const { service, prisma } = createService();
    prisma.tacheChantier.findUnique.mockResolvedValue(null);

    await expect(
      service.update('task-from-other-company', 'chantier-a', 'company-a', {}),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.tacheChantier.findUnique).toHaveBeenCalledWith({
      where: {
        id: 'task-from-other-company',
        chantierId: 'chantier-a',
        companyId: 'company-a',
      },
    });
    expect(prisma.tacheChantier.updateMany).not.toHaveBeenCalled();
  });

  it('scopes task deletion to the current company and chantier', async () => {
    const { service, prisma } = createService();
    prisma.tacheChantier.findUnique.mockResolvedValue(null);

    await expect(
      service.remove('task-from-other-company', 'chantier-a', 'company-a'),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.tacheChantier.findUnique).toHaveBeenCalledWith({
      where: {
        id: 'task-from-other-company',
        chantierId: 'chantier-a',
        companyId: 'company-a',
      },
    });
    expect(prisma.tacheChantier.deleteMany).not.toHaveBeenCalled();
  });
});
