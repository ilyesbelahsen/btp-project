export function getPdfPageCount(buffer: Buffer): number | null {
  const pdfContent = buffer.toString('latin1');
  if (/\/Type\s*\/ObjStm\b/.test(pdfContent)) return null;

  const objects = pdfContent.matchAll(/\b\d+\s+\d+\s+obj\b([\s\S]*?)endobj/g);
  let pageCount = 0;
  for (const object of objects) {
    const objectBody = object[1] ?? '';
    const streamStart = objectBody.search(/(?:\r\n|\n|\r)stream(?:\r\n|\n|\r)/);
    const dictionary =
      streamStart === -1 ? objectBody : objectBody.slice(0, streamStart);
    if (/\/Type\s*\/Page\b/.test(dictionary)) pageCount += 1;
  }
  return pageCount;
}
