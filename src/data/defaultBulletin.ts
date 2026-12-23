import {
  BulletinData,
  BulletinEditorial,
  EnvActivityKey,
  IspaWeekRow,
  MigrasiMalariaSection,
} from "../types/bulletin";

export const ENV_ACTIVITY_ORDER: EnvActivityKey[] = [
  "dbd",
  "malaria",
  "lalat",
  "kecoa",
  "tikus",
];

export const ENV_ACTIVITY_LABELS: Record<
  EnvActivityKey,
  { short: string; title: string; subtitle: string; pageKey: string }
> = {
  dbd: {
    short: "Nyamuk DBD",
    title: "Survey Vektor Nyamuk DBD (Aedes aegypti)",
    subtitle: "Indeks HI / CI & Pengendalian Jentik",
    pageKey: "page7",
  },
  malaria: {
    short: "Nyamuk Malaria",
    title: "Survey Vektor Nyamuk Malaria (Anopheles sp.)",
    subtitle: "Status MBR / MHD & Cakupan Area",
    pageKey: "page8",
  },
  lalat: {
    short: "Vektor Lalat",
    title: "Pengawasan Kepadatan Vektor Lalat (Fly Grill)",
    subtitle: "Kantin, Jasaboga & TPS Pelabuhan/Bandara",
    pageKey: "page_lalat",
  },
  kecoa: {
    short: "Vektor Kecoa",
    title: "Pengawasan Vektor Kecoa (Blattaria)",
    subtitle: "Dapur Jasaboga, Terminal & Gudang",
    pageKey: "page_kecoa",
  },
  tikus: {
    short: "Tikus & Pinjal",
    title: "Pengawasan Tikus & Pinjal (Trap Success)",
    subtitle: "Live Trap Gudang & Perimeter Kargo",
    pageKey: "page_tikus",
  },
};

export const DEFAULT_RUBRIC_D_EXTRA = {
  activeActivities: ["dbd", "malaria"] as EnvActivityKey[],
  lalat: {
    tanggal: "27 Oktober 2026",
    lokasi:
      "Area TPS, Kantin & Jasaboga Bandara SAMS Sepinggan dan Pelabuhan Semayang",
    metode: "Fly Grill (10x pengamatan @30 detik per titik)",
    titikPantau: 8,
    indeksKepadatan: 1.4,
    statusBakuMutu: "Memenuhi Syarat" as const,
    temuan:
      "Kepadatan lalat rata-rata 1,4 ekor/block grill (baku mutu Kemenkes ≤ 2 ekor/block grill) pada 8 titik pantau area kantin dan TPS.",
    tindakan:
      "Pemasangan perangkap lalat (fly trap), pembersihan rutin bak penampungan sampah, dan edukasi higiene sanitasi penjamah makanan.",
    hasilPengendalian:
      "Tidak ditemukan peningkatan populasi lalat di area penyajian pangan maupun ruang tunggu terminal.",
    verifikasi:
      "Pengukuran ulang pasca sanitasi tetap di bawah ambang baku mutu (≤ 2 ekor/block grill).",
  },
  kecoa: {
    tanggal: "28 Oktober 2026",
    lokasi:
      "Dapur Jasaboga, Ruang Tunggu Terminal & Gudang Pelabuhan Balikpapan",
    metode: "Sticky Trap & Pengamatan Visual Malam Hari",
    titikPantau: 10,
    jumlahTertangkap: 4,
    indeksPopulasi: 0.4,
    statusBakuMutu: "Memenuhi Syarat" as const,
    temuan:
      "Ditemukan 4 ekor Periplaneta americana pada 2 dari 10 titik perangkap area saluran dapur dengan indeks populasi 0,4 ekor/titik (< 2 ekor).",
    tindakan:
      "Aplikasi umpan gel (insecticide gel bait) pada celah dinding, penutupan celah drainase, dan pembersihan sisa bahan pangan.",
    hasilPengendalian:
      "Populasi kecoa terkendali dan area pengolahan makanan bebas kontaminasi vektor.",
    verifikasi:
      "Pemantauan lanjutan 48 jam pasca aplikasi tidak menemukan aktivitas kecoa baru.",
  },
  tikus: {
    tanggal: "29 Oktober 2026",
    lokasi: "Perimeter Gudang Pelabuhan Semayang & Area Kargo Bandara SAMS",
    jumlahPerangkap: 50,
    tikusTertangkap: 0,
    trapSuccess: 0,
    indeksPinjal: 0,
    statusBakuMutu: "Memenuhi Syarat" as const,
    temuan:
      "Dari 50 unit live trap terpasang selama 2 malam, tidak didapatkan tikus tertangkap (Trap Success 0%; Indeks Pinjal 0,0).",
    tindakan:
      "Pemeliharaan rodent bait station di perimeter gudang serta pemeriksaan tanda keberadaan tikus (droppings/runways).",
    hasilPengendalian:
      "Trap success < 1% dan indeks pinjal < 1 sesuai baku mutu kesehatan lingkungan pelabuhan dan bandara.",
    verifikasi:
      "Area pelabuhan dan bandara dinyatakan aman dari risiko penularan pes, leptospirosis, maupun penyakit tular rodensia.",
  },
};

