import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // API endpoint for generating epidemiological narration per rubric
  app.post("/api/ai/narration", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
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

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Anda adalah epidemiolog ahli di Balai Kekarantinaan Kesehatan (BKK) Kelas I Balikpapan, Kementerian Kesehatan RI. Tugas Anda menulis narasi analisis epidemiologi mingguan yang akurat secara kuantitatif, ringkas (50-90 kata), objektif, dan profesional.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = (response.text ?? "").trim();
      if (!text) {
        return res.status(502).json({ error: "Model tidak mengembalikan teks." });
      }

      return res.json({ narration: text });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghubungi layanan AI.";
      console.error("Gemini narration error:", message);
      return res.status(500).json({ error: message });
    }
  });

  // API endpoint for generating 10 numbered conclusions summarizing sections A-E
  app.post("/api/ai/conclusions", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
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

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Anda adalah Koordinator Substansi Surveilans Epidemiologi BKK Kelas I Balikpapan. Hasilkan tepat 10 poin kesimpulan resmi berdasarkan data faktual yang diberikan, tanpa halusinasi angka.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const raw = (response.text ?? "[]").trim();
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

      return res.json({ conclusions });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat kesimpulan otomatis.";
      console.error("Gemini conclusions error:", message);
      return res.status(500).json({ error: message });
    }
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
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EpiBulletin server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
