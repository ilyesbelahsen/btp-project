import { BadRequestException } from '@nestjs/common';
import { DepenseService } from './depense.service';
import type { PrismaService } from '../prisma/prisma.service';
import type { CreateDepenseDto } from './dto/create-depense.dto';
import type { ControleDepenseDto } from './dto/controle-depense.dto';
import type { UpdateDepensePaiementDto } from './dto/update-depense-paiement.dto';

describe('DepenseService', () => {
  const chantierFindFirst = jest.fn();
  const tacheFindFirst = jest.fn();
  const fournisseurFindFirst = jest.fn();
  const depenseFindFirst = jest.fn();
  const depenseCreate = jest.fn();
  const depenseUpdateMany = jest.fn();
  const depenseControleHistoriqueCreate = jest.fn();
  const prisma = {
    chantier: { findFirst: chantierFindFirst },
    tacheChantier: { findFirst: tacheFindFirst },
    fournisseur: { findFirst: fournisseurFindFirst },
    depense: {
      findFirst: depenseFindFirst,
      create: depenseCreate,
      updateMany: depenseUpdateMany,
    },
    $transaction: jest.fn(async (callback) =>
      callback({
        depense: { updateMany: depenseUpdateMany },
        depenseControleHistorique: {
          create: depenseControleHistoriqueCreate,
        },
      }),
    ),
  } as unknown as PrismaService;
  const service = new DepenseService(prisma);
  const dto: CreateDepenseDto = {
    chantierId: 'chantier-1',
    tacheId: 'tache-1',
    categorie: 'MATERIEL',
    montant: 120,
    date: '2026-09-30',
    description: 'Sacs de ciment',
    fournisseurId: 'supplier-1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    chantierFindFirst.mockResolvedValue({
      id: dto.chantierId,
      budget: 120,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 120 }],
    });
    tacheFindFirst.mockResolvedValue({ id: dto.tacheId });
    fournisseurFindFirst.mockResolvedValue({
      id: dto.fournisseurId,
      name: 'Matériaux Dupont',
    });
  });

  it('blocks expense creation while task amounts are inconsistent', async () => {
    chantierFindFirst.mockResolvedValue({
      id: dto.chantierId,
      budget: 120,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 119.99 }],
    });

    await expect(service.create('company-1', dto)).rejects.toThrow(
      'La somme des tâches',
    );
    expect(depenseCreate).not.toHaveBeenCalled();
  });

  it('rejects new labor expenses', async () => {
    await expect(
      service.create('company-1', { ...dto, categorie: 'MAIN_OEUVRE' }),
    ).rejects.toThrow(
      'Seules les dépenses de matériaux et de sous-traitance peuvent être saisies',
    );
    expect(chantierFindFirst).not.toHaveBeenCalled();
    expect(depenseCreate).not.toHaveBeenCalled();
  });

  it('rejects suppliers from another company or expense category', async () => {
    fournisseurFindFirst.mockResolvedValue(null);

    await expect(service.create('company-1', dto)).rejects.toThrow(
      'Fournisseur introuvable pour cette catégorie',
    );
    expect(fournisseurFindFirst).toHaveBeenCalledWith({
      where: {
        id: 'supplier-1',
        companyId: 'company-1',
        type: 'MATERIAUX',
      },
      select: { id: true, name: true },
    });
    expect(depenseCreate).not.toHaveBeenCalled();
  });

  it('stores the supplier relation and a display-name snapshot', async () => {
    const savedDepense = {
      id: 'expense-1',
      chantierId: dto.chantierId,
      companyId: 'company-1',
      tacheId: dto.tacheId,
      fournisseurId: dto.fournisseurId,
      fournisseur: 'Matériaux Dupont',
      categorie: dto.categorie,
      montant: dto.montant,
      description: dto.description,
      date: new Date(dto.date),
      createdAt: new Date(dto.date),
      updatedAt: new Date(dto.date),
      tache: { libelle: 'Gros œuvre' },
    };
    depenseCreate.mockResolvedValue(savedDepense);

    await service.create('company-1', dto);

    expect(depenseCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          fournisseurId: dto.fournisseurId,
          fournisseur: 'Matériaux Dupont',
          companyId: 'company-1',
        }),
      }),
    );
  });

  it('matches subcontracting expenses to subcontractor suppliers', async () => {
    depenseCreate.mockResolvedValue({
      tache: { libelle: 'Gros œuvre' },
    });

    await service.create('company-1', {
      ...dto,
      categorie: 'SOUS_TRAITANCE',
    });

    expect(fournisseurFindFirst).toHaveBeenCalledWith({
      where: {
        id: dto.fournisseurId,
        companyId: 'company-1',
        type: 'SOUS_TRAITANCE',
      },
      select: { id: true, name: true },
    });
  });

  it('returns the existing expense when the idempotency key is retried', async () => {
    const existingDepense = {
      id: 'depense-1',
      chantierId: dto.chantierId,
      companyId: 'company-1',
      tacheId: dto.tacheId,
      fournisseurId: dto.fournisseurId,
      categorie: dto.categorie,
      montant: dto.montant,
      description: dto.description,
      date: new Date(dto.date),
      createdAt: new Date(dto.date),
      updatedAt: new Date(dto.date),
      idempotencyKey: 'request-1',
      tache: { libelle: 'Gros œuvre' },
    };
    depenseFindFirst.mockResolvedValue(existingDepense);

    const result = await service.create('company-1', dto, 'request-1');

    expect(result.id).toBe(existingDepense.id);
    expect(depenseCreate).not.toHaveBeenCalled();
    expect(depenseFindFirst).toHaveBeenCalledWith({
      where: { companyId: 'company-1', idempotencyKey: 'request-1' },
      include: { tache: { select: { libelle: true } } },
    });
  });

  it('rejects an expense only when a reason is provided and records the decision', async () => {
    const pendingDepense = {
      id: 'depense-1',
      companyId: 'company-1',
      statutControle: 'A_CONTROLER',
    };
    const updatedDepense = {
      ...pendingDepense,
      chantierId: dto.chantierId,
      tacheId: dto.tacheId,
      tache: { libelle: 'Gros œuvre' },
      statutControle: 'REJETEE',
      motifRejet: 'Facture illisible',
    };
    depenseFindFirst
      .mockResolvedValueOnce(pendingDepense)
      .mockResolvedValueOnce(updatedDepense);
    depenseUpdateMany.mockResolvedValue({ count: 1 });

    const controlDto: ControleDepenseDto = {
      statut: 'REJETEE',
      motifRejet: 'Facture illisible',
    };
    const result = await service.controler(
      'depense-1',
      'company-1',
      'user-1',
      controlDto,
    );

    expect(result.statutControle).toBe('REJETEE');
    expect(depenseUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'depense-1',
          companyId: 'company-1',
          statutControle: { in: ['A_CONTROLER', 'REJETEE'] },
        },
        data: expect.objectContaining({
          statutControle: 'REJETEE',
          motifRejet: 'Facture illisible',
          controleeParId: 'user-1',
        }),
      }),
    );
    expect(depenseControleHistoriqueCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          depenseId: 'depense-1',
          companyId: 'company-1',
          statut: 'REJETEE',
          motif: 'Facture illisible',
          auteurId: 'user-1',
        }),
      }),
    );
  });

  it('does not allow a rejected decision without a reason', async () => {
    depenseFindFirst.mockResolvedValue({
      id: 'depense-1',
      companyId: 'company-1',
      statutControle: 'A_CONTROLER',
    });

    await expect(
      service.controler('depense-1', 'company-1', 'user-1', {
        statut: 'REJETEE',
      }),
    ).rejects.toThrow('Le motif de rejet est obligatoire');
    expect(depenseUpdateMany).not.toHaveBeenCalled();
  });

  it('does not change an already accepted expense', async () => {
    depenseFindFirst.mockResolvedValue({
      id: 'depense-1',
      companyId: 'company-1',
      statutControle: 'ACCEPTEE',
    });

    await expect(
      service.controler('depense-1', 'company-1', 'user-1', {
        statut: 'REJETEE',
        motifRejet: 'Correction',
      }),
    ).rejects.toThrow('Une dépense acceptée ne peut plus être contrôlée');
    expect(depenseUpdateMany).not.toHaveBeenCalled();
  });

  it('records a payment date for paid expenses within the company', async () => {
    const paidDate = '2026-10-12';
    const updatedExpense = {
      id: 'depense-1',
      chantierId: dto.chantierId,
      companyId: 'company-1',
      statutPaiement: 'PAYEE',
      datePaiement: new Date(paidDate),
      tache: { libelle: 'Gros œuvre' },
    };
    depenseFindFirst
      .mockResolvedValueOnce({ id: 'depense-1', chantierId: dto.chantierId })
      .mockResolvedValueOnce(updatedExpense);
    depenseUpdateMany.mockResolvedValue({ count: 1 });

    const paymentDto: UpdateDepensePaiementDto = {
      statut: 'PAYEE',
      datePaiement: paidDate,
    };
    const result = await service.updatePaiement(
      'depense-1',
      'company-1',
      paymentDto,
    );

    expect(result.statutPaiement).toBe('PAYEE');
    expect(result.datePaiement).toEqual(new Date(paidDate));
    expect(depenseUpdateMany).toHaveBeenCalledWith({
      where: { id: 'depense-1', companyId: 'company-1' },
      data: {
        statutPaiement: 'PAYEE',
        datePaiement: new Date(paidDate),
      },
    });
  });

  it('clears the effective date when an expense becomes unpaid', async () => {
    const updatedExpense = {
      id: 'depense-1',
      chantierId: dto.chantierId,
      companyId: 'company-1',
      statutPaiement: 'NON_PAYEE',
      datePaiement: null,
      tache: { libelle: 'Gros œuvre' },
    };
    depenseFindFirst
      .mockResolvedValueOnce({ id: 'depense-1', chantierId: dto.chantierId })
      .mockResolvedValueOnce(updatedExpense);
    depenseUpdateMany.mockResolvedValue({ count: 1 });

    const result = await service.updatePaiement('depense-1', 'company-1', {
      statut: 'NON_PAYEE',
    });

    expect(result.datePaiement).toBeNull();
    expect(depenseUpdateMany).toHaveBeenCalledWith({
      where: { id: 'depense-1', companyId: 'company-1' },
      data: { statutPaiement: 'NON_PAYEE', datePaiement: null },
    });
  });

  it('requires a date before marking an expense as paid', async () => {
    depenseFindFirst.mockResolvedValueOnce({
      id: 'depense-1',
      chantierId: dto.chantierId,
    });

    await expect(
      service.updatePaiement('depense-1', 'company-1', { statut: 'PAYEE' }),
    ).rejects.toThrow('La date de paiement est obligatoire');
    expect(depenseUpdateMany).not.toHaveBeenCalled();
  });

  it('rejects a missing chantier filter instead of broadening the expense query', async () => {
    await expect(service.findByChantier('', 'company-1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not update an expense belonging to another company', async () => {
    depenseFindFirst.mockResolvedValue(null);

    await expect(
      service.updatePaiement('depense-1', 'company-1', {
        statut: 'PAYEE',
        datePaiement: '2026-10-12',
      }),
    ).rejects.toThrow('Dépense introuvable');
    expect(depenseUpdateMany).not.toHaveBeenCalled();
  });
});