export function normalizeRubricD(rubricD: BulletinData["rubricD"]) {
  const rawActive = Array.isArray(rubricD.activeActivities)
    ? rubricD.activeActivities
    : DEFAULT_RUBRIC_D_EXTRA.activeActivities;
  const activeActivities = ENV_ACTIVITY_ORDER.filter((k) =>
    rawActive.includes(k)
  );

  return {
    ...rubricD,
    activeActivities,
    lalat: { ...DEFAULT_RUBRIC_D_EXTRA.lalat, ...(rubricD.lalat ?? {}) },
    kecoa: { ...DEFAULT_RUBRIC_D_EXTRA.kecoa, ...(rubricD.kecoa ?? {}) },
    tikus: { ...DEFAULT_RUBRIC_D_EXTRA.tikus, ...(rubricD.tikus ?? {}) },
  };
}

export const DEFAULT_MIGRASI_MALARIA: MigrasiMalariaSection = {
  rows: [
    {
      tanggal: "25 – 31 Oktober 2026",
      lokasi: "Pelabuhan Laut Semayang Balikpapan",
      sasaran: "Pelaku perjalanan / pekerja dari daerah endemis malaria",
      jumlahDiperiksa: 0,
      positif: 0,
      negatif: 0,
    },
  ],
  narration:
    "Kegiatan surveilans aktif migrasi malaria dilaksanakan di pintu masuk wilayah kerja BKK Kelas I Balikpapan dengan sasaran pelaku perjalanan dan pekerja yang berasal dari daerah endemis malaria sebagai upaya deteksi dini dan pencegahan penularan kasus impor.",
};

export function normalizeMigrasiMalaria(
  rubricE?: Partial<BulletinData["rubricE"]>
): MigrasiMalariaSection {
  const raw = rubricE?.migrasiMalaria;
  if (!raw || !Array.isArray(raw.rows)) {
    return {
      rows: DEFAULT_MIGRASI_MALARIA.rows.map((r) => ({ ...r })),
      narration: DEFAULT_MIGRASI_MALARIA.narration,
    };
  }
  return {
    rows: raw.rows.map((r) => ({
      tanggal: String(r?.tanggal ?? ""),
      lokasi: String(r?.lokasi ?? ""),
      sasaran: String(r?.sasaran ?? ""),
      jumlahDiperiksa: Number(r?.jumlahDiperiksa) || 0,
      positif: Number(r?.positif) || 0,
      negatif: Number(r?.negatif) || 0,
    })),
    narration: typeof raw.narration === "string" ? raw.narration : "",
  };
}

export const SKDR_REGION_ORDER = [
  "balikpapan",
  "kukar",
  "ppu",
  "paser",
] as const;

export type SkdrRegionKey = (typeof SKDR_REGION_ORDER)[number];

export const DEFAULT_SKDR_PPU = {
  regionTitle: "Kab. Penajam Paser Utara",
  subtitle:
    "Puskesmas Sepaku 1, Puskesmas Sepaku III, Puskesmas Sotek, RSUD Putri Botung",
  units: [
    "Pkm. Sepaku 1",
    "Pkm. Sepaku III",
    "Pkm. Sotek",
    "RSUD Putri Botung",
  ],
  rows: [
    { disease: "Diare Akut", counts: [0, 0, 0, 0] },
    { disease: "Susp. Dengue", counts: [0, 0, 0, 0] },
    { disease: "Pneumonia", counts: [0, 0, 0, 0] },
    { disease: "ISPA", counts: [0, 0, 0, 0] },
    { disease: "GHPR", counts: [0, 0, 0, 0] },
  ],
  narration:
    "Laporan IBS pada unit pelapor di Kabupaten Penajam Paser Utara (Puskesmas Sepaku 1, Puskesmas Sepaku III, Puskesmas Sotek, dan RSUD Putri Botung) dipantau setiap minggu untuk kewaspadaan dini penyakit potensial KLB.",
};

function normalizePaserMatrix(
  raw: BulletinData["rubricE"]["skdrWilker"]["paser"]
) {
  const hasLolo = raw.units.some((u) => u.toLowerCase().includes("lolo"));
  if (hasLolo) {
    return raw;
  }
  const hasExactLegacyTwo =
    raw.units.length === 2 &&
    raw.units[0].toLowerCase().includes("padang pangrapat") &&
    raw.units[1].toLowerCase().includes("panglima sebaya");

  const nextUnits = hasExactLegacyTwo
    ? [raw.units[0], "Pkm. Lolo", raw.units[1]]
    : [...raw.units, "Pkm. Lolo"];

  const nextRows = raw.rows.map((r) => {
    const c = Array.isArray(r.counts) ? [...r.counts] : [];
    const nextCounts = hasExactLegacyTwo
      ? [c[0] ?? 0, 0, c[1] ?? 0]
      : [...nextUnits.map((_, i) => c[i] ?? 0)];
    return { ...r, counts: nextCounts };
  });

  const nextSubtitle = raw.subtitle.toLowerCase().includes("lolo")
    ? raw.subtitle
    : "Puskesmas Padang Pangrapat, Puskesmas Lolo, RS Panglima Sebaya";

  return {
    ...raw,
    subtitle: nextSubtitle,
    units: nextUnits,
    rows: nextRows,
  };
}

export function normalizeSkdrWilker(
  skdr: BulletinData["rubricE"]["skdrWilker"]
) {
  return {
    balikpapan: skdr.balikpapan,
    kukar: skdr.kukar,
    ppu: skdr.ppu && Array.isArray(skdr.ppu.units) && Array.isArray(skdr.ppu.rows)
      ? skdr.ppu
      : {
          ...DEFAULT_SKDR_PPU,
          units: [...DEFAULT_SKDR_PPU.units],
          rows: DEFAULT_SKDR_PPU.rows.map((r) => ({
            disease: r.disease,
            counts: [...r.counts],
          })),
        },
    paser: normalizePaserMatrix(skdr.paser),
  };
}

