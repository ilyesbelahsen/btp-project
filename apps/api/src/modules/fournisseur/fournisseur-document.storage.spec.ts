import type { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import { FournisseurDocumentStorage } from './fournisseur-document.storage';

describe('FournisseurDocumentStorage', () => {
  it('rejects a file whose content does not match its declared PDF type', async () => {
    const storage = new FournisseurDocumentStorage(
      {} as unknown as ConfigService,
    );

    await expect(
      storage.upload('company-1', 'supplier-1', {
        buffer: Buffer.from('not a PDF'),
        mimetype: 'application/pdf',
        originalname: 'fake.pdf',
        size: 10,
      } as Express.Multer.File),
    ).rejects.toThrow(BadRequestException);
  });
});
