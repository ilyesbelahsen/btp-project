import { deflateRawSync } from 'node:zlib';
import { validateExcelWorkbook } from './excel-document.validator';

type ArchiveFile = { name: string; content: Buffer };

function createZip(files: ArchiveFile[]) {
  const localRecords: Buffer[] = [];
  const centralRecords: Buffer[] = [];
  let localOffset = 0;

  for (const archiveFile of files) {
    const name = Buffer.from(archiveFile.name);
    const compressed = deflateRawSync(archiveFile.content);
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(archiveFile.content.length, 22);
    localHeader.writeUInt16LE(name.length, 26);
    const localRecord = Buffer.concat([localHeader, name, compressed]);
    localRecords.push(localRecord);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(archiveFile.content.length, 24);
    centralHeader.writeUInt16LE(name.length, 28);
    centralHeader.writeUInt32LE(localOffset, 42);
    centralRecords.push(Buffer.concat([centralHeader, name]));
    localOffset += localRecord.length;
  }

  const centralDirectory = Buffer.concat(centralRecords);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(files.length, 8);
  endRecord.writeUInt16LE(files.length, 10);
  endRecord.writeUInt32LE(centralDirectory.length, 12);
  endRecord.writeUInt32LE(localOffset, 16);
  return Buffer.concat([...localRecords, centralDirectory, endRecord]);
}

function workbookWithRows(
  rowCount: number,
  extraFiles: ArchiveFile[] = [],
  rowTag = 'row',
) {
  const rows = Array.from(
    { length: rowCount },
    (_, index) => `<${rowTag} r="${index + 1}"/>`,
  ).join('');
  return createZip([
    { name: 'xl/workbook.xml', content: Buffer.from('<workbook/>') },
    {
      name: 'xl/worksheets/sheet1.xml',
      content: Buffer.from(
        `<worksheet><sheetData>${rows}</sheetData></worksheet>`,
      ),
    },
    ...extraFiles,
  ]);
}

describe('validateExcelWorkbook', () => {
  it('accepts a worksheet at the documented 1,000-row limit', () => {
    expect(() => validateExcelWorkbook(workbookWithRows(1000))).not.toThrow();
  });

  it('rejects a worksheet above the row limit instead of allowing partial extraction', () => {
    expect(() =>
      validateExcelWorkbook(workbookWithRows(1001, [], 'x:row')),
    ).toThrow('aucune extraction partielle');
  });

  it('rejects a macro-enabled workbook even when the extension was changed', () => {
    expect(() =>
      validateExcelWorkbook(
        workbookWithRows(1, [
          { name: 'xl/vbaProject.bin', content: Buffer.from('macro') },
        ]),
      ),
    ).toThrow('contenant des macros');
  });
});
