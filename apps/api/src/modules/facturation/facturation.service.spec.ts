import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { FacturationService } from './facturation.service';

type ReturnInvoiceCreateArgs = {
  data: {
    chantierId: string;
    companyId: string;
    createdById: string;
    type: 'RETOUR_GARANTIE';
    numero: string | null;
    statut: 'ETABLIE' | 'ENCAISSEE';
    dateEmission: Date;
    montantHT: number;
    tauxTva: number;
    montantTva: number;
    montantTTC: number;
    retenueGarantie: number;
    montantNetAPayer: number;
    montantEncaisse: number;
    dateDernierEncaissement: Date | null;
  };
};

type EncaissementCreateArgs = {
  data: {
    factureId: string;
    companyId: string;
    montant: number;
    date: Date;
  };
};

describe('FacturationService', () => {
  function createService() {
    const chantier = { findFirst: jest.fn() };
    const situation = {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
    };
    const situationLigne = { deleteMany: jest.fn() };
    const tacheChantier = { findMany: jest.fn() };
    const facture = {
      findUnique: jest.fn(),
    };
    const transactionFacture = {
      create: jest.fn((args: ReturnInvoiceCreateArgs) => {
        void args;
        return Promise.resolve({ id: 'facture-retour-1' });
      }),
      findUniqueOrThrow: jest.fn(),
    };
    const transactionEncaissement = {
      create: jest.fn((args: EncaissementCreateArgs) => {
        void args;
        return Promise.resolve({ id: 'encaissement-1' });
      }),
    };
    const prisma = {
      chantier,
      situation,
      situationLigne,
      tacheChantier,
      facture,
      $transaction: jest.fn((callback: (transaction: unknown) => unknown) =>
        callback({
          facture: transactionFacture,
          encaissement: transactionEncaissement,
        }),
      ),
    } as unknown as PrismaService;
    return {
      service: new FacturationService(prisma),
      chantier,
      situation,
      tacheChantier,
      facture,
      transactionFacture,
      transactionEncaissement,
    };
  }

  it('rejects situation progress above the chantier retention ceiling', async () => {
    const { service, chantier, situation, tacheChantier, facture } =
      createService();
    chantier.findFirst
      .mockResolvedValueOnce({ id: 'chantier-1' })
      .mockResolvedValueOnce({
        retenueGarantieActive: true,
        tauxRetenueGarantie: 5,
      });
    facture.findUnique.mockResolvedValue(null);
    situation.findFirst.mockResolvedValue(null);
    tacheChantier.findMany.mockResolvedValue([
      { id: 'task-1', libelle: 'Gros œuvre', prixVenduHT: 1000 },
    ]);
    situation.findMany.mockResolvedValue([]);

    await expect(
      service.create('chantier-1', 'company-1', 'user-1', 'PATRON', {
        periode: '2026-10',
        lignes: [{ tacheId: 'task-1', avancementCumule: 96 }],
      }),
    ).rejects.toThrow(BadRequestException);
    expect(situation.create).not.toHaveBeenCalled();
  });

  it('creates a distinct return invoice and records a supplied collection date', async () => {
    const {
      service,
      chantier,
      situation,
      facture,
      transactionFacture,
      transactionEncaissement,
    } = createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
      taches: [{ id: 'task-1', libelle: 'Gros œuvre' }],
      factureRetourGarantie: null,
    });
    situation.findMany.mockResolvedValue([
      {
        lignes: [{ tacheId: 'task-1', avancementCumule: 95 }],
      },
    ]);
    transactionFacture.create.mockResolvedValue({ id: 'facture-retour-1' });
    transactionFacture.findUniqueOrThrow.mockResolvedValue({
      id: 'facture-retour-1',
    });

    await service.createFactureRetourGarantie(
      'chantier-1',
      'company-1',
      'user-1',
      {
        dateEmission: '2026-11-01T12:00:00.000Z',
        dateEncaissement: '2026-11-10T12:00:00.000Z',
      },
    );

    const invoiceData = transactionFacture.create.mock.calls[0]?.[0].data;
    expect(invoiceData).toMatchObject({
      type: 'RETOUR_GARANTIE',
      chantierId: 'chantier-1',
      statut: 'ENCAISSEE',
      montantHT: 5,
      montantEncaisse: 5,
      createdById: 'user-1',
    });
    const collectionData =
      transactionEncaissement.create.mock.calls[0]?.[0].data;
    expect(collectionData).toEqual({
      factureId: 'facture-retour-1',
      companyId: 'company-1',
      montant: 5,
      date: new Date('2026-11-10T12:00:00.000Z'),
    });
    expect(facture.findUnique).not.toHaveBeenCalled();
  });

  it('does not establish the return invoice before every task reaches the ceiling', async () => {
    const { service, chantier, situation, transactionFacture } =
      createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
      taches: [{ id: 'task-1', libelle: 'Gros œuvre' }],
      factureRetourGarantie: null,
    });
    situation.findMany.mockResolvedValue([
      {
        lignes: [{ tacheId: 'task-1', avancementCumule: 94 }],
      },
    ]);

    await expect(
      service.createFactureRetourGarantie(
        'chantier-1',
        'company-1',
        'user-1',
        {},
      ),
    ).rejects.toThrow(BadRequestException);
    expect(transactionFacture.create).not.toHaveBeenCalled();
  });

  it('leaves the return invoice established when no collection date is supplied', async () => {
    const {
      service,
      chantier,
      situation,
      transactionFacture,
      transactionEncaissement,
    } = createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
      taches: [{ id: 'task-1', libelle: 'Gros œuvre' }],
      factureRetourGarantie: null,
    });
    situation.findMany.mockResolvedValue([
      {
        lignes: [{ tacheId: 'task-1', avancementCumule: 95 }],
      },
    ]);
    transactionFacture.findUniqueOrThrow.mockResolvedValue({
      id: 'facture-retour-1',
    });

    await service.createFactureRetourGarantie(
      'chantier-1',
      'company-1',
      'user-1',
      {},
    );

    const invoiceData = transactionFacture.create.mock.calls[0]?.[0].data;
    expect(invoiceData.statut).toBe('ETABLIE');
    expect(invoiceData.montantEncaisse).toBe(0);
    expect(transactionEncaissement.create).not.toHaveBeenCalled();
  });
});
