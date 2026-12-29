export interface NarrationRequest {
  sectionTitle: string;
  weekLabel: string;
  dateRange: string;
  dataSummary: unknown;
  existingNote?: string;
}

async function parseJsonResponse<T>(
  res: Response,
  fallbackError: string
): Promise<T> {
  const contentType = res.headers.get("content-type") || "";
  const rawText = await res.text();

  if (contentType.includes("application/json")) {
    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      throw new Error(fallbackError);
    }
    if (!res.ok) {
      const serverError =
        typeof data.error === "string" && data.error.trim()
          ? data.error.trim()
          : fallbackError;
      throw new Error(serverError);
    }
    return data as T;
  }

  // Non-JSON response (e.g. HTML/plain-text 404 or gateway error from proxy)
  if (res.status === 404) {
    throw new Error(
      "Layanan AI tidak ditemukan pada server (404). Muat ulang halaman atau pastikan aplikasi dibuka melalui server aktif."
    );
  }
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    throw new Error(
      "Server AI sedang sibuk sementara. Silakan tunggu beberapa detik lalu coba lagi."
    );
  }
  throw new Error(
    rawText.trim() && rawText.trim().length < 180
      ? `${fallbackError} (${rawText.trim()})`
      : fallbackError
  );
}

export async function generateEpidemiologyNarration(
  payload: NarrationRequest
): Promise<string> {
  const res = await fetch("/api/ai/narration", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ narration?: string }>(
    res,
    "Gagal menghasilkan narasi epidemiologi."
  );
  const text = String(data.narration || "").trim();
  if (!text) {
    throw new Error("Narasi yang dihasilkan kosong. Silakan coba lagi.");
  }
  return text;
}

export async function generateAutoConclusions(
  bulletinSummary: unknown
): Promise<string[]> {
  const res = await fetch("/api/ai/conclusions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bulletinSummary }),
  });
  const data = await parseJsonResponse<{ conclusions?: unknown }>(
    res,
    "Gagal membuat kesimpulan otomatis."
  );
  const list = Array.isArray(data.conclusions) ? data.conclusions : [];
  if (list.length === 0) {
    throw new Error("Poin kesimpulan yang dihasilkan kosong. Silakan coba lagi.");
  }
  return list.map((item) => String(item));
}
