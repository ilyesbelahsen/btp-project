import { RapportService } from './rapport.service';
import type { PrismaService } from '../prisma/prisma.service';

describe('RapportService - dépenses à payer', () => {
  const depenseFindMany = jest.fn();
  const factureFindMany = jest.fn();
  const prisma = {
    chantier: { findMany: jest.fn().mockResolvedValue([]) },
    depense: { findMany: depenseFindMany },
    facture: { findMany: factureFindMany },
    encaissement: { findMany: jest.fn().mockResolvedValue([]) },
  } as unknown as PrismaService;
  const service = new RapportService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
    factureFindMany.mockResolvedValue([
      {
        id: 'invoice-1',
        type: 'SITUATION',
        numero: 'F-001',
        statut: 'PARTIELLEMENT_ENCAISSEE',
        dateEmission: new Date('2026-11-01T00:00:00.000Z'),
        dateEcheance: new Date('2026-11-30T00:00:00.000Z'),
        montantNetAPayer: 120,
        montantEncaisse: 20,
        situation: {
          id: 'situation-1',
          chantier: { id: 'site-1', name: 'Chantier 1' },
        },
      },
    ]);
  });

  it('lists subcontracting expenses per site and aggregates materials per supplier', async () => {
    depenseFindMany.mockResolvedValue([
      {
        id: 'subcontract-1',
        categorie: 'SOUS_TRAITANCE',
        montant: 250,
        description: 'Pose de fenêtres',
        date: new Date('2026-11-02T00:00:00.000Z'),
        fournisseur: 'Menuiserie A',
        fournisseurId: 'supplier-a',
        chantier: { id: 'site-1', name: 'Chantier 1' },
        contactFournisseur: { name: 'Menuiserie A' },
      },
      {
        id: 'subcontract-2',
        categorie: 'SOUS_TRAITANCE',
        montant: 175,
        description: 'Pose de portes',
        date: new Date('2026-11-03T00:00:00.000Z'),
        fournisseur: 'Menuiserie B',
        fournisseurId: 'supplier-b',
        chantier: { id: 'site-2', name: 'Chantier 2' },
        contactFournisseur: { name: 'Menuiserie B' },
      },
      {
        id: 'materials-1',
        categorie: 'MATERIEL',
        montant: 100.1,
        description: 'Ciment',
        date: new Date('2026-11-01T00:00:00.000Z'),
        fournisseur: 'Matériaux A',
        fournisseurId: 'supplier-c',
        chantier: { id: 'site-1', name: 'Chantier 1' },
        contactFournisseur: { name: 'Matériaux A' },
      },
      {
        id: 'materials-2',
        categorie: 'MATERIEL',
        montant: 59.9,
        description: 'Sable',
        date: new Date('2026-11-04T00:00:00.000Z'),
        fournisseur: 'Matériaux A',
        fournisseurId: 'supplier-c',
        chantier: { id: 'site-2', name: 'Chantier 2' },
        contactFournisseur: { name: 'Matériaux A' },
      },
    ]);

    const report = await service.getReportingGlobal('company-1', {
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
    });

    expect(depenseFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          companyId: 'company-1',
          statutPaiement: 'NON_PAYEE',
          categorie: { in: ['SOUS_TRAITANCE', 'MATERIEL'] },
        },
      }),
    );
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
    expect(report.depensesAPayer.sousTraitance).toEqual([
      expect.objectContaining({
        id: 'subcontract-1',
        chantier: 'Chantier 1',
        fournisseur: 'Menuiserie A',
        montant: 250,
      }),
      expect.objectContaining({
        id: 'subcontract-2',
        chantier: 'Chantier 2',
        fournisseur: 'Menuiserie B',
        montant: 175,
      }),
    ]);
    expect(report.depensesAPayer.materiaux).toEqual([
      {
        fournisseurId: 'supplier-c',
        fournisseur: 'Matériaux A',
        montant: 160,
        nombreDepenses: 2,
      },
    ]);
    expect(report.facturesNonEncaissees).toEqual([
      {
        id: 'invoice-1',
        situationId: 'situation-1',
        chantierId: 'site-1',
        chantier: 'Chantier 1',
        numero: 'F-001',
        statut: 'PARTIELLEMENT_ENCAISSEE',
        dateEmission: '2026-11-01T00:00:00.000Z',
        dateEcheance: '2026-11-30T00:00:00.000Z',
        montantRestant: 100,
      },
    ]);
  });

});
