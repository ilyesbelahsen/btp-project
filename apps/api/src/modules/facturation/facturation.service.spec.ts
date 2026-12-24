import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { FacturationService } from './facturation.service';

type ReturnInvoiceCreateArgs = {
  data: {
    chantierId: string;
    companyId: string;
    createdById: string;
    type: 'RETOUR_GARANTIE';
    numero: string | null;
    statut: 'ENVOYEE';
    dateEmission: Date;
    dateEnvoi: Date;
    montantHT: number;
    tauxTva: number;
    montantTva: number;
    montantTTC: number;
    retenueGarantie: number;
    montantNetAPayer: number;
    montantEncaisse: number;
    dateDernierEncaissement: null;
  };
};

type SituationInvoiceCreateArgs = {
  data: {
    situationId: string;
    companyId: string;
    numero: string;
    statut: 'ETABLIE';
    dateEmission: Date;
    dateEcheance: null;
    montantHT: number;
    tauxTva: 0;
    montantTva: 0;
    montantTTC: number;
    retenueGarantie: 0;
    montantNetAPayer: number;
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
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 100 }],
    });
    const situation = {
      findFirst: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn(),
    };
    const situationLigne = { deleteMany: jest.fn() };
    const tacheChantier = { findMany: jest.fn() };
    const facture = {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findFirstOrThrow: jest.fn(),
      updateMany: jest.fn<
        Promise<{ count: number }>,
        [Prisma.FactureUpdateManyArgs]
      >(),
    };
    const transactionFacture = {
      create: jest.fn(
        (args: ReturnInvoiceCreateArgs | SituationInvoiceCreateArgs) => {
          void args;
          return Promise.resolve({ id: 'facture-retour-1' });
        },
      ),
      findFirst: jest.fn().mockResolvedValue(null),
      findFirstOrThrow: jest.fn(),
      findUniqueOrThrow: jest.fn(),
    };
    const transactionFactureNumeroSequence = {
      upsert: jest.fn().mockResolvedValue({ lastNumber: 1 }),
      update: jest.fn().mockResolvedValue({ lastNumber: 2 }),
    };
    const transactionEncaissement = {
      create: jest.fn((args: EncaissementCreateArgs) => {
        void args;
        return Promise.resolve({ id: 'encaissement-1' });
      }),
    };
    const transactionSituation = {
      update: jest.fn<Promise<unknown>, [Prisma.SituationUpdateArgs]>(),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      findFirst: jest.fn(),
    };
    const transactionSituationLigne = { deleteMany: jest.fn() };
    const transactionFactureUpdates = {
      updateMany: jest.fn<
        Promise<{ count: number }>,
        [Prisma.FactureUpdateManyArgs]
      >(),
    };
    const prisma = {
      chantier,
      situation,
      situationLigne,
      tacheChantier,
      facture,
      $transaction: jest.fn((callback: (transaction: unknown) => unknown) =>
        callback({
          facture: {
            ...transactionFacture,
            ...transactionFactureUpdates,
          },
          factureNumeroSequence: transactionFactureNumeroSequence,
          encaissement: transactionEncaissement,
          situation: transactionSituation,
          situationLigne: transactionSituationLigne,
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
      transactionFactureNumeroSequence,
      transactionEncaissement,
      transactionSituation,
      transactionSituationLigne,
      transactionFactureUpdates,
    };
  }

  it('validates a saved draft and establishes its invoice in the same transaction', async () => {
    const {
      service,
      situation,
      transactionFacture,
      transactionSituation,
    } = createService();
    const draft = {
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      periode: new Date('2026-11-01T00:00:00.000Z'),
      statut: 'BROUILLON',
      commentaire: null,
      motifCorrection: null,
      submittedAt: null,
      validatedAt: null,
      lignes: [
        {
          tacheId: 'task-1',
          avancementCumule: 50,
          montantVenduHT: 100,
          montantCumuleRealiseHT: 50,
          montantDejaFactureHT: 0,
          montantFacturableHT: 50,
          tache: { libelle: 'Gros œuvre' },
        },
      ],
      facture: null,
    };
    situation.findFirst.mockResolvedValue(draft);
    transactionFacture.create.mockResolvedValue({ id: 'facture-1' });
    transactionSituation.findFirst.mockResolvedValue({
      ...draft,
      statut: 'VALIDEE',
      validatedById: 'patron-1',
      facture: {
        id: 'facture-1',
        statut: 'ETABLIE',
        montantEncaisse: 0,
        encaissements: [],
      },
    });

    const result = await service.validate(
      'situation-1',
      'company-1',
      'patron-1',
    );

    expect(result).toMatchObject({
      statut: 'VALIDEE',
      facture: { id: 'facture-1', statut: 'ETABLIE' },
    });
    expect(transactionSituation.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'situation-1',
          companyId: 'company-1',
          statut: 'BROUILLON',
        },
        data: expect.objectContaining({
          statut: 'VALIDEE',
          validatedById: 'patron-1',
        }),
      }),
    );
    expect(transactionFacture.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          situationId: 'situation-1',
          companyId: 'company-1',
          statut: 'ETABLIE',
          montantHT: 50,
          montantNetAPayer: 50,
        }),
      }),
    );
    expect(transactionFacture.create.mock.calls[0]?.[0].data.numero).toMatch(
      /^FAC-\d{4}-00001$/,
    );
  });

  it('reuses an established invoice when validating a reopened situation', async () => {
    const {
      service,
      situation,
      transactionFacture,
      transactionSituation,
    } = createService();
    const existingInvoice = {
      id: 'facture-1',
      statut: 'ETABLIE',
      montantEncaisse: 0,
      encaissements: [],
    };
    const draft = {
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      periode: new Date('2026-11-01T00:00:00.000Z'),
      statut: 'BROUILLON',
      commentaire: null,
      motifCorrection: null,
      submittedAt: null,
      validatedAt: null,
      lignes: [],
      facture: existingInvoice,
    };
    situation.findFirst.mockResolvedValue(draft);
    transactionSituation.findFirst.mockResolvedValue({
      ...draft,
      statut: 'VALIDEE',
    });

    const result = await service.validate(
      'situation-1',
      'company-1',
      'patron-1',
    );

    expect(result.facture).toEqual(existingInvoice);
    expect(transactionFacture.create).not.toHaveBeenCalled();
  });

  it('blocks situation access while task amounts are inconsistent', async () => {
    const { service, chantier, situation } = createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 99.99 }],
    });

    await expect(
      service.findByChantier('chantier-1', 'company-1', 'user-1', 'PATRON'),
    ).rejects.toThrow('La somme des tâches');
    expect(situation.findMany).not.toHaveBeenCalled();
  });

  it('returns an invoice detail only within the authenticated company', async () => {
    const { service, facture } = createService();
    const invoice = {
      id: 'invoice-1',
      companyId: 'company-1',
      type: 'SITUATION',
      chantierId: null,
      situation: {
        id: 'situation-1',
        chantierId: 'chantier-1',
        periode: new Date('2026-11-01'),
        chantier: { id: 'chantier-1', name: 'Chantier 1' },
      },
      chantier: null,
      encaissements: [],
    };
    facture.findFirst.mockResolvedValue(invoice);

    await expect(
      service.findOneFacture('invoice-1', 'company-1'),
    ).resolves.toEqual(invoice);
    expect(facture.findFirst).toHaveBeenCalledWith({
      where: { id: 'invoice-1', companyId: 'company-1' },
      include: {
        encaissements: true,
        situation: {
          select: {
            id: true,
            chantierId: true,
            periode: true,
            chantier: { select: { id: true, name: true } },
          },
        },
        chantier: { select: { id: true, name: true } },
      },
    });
  });

  it('rejects situation progress above the chantier retention ceiling', async () => {
    const { service, chantier, situation, tacheChantier, facture } =
      createService();
    chantier.findFirst
      .mockResolvedValueOnce({
        id: 'chantier-1',
        budget: 100,
        coefficient: 1,
        marge: 0,
        taches: [{ prixVenduHT: 100 }],
      })
      .mockResolvedValueOnce({
        retenueGarantieActive: true,
        tauxRetenueGarantie: 5,
        taches: [{ id: 'task-1' }],
      })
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
    ).rejects.toThrow(
      "L'avancement de Gros œuvre ne peut pas dépasser 95 % en raison de la retenue de garantie. Si la tâche est terminée, indiquez 95 %.",
    );
    expect(situation.create).not.toHaveBeenCalled();
  });

  it('blocks later situations after every task reaches the progress ceiling', async () => {
    const { service, chantier, situation } = createService();
    chantier.findFirst
      .mockResolvedValueOnce({
        id: 'chantier-1',
        budget: 100,
        coefficient: 1,
        marge: 0,
        taches: [{ prixVenduHT: 100 }],
      })
      .mockResolvedValueOnce({
        retenueGarantieActive: true,
        tauxRetenueGarantie: 5,
        taches: [{ id: 'task-1' }],
      });
    situation.findMany.mockResolvedValue([
      {
        periode: new Date("2026-06-01T00:00:00.000Z"),
        lignes: [{ tacheId: 'task-1', avancementCumule: 95 }],
      },
    ]);

    await expect(
      service.create('chantier-1', 'company-1', 'user-1', 'PATRON', {
        periode: '2026-07',
        lignes: [{ tacheId: 'task-1', avancementCumule: 95 }],
      }),
    ).rejects.toThrow(
      /Toutes les tâches ont atteint 95 % en juin 2026\. Le plafond des situations est atteint/,
    );
    expect(situation.create).not.toHaveBeenCalled();
  });

  it('marks retained progress complete only after the return invoice is paid', async () => {
    const { service, chantier, situation } = createService();
    const chantierWithReturnInvoice = {
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
      taches: [{ id: 'task-1', libelle: 'Gros œuvre', prixVenduHT: 100 }],
    };
    chantier.findFirst
      .mockResolvedValueOnce({
        ...chantierWithReturnInvoice,
        factureRetourGarantie: { id: 'facture-retour-1', statut: 'ENVOYEE' },
      })
      .mockResolvedValueOnce({
        ...chantierWithReturnInvoice,
        factureRetourGarantie: { id: 'facture-retour-1', statut: 'ENCAISSEE' },
      });
    situation.findMany.mockResolvedValue([
      { lignes: [{ tacheId: 'task-1', avancementCumule: 95 }] },
    ]);

    const unpaidStatus = await service.getRetourGarantie(
      'chantier-1',
      'company-1',
      'patron-1',
      'PATRON',
    );
    const paidStatus = await service.getRetourGarantie(
      'chantier-1',
      'company-1',
      'patron-1',
      'PATRON',
    );

    expect(unpaidStatus.avancementGlobal).toBe(95);
    expect(unpaidStatus.taches[0]?.avancementCumule).toBe(95);
    expect(paidStatus.avancementGlobal).toBe(100);
    expect(paidStatus.taches[0]?.avancementCumule).toBe(100);
  });

  it('creates a sent return invoice with the supplied send date', async () => {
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
      taches: [{ id: 'task-1', libelle: 'Gros œuvre', prixVenduHT: 100 }],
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
        dateEnvoi: '2026-11-10T12:00:00.000Z',
      },
    );

    const invoiceData = transactionFacture.create.mock.calls[0]?.[0].data;
    expect(invoiceData).toMatchObject({
      type: 'RETOUR_GARANTIE',
      chantierId: 'chantier-1',
      statut: 'ENVOYEE',
      dateEnvoi: new Date('2026-11-10T12:00:00.000Z'),
      montantHT: 5,
      montantEncaisse: 0,
      createdById: 'user-1',
    });
    expect(invoiceData.numero).toMatch(/^FAC-\d{4}-00001$/);

    expect(transactionEncaissement.create).not.toHaveBeenCalled();
    expect(facture.findUnique).not.toHaveBeenCalled();
  });

  it('creates a situation invoice with a generated number when none is supplied', async () => {
    const {
      service,
      situation,
      transactionFacture,
      transactionFactureNumeroSequence,
    } = createService();
    situation.findFirst.mockResolvedValue({
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      statut: 'VALIDEE',
      lignes: [{ montantFacturableHT: 125 }],
      facture: null,
    });
    transactionFacture.create.mockResolvedValue({
      id: 'facture-1',
      numero: 'FAC-2026-00001',
    });

    await service.createFacture('situation-1', 'company-1', {
      tauxTva: 0,
      retenueGarantie: 0,
    });

    expect(transactionFactureNumeroSequence.upsert).toHaveBeenCalledTimes(1);
    expect(transactionFacture.create.mock.calls[0]?.[0].data.numero).toMatch(
      /^FAC-\d{4}-00001$/,
    );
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
      taches: [{ id: 'task-1', libelle: 'Gros œuvre', prixVenduHT: 100 }],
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
        { dateEnvoi: '2026-11-01T12:00:00.000Z' },
      ),
    ).rejects.toThrow(BadRequestException);
    expect(transactionFacture.create).not.toHaveBeenCalled();
  });

  it('sets a one-month deadline from the client-send date', async () => {
    const { service, facture } = createService();
    const dateEnvoi = '2026-01-31T12:00:00.000Z';
    facture.findFirst.mockResolvedValue({
      id: 'facture-1',
      companyId: 'company-1',
      statut: 'ETABLIE',
      dateEcheance: null,
      montantEncaisse: 0,
      situation: { chantierId: 'chantier-1' },
    });
    facture.updateMany.mockResolvedValue({ count: 1 });
    facture.findFirstOrThrow.mockResolvedValue({
      id: 'facture-1',
      statut: 'ENVOYEE',
      dateEnvoi: new Date(),
    });

    await service.updateFactureStatus('facture-1', 'company-1', {
      statut: 'ENVOYEE',
      dateEnvoi,
    });

    expect(facture.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'facture-1', companyId: 'company-1' },
      }),
    );
    expect(facture.updateMany).toHaveBeenCalledTimes(1);
    expect(facture.updateMany.mock.calls[0]?.[0]).toMatchObject({
      where: {
        id: 'facture-1',
        companyId: 'company-1',
        statut: 'ETABLIE',
        montantEncaisse: 0,
      },
      data: { statut: 'ENVOYEE' },
    });
    expect(facture.updateMany.mock.calls[0]?.[0].data.dateEnvoi).toEqual(
      new Date(dateEnvoi),
    );
    expect(facture.updateMany.mock.calls[0]?.[0].data.dateEcheance).toEqual(
      new Date('2026-02-28T12:00:00.000Z'),
    );
  });

  it('preserves a manually configured deadline when sending an invoice', async () => {
    const { service, facture } = createService();
    const dateEcheance = new Date('2027-02-01T12:00:00.000Z');
    facture.findFirst.mockResolvedValue({
      id: 'facture-1',
      companyId: 'company-1',
      statut: 'ETABLIE',
      dateEcheance,
      montantEncaisse: 0,
      situation: { chantierId: 'chantier-1' },
    });
    facture.updateMany.mockResolvedValue({ count: 1 });
    facture.findFirstOrThrow.mockResolvedValue({ id: 'facture-1' });

    await service.updateFactureStatus('facture-1', 'company-1', {
      statut: 'ENVOYEE',
      dateEnvoi: '2026-12-10T12:00:00.000Z',
    });

    expect(
      facture.updateMany.mock.calls[0]?.[0].data.dateEcheance,
    ).toBeUndefined();
  });

  it('requires an explicit client-send date', async () => {
    const { service, facture } = createService();

    await expect(
      service.updateFactureStatus('facture-1', 'company-1', {
        statut: 'ENVOYEE',
      }),
    ).rejects.toThrow('La date d envoi est obligatoire');
    expect(facture.findFirst).not.toHaveBeenCalled();
  });

  it('rejects a status change when the invoice changed after it was read', async () => {
    const { service, facture } = createService();
    facture.findFirst.mockResolvedValue({
      id: 'facture-1',
      companyId: 'company-1',
      statut: 'ENVOYEE',
      montantEncaisse: 0,
      montantNetAPayer: 100,
      chantierId: null,
      situation: { chantierId: 'chantier-1' },
    });
    facture.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.updateFactureStatus('facture-1', 'company-1', {
        statut: 'ANNULEE',
        motif: 'Erreur de saisie',
      }),
    ).rejects.toThrow(ConflictException);

    expect(facture.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'facture-1',
          companyId: 'company-1',
          statut: 'ENVOYEE',
          montantEncaisse: 0,
        },
      }),
    );
    expect(facture.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it('records an encaissement only when its invoice balance has not changed', async () => {
    const {
      service,
      facture,
      transactionFactureUpdates,
      transactionEncaissement,
    } = createService();
    facture.findFirst.mockResolvedValue({
      id: 'facture-1',
      companyId: 'company-1',
      statut: 'PARTIELLEMENT_ENCAISSEE',
      montantEncaisse: 90,
      montantNetAPayer: 100,
      chantierId: null,
      situation: { chantierId: 'chantier-1' },
    });
    transactionFactureUpdates.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.addEncaissement('facture-1', 'company-1', {
        montant: 10,
        date: '2026-12-24T12:00:00.000Z',
      }),
    ).rejects.toThrow(ConflictException);

    expect(transactionFactureUpdates.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'facture-1',
        companyId: 'company-1',
        statut: 'PARTIELLEMENT_ENCAISSEE',
        montantEncaisse: 90,
        montantNetAPayer: 100,
      },
      data: {
        montantEncaisse: 100,
        dateDernierEncaissement: new Date('2026-12-24T12:00:00.000Z'),
        statut: 'ENCAISSEE',
      },
    });
    expect(transactionEncaissement.create).not.toHaveBeenCalled();
  });

  it('records a payment and updates the invoice in the same transaction', async () => {
    const {
      service,
      facture,
      transactionFacture,
      transactionFactureUpdates,
      transactionEncaissement,
    } = createService();
    facture.findFirst.mockResolvedValue({
      id: 'facture-1',
      companyId: 'company-1',
      statut: 'ENVOYEE',
      montantEncaisse: 0,
      montantNetAPayer: 100,
      chantierId: null,
      situation: { chantierId: 'chantier-1' },
    });
    transactionFactureUpdates.updateMany.mockResolvedValue({ count: 1 });
    transactionFacture.findFirstOrThrow.mockResolvedValue({
      id: 'facture-1',
      montantEncaisse: 25,
    });

    await service.addEncaissement('facture-1', 'company-1', {
      montant: 25,
      date: '2026-12-24T12:00:00.000Z',
    });

    expect(transactionEncaissement.create).toHaveBeenCalledWith({
      data: {
        factureId: 'facture-1',
        companyId: 'company-1',
        montant: 25,
        date: new Date('2026-12-24T12:00:00.000Z'),
        reference: null,
        commentaire: null,
      },
    });
    expect(transactionFacture.findFirstOrThrow).toHaveBeenCalledWith({
      where: { id: 'facture-1', companyId: 'company-1' },
      include: { encaissements: true },
    });
  });

  it('reopens an unpaid sent situation and resets its invoice to not sent', async () => {
    const {
      service,
      chantier,
      situation,
      facture,
      tacheChantier,
      transactionFactureUpdates,
      transactionSituation,
      transactionSituationLigne,
    } = createService();
    const invoice = {
      id: 'facture-1',
      situationId: 'situation-1',
      companyId: 'company-1',
      statut: 'ENVOYEE',
      dateEnvoi: new Date('2026-10-10T00:00:00.000Z'),
      montantHT: 100,
      tauxTva: 0,
      montantTva: 0,
      montantTTC: 100,
      retenueGarantie: 0,
      montantNetAPayer: 100,
      montantEncaisse: 0,
      encaissements: [],
    };
    situation.findFirst.mockResolvedValue({
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      periode: new Date('2026-10-01T00:00:00.000Z'),
      statut: 'VALIDEE',
      commentaire: null,
      lignes: [],
      facture: invoice,
    });
    chantier.findFirst
      .mockResolvedValueOnce({
        id: 'chantier-1',
        budget: 100,
        coefficient: 1,
        marge: 0,
        taches: [{ prixVenduHT: 100 }],
      })
      .mockResolvedValueOnce({
        id: 'chantier-1',
        budget: 100,
        coefficient: 1,
        marge: 0,
        taches: [{ prixVenduHT: 100 }],
      })
      .mockResolvedValueOnce({
        retenueGarantieActive: false,
        tauxRetenueGarantie: 0,
      });
    facture.findUnique.mockResolvedValue(null);
    tacheChantier.findMany.mockResolvedValue([
      { id: 'task-1', libelle: 'Gros œuvre', prixVenduHT: 100 },
    ]);
    situation.findMany.mockResolvedValue([]);
    transactionFactureUpdates.updateMany.mockResolvedValue({ count: 1 });
    transactionSituation.update.mockResolvedValue({
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      periode: new Date('2026-10-01T00:00:00.000Z'),
      statut: 'BROUILLON',
      commentaire: 'Correction',
      submittedAt: null,
      validatedAt: null,
      lignes: [
        {
          id: 'line-1',
          tacheId: 'task-1',
          tache: { libelle: 'Gros œuvre' },
          avancementMois: 80,
          avancementCumule: 80,
          montantVenduHT: 100,
          montantCumuleRealiseHT: 80,
          montantDejaFactureHT: 0,
          montantFacturableHT: 80,
        },
      ],
      facture: {
        ...invoice,
        statut: 'ETABLIE',
        dateEnvoi: null,
        montantHT: 80,
        montantTTC: 80,
        montantNetAPayer: 80,
      },
    });

    const updated = await service.update(
      'situation-1',
      'company-1',
      'patron-1',
      'PATRON',
      {
        commentaire: 'Correction',
        lignes: [
          {
            tacheId: 'task-1',
            avancementCumule: 80,
            commentaire: 'Travaux terminés',
          },
        ],
      },
    );

    expect(updated.statut).toBe('BROUILLON');
    expect(updated.facture?.statut).toBe('ETABLIE');
    expect(transactionSituationLigne.deleteMany).toHaveBeenCalledWith({
      where: { situationId: 'situation-1' },
    });
    expect(transactionFactureUpdates.updateMany).toHaveBeenCalledTimes(1);
    expect(
      transactionFactureUpdates.updateMany.mock.calls[0]?.[0],
    ).toMatchObject({
      where: {
        id: 'facture-1',
        situationId: 'situation-1',
        companyId: 'company-1',
        statut: { in: ['ENVOYEE', 'PARTIELLEMENT_ENCAISSEE', 'EN_RETARD'] },
        montantEncaisse: 0,
      },
      data: {
        statut: 'ETABLIE',
        dateEnvoi: null,
        montantHT: 80,
        montantTTC: 80,
        montantNetAPayer: 80,
      },
    });
    expect(transactionSituation.update).toHaveBeenCalledTimes(1);
    expect(transactionSituation.update.mock.calls[0]?.[0]).toMatchObject({
      where: { id: 'situation-1' },
      data: {
        statut: 'BROUILLON',
        submittedAt: null,
        validatedById: null,
        validatedAt: null,
        lignes: {
          create: [
            {
              tacheId: 'task-1',
              commentaire: 'Travaux terminés',
            },
          ],
        },
      },
    });
  });

  it('does not reopen a sent situation that already has an encaissement', async () => {
    const { service, chantier, situation, facture, transactionSituationLigne } =
      createService();
    situation.findFirst.mockResolvedValue({
      id: 'situation-1',
      chantierId: 'chantier-1',
      companyId: 'company-1',
      statut: 'VALIDEE',
      facture: {
        id: 'facture-1',
        statut: 'PARTIELLEMENT_ENCAISSEE',
        montantEncaisse: 10,
        encaissements: [{ id: 'encaissement-1' }],
      },
    });
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      budget: 100,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 100 }],
    });
    facture.findUnique.mockResolvedValue(null);

    await expect(
      service.update('situation-1', 'company-1', 'patron-1', 'PATRON', {
        lignes: [],
      }),
    ).rejects.toThrow(ConflictException);
    expect(transactionSituationLigne.deleteMany).not.toHaveBeenCalled();
  });
});
