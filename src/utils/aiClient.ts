export interface NarrationRequest {
  sectionTitle: string;
  weekLabel: string;
  dateRange: string;
  dataSummary: unknown;
  existingNote?: string;
}

export async function generateEpidemiologyNarration(
  payload: NarrationRequest
): Promise<string> {
  const res = await fetch("/api/ai/narration", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Gagal menghasilkan narasi epidemiologi.");
  }
  return String(data.narration || "").trim();
}

export async function generateAutoConclusions(
  bulletinSummary: unknown
): Promise<string[]> {
  const res = await fetch("/api/ai/conclusions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bulletinSummary }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Gagal membuat kesimpulan otomatis.");
  }
  return Array.isArray(data.conclusions) ? data.conclusions : [];
}