export const DEFAULT_EDITORIAL: BulletinEditorial = {
  enabled: true,
  title: "Selayang Pandang",
  headName: "Nama Kepala Balai",
  headTitle: "Kepala Balai Kekarantinaan Kesehatan Kelas I Balikpapan",
  headNip: "",
  headPhotoFit: "cover",
  greetingMessage:
    "Puji syukur ke hadirat Tuhan Yang Maha Esa, Buletin Epidemiologi Mingguan SI-BEKANTAN (Sistem Informasi Buletin Epidemiologi Kekarantinaan Kesehatan) hadir sebagai sarana penyampaian informasi surveilans faktor risiko kesehatan di pintu masuk maupun wilayah kerja Balai Kekarantinaan Kesehatan Kelas I Balikpapan.\n\nBuletin ini menyajikan gambaran komprehensif pengawasan alat angkut, pelaku perjalanan, barang, kesehatan lingkungan, kewaspadaan penyakit infeksi emerging, hingga surveilans penyakit potensial KLB. Semoga sajian data dan rekomendasi ini dapat memperkuat kesiapsiagaan serta sinergi lintas sektor dalam menjaga ketahanan kesehatan masyarakat.",
  closingQuote:
    "KUBANGUN, KUJAGA, KUBELA — Bersama kita cegah penyebaran penyakit dan wujudkan layanan kekarantinaan kesehatan yang berintegritas.",
  editorialBoard: [
    { position: "Penanggung Jawab", name: "Kepala BKK" },
    { position: "Pemimpin Redaksi", name: "Ketua Tim Kerja Surveilans" },
    { position: "Penyunting Ahli", name: "Epidemiolog Ahli Madya" },
    { position: "Redaktur Pelaksana", name: "Epidemiolog Ahli Muda" },
    { position: "Sekretaris Redaksi", name: "Administrator Kesehatan" },
    { position: "Pengelola Data", name: "Epidemiolog Ahli Pertama / Terampil" },
    { position: "Desain & Publikasi", name: "Staf yang Menguasai Desain" },
  ],
  contributors: [
    {
      name: "Tim Kerja Pengawasan Faktor Risiko Alat Angkut & Barang",
      role: "BKK Kelas I Balikpapan",
    },
    {
      name: "Tim Kerja Pengawasan Faktor Risiko Orang & Lingkungan",
      role: "BKK Kelas I Balikpapan",
    },
    {
      name: "Petugas Wilayah Kerja Pelabuhan & Bandara",
      role: "Semayang, SAMS Sepinggan, Samboja, Tana Paser",
    },
  ],
};

export function normalizeEditorial(
  raw?: Partial<BulletinEditorial>
): BulletinEditorial {
  if (!raw) {
    return {
      ...DEFAULT_EDITORIAL,
      editorialBoard: DEFAULT_EDITORIAL.editorialBoard.map((r) => ({ ...r })),
      contributors: DEFAULT_EDITORIAL.contributors.map((r) => ({ ...r })),
    };
  }
  return {
    enabled: raw.enabled !== false,
    title: typeof raw.title === "string" ? raw.title : DEFAULT_EDITORIAL.title,
    headName:
      typeof raw.headName === "string" ? raw.headName : DEFAULT_EDITORIAL.headName,
    headTitle:
      typeof raw.headTitle === "string"
        ? raw.headTitle
        : DEFAULT_EDITORIAL.headTitle,
    headNip: typeof raw.headNip === "string" ? raw.headNip : "",
    headPhotoDataUrl: raw.headPhotoDataUrl,
    headPhotoFit: raw.headPhotoFit === "contain" ? "contain" : "cover",
    greetingMessage:
      typeof raw.greetingMessage === "string"
        ? raw.greetingMessage
        : DEFAULT_EDITORIAL.greetingMessage,
    closingQuote:
      typeof raw.closingQuote === "string"
        ? raw.closingQuote
        : DEFAULT_EDITORIAL.closingQuote,
    editorialBoard: Array.isArray(raw.editorialBoard)
      ? raw.editorialBoard.map((r) => ({
          position: String(r?.position ?? ""),
          name: String(r?.name ?? ""),
        }))
      : DEFAULT_EDITORIAL.editorialBoard.map((r) => ({ ...r })),
    contributors: Array.isArray(raw.contributors)
      ? raw.contributors.map((r) => ({
          name: String(r?.name ?? ""),
          role: String(r?.role ?? ""),
        }))
      : DEFAULT_EDITORIAL.contributors.map((r) => ({ ...r })),
  };
}

function buildDefaultIspaSeries(
  baseCases: number,
  peakWeek41: number,
  week43: number,
  baseTemp: number
): IspaWeekRow[] {
  const weights = [
    0.58, 0.42, 0.72, 0.65, 0.56, 0.54, 0.55, 0.5, 0.54, 0.48, 0.46, 0.34,
    0.43, 0.45, 0.5, 0.54, 0.56, 0.5, 0.64, 0.7, 0.74, 0.71, 0.72, 0.69,
    0.7, 0.72, 0.7, 0.64, 0.62, 0.68, 0.78, 0.74, 0.79, 0.85, 0.86, 0.9,
    0.89, 0.94, 0.98, 0.86, 1.0, 0.85, 0.82,
  ];
  return weights.map((w, idx) => {
    const weekNum = idx + 1;
    let kasus = Math.round(baseCases * w);
    if (weekNum === 41) kasus = peakWeek41;
    if (weekNum === 43) kasus = week43;
    const suhu = Number(
      (baseTemp + Math.sin(idx * 0.45) * 1.6 + (idx > 35 ? 1.1 : 0)).toFixed(1)
    );
    return {
      week: `M-${weekNum}`,
      kasus,
      suhu,
    };
  });
}

