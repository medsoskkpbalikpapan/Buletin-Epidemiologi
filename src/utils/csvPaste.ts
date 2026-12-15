export function parseTabularPaste(rawText: string): string[][] {
  const lines = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  return lines.map((line) => {
    if (line.includes("\t")) {
      return line.split("\t").map((cell) => cell.trim());
    }
    if (line.includes(";")) {
      return line.split(";").map((cell) => cell.trim());
    }
    return line.split(",").map((cell) => cell.trim());
  });
}

export function parseIndonesianNumber(raw: string | undefined): number {
  if (!raw) return 0;
  // Remove thousand separators like 40.302 when formatted as Indonesian integer, or standard digits
  const cleaned = raw.replace(/\s+/g, "").replace(/\./g, "").replace(/,/g, ".");
  const num = Number(cleaned);
  return Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
}

export function formatIdNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(n));
}
