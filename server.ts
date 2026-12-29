import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";
const AI_MODEL = "gemini-3.5-flash-lite";
const AI_TIMEOUT_MS = 18000;

let cachedClient: GoogleGenAI | null = null;
let cachedKey = "";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  if (!apiKey) return null;
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
        timeout: AI_TIMEOUT_MS,
      },
    });
    cachedKey = apiKey;
  }
  return cachedClient;
}

interface ParsedApiError {
  status: number;
  message: string;
  retryable: boolean;
}

function parseGeminiError(err: unknown): ParsedApiError {
  const raw = err instanceof Error ? err.message : String(err || "");
  let statusCode = 500;
  let detail = raw;

  // Attempt to extract structured status/message if SDK wraps JSON in error message
  const jsonStart = raw.indexOf("{");
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(raw.slice(jsonStart));
      const inner = parsed?.error ?? parsed;
      if (typeof inner?.code === "number") statusCode = inner.code;
      if (typeof inner?.message === "string") detail = inner.message;
    } catch {
      // Keep original string if not valid JSON
    }
  }

  const maybeStatus = (err as { status?: unknown })?.status;
  if (typeof maybeStatus === "number" && maybeStatus >= 400 && maybeStatus < 600) {
    statusCode = maybeStatus;
  }

  const upper = raw.toUpperCase();
  const retryable =
    statusCode === 503 ||
    statusCode === 502 ||
    statusCode === 504 ||
    upper.includes("UNAVAILABLE") ||
    upper.includes("HIGH DEMAND") ||
    upper.includes("OVERLOADED") ||
    upper.includes("TIMEOUT") ||
    upper.includes("ECONNRESET") ||
    upper.includes("FETCH FAILED");

  if (
    statusCode === 403 ||
    upper.includes("PERMISSION_DENIED") ||
    upper.includes("API_KEY_INVALID")
  ) {
    return {
      status: statusCode === 403 ? 403 : 400,
      message:
        "Kunci API Gemini tidak valid atau tidak memiliki izin. Silakan periksa panel Settings > Secrets.",
      retryable: false,
    };
  }

  if (statusCode === 429 || upper.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Kuota layanan AI sedang penuh. Silakan tunggu beberapa saat lalu coba lagi, atau periksa pengaturan kunci API di Settings > Secrets.",
      retryable: false,
    };
  }

  if (retryable) {
    return {
      status: 503,
      message:
        "Layanan AI sedang sibuk sementara. Silakan klik tombol sekali lagi dalam beberapa detik.",
      retryable: true,
    };
  }

  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: detail || "Gagal menghubungi layanan AI.",
    retryable: false,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const parsed = parseGeminiError(err);
      if (!parsed.retryable || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 700 * Math.pow(2, attempt - 1);
      await sleep(delayMs);
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // API endpoint for generating epidemiological narration per rubric
  app.post("/api/ai/narration", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY belum dikonfigurasi. Silakan periksa panel Settings > Secrets.",
        });
      }

      const { sectionTitle, weekLabel, dateRange, dataSummary, existingNote } =
        req.body ?? {};

      if (!sectionTitle || !dataSummary) {
        return res.status(400).json({
          error: "Data rubrik atau ringkasan angka tidak lengkap.",
        });
      }

      const prompt = `Susunlah narasi analisis epidemiologi singkat (2-4 kalimat) dalam Bahasa Indonesia formal dan lugas sesuai standar Buletin Epidemiologi Kementerian Kesehatan RI — Balai Kekarantinaan Kesehatan (BKK) Kelas I Balikpapan.

Konteks Laporan:
- Rubrik: ${String(sectionTitle).slice(0, 200)}
- Periode: ${String(weekLabel || "Minggu Epidemiologi").slice(0, 100)} (${String(dateRange || "").slice(0, 100)})
- Data Angka Input:
${JSON.stringify(dataSummary, null, 2).slice(0, 6000)}
${existingNote ? `- Catatan Tambahan/Draft: ${String(existingNote).slice(0, 500)}` : ""}

Aturan penulisan:
1. Sebutkan angka kunci, tren kenaikan/penurunan atau stabilitas, serta lokasi/wilayah kerja secara akurat sesuai data input. Jangan mengarang angka yang tidak ada di data.
2. Gunakan gaya bahasa laporan resmi surveilans kekarantinaan kesehatan Indonesia.
3. Langsung berikan paragraf narasi tanpa judul, tanpa markdown bold/bullet, dan tanpa kalimat pembuka/penutup percakapan.`;

      const interaction = await runWithRetry(
        () =>
          ai.interactions.create(
            {
              model: AI_MODEL,
              input: prompt,
              system_instruction:
                "Anda adalah epidemiolog ahli di Balai Kekarantinaan Kesehatan (BKK) Kelas I Balikpapan, Kementerian Kesehatan RI. Tugas Anda menulis narasi analisis epidemiologi mingguan yang akurat secara kuantitatif, ringkas (50-90 kata), objektif, dan profesional.",
              generation_config: { thinking_level: "minimal" },
              store: false,
            },
            { maxRetries: 1, timeout: AI_TIMEOUT_MS }
          ),
        2
      );

      const text = (interaction.output_text ?? "").trim();
      if (!text) {
        return res.status(502).json({
          error: "Model AI tidak mengembalikan teks narasi. Silakan coba lagi.",
        });
      }

      return res.json({ narration: text });
    } catch (err: unknown) {
      const parsed = parseGeminiError(err);
      console.error("Gemini narration error:", err instanceof Error ? err.message : err);
      return res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // API endpoint for generating 10 numbered conclusions summarizing sections A-E
  app.post("/api/ai/conclusions", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY belum dikonfigurasi. Silakan periksa panel Settings > Secrets.",
        });
      }

      const { bulletinSummary } = req.body ?? {};
      if (!bulletinSummary) {
        return res.status(400).json({
          error: "Ringkasan data buletin diperlukan untuk membuat kesimpulan.",
        });
      }

      const prompt = `Berdasarkan keseluruhan data Buletin Epidemiologi Mingguan BKK Kelas I Balikpapan berikut ini, buatlah TEPAT 10 poin Kesimpulan bernomor (1 sampai 10) yang merangkum Rubrik A sampai E secara sistematis, mengikuti gaya penulisan resmi BKK Balikpapan:
- Poin 1: Kedatangan kapal internasional status karantina & RBA (Merah, Kuning, Hijau).
- Poin 2: Pengawasan kedatangan & keberangkatan pesawat internasional/domestik di Bandara SAMS Sepinggan.
- Poin 3: Pengawasan keberangkatan kapal laut domestik & internasional.
- Poin 4: Pengawasan pelaku perjalanan (penumpang kapal, pesawat internasional, pesawat domestik, kru) & status SSHP/All Indonesia.
- Poin 5: Pengawasan dokumen/kapal atau ringkasan situasi kesehatan pintu masuk.
- Poin 6: Pengawasan barang (izin angkut jenazah & pengiriman spesimen biologi).
- Poin 7: Pengawasan lingkungan (survey vektor Malaria & DBD serta tindakan pengendaliannya).
- Poin 8: Pengawasan Program Makan Bergizi Gratis (MBG).
- Poin 9: Kewaspadaan faktor risiko penyakit emerging global & nasional di pintu masuk.
- Poin 10: Kewaspadaan terhadap alert SKDR & penyakit potensial KLB di wilayah kerja (Balikpapan, Kukar, Penajam Paser Utara, Paser) serta hasil kegiatan surveilans aktif migrasi malaria.

Data Buletin:
${JSON.stringify(bulletinSummary, null, 2).slice(0, 10000)}

Kembalikan HANYA JSON array berisi tepat 10 string (tanpa nomor di awal tiap string, karena penomoran ditampilkan di UI). Contoh: ["Terdapat 26 kapal dalam status karantina...", "..."]`;

      const interaction = await runWithRetry(
        () =>
          ai.interactions.create(
            {
              model: AI_MODEL,
              input: prompt,
              system_instruction:
                "Anda adalah Koordinator Substansi Surveilans Epidemiologi BKK Kelas I Balikpapan. Hasilkan tepat 10 poin kesimpulan resmi berdasarkan data faktual yang diberikan, tanpa halusinasi angka.",
              response_format: {
                type: "text",
                mime_type: "application/json",
                schema: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              generation_config: { thinking_level: "minimal" },
              store: false,
            },
            { maxRetries: 1, timeout: AI_TIMEOUT_MS }
          ),
        2
      );

      const raw = (interaction.output_text ?? "[]").trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\[[\s\S]*\]/);
        parsed = match ? JSON.parse(match[0]) : [];
      }

      if (!Array.isArray(parsed)) {
        return res
          .status(502)
          .json({ error: "Format respons kesimpulan tidak valid." });
      }

      const conclusions = parsed
        .slice(0, 10)
        .map((item) => String(item).replace(/^\d+[\.\)]\s*/, "").trim())
        .filter(Boolean);

      if (conclusions.length === 0) {
        return res.status(502).json({
          error: "Model AI tidak mengembalikan poin kesimpulan. Silakan coba lagi.",
        });
      }

      return res.json({ conclusions });
    } catch (err: unknown) {
      const parsed = parseGeminiError(err);
      console.error("Gemini conclusions error:", err instanceof Error ? err.message : err);
      return res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Always return JSON for unmatched API routes instead of HTML/text 404 pages
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "Endpoint API tidak ditemukan." });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EpiBulletin server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
