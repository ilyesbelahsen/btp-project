import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_CONTENT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const;

@Injectable()
export class NoteFraisJustificatifStorage {
  private client: S3Client | undefined;

  constructor(private readonly config: ConfigService) {}

  async upload(
    companyId: string,
    noteFraisId: string,
    file: Express.Multer.File,
  ) {
    if (!file?.buffer?.length || file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(
        'Le justificatif est vide ou dépasse 10 Mo',
      );
    }
    if (
      !ALLOWED_CONTENT_TYPES.some(
        (contentType) => contentType === file.mimetype,
      ) ||
      !this.hasExpectedSignature(file.buffer, file.mimetype)
    ) {
      throw new BadRequestException(
        'Le justificatif doit être un PDF, JPG ou PNG valide',
      );
    }

    const objectKey = `companies/${companyId}/notes-de-frais/${noteFraisId}/${randomUUID()}`;
    await this.getClient().send(
      new PutObjectCommand({
        Bucket: this.getBucket(),
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const originalName =
      (file.originalname.split(/[\\/]/).pop() ?? '')
        .split('')
        .filter((character) => {
          const code = character.charCodeAt(0);
          return code >= 32 && code !== 127;
        })
        .join('')
        .slice(0, 255) || 'justificatif';

    return {
      objectKey,
      mimeType: file.mimetype,
      originalName,
      sizeBytes: file.size,
    };
  }

  async getDownloadUrl(objectKey: string) {
    return getSignedUrl(
      this.getClient(),
      new GetObjectCommand({
        Bucket: this.getBucket(),
        Key: objectKey,
      }),
      { expiresIn: 600 },
    );
  }

  async delete(objectKey: string) {
    await this.getClient().send(
      new DeleteObjectCommand({
        Bucket: this.getBucket(),
        Key: objectKey,
      }),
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

  private hasExpectedSignature(buffer: Buffer, contentType: string) {
    if (contentType === 'application/pdf') {
      return buffer.subarray(0, 5).toString() === '%PDF-';
    }
    if (contentType === 'image/png') {
      return buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    }
    return (
      contentType === 'image/jpeg' &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
}
