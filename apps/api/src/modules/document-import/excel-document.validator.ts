import { BadRequestException } from '@nestjs/common';
import { inflateRawSync } from 'node:zlib';

const ZIP_LOCAL_FILE_SIGNATURE = 0x04034b50;
const ZIP_CENTRAL_FILE_SIGNATURE = 0x02014b50;
const ZIP_END_SIGNATURE = 0x06054b50;
const MAX_SHEET_XML_BYTES = 30 * 1024 * 1024;
const MAX_WORKBOOK_UNCOMPRESSED_BYTES = 200 * 1024 * 1024;
const MAX_ROWS_PER_SHEET = 1000;

type ZipEntry = {
  fileName: string;
  flags: number;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
};

function findEndOfCentralDirectory(buffer: Buffer) {
  const minimumOffset = Math.max(0, buffer.length - 22 - 65535);
  for (let offset = buffer.length - 22; offset >= minimumOffset; offset -= 1) {
    if (buffer.readUInt32LE(offset) === ZIP_END_SIGNATURE) return offset;
  }
  throw new BadRequestException('Le classeur Excel est illisible ou invalide');
}

function readCentralDirectory(buffer: Buffer): ZipEntry[] {
  const endOffset = findEndOfCentralDirectory(buffer);
  const entryCount = buffer.readUInt16LE(endOffset + 10);
  const directorySize = buffer.readUInt32LE(endOffset + 12);
  const directoryOffset = buffer.readUInt32LE(endOffset + 16);
  if (
    entryCount === 0xffff ||
    directoryOffset === 0xffffffff ||
    directorySize === 0xffffffff ||
    directoryOffset + directorySize > endOffset
  ) {
    throw new BadRequestException(
      'Les classeurs Excel de grande taille ou au format ZIP64 ne sont pas pris en charge',
    );
  }

  const entries: ZipEntry[] = [];
  let offset = directoryOffset;
  let totalUncompressedSize = 0;
  for (let index = 0; index < entryCount; index += 1) {
    if (
      offset + 46 > buffer.length ||
      buffer.readUInt32LE(offset) !== ZIP_CENTRAL_FILE_SIGNATURE
    ) {
      throw new BadRequestException(
        'Le classeur Excel est illisible ou invalide',
      );
    }

    const flags = buffer.readUInt16LE(offset + 8);
    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const fileNameStart = offset + 46;
    const fileNameEnd = fileNameStart + fileNameLength;
    const entryEnd = fileNameEnd + extraLength + commentLength;
    if (
      entryEnd > buffer.length ||
      compressedSize === 0xffffffff ||
      uncompressedSize === 0xffffffff ||
      localHeaderOffset === 0xffffffff
    ) {
      throw new BadRequestException(
        'Le format de ce classeur Excel n’est pas pris en charge',
      );
    }

    const fileName = buffer
      .subarray(fileNameStart, fileNameEnd)
      .toString('utf8');
    totalUncompressedSize += uncompressedSize;
    if (totalUncompressedSize > MAX_WORKBOOK_UNCOMPRESSED_BYTES) {
      throw new BadRequestException(
        'Le classeur Excel dépasse la limite de contenu décompressé',
      );
    }
    entries.push({
      fileName,
      flags,
      compressionMethod,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
    });
    offset = entryEnd;
  }
  if (offset !== directoryOffset + directorySize) {
    throw new BadRequestException(
      'Le classeur Excel est illisible ou invalide',
    );
  }
  return entries;
}

function readEntry(buffer: Buffer, entry: ZipEntry): Buffer {
  if (
    entry.flags & 1 ||
    ![0, 8].includes(entry.compressionMethod) ||
    entry.uncompressedSize > MAX_SHEET_XML_BYTES
  ) {
    throw new BadRequestException(
      'Le classeur Excel contient une feuille protégée ou trop volumineuse',
    );
  }
  const offset = entry.localHeaderOffset;
  if (
    offset + 30 > buffer.length ||
    buffer.readUInt32LE(offset) !== ZIP_LOCAL_FILE_SIGNATURE
  ) {
    throw new BadRequestException(
      'Le classeur Excel est illisible ou invalide',
    );
  }
  const fileNameLength = buffer.readUInt16LE(offset + 26);
  const extraLength = buffer.readUInt16LE(offset + 28);
  const dataStart = offset + 30 + fileNameLength + extraLength;
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > buffer.length) {
    throw new BadRequestException(
      'Le classeur Excel est illisible ou invalide',
    );
  }

  const compressedData = buffer.subarray(dataStart, dataEnd);
  let uncompressedData: Buffer;
  try {
    uncompressedData =
      entry.compressionMethod === 0
        ? compressedData
        : inflateRawSync(compressedData, {
            maxOutputLength: MAX_SHEET_XML_BYTES,
          });
  } catch {
    throw new BadRequestException(
      'Le classeur Excel est illisible ou invalide',
    );
  }
  if (uncompressedData.length !== entry.uncompressedSize) {
    throw new BadRequestException(
      'Le classeur Excel est illisible ou invalide',
    );
  }
  return uncompressedData;
}

export function validateExcelWorkbook(buffer: Buffer) {
  const entries = readCentralDirectory(buffer);
  if (
    entries.some((entry) =>
      entry.fileName.toLowerCase().endsWith('vbaproject.bin'),
    )
  ) {
    throw new BadRequestException(
      'Les classeurs Excel contenant des macros ne sont pas acceptés',
    );
  }

  const hasWorkbook = entries.some(
    (entry) => entry.fileName.toLowerCase() === 'xl/workbook.xml',
  );
  const worksheets = entries.filter((entry) =>
    /^xl\/worksheets\/sheet\d+\.xml$/i.test(entry.fileName),
  );
  if (!hasWorkbook || worksheets.length === 0) {
    throw new BadRequestException(
      'Le fichier ne contient pas un classeur Excel .xlsx valide',
    );
  }

  let rowCount = 0;
  for (const worksheet of worksheets) {
    const xml = readEntry(buffer, worksheet).toString('utf8');
    const sheetRowCount =
      xml.match(/<(?:[\w.-]+:)?row(?:\s|\/?>)/g)?.length ?? 0;
    if (sheetRowCount > MAX_ROWS_PER_SHEET) {
      throw new BadRequestException(
        'Une feuille dépasse la limite de 1 000 lignes ; aucune extraction partielle ne sera présentée',
      );
    }
    rowCount += sheetRowCount;
  }
  return { worksheetCount: worksheets.length, rowCount };
}
