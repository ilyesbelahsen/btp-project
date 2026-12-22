import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { validateExcelWorkbook } from './excel-document.validator';
import { getPdfPageCount } from './pdf-document-metadata';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const PDF_TYPE = 'application/pdf';
const XLSX_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export type ValidatedDocumentFile = {
  buffer: Buffer;
  contentType: typeof PDF_TYPE | typeof XLSX_TYPE;
  fileName: string;
  workbookStats?: { worksheetCount: number; rowCount: number };
  pdfPageCount?: number | null;
};

@Injectable()
export class DocumentImportStorage {
  private client: S3Client | undefined;

  constructor(private readonly config: ConfigService) {}

  validateFile(file: Express.Multer.File | undefined): ValidatedDocumentFile {
    if (!file?.buffer?.length) {
      throw new BadRequestException('Le document est vide ou manquant');
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('Le document ne doit pas dépasser 10 Mo');
    }

    const rawFileName = file.originalname.split(/[\\/]/).pop() ?? '';
    const fileName =
      Array.from(rawFileName)
        .filter((character) => {
          const code = character.charCodeAt(0);
          return code >= 32 && code !== 127;
        })
        .join('')
        .slice(0, 255) || 'document';
    const lowerName = fileName.toLowerCase();
    const isPdf =
      file.mimetype === PDF_TYPE &&
      lowerName.endsWith('.pdf') &&
      file.buffer.subarray(0, 5).toString() === '%PDF-';
    const isXlsx =
      file.mimetype === XLSX_TYPE &&
      lowerName.endsWith('.xlsx') &&
      file.buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));

    if (!isPdf && !isXlsx) {
      throw new BadRequestException(
        'Seuls les fichiers PDF et Excel .xlsx valides sont acceptés',
      );
    }
    const workbookStats = isXlsx
      ? validateExcelWorkbook(file.buffer)
      : undefined;

    return {
      buffer: file.buffer,
      contentType: isPdf ? PDF_TYPE : XLSX_TYPE,
      fileName,
      ...(workbookStats && { workbookStats }),
      ...(isPdf && { pdfPageCount: getPdfPageCount(file.buffer) }),
    };
  }

  async upload(companyId: string, document: ValidatedDocumentFile) {
    const objectKey = `companies/${companyId}/document-imports/${randomUUID()}`;
    try {
      await this.getClient().send(
        new PutObjectCommand({
          Bucket: this.getBucket(),
          Key: objectKey,
          Body: document.buffer,
          ContentType: document.contentType,
        }),
      );
    } catch {
      throw new ServiceUnavailableException(
        'Impossible de stocker le document temporaire',
      );
    }
    return objectKey;
  }

  async download(objectKey: string): Promise<Buffer> {
    try {
      const result = await this.getClient().send(
        new GetObjectCommand({ Bucket: this.getBucket(), Key: objectKey }),
      );
      if (!result.Body) {
        throw new ServiceUnavailableException(
          'Le document temporaire est indisponible',
        );
      }
      return Buffer.from(await result.Body.transformToByteArray());
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException(
        'Impossible de lire le document temporaire',
      );
    }
  }

  async delete(objectKey: string) {
    await this.getClient().send(
      new DeleteObjectCommand({ Bucket: this.getBucket(), Key: objectKey }),
    );
  }

  private getClient() {
    if (this.client) return this.client;

    const region = this.config.get<string>('S3_REGION');
    const endpoint = this.config.get<string>('S3_ENDPOINT');
    const accessKeyId = this.config.get<string>('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('S3_SECRET_ACCESS_KEY');
    if (!region || Boolean(accessKeyId) !== Boolean(secretAccessKey)) {
      throw new ServiceUnavailableException(
        'Le stockage documentaire S3 n’est pas correctement configuré',
      );
    }

    this.client = new S3Client({
      region,
      endpoint,
      forcePathStyle: Boolean(endpoint),
      ...(accessKeyId && secretAccessKey
        ? { credentials: { accessKeyId, secretAccessKey } }
        : {}),
    });
    return this.client;
  }

  private getBucket() {
    const bucket = this.config.get<string>('S3_BUCKET');
    if (!bucket) {
      throw new ServiceUnavailableException(
        'Le stockage documentaire S3 n’est pas correctement configuré',
      );
    }
    return bucket;
  }
}
