export function formatElapsedTime(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    hours > 0 ? `${hours} h` : null,
    minutes > 0 ? `${minutes} min` : null,
    `${seconds} s`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function getUploadCompleteLabel(fileCount: number) {
  return fileCount > 1
    ? `${fileCount} documents envoyés — analyse et synchronisation en cours`
    : "Document envoyé — analyse IA en cours";
}
