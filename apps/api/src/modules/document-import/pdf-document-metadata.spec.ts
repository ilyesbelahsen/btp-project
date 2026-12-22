import { getPdfPageCount } from './pdf-document-metadata';

describe('getPdfPageCount', () => {
  it('counts explicit page objects without counting the Pages tree', () => {
    const pdf = Buffer.from(
      [
        '%PDF-1.7',
        '1 0 obj << /Type /Pages /Count 2 >> endobj',
        '2 0 obj << /Type /Page /Parent 1 0 R >> endobj',
        '3 0 obj << /Type /Page /Parent 1 0 R >> endobj',
        '%%EOF',
      ].join('\n'),
    );

    expect(getPdfPageCount(pdf)).toBe(2);
  });

  it('does not claim a complete count when the PDF uses compressed object streams', () => {
    const pdf = Buffer.from(
      '%PDF-1.7\n1 0 obj << /Type /ObjStm /N 2 >> endobj\n%%EOF',
    );

    expect(getPdfPageCount(pdf)).toBeNull();
  });
});
