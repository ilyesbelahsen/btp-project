import type { PrismaService } from '../prisma/prisma.service';
import type { FournisseurDocumentStorage } from './fournisseur-document.storage';
import { FournisseurService } from './fournisseur.service';

describe('FournisseurService', () => {
  const findFirst = jest.fn();
  const findMany = jest.fn();
  const create = jest.fn();
  const createDocument = jest.fn();
  const documentStorage = {
    getDownloadUrl: jest.fn(),
    upload: jest.fn(),
  };
  const service = new FournisseurService(
    {
      fournisseur: { findFirst, findMany, create },
      fournisseurDocument: { create: createDocument },
    } as unknown as PrismaService,
    documentStorage as unknown as FournisseurDocumentStorage,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists only the requested supplier type in the current company', async () => {
    findMany.mockResolvedValue([]);

    await service.findByType('company-1', 'MATERIAUX');

    expect(findMany).toHaveBeenCalledWith({
      where: { companyId: 'company-1', type: 'MATERIAUX' },
      orderBy: { name: 'asc' },
      select: expect.objectContaining({
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialEmail: true,
      }),
    });
  });

  it('creates a supplier under the authenticated company', async () => {
    create.mockResolvedValue({});

    await service.create('company-1', {
      type: 'MATERIAUX',
      companyName: ' Matériaux Dupont ',
      commercialFirstName: ' Anne ',
      commercialLastName: ' Martin ',
      commercialEmail: ' anne@example.fr ',
      fonction: 'Responsable commercial',
    });

    expect(create).toHaveBeenCalledWith({
      data: {
        companyId: 'company-1',
        name: 'Matériaux Dupont',
        type: 'MATERIAUX',
        companyName: 'Matériaux Dupont',
        commercialFirstName: 'Anne',
        commercialLastName: 'Martin',
        commercialPhone: undefined,
        commercialEmail: 'anne@example.fr',
        fonction: 'Responsable commercial',
        firstName: undefined,
        lastName: undefined,
        phone: undefined,
        email: undefined,
      },
      select: expect.objectContaining({
        id: true,
        name: true,
        companyName: true,
        commercialEmail: true,
      }),
    });
  });

  it('creates a subcontractor with surname before first name and no supplier fields', async () => {
    create.mockResolvedValue({});

    await service.create('company-1', {
      type: 'SOUS_TRAITANCE',
      firstName: 'Jean',
      lastName: 'Dupont',
      phone: '0612345678',
      fonction: 'Chef de chantier',
      commercialFirstName: 'Ignored',
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Dupont Jean',
          type: 'SOUS_TRAITANCE',
          companyName: undefined,
          commercialFirstName: undefined,
          commercialLastName: undefined,
          commercialPhone: undefined,
          commercialEmail: undefined,
          fonction: 'Chef de chantier',
          firstName: 'Jean',
          lastName: 'Dupont',
          phone: '0612345678',
          email: undefined,
        }),
      }),
    );
  });

  it('looks up supplier details in the authenticated company', async () => {
    const fournisseur = {
      id: 'supplier-1',
      name: 'Matériaux A',
      type: 'MATERIAUX',
      documents: [],
    };
    findFirst.mockResolvedValue(fournisseur);

    await expect(service.findOne('supplier-1', 'company-1')).resolves.toEqual(
      fournisseur,
    );
    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'supplier-1', companyId: 'company-1' },
      select: expect.objectContaining({
        id: true,
        name: true,
        type: true,
        documents: { orderBy: { uploadedAt: 'desc' } },
      }),
    });
  });

  it('uploads subcontractor documents only after tenant-scoped lookup', async () => {
    findFirst.mockResolvedValue({ id: 'supplier-1' });
    documentStorage.upload.mockResolvedValue({
      objectKey: 'companies/company-1/fournisseurs/supplier-1/file-id',
      contentType: 'application/pdf',
      fileName: 'urssaf.pdf',
    });
    createDocument.mockResolvedValue({ id: 'doc-1', type: 'URSSAF' });
    const file = {
      buffer: Buffer.from('%PDF-'),
      mimetype: 'application/pdf',
      originalname: 'urssaf.pdf',
      size: 5,
    } as Express.Multer.File;

    await service.addDocument('supplier-1', 'company-1', 'URSSAF', file);

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        id: 'supplier-1',
        companyId: 'company-1',
        type: 'SOUS_TRAITANCE',
      },
      select: { id: true },
    });
    expect(createDocument).toHaveBeenCalledWith({
      data: {
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
        type: 'URSSAF',
        fileName: 'urssaf.pdf',
        contentType: 'application/pdf',
        objectKey: 'companies/company-1/fournisseurs/supplier-1/file-id',
      },
      select: {
        id: true,
        type: true,
        fileName: true,
        uploadedAt: true,
      },
    });
  });

  it('does not upload a document for a supplier outside the current company', async () => {
    findFirst.mockResolvedValue(null);

    await expect(
      service.addDocument(
        'foreign-supplier',
        'company-1',
        'URSSAF',
        {} as Express.Multer.File,
      ),
    ).rejects.toThrow('Sous-traitant introuvable');

    expect(documentStorage.upload).not.toHaveBeenCalled();
    expect(createDocument).not.toHaveBeenCalled();
  });
});