export const DEFAULT_BULLETIN_DATA: BulletinData = {
  meta: {
    weekNumber: 43,
    dateRange: "25 – 31 Oktober 2026",
    year: "2026",
    dayLabels: ["25", "26", "27", "28", "29", "30", "31"],
  },
  editorial: {
    ...DEFAULT_EDITORIAL,
    editorialBoard: DEFAULT_EDITORIAL.editorialBoard.map((r) => ({ ...r })),
    contributors: DEFAULT_EDITORIAL.contributors.map((r) => ({ ...r })),
  },
  rubricA: {
    shipArrival: {
      totalInternational: 26,
      wilkerBalikpapan: 21,
      wilkerTanaPaser: 5,
      wilkerSamboja: 0,
      countries: [
        { country: "China", count: 8 },
        { country: "Hongkong", count: 6 },
        { country: "Vietnam", count: 2 },
        { country: "Filipina", count: 2 },
        { country: "Malaysia", count: 2 },
      ],
      rba: [
        { wilker: "Pel. Laut Balikpapan", merah: 6, kuning: 13, hijau: 2 },
        { wilker: "Pel. Laut Kuala Samboja", merah: 0, kuning: 0, hijau: 0 },
        { wilker: "Pel. Laut Tana Paser", merah: 1, kuning: 3, hijau: 1 },
      ],
      dailyTrend: [
        { day: "25", balikpapan: 6, samboja: 0, tanaPaser: 0 },
        { day: "26", balikpapan: 7, samboja: 0, tanaPaser: 1 },
        { day: "27", balikpapan: 1, samboja: 0, tanaPaser: 2 },
        { day: "28", balikpapan: 0, samboja: 0, tanaPaser: 0 },
        { day: "29", balikpapan: 2, samboja: 0, tanaPaser: 0 },
        { day: "30", balikpapan: 3, samboja: 0, tanaPaser: 2 },
        { day: "31", balikpapan: 2, samboja: 0, tanaPaser: 0 },
      ],
      narration:
        "Kegiatan pengawasan kesehatan pada alat angkut dilakukan untuk mencegah masuk dan keluarnya faktor risiko kesehatan melalui transportasi laut. Pada minggu 43 tren mobilisasi kapal Internasional bersifat fluktuatif, tidak menunjukkan adanya peningkatan yang signifikan dari minggu sebelumnya.",
    },
    shipDeparture: {
      dailyIntl: [
        { day: "25", count: 1 },
        { day: "26", count: 5 },
        { day: "27", count: 3 },
        { day: "28", count: 5 },
        { day: "29", count: 4 },
        { day: "30", count: 0 },
        { day: "31", count: 2 },
      ],
      dailyDomestic: [
        { day: "25", balikpapan: 78, samboja: 17, tanaPaser: 9 },
        { day: "26", balikpapan: 59, samboja: 18, tanaPaser: 9 },
        { day: "27", balikpapan: 93, samboja: 18, tanaPaser: 12 },
        { day: "28", balikpapan: 71, samboja: 26, tanaPaser: 8 },
        { day: "29", balikpapan: 95, samboja: 28, tanaPaser: 11 },
        { day: "30", balikpapan: 94, samboja: 37, tanaPaser: 17 },
        { day: "31", balikpapan: 73, samboja: 35, tanaPaser: 11 },
      ],
      compareWilker: [
        { wilker: "Pel. Laut Balikpapan", domestik: 487, internasional: 10 },
        { wilker: "Pel. Kuala Samboja", domestik: 138, internasional: 0 },
        { wilker: "Pel. Tana Paser", domestik: 3, internasional: 5 },
      ],
      narrationIntl:
        "Pada minggu 43 terdapat 20 keberangkatan kapal internasional yang diawasi penerbitan dokumen kesehatannya di wilayah kerja BKK Kelas I Balikpapan.",
      narrationDomestic:
        "Kegiatan pengawasan kesehatan pada kapal domestik menunjukkan tren yang fluktuatif, keberangkatan kapal dalam hal ini terkait dengan penerbitan dokumen PHQC menunjukkan kondisi stabil di awal minggu, dan terjadi peningkatan signifikan pada tanggal 29 Oktober 2026 sebanyak 95 kapal di Pelabuhan Laut Balikpapan. Sedangkan di Pelabuhan Laut Kuala Samboja dan Paser menunjukkan kondisi yang stabil dengan sedikit peningkatan.",
    },
    flights: {
      dailyIntl: [
        { day: "25", kedatangan: 2, keberangkatan: 2 },
        { day: "26", kedatangan: 2, keberangkatan: 2 },
        { day: "27", kedatangan: 2, keberangkatan: 3 },
        { day: "28", kedatangan: 3, keberangkatan: 3 },
        { day: "29", kedatangan: 1, keberangkatan: 2 },
        { day: "30", kedatangan: 3, keberangkatan: 2 },
        { day: "31", kedatangan: 2, keberangkatan: 3 },
      ],
      dailyDomestic: [
        { day: "25", kedatangan: 52, keberangkatan: 50 },
        { day: "26", kedatangan: 57, keberangkatan: 59 },
        { day: "27", kedatangan: 50, keberangkatan: 48 },
        { day: "28", kedatangan: 53, keberangkatan: 52 },
        { day: "29", kedatangan: 57, keberangkatan: 57 },
        { day: "30", kedatangan: 52, keberangkatan: 52 },
        { day: "31", kedatangan: 55, keberangkatan: 55 },
      ],
      narrationIntl:
        "Kegiatan pengawasan kesehatan pada alat angkut dilakukan untuk mencegah masuk dan keluarnya faktor risiko kesehatan melalui transportasi udara. Pengawasan pada kedatangan pesawat Internasional di Pos Bandara SAMS Sepinggan Balikpapan tidak menunjukkan perubahan pada tren, hal ini dikarenakan rute penerbangan Internasional merupakan rute yang telah terjadwal. Kedatangan Internasional berasal dari Negara Malaysia, Singapura dan Brunei Darussalam.",
      narrationDomestic:
        "Pengawasan kedatangan dan keberangkatan pesawat domestik di Bandara SAMS Sepinggan Balikpapan tidak menunjukkan perubahan tren yang signifikan, dimana tren grafik menunjukkan kondisi yang stabil antara jumlah kedatangan dan keberangkatan pesawat.",
    },
  },
  rubricB: {
    travelerMetrics: [
      {
        id: "kru-intl",
        label: "Kru Pesawat Internasional",
        datang: 60,
        berangkat: 60,
        hasil: "Tidak ditemukan faktor risiko kesehatan.",
      },
      {
        id: "pnp-intl",
        label: "Penumpang Pesawat Internasional",
        datang: 663,
        berangkat: 1007,
        hasil:
          "Pemeriksaan thermal scanner tidak menemukan penumpang dengan suhu tubuh >37,5 Celcius.",
      },
      {
        id: "pnp-dom",
        label: "Penumpang Pesawat Domestik",
        datang: 40302,
        berangkat: 40264,
        hasil:
          "Jumlah penumpang di Bandara SAMS Sepinggan Balikpapan bersifat fluktuatif.",
      },
      {
        id: "kapal-dom",
        label: "Penumpang Kapal Domestik",
        datang: 6299,
        berangkat: 7587,
        hasil:
          "Jumlah penumpang di Pelabuhan Semayang Balikpapan bersifat fluktuatif.",
      },
    ],
    narrationMetrics:
      "Pengawasan pelaku perjalanan di pintu masuk bandara dan pelabuhan berjalan optimal tanpa temuan pelaku perjalanan bergejala demam (>37,5°C) melalui skrining thermal scanner.",
    sshp: {
      totalHijau: 749,
      totalKuning: 1,
      totalMerah: 0,
      dailyTrend: [
        { day: "25", hijau: 83, kuning: 0, merah: 0 },
        { day: "26", hijau: 129, kuning: 0, merah: 0 },
        { day: "27", hijau: 0, kuning: 0, merah: 0 },
        { day: "28", hijau: 192, kuning: 0, merah: 0 },
        { day: "29", hijau: 0, kuning: 0, merah: 0 },
        { day: "30", hijau: 224, kuning: 0, merah: 0 },
        { day: "31", hijau: 121, kuning: 1, merah: 0 },
      ],
      routesNote:
        "Rute penerbangan Internasional berasal dari Singapura, Malaysia, dan Brunei Darussalam.",
      narration:
        "PPLN dengan status SSHP merah dilakukan anamnesa, pengambilan sampel laboratorium, dan notifikasi ke daerah tujuan. Pada Minggu 43 tidak didapatkan PPLN dengan SSHP Merah; tercatat 749 orang status Hijau dan 1 orang status Kuning.",
      photos: [],
    },
  },
  rubricC: {
    corpsePermit: {
      totalServices: 20,
      causeNote:
        "Seluruh penyebab kematian bukan disebabkan penyakit menular.",
      processNote:
        "Meliputi pemeriksaan kelengkapan surat keterangan kematian, proses pemetian, dan kondisi peti jenazah sesuai syarat pengangkutan.",
      dailyTrend: [
        { day: "25", count: 1 },
        { day: "26", count: 4 },
        { day: "27", count: 3 },
        { day: "28", count: 3 },
        { day: "29", count: 3 },
        { day: "30", count: 4 },
        { day: "31", count: 2 },
      ],
    },
    specimen: {
      totalRequests: 21,
      infectiousSamples: 4,
      originNote:
        "Seluruh spesimen berasal dari laboratorium klinik dan Rumah Sakit di Balikpapan.",
    },
    narration:
      "Kegiatan pengawasan lalu lintas barang pada Minggu 43 mencakup 20 layanan izin angkut jenazah (non-menular) dan 21 permohonan pengiriman spesimen biologi (termasuk 4 sampel serum penyakit menular) guna memastikan keamanan serta kepatuhan ketentuan kesehatan.",
  },
  rubricD: {
    activeActivities: DEFAULT_RUBRIC_D_EXTRA.activeActivities,
    dbd: {
      tanggal: "26 Oktober 2026",
      lokasi:
        "Area Buffer dan Area Perimeter Wilayah Pelabuhan Laut Balikpapan",
      temuanRingkas:
        "Ditemukan jentik Aedes aegypti pada area Buffer (16 bangunan dan 18 container positif Aedes sp. di area survei; total 40 bangunan dan 69 container positif di Pel. Laut Balikpapan).",
      bangunanPositif: 40,
      containerPositif: 69,
      statusHiCi: "Tidak Memenuhi Syarat",
      tindakan: "Dilakukan larvasidasi dengan bahan aktif Themepos 1%",
      hasilPengendalian:
        "Seluruh rumah dan container terkendalikan faktor risikonya.",
      verifikasi:
        "Penangkapan nyamuk dewasa pagi hari tidak didapatkan Aedes aegypti pada Perimeter dan Buffer area.",
    },
    malaria: {
      tanggal: "25 Oktober 2026",
      lokasi: "Area Buffer dan Area Perimeter",
      temuanJentik:
        "Survey jentik di area Buffer dan area Perimeter tidak menemukan jentik Anopheles sp.",
      temuanDewasa:
        "Tidak ditemukan nyamuk dewasa Anopheles sp. pada kedua area.",
      statusMbrMhd: "Memenuhi Syarat",
      cakupanBuffer: 100,
      cakupanPerimeter: 100,
      tindakan:
        "Pemetaan tempat perindukan potensial dan edukasi sanitasi lingkungan pelabuhan.",
      hasilPengendalian:
        "MBR dan MHD pada area Perimeter dan Buffer memenuhi syarat kesehatan.",
      verifikasi:
        "Lingkungan area Perimeter dan Buffer dinyatakan aman dari risiko penularan malaria.",
    },
    lalat: DEFAULT_RUBRIC_D_EXTRA.lalat,
    kecoa: DEFAULT_RUBRIC_D_EXTRA.kecoa,
    tikus: DEFAULT_RUBRIC_D_EXTRA.tikus,
    narration:
      "Pengawasan faktor risiko lingkungan dilaksanakan di Pelabuhan Laut Balikpapan dan sekitarnya. Hasil survey Malaria memenuhi syarat (cakupan 100% tanpa temuan Anopheles sp.), sedangkan survey DBD pada area Buffer tidak memenuhi syarat HI/CI sehingga langsung dilakukan larvasidasi Themepos 1% hingga seluruh container terkendali.",
  },
  rubricE: {
    globalEmerging: [
      {
        country: "China",
        diseases: [
          "Covid-19",
          "Legionellosis",
          "Influenza A (H9N2)",
          "Listeriosis",
        ],
      },
      {
        country: "Korsel",
        diseases: ["Covid-19", "Legionellosis", "Penyakit Hanta"],
      },
      { country: "Jepang", diseases: ["Legionellosis", "Meningokokus"] },
      { country: "Singapura", diseases: ["Legionellosis", "Mpox"] },
      { country: "Indonesia", diseases: ["Mpox"] },
      { country: "Thailand", diseases: ["Covid-19"] },
      { country: "Australia", diseases: ["Legionellosis", "Meningococcus"] },
      { country: "Afghanistan", diseases: ["Polio"] },
      { country: "Pakistan", diseases: ["Crimean Congo Hemoragic Fever"] },
      { country: "Kongo", diseases: ["Ebola", "Polio"] },
      { country: "Nigeria", diseases: ["Polio"] },
      {
        country: "Amerika Serikat",
        diseases: ["Meningokokus", "Hanta Virus Disease", "West Nile Disease"],
      },
      { country: "Uruguay", diseases: ["Meningokokus"] },
    ],
    narrationGlobal:
      "Pemantauan situasi penyakit infeksi emerging global menunjukkan masih ditemukannya laporan Covid-19, Legionellosis, Mpox, Meningokokus, Polio, Hanta, hingga Crimean Congo Hemorrhagic Fever di berbagai negara mitra penerbangan dan pelayaran internasional.",
    indonesiaEmerging: [
      {
        disease: "Mpox",
        suspek: 26,
        wilayahSuspek:
          "Kota Jakarta Pusat, Kota Jakarta Barat, Kota Jakarta Utara, Kota Jakarta Timur, Kota Bandung, Kota Bekasi, Kota Bogor, Kota Cimahi, Bandung Barat, Bandung, Bekasi, Kota Denpasar, Badung, Gianyar, Kota Balikpapan, Kota Tangerang",
        konfirmasi: 17,
        wilayahKonfirmasi:
          "Kota Jakarta Pusat, Kota Jakarta Barat, Kota Jakarta Utara, Kota Jakarta Timur, Kota Bekasi, Kota Bogor, Kota Cimahi, Bandung Barat, Bandung, Bekasi, Kota Denpasar, Badung, Gianyar, Kota Balikpapan",
      },
      {
        disease: "Penyakit Virus Hanta",
        suspek: 8,
        wilayahSuspek:
          "Bandung Barat, Bandung, Blora, Kota Surakarta, Badung, Kota Bitung",
        konfirmasi: 0,
        wilayahKonfirmasi: "-",
      },
      {
        disease: "Legionellosis",
        suspek: 0,
        wilayahSuspek: "-",
        konfirmasi: 0,
        wilayahKonfirmasi: "-",
      },
      {
        disease: "Penyakit Meningokokus",
        suspek: 0,
        wilayahSuspek: "-",
        konfirmasi: 0,
        wilayahKonfirmasi: "-",
      },
      {
        disease: "Polio",
        suspek: 0,
        wilayahSuspek: "-",
        konfirmasi: 0,
        wilayahKonfirmasi: "-",
      },
      {
        disease: "MERS",
        suspek: 3,
        wilayahSuspek: "Tuban, Kota Makassar, Padang Pariaman",
        konfirmasi: 0,
        wilayahKonfirmasi: "Belum pernah dilaporkan",
      },
      {
        disease: "Penyakit Virus Nipah",
        suspek: 0,
        wilayahSuspek: "-",
        konfirmasi: 0,
        wilayahKonfirmasi: "Belum pernah dilaporkan",
      },
      {
        disease: "Demam Kuning",
        suspek: 0,
        wilayahSuspek: "-",
        konfirmasi: 0,
        wilayahKonfirmasi: "Belum pernah dilaporkan",
      },
    ],
    narrationIndonesia:
      "Berdasarkan pemantauan penyakit infeksi emerging nasional, Mpox masih tercatat memiliki penambahan kasus suspek (26) dan konfirmasi (17) di beberapa kota termasuk Kota Balikpapan, disertai laporan suspek Virus Hanta (8) dan MERS (3).",
    migrasiMalaria: {
      rows: DEFAULT_MIGRASI_MALARIA.rows.map((r) => ({ ...r })),
      narration: DEFAULT_MIGRASI_MALARIA.narration,
    },
    ispa: {
      kaltimTotal2026: 368085,
      kaltimLastWeekCases: 12273,
      kaltimWeekly: buildDefaultIspaSeries(14200, 14950, 12273, 30.8),
      balikpapanTotal2026: 100942,
      balikpapanLastWeekCases: 2579,
      balikpapanWeekly: buildDefaultIspaSeries(3100, 3250, 2579, 30.5),
      narration:
        "Situasi kasus ISPA di Kalimantan Timur hingga Minggu 43 mencapai total kumulatif 368.085 kasus (12.273 kasus pada M-43), sementara di Kota Balikpapan tercatat 100.942 kasus kumulatif (2.579 kasus pada M-43) dengan tren fluktuatif yang perlu tetap diwaspadai terkait potensi karhutla.",
    },
    ebsKaltim: {
      reportWeekLabel: "Laporan Minggu ke 43 Tahun 2026",
      regions: [
        { region: "Kab. Mahakam Ulu", diseases: "Tidak Ada Laporan" },
        { region: "Kab. Kubar", diseases: "Tidak Ada Laporan" },
        {
          region: "Kab. Kukar",
          diseases: "GHPR, ISPA, Campak, Dengue, HFMD, ILI",
        },
        { region: "Kab. Berau", diseases: "GHPR, Campak, Malaria" },
        {
          region: "Kab. Kutim",
          diseases: "Dengue, Malaria, Susp. Campak, GHPR",
        },
        { region: "Kab. Paser", diseases: "Dengue" },
        { region: "Kab. PPU", diseases: "GHPR, Dengue" },
        {
          region: "Balikpapan",
          diseases: "Susp. Difteri, Susp. Varicella, Dengue, HFMD, Malaria",
        },
        {
          region: "Samarinda",
          diseases: "Suspek Campak, Tifoid, GHPR, Susp. Mumps",
        },
        { region: "Bontang", diseases: "Pneumonia, Diare akut, Dengue" },
      ],
      narration:
        "Pemantauan Event-Based Surveilans (EBS) Provinsi Kalimantan Timur menunjukkan mayoritas kabupaten/kota melaporkan kewaspadaan penyakit potensial wabah terutama Dengue, GHPR, Campak, Malaria, dan HFMD.",
    },
    skdrWilker: {
      balikpapan: {
        regionTitle: "Kota Balikpapan",
        subtitle: "Puskesmas Sepinggan, Baru Ulu, Prapatan",
        units: ["Pkm. Prapatan", "Pkm. Sepinggan", "Pkm. Baru Ulu"],
        rows: [
          { disease: "Diare Akut", counts: [9, 22, 15] },
          { disease: "Susp. Dengue", counts: [0, 0, 5] },
          { disease: "Pneumonia", counts: [1, 6, 3] },
          { disease: "GHPR", counts: [52, 0, 102] },
          { disease: "Susp. HFMD", counts: [0, 2, 0] },
        ],
        narration:
          "Laporan IBS pada unit pelapor di Kota Balikpapan yang berada di wilayah kerja BKK Kelas I Balikpapan menunjukkan kasus tertinggi pada laporan kewaspadaan di unit pelapor tersebut antara lain GHPR, Diare Akut, Pneumonia, Susp. Dengue, dan Susp. HFMD.",
      },
      kukar: {
        regionTitle: "Kab. Kutai Kartanegara",
        subtitle: "Puskesmas Kuala Samboja, Handil Baru, RS ABADI Samboja",
        units: ["Pkm. Handil Baru", "Pkm. Samboja", "RS ABADI Samboja"],
        rows: [
          { disease: "Diare Akut", counts: [2, 5, 6] },
          { disease: "Susp. Tifoid", counts: [2, 2, 8] },
          { disease: "Pneumonia", counts: [0, 13, 3] },
          { disease: "ISPA", counts: [90, 82, 0] },
          { disease: "Susp. Campak", counts: [0, 1, 0] },
          { disease: "GHPR", counts: [0, 1, 1] },
          { disease: "Susp. Dengue", counts: [2, 7, 2] },
        ],
        narration:
          "Laporan IBS pada unit pelapor di Kutai Kartanegara yang berada di wilayah kerja BKK Kelas I Balikpapan menunjukkan tren yang hampir sama pada kasus ISPA yang menjadi kasus tertinggi yang dilaporkan di Unit pelapor tersebut. Kasus lain yang dilaporkan antara lain diare akut, pneumonia, susp. demam tifoid, dan susp. dengue.",
      },
      ppu: {
        ...DEFAULT_SKDR_PPU,
        units: [...DEFAULT_SKDR_PPU.units],
        rows: DEFAULT_SKDR_PPU.rows.map((r) => ({
          disease: r.disease,
          counts: [...r.counts],
        })),
      },
      paser: {
        regionTitle: "Kabupaten Paser",
        subtitle: "Puskesmas Padang Pangrapat, Puskesmas Lolo, RS Panglima Sebaya",
        units: ["Pkm. Padang Pangrapat", "Pkm. Lolo", "RS Panglima Sebaya"],
        rows: [
          { disease: "Diare Akut", counts: [21, 0, 14] },
          { disease: "Pneumonia", counts: [0, 0, 31] },
          { disease: "GHPR", counts: [1, 0, 0] },
          { disease: "ISPA", counts: [119, 0, 26] },
          { disease: "Susp. Dengue", counts: [0, 0, 0] },
        ],
        narration:
          "Laporan IBS pada unit pelapor di Kabupaten Paser (Puskesmas Padang Pangrapat, Puskesmas Lolo, dan RS Panglima Sebaya) yang berada di wilayah kerja BKK Kelas I Balikpapan menunjukkan tren kasus ISPA yang menjadi kasus tertinggi. Kasus lain yang dilaporkan antara lain diare akut, pneumonia, dan susp. dengue.",
      },
    },
    mbg: {
      kasusKeracunan: 0,
      sembuhPulang: 0,
      wilayahSekolah: [
        "Kota Balikpapan",
        "Kab. Penajam Paser Utara",
        "Kab. Paser",
      ],
      narration:
        "Tidak ditemukan adanya kasus keracunan pangan pada Minggu ke-43 (25 – 31 Oktober) Tahun 2026 dari hasil pengamatan surveilans Keracunan Pangan Program Makan Bergizi Gratis (MBG) di wilayah kerja BKK Kelas I Balikpapan.",
    },
  },
  rubricF: {
    conclusions: [
      "Terdapat 26 kapal dalam status karantina yang masuk di wilayah kerja BKK Kelas I Balikpapan yaitu di Pelabuhan Laut Balikpapan (21 kapal) dan Pelabuhan Laut Tana Paser (5 kapal) pada periode Minggu Epidemiologi ke-43 tahun 2026, dengan kategori RBA Merah 7, Kuning 16 dan Hijau 3.",
      "Pengawasan pada alat angkut Pesawat yang datang dari Luar Negeri pada periode Minggu Epidemiologi ke-43 di Pos Bandara SAMS Balikpapan dilakukan sebanyak 15 kali.",
      "Pengawasan pada alat angkut Kapal yang berangkat dari wilayah kerja pelabuhan laut dilakukan sebanyak 839 kapal (Domestik 819 kapal dan Internasional 20 kapal).",
      "Pengawasan pada pelaku perjalanan dilakukan pada penumpang kapal yang datang sebanyak 6.299 orang, penumpang pesawat yang datang dari luar negeri sebanyak 663 orang dan penumpang pesawat domestik 40.302 orang.",
      "Penerbitan dokumen kesehatan berjalan tertib untuk menjamin status sanitasi dan kesehatan alat angkut pada seluruh wilayah kerja.",
      "Pemeriksaan izin angkut Jenazah sebanyak 20 layanan yang keseluruhannya bukan penyakit menular dan pengawasan pengiriman spesimen biologi sebanyak 21 permohonan dengan kategori 17 tidak menular dan 4 menular.",
      "Survey faktor risiko Malaria dan DBD dilakukan di wilayah Pelabuhan Laut Balikpapan; hasil survey Malaria memenuhi syarat, sedangkan survey DBD area Buffer tidak memenuhi syarat sehingga dilakukan pengendalian dengan larvasidasi Themepos 1%.",
      "Pengawasan Program Makan Bergizi Gratis (MBG) tidak ditemukan kasus keracunan pangan (0 kasus).",
      "Faktor risiko alat angkut di pintu masuk berupa kewaspadaan terhadap penyebaran Mpox, Covid-19, penyakit Meningokokus dan Legionellosis.",
      "Kewaspadaan terhadap alert SKDR di wilayah kerja meliputi Suspek Dengue, Pneumonia, Suspek Campak, Suspek Varicella, Suspek Demam Tifoid, dan GHPR.",
    ],
    recommendations: [
      "Monitoring dan evaluasi berkala dalam kegiatan pengawasan alat angkut dengan rute internasional dari negara terjangkit.",
      "Monitoring dan evaluasi pengisian All Indonesia secara berkala, dan meningkatkan pengawasan terhadap pelaku perjalanan dengan SSHP kategori merah.",
      "Meningkatkan koordinasi lintas sektor dalam pencegahan penyakit yang bersumber dari faktor risiko lingkungan dan zoonosis di wilayah kerja BKK Kelas I Balikpapan.",
      "Monitoring dan evaluasi pengawasan program MBG di wilayah kerja dengan optimalisasi SKDR.",
      "Meningkatkan koordinasi lintas sektor dalam pengawasan alat angkut, orang dan barang baik di Bandara maupun Pelabuhan.",
    ],
    travelNotice: {
      alertTitle: "WASPADA EBOLA BUNDIBUGYO VIRUS",
      location: "DI KENYA",
      cityMarker: "NAIROBI",
      alertLevel: "Level 1: Lakukan kewaspadaan biasa",
      whatToKnow: "Kasus impor dan kasus terkait dilaporkan di Nairobi.",
      symptoms:
        "Demam, sakit kepala, nyeri otot, lemas, diare, muntah, sakit perut, serta perdarahan atau memar tanpa sebab pada tahap lanjut.",
      transmission:
        "Kontak dengan darah atau cairan tubuh, benda terkontaminasi, atau hewan terinfeksi seperti kelelawar dan primata.",
      prevention:
        "Hindari kontak dengan orang bergejala, cairan tubuh, benda terkontaminasi, dan hewan terinfeksi.",
      actionBanner:
        "Jika bergejala, lakukan isolasi mandiri, jangan lakukan perjalanan, dan segera kunjungi fasilitas kesehatan terdekat",
      source: "CDC Travel Health Notice, 19 Oktober 2026",
    },
  },
};
