import { RapportService } from './rapport.service';
import type { PrismaService } from '../prisma/prisma.service';

describe('RapportService', () => {
  const chantierFindMany = jest.fn();
  const chantierFindFirst = jest.fn();
  const factureFindMany = jest.fn();
  const encaissementFindMany = jest.fn();
  const prisma = {
    chantier: {
      findMany: chantierFindMany,
      findFirst: chantierFindFirst,
    },
    facture: { findMany: factureFindMany },
    encaissement: { findMany: encaissementFindMany },
  } as unknown as PrismaService;
  const service = new RapportService(prisma);

  const chantier = {
    id: 'chantier-1',
    name: 'Chantier A',
    status: 'EN_COURS',
    zoneCategorie: 2,
    budget: 1000,
    marge: 300,
    budgetMainOeuvre: 500,
    budgetMateriaux: 500,
    startDate: new Date('2026-09-01'),
    depenses: [{ montant: 100 }],
    pointages: [{ totalHours: 10, user: { tauxHoraire: 20 } }],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses the same accepted expenses and validated labor cost in global and chantier margins', async () => {
    chantierFindMany.mockResolvedValue([chantier]);
    chantierFindFirst.mockResolvedValue({
      ...chantier,
      depenses: [{ montant: 100, categorie: 'MATERIEL' }],
    });

    const dashboard = await service.getDashboardStats('company-1');
    const detail = await service.getIndicateursChantier(
      'chantier-1',
      'company-1',
    );

    expect(dashboard).toMatchObject({
      caTotalHT: 1300,
      depensesTotales: 100,
      coutMainOeuvre: 200,
      coutTotal: 300,
      margeGlobale: 1000,
    });
    expect(detail).toMatchObject({
      coutDepenses: 100,
      coutMainOeuvre: 200,
      coutTotal: 300,
      marge: 1000,
    });
    expect(dashboard.margeGlobale).toBe(detail.marge);
  });

  it('filters the dashboard by active company, accepted expenses and validated pointages', async () => {
    chantierFindMany.mockResolvedValue([]);

    await service.getDashboardStats('company-1');

    expect(chantierFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { companyId: 'company-1', status: 'EN_COURS' },
        include: {
          depenses: {
            where: { statutControle: 'ACCEPTEE' },
            select: { montant: true },
          },
          pointages: {
            where: { status: 'VALIDE' },
            select: {
              totalMinutes: true,
              totalHours: true,
              user: { select: { tauxHoraire: true } },
            },
          },
        },
      }),
    );
  });

  it('reports all open invoices independently from the selected reporting period', async () => {
    chantierFindMany.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    encaissementFindMany.mockResolvedValue([]);
    factureFindMany.mockResolvedValue([
      {
        id: 'facture-1',
        type: 'SITUATION',
        numero: 'F-001',
        statut: 'ETABLIE',
        dateEmission: new Date('2025-01-15T00:00:00.000Z'),
        dateEcheance: null,
        montantTTC: 120,
        montantNetAPayer: 120,
        montantEncaisse: 0,
        chantier: null,
        situation: {
          chantier: { id: 'chantier-archive', name: 'Ancien chantier' },
        },
      },
      {
        id: 'facture-2',
        type: 'RETOUR_GARANTIE',
        numero: 'F-002',
        statut: 'PARTIELLEMENT_ENCAISSEE',
        dateEmission: new Date('2024-12-01T00:00:00.000Z'),
        dateEcheance: new Date('2024-12-31T00:00:00.000Z'),
        montantTTC: 200,
        montantNetAPayer: 200,
        montantEncaisse: 50,
        chantier: { id: 'chantier-2', name: 'Chantier 2' },
        situation: null,
      },
    ]);

    const report = await service.getReportingGlobal('company-1', {
      dateFrom: '2026-10-01',
      dateTo: '2026-10-31',
    });

    expect(factureFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          companyId: 'company-1',
          statut: {
            in: ['ETABLIE', 'ENVOYEE', 'PARTIELLEMENT_ENCAISSEE', 'EN_RETARD'],
          },
        },
      }),
    );
    expect(report.facturesImpayees).toEqual([
      expect.objectContaining({
        id: 'facture-1',
        chantierId: 'chantier-archive',
        montantRestant: 120,
      }),
      expect.objectContaining({
        id: 'facture-2',
        chantierId: 'chantier-2',
        montantRestant: 150,
      }),
    ]);
  });

  it('lists only retained chantiers whose validated tasks reached the billing cap', async () => {
    chantierFindMany.mockResolvedValueOnce([]).mockResolvedValueOnce([
      {
        id: 'eligible-chantier',
        name: 'Chantier éligible',
        budget: 1000,
        coefficient: 1.2,
        marge: 100,
        retenueGarantieActive: true,
        tauxRetenueGarantie: 5,
        taches: [{ id: 'task-1' }, { id: 'task-2' }],
        situations: [
          {
            lignes: [
              { tacheId: 'task-1', avancementCumule: 95 },
              { tacheId: 'task-2', avancementCumule: 95 },
            ],
          },
        ],
      },
      {
        id: 'ineligible-chantier',
        name: 'Chantier non éligible',
        budget: 1000,
        coefficient: 1,
        marge: 0,
        retenueGarantieActive: true,
        tauxRetenueGarantie: 5,
        taches: [{ id: 'task-3' }],
        situations: [
          {
            lignes: [{ tacheId: 'task-3', avancementCumule: 94 }],
          },
        ],
      },
    ]);
    encaissementFindMany.mockResolvedValue([]);
    factureFindMany.mockResolvedValue([]);

    const report = await service.getReportingGlobal('company-1', {
      dateFrom: '2026-10-01',
      dateTo: '2026-10-31',
    });

    expect(chantierFindMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: {
          companyId: 'company-1',
          retenueGarantieActive: true,
          factureRetourGarantie: null,
        },
      }),
    );
    expect(report.retoursGarantieAFacturer).toEqual([
      {
        id: 'eligible-chantier',
        name: 'Chantier éligible',
        tauxRetenueGarantie: 5,
        avancementMax: 95,
        montantHT: 65,
      },
    ]);
  });
});
