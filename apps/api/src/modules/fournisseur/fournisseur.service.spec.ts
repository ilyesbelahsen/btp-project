import type { PrismaService } from '../prisma/prisma.service';
import type { FournisseurDocumentStorage } from './fournisseur-document.storage';
import { FournisseurService } from './fournisseur.service';

describe('FournisseurService', () => {
  const findFirst = jest.fn();
  const findMany = jest.fn();
  const create = jest.fn();
  const update = jest.fn();
  const deleteFournisseur = jest.fn();
  const createDocument = jest.fn();
  const findDocument = jest.fn();
  const updateDocument = jest.fn();
  const deleteDocument = jest.fn();
  const documentStorage = {
    delete: jest.fn(),
    getDownloadUrl: jest.fn(),
    upload: jest.fn(),
  };
  const service = new FournisseurService(
    {
      fournisseur: {
        findFirst,
        findMany,
        create,
        update,
        delete: deleteFournisseur,
      },
      fournisseurDocument: {
        create: createDocument,
        findFirst: findDocument,
        update: updateDocument,
        delete: deleteDocument,
        deleteMany: deleteDocument,
      },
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
        domaine: true,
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
      domaine: 'Matériaux',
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
        domaine: 'Matériaux',
        fonction: undefined,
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
          domaine: undefined,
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

  it('updates contact details only within the authenticated company', async () => {
    findFirst.mockResolvedValue({ id: 'supplier-1', type: 'MATERIAUX' });
    const updatedSupplier = { id: 'supplier-1', name: 'Matériaux B' };
    update.mockResolvedValue(updatedSupplier);

    await expect(
      service.update('supplier-1', 'company-1', {
        type: 'MATERIAUX',
        companyName: ' Matériaux B ',
        commercialFirstName: ' Anne ',
        commercialLastName: ' Martin ',
      }),
    ).resolves.toBe(updatedSupplier);

    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'supplier-1', companyId: 'company-1' },
      select: { id: true, type: true },
    });
    expect(update).toHaveBeenCalledWith({
      where: { id_companyId: { id: 'supplier-1', companyId: 'company-1' } },
      data: {
        name: 'Matériaux B',
        companyName: 'Matériaux B',
        commercialFirstName: 'Anne',
        commercialLastName: 'Martin',
        commercialPhone: null,
        commercialEmail: null,
        domaine: null,
        fonction: null,
        firstName: null,
        lastName: null,
        phone: null,
        email: null,
      },
      select: {
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialFirstName: true,
        commercialLastName: true,
        commercialPhone: true,
        commercialEmail: true,
        domaine: true,
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
      },
    });
  });

  it('prevents deleting contacts that are referenced by expenses', async () => {
    findFirst.mockResolvedValue({
      id: 'supplier-1',
      _count: { depenses: 2 },
      documents: [],
    });

    await expect(service.delete('supplier-1', 'company-1')).rejects.toThrow(
      'lié à une ou plusieurs dépenses',
    );

    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'supplier-1', companyId: 'company-1' },
      select: {
        id: true,
        _count: { select: { depenses: true } },
        documents: { select: { objectKey: true } },
      },
    });
    expect(deleteFournisseur).not.toHaveBeenCalled();
  });

  it('deletes an unreferenced contact and removes its stored documents', async () => {
    findFirst.mockResolvedValue({
      id: 'supplier-1',
      _count: { depenses: 0 },
      documents: [
        { objectKey: 'companies/company-1/fournisseurs/supplier-1/file' },
      ],
    });
    deleteFournisseur.mockResolvedValue({ id: 'supplier-1' });
    documentStorage.delete.mockResolvedValue(undefined);

    await expect(service.delete('supplier-1', 'company-1')).resolves.toEqual({
      id: 'supplier-1',
    });

    expect(deleteFournisseur).toHaveBeenCalledWith({
      where: { id_companyId: { id: 'supplier-1', companyId: 'company-1' } },
    });
    expect(documentStorage.delete).toHaveBeenCalledWith(
      'companies/company-1/fournisseurs/supplier-1/file',
    );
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
        customType: null,
        fileName: 'urssaf.pdf',
        contentType: 'application/pdf',
        objectKey: 'companies/company-1/fournisseurs/supplier-1/file-id',
      },
      select: {
        id: true,
        type: true,
        customType: true,
        fileName: true,
        uploadedAt: true,
      },
    });
  });

  it('stores the custom label for an "other" subcontractor document', async () => {
    findFirst.mockResolvedValue({ id: 'supplier-1' });
    documentStorage.upload.mockResolvedValue({
      objectKey: 'companies/company-1/fournisseurs/supplier-1/file-id',
      contentType: 'application/pdf',
      fileName: 'habilitation.pdf',
    });
    createDocument.mockResolvedValue({
      id: 'doc-2',
      type: 'AUTRE',
      customType: 'Habilitation électrique',
    });

    await service.addDocument(
      'supplier-1',
      'company-1',
      'AUTRE',
      {
        buffer: Buffer.from('%PDF-'),
        mimetype: 'application/pdf',
        originalname: 'habilitation.pdf',
        size: 5,
      } as Express.Multer.File,
      ' Habilitation électrique ',
    );

    expect(createDocument).toHaveBeenCalledWith({
      data: {
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
        type: 'AUTRE',
        customType: 'Habilitation électrique',
        fileName: 'habilitation.pdf',
        contentType: 'application/pdf',
        objectKey: 'companies/company-1/fournisseurs/supplier-1/file-id',
      },
      select: {
        id: true,
        type: true,
        customType: true,
        fileName: true,
        uploadedAt: true,
      },
    });
  });

  it('updates document metadata and replaces the stored file when supplied', async () => {
    findDocument.mockResolvedValue({
      id: 'doc-1',
      objectKey: 'companies/company-1/fournisseurs/supplier-1/old',
    });
    documentStorage.upload.mockResolvedValue({
      objectKey: 'companies/company-1/fournisseurs/supplier-1/new',
      contentType: 'application/pdf',
      fileName: 'habilitation-v2.pdf',
    });
    updateDocument.mockResolvedValue({
      id: 'doc-1',
      type: 'AUTRE',
      customType: 'Habilitation électrique',
      fileName: 'habilitation-v2.pdf',
      uploadedAt: new Date(),
    });
    const file = {
      buffer: Buffer.from('%PDF-'),
      mimetype: 'application/pdf',
      originalname: 'habilitation-v2.pdf',
      size: 5,
    } as Express.Multer.File;

    await service.updateDocument(
      'supplier-1',
      'doc-1',
      'company-1',
      'AUTRE',
      ' Habilitation électrique ',
      file,
    );

    expect(findDocument).toHaveBeenCalledWith({
      where: {
        id: 'doc-1',
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
      },
      select: { id: true, objectKey: true },
    });
    expect(updateDocument).toHaveBeenCalledWith({
      where: {
        id: 'doc-1',
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
      },
      data: {
        type: 'AUTRE',
        customType: 'Habilitation électrique',
        objectKey: 'companies/company-1/fournisseurs/supplier-1/new',
        contentType: 'application/pdf',
        fileName: 'habilitation-v2.pdf',
      },
      select: {
        id: true,
        type: true,
        customType: true,
        fileName: true,
        uploadedAt: true,
      },
    });
    expect(documentStorage.delete).toHaveBeenCalledWith(
      'companies/company-1/fournisseurs/supplier-1/old',
    );
  });

  it('deletes a document only within its tenant and supplier', async () => {
    findDocument.mockResolvedValue({
      id: 'doc-1',
      objectKey: 'companies/company-1/fournisseurs/supplier-1/file',
    });
    deleteDocument.mockResolvedValue({ count: 1 });

    await service.deleteDocument('supplier-1', 'doc-1', 'company-1');

    expect(findDocument).toHaveBeenCalledWith({
      where: {
        id: 'doc-1',
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
      },
      select: { id: true, objectKey: true },
    });
    expect(deleteDocument).toHaveBeenCalledWith({
      where: {
        id: 'doc-1',
        fournisseurId: 'supplier-1',
        companyId: 'company-1',
      },
    });
    expect(documentStorage.delete).toHaveBeenCalledWith(
      'companies/company-1/fournisseurs/supplier-1/file',
    );
  });

  it('removes an uploaded object if its database record cannot be created', async () => {
    findFirst.mockResolvedValue({ id: 'supplier-1' });
    documentStorage.upload.mockResolvedValue({
      objectKey: 'companies/company-1/fournisseurs/supplier-1/orphan',
      contentType: 'application/pdf',
      fileName: 'urssaf.pdf',
    });
    createDocument.mockRejectedValue(new Error('database write failed'));
    documentStorage.delete.mockResolvedValue(undefined);

    await expect(
      service.addDocument('supplier-1', 'company-1', 'URSSAF', {
        buffer: Buffer.from('%PDF-'),
        mimetype: 'application/pdf',
        originalname: 'urssaf.pdf',
        size: 5,
      } as Express.Multer.File),
    ).rejects.toThrow('database write failed');

    expect(documentStorage.delete).toHaveBeenCalledWith(
      'companies/company-1/fournisseurs/supplier-1/orphan',
    );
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
