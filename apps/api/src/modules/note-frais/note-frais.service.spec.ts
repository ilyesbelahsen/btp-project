import { Readable } from 'node:stream';
import { NoteFraisService } from './note-frais.service';
import type { PrismaService } from '../prisma/prisma.service';
import type { CreateNoteFraisDto } from './dto/create-note-frais.dto';
import type { NoteFraisJustificatifStorage } from './note-frais-justificatif.storage';

describe('NoteFraisService', () => {
  const userFindFirst = jest.fn();
  const chantierFindFirst = jest.fn();
  const noteFraisCreate = jest.fn();
  const noteFraisFindFirst = jest.fn();
  const noteFraisFindMany = jest.fn();
  const noteFraisUpdateMany = jest.fn();
  const historiqueCreate = jest.fn();
  const justificatifStorage = {
    upload: jest.fn().mockResolvedValue({
      objectKey: 'companies/company-1/notes-de-frais/note-1/file-id',
      mimeType: 'application/pdf',
      originalName: 'facture.pdf',
      sizeBytes: 5,
    }),
    delete: jest.fn().mockResolvedValue(undefined),
    getDownloadUrl: jest.fn().mockResolvedValue('https://storage.example/file'),
  };
  const transaction = {
    noteFrais: {
      create: noteFraisCreate,
      updateMany: noteFraisUpdateMany,
    },
    noteFraisHistorique: { create: historiqueCreate },
  };
  const prisma = {
    user: { findFirst: userFindFirst },
    chantier: { findFirst: chantierFindFirst },
    noteFrais: {
      findFirst: noteFraisFindFirst,
      findMany: noteFraisFindMany,
      create: noteFraisCreate,
      updateMany: noteFraisUpdateMany,
    },
    noteFraisHistorique: { create: historiqueCreate },
    $transaction: jest.fn((callback) => callback(transaction)),
  } as unknown as PrismaService;
  const service = new NoteFraisService(
    prisma,
    justificatifStorage as unknown as NoteFraisJustificatifStorage,
  );
  const dto: CreateNoteFraisDto = {
    chantierId: 'chantier-1',
    categorie: 'TRANSPORT',
    montant: 24.5,
    date: '2026-12-12',
    description: 'Péage pour le déplacement',
  };
  const listedNote = {
    id: 'note-1',
    companyId: 'company-1',
    chantierId: dto.chantierId,
    declarantId: 'user-1',
    categorie: dto.categorie,
    montant: dto.montant,
    description: dto.description,
    date: new Date(dto.date),
    statut: 'EN_ATTENTE',
    motifRejet: null,
    traiteeAt: null,
    dateRemboursement: null,
    traiteeParId: null,
    rembourseeParId: null,
    createdAt: new Date(dto.date),
    updatedAt: new Date(dto.date),
    justificatifObjectKey: 'companies/company-1/notes-de-frais/note-1/file-id',
    justificatifMimeType: 'application/pdf',
    justificatifOriginalName: 'facture.pdf',
    justificatifSizeBytes: 5,
    justificatifUploadedAt: new Date(dto.date),
    chantier: { id: dto.chantierId, name: 'Chantier test' },
    declarant: { id: 'user-1', firstName: 'Alex', lastName: 'Martin' },
    traiteePar: null,
    rembourseePar: null,
    historique: [],
  };
  const justificatif = {
    fieldname: 'justificatif',
    originalname: 'facture.pdf',
    encoding: '7bit',
    mimetype: 'application/pdf',
    size: 5,
    buffer: Buffer.from('%PDF-'),
    stream: Readable.from([]),
    destination: '',
    filename: '',
    path: '',
  } satisfies Express.Multer.File;

  beforeEach(() => {
    jest.clearAllMocks();
    userFindFirst.mockResolvedValue({ id: 'user-1' });
    chantierFindFirst.mockResolvedValue({ id: dto.chantierId });
    noteFraisCreate.mockResolvedValue({ id: 'note-1' });
    noteFraisFindFirst.mockResolvedValue(listedNote);
    noteFraisUpdateMany.mockResolvedValue({ count: 1 });
    historiqueCreate.mockResolvedValue({ id: 'history-1' });
  });

  it('creates a company-scoped claim for the authenticated declarant', async () => {
    const response = await service.create(
      'company-1',
      'user-1',
      'PATRON',
      dto,
      justificatif,
    );

    expect(userFindFirst).toHaveBeenCalledWith({
      where: { id: 'user-1', companyId: 'company-1' },
      select: { id: true },
    });
    expect(noteFraisCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          companyId: 'company-1',
          chantierId: dto.chantierId,
          declarantId: 'user-1',
          montant: dto.montant,
          justificatifObjectKey: expect.any(String),
          justificatifMimeType: 'application/pdf',
          justificatifOriginalName: 'facture.pdf',
          justificatifSizeBytes: 5,
        }),
      }),
    );
    expect(justificatifStorage.upload).toHaveBeenCalledWith(
      'company-1',
      expect.any(String),
      justificatif,
    );
    expect(historiqueCreate).toHaveBeenCalledWith({
      data: {
        noteFraisId: expect.any(String),
        companyId: 'company-1',
        statut: 'EN_ATTENTE',
        auteurId: 'user-1',
      },
    });
    expect(response.justificatif).toMatchObject({
      fileName: 'facture.pdf',
      mimeType: 'application/pdf',
      downloadUrl: 'https://storage.example/file',
    });
  });

  it('does not create a claim for a chantier from another company', async () => {
    chantierFindFirst.mockResolvedValue(null);

    await expect(
      service.create('company-1', 'user-1', 'PATRON', dto, justificatif),
    ).rejects.toThrow('Chantier introuvable');
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(justificatifStorage.upload).not.toHaveBeenCalled();
  });

  it('limits conductors to their assigned chantiers', async () => {
    chantierFindFirst
      .mockResolvedValueOnce({ id: dto.chantierId })
      .mockResolvedValueOnce(null);

    await expect(
      service.create('company-1', 'user-1', 'CONDUCTEUR', dto, justificatif),
    ).rejects.toThrow('Chantier introuvable');
    expect(chantierFindFirst).toHaveBeenLastCalledWith({
      where: {
        id: dto.chantierId,
        companyId: 'company-1',
        conducteurs: { some: { id: 'user-1' } },
      },
      select: { id: true },
    });
  });

  it('removes an uploaded justificatif when the database transaction fails', async () => {
    historiqueCreate.mockRejectedValueOnce(new Error('database failure'));

    await expect(
      service.create('company-1', 'user-1', 'PATRON', dto, justificatif),
    ).rejects.toThrow('database failure');

    expect(justificatifStorage.delete).toHaveBeenCalledWith(
      'companies/company-1/notes-de-frais/note-1/file-id',
    );
  });

  it('requires a rejection reason and only controls claims in the company', async () => {
    await expect(
      service.controler('note-1', 'company-1', 'reviewer-1', {
        statut: 'REJETEE',
      }),
    ).rejects.toThrow('Le motif de rejet est obligatoire');
    expect(noteFraisUpdateMany).not.toHaveBeenCalled();

    noteFraisFindFirst.mockResolvedValueOnce(null);
    await expect(
      service.controler('note-1', 'company-1', 'reviewer-1', {
        statut: 'ACCEPTEE',
      }),
    ).rejects.toThrow('Note de frais introuvable');
    expect(noteFraisFindFirst).toHaveBeenLastCalledWith({
      where: { id: 'note-1', companyId: 'company-1' },
      select: { id: true, statut: true },
    });
  });

  it('records validation decisions with their author and rejection reason', async () => {
    noteFraisFindFirst
      .mockResolvedValueOnce({ id: 'note-1', statut: 'EN_ATTENTE' })
      .mockResolvedValueOnce({ ...listedNote, statut: 'REJETEE' });

    await service.controler('note-1', 'company-1', 'reviewer-1', {
      statut: 'REJETEE',
      motifRejet: 'Justificatif manquant',
    });

    expect(noteFraisUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'note-1', companyId: 'company-1', statut: 'EN_ATTENTE' },
        data: expect.objectContaining({
          statut: 'REJETEE',
          motifRejet: 'Justificatif manquant',
          traiteeParId: 'reviewer-1',
        }),
      }),
    );
    expect(historiqueCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          noteFraisId: 'note-1',
          companyId: 'company-1',
          statut: 'REJETEE',
          motif: 'Justificatif manquant',
          auteurId: 'reviewer-1',
        }),
      }),
    );
  });

  it('does not reimburse a claim before it has been accepted', async () => {
    noteFraisFindFirst.mockResolvedValue({
      id: 'note-1',
      statut: 'EN_ATTENTE',
    });

    await expect(
      service.rembourser('note-1', 'company-1', 'reviewer-1', '2026-12-23'),
    ).rejects.toThrow('Seule une note de frais acceptée peut être remboursée');
    expect(noteFraisUpdateMany).not.toHaveBeenCalled();
  });

  it('records the reimbursement date and actor for an accepted claim', async () => {
    noteFraisFindFirst
      .mockResolvedValueOnce({ id: 'note-1', statut: 'ACCEPTEE' })
      .mockResolvedValueOnce({ ...listedNote, statut: 'REMBOURSEE' });

    await service.rembourser('note-1', 'company-1', 'reviewer-1', '2026-12-23');

    expect(noteFraisUpdateMany).toHaveBeenCalledWith({
      where: { id: 'note-1', companyId: 'company-1', statut: 'ACCEPTEE' },
      data: {
        statut: 'REMBOURSEE',
        dateRemboursement: new Date('2026-12-23'),
        rembourseeParId: 'reviewer-1',
      },
    });
  });
});
