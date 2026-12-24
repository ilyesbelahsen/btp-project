export function headerCell(
  label: string,
  merge: { mergeAcross?: number; mergeDown?: boolean } = {},
): string {
  const mergeAttributes = [
    merge.mergeAcross !== undefined
      ? `ss:MergeAcross="${merge.mergeAcross}"`
      : "",
    merge.mergeDown ? 'ss:MergeDown="1"' : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<Cell${mergeAttributes ? ` ${mergeAttributes}` : ""}><Data ss:Type="String">${escapeXml(label)}</Data></Cell>`;
}

export function textCell(value: string): string {
  return `<Cell><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`;
}

export function numberCell(value: number, style: string): string {
  return `<Cell ss:StyleID="${style}"><Data ss:Type="Number">${value}</Data></Cell>`;
}

export function emptyCell(): string {
  return "<Cell/>";
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
