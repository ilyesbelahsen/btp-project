import { RapportService } from './rapport.service';
import type { PrismaService } from '../prisma/prisma.service';

describe('RapportService', () => {
  const chantierFindMany = jest.fn();
  const chantierFindFirst = jest.fn();
  const depenseFindMany = jest.fn();
  const factureFindMany = jest.fn();
  const encaissementFindMany = jest.fn();
  const prisma = {
    chantier: {
      findMany: chantierFindMany,
      findFirst: chantierFindFirst,
    },
    depense: { findMany: depenseFindMany },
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
    depenseFindMany.mockResolvedValue([]);
    factureFindMany.mockResolvedValue([]);
    encaissementFindMany.mockResolvedValue([]);
  });

  it('uses collected invoice payments as reporting inflows without a capital balance', async () => {
    chantierFindMany.mockResolvedValue([]);
    encaissementFindMany.mockResolvedValue([
      {
        montant: 125,
        date: new Date('2026-10-05T12:00:00.000Z'),
        facture: { type: 'SITUATION' },
      },
      {
        montant: 50,
        date: new Date('2026-10-05T12:00:00.000Z'),
        facture: { type: 'RETOUR_GARANTIE' },
      },
    ]);

    const report = await service.getReportingGlobal('company-1', {
      dateFrom: '2026-10-01',
      dateTo: '2026-10-31',
      chantierId: 'chantier-1',
    });

    expect(encaissementFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          companyId: 'company-1',
          date: { gte: expect.any(Date), lte: expect.any(Date) },
          facture: {
            is: {
              companyId: 'company-1',
              OR: [
                { chantierId: 'chantier-1' },
                {
                  situation: {
                    is: {
                      companyId: 'company-1',
                      chantier: {
                        is: {
                          companyId: 'company-1',
                          id: 'chantier-1',
                        },
                      },
                    },
                  },
                },
              ],
            },
          },
        }),
        select: {
          montant: true,
          date: true,
          facture: { select: { type: true } },
        },
      }),
    );
    expect(report.totalEntrees).toBe(175);
    expect(report.repartitionEntrees).toEqual({
      situations: 125,
      retoursGarantie: 50,
    });
    expect(report.soldeNet).toBe(175);
    expect(
      report.serie.find((point) => point.date === '2026-10-05')?.entrees,
    ).toBe(175);
    expect(report).not.toHaveProperty('capitalInitial');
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
          id: 'situation-1',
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
          type: 'SITUATION',
          statut: {
            in: [
              'ETABLIE',
              'ENVOYEE',
              'PARTIELLEMENT_ENCAISSEE',
              'EN_RETARD',
            ],
          },
          situation: {
            is: {
              companyId: 'company-1',
              chantier: { is: { companyId: 'company-1' } },
            },
          },
        },
      }),
    );
    expect(report.facturesNonEncaissees).toEqual([
      {
        id: 'facture-1',
        situationId: 'situation-1',
        chantierId: 'chantier-archive',
        chantier: 'Ancien chantier',
        numero: 'F-001',
        statut: 'ETABLIE',
        dateEmission: '2025-01-15T00:00:00.000Z',
        dateEcheance: null,
        montantRestant: 120,
      },
    ]);
  });

  it('excludes return-guarantee invoices from the uncollected invoice list', async () => {
    chantierFindMany.mockResolvedValue([]);
    factureFindMany.mockResolvedValue([
      {
        id: 'guarantee-invoice',
        type: 'RETOUR_GARANTIE',
        numero: 'RG-001',
        statut: 'ENVOYEE',
        dateEmission: new Date('2026-10-01T00:00:00.000Z'),
        dateEcheance: new Date('2026-10-31T00:00:00.000Z'),
        montantNetAPayer: 65,
        montantEncaisse: 0,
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
          type: 'SITUATION',
          statut: {
            in: [
              'ETABLIE',
              'ENVOYEE',
              'PARTIELLEMENT_ENCAISSEE',
              'EN_RETARD',
            ],
          },
          situation: {
            is: {
              companyId: 'company-1',
              chantier: { is: { companyId: 'company-1' } },
            },
          },
        },
      }),
    );
    expect(report.facturesNonEncaissees).toEqual([]);
  });
});
