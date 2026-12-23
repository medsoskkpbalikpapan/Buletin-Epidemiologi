export type BulletinThemeId =
  | "pesisir-mahakam"
  | "borneo-emas"
  | "nusantara-modern";

export type PhotoSizePreset = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface PagePhotoLayout {
  size?: PhotoSizePreset;
  fit?: "cover" | "contain";
  cols?: 1 | 2 | 3;
}

export interface BulletinMeta {
  weekNumber: number;
  dateRange: string;
  year: string;
  dayLabels: string[];
  theme?: BulletinThemeId;
  coverPhotoDataUrl?: string;
  coverPhotoCaption?: string;
  coverPhotoFit?: "cover" | "contain";
  coverPhotoSize?: "sm" | "md" | "lg" | "xl";
}

export interface RbaRow {
  wilker: string;
  merah: number;
  kuning: number;
  hijau: number;
}

export interface DailyWilkerRow {
  day: string;
  balikpapan: number;
  samboja: number;
  tanaPaser: number;
}

export interface CountryOriginItem {
  country: string;
  count: number;
}

export interface DailySingleRow {
  day: string;
  count: number;
}

export interface DepartureCompareRow {
  wilker: string;
  domestik: number;
  internasional: number;
}

export interface DailyFlightRow {
  day: string;
  kedatangan: number;
  keberangkatan: number;
}

export interface TravelerGroupMetric {
  id: string;
  label: string;
  datang: number;
  berangkat: number;
  hasil: string;
}

export interface DailySshpRow {
  day: string;
  hijau: number;
  kuning: number;
  merah: number;
}

export interface FieldPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface GlobalEmergingItem {
  country: string;
  diseases: string[];
}

export interface IndonesiaEmergingRow {
  disease: string;
  suspek: number;
  wilayahSuspek: string;
  konfirmasi: number;
  wilayahKonfirmasi: string;
}

export interface IspaWeekRow {
  week: string;
  kasus: number;
  suhu: number;
}

export interface MigrasiMalariaRow {
  tanggal: string;
  lokasi: string;
  sasaran: string;
  jumlahDiperiksa: number;
  positif: number;
  negatif: number;
}

export interface MigrasiMalariaSection {
  rows: MigrasiMalariaRow[];
  narration: string;
}

export interface EbsRegionRow {
  region: string;
  diseases: string;
}

export interface SkdrUnitMatrix {
  regionTitle: string;
  subtitle: string;
  units: string[];
  rows: Array<{
    disease: string;
    counts: number[];
  }>;
  narration: string;
}

export interface VectorSurveyDbd {
  tanggal: string;
  lokasi: string;
  temuanRingkas: string;
  bangunanPositif: number;
  containerPositif: number;
  statusHiCi: "Memenuhi Syarat" | "Tidak Memenuhi Syarat";
  tindakan: string;
  hasilPengendalian: string;
  verifikasi: string;
}

export interface VectorSurveyMalaria {
  tanggal: string;
  lokasi: string;
  temuanJentik: string;
  temuanDewasa: string;
  statusMbrMhd: "Memenuhi Syarat" | "Tidak Memenuhi Syarat";
  cakupanBuffer: number;
  cakupanPerimeter: number;
  tindakan: string;
  hasilPengendalian: string;
  verifikasi: string;
}

export type EnvActivityKey = "dbd" | "malaria" | "lalat" | "kecoa" | "tikus";

export interface VectorSurveyLalat {
  tanggal: string;
  lokasi: string;
  metode: string;
  titikPantau: number;
  indeksKepadatan: number;
  statusBakuMutu: "Memenuhi Syarat" | "Tidak Memenuhi Syarat";
  temuan: string;
  tindakan: string;
  hasilPengendalian: string;
  verifikasi: string;
}

export interface VectorSurveyKecoa {
  tanggal: string;
  lokasi: string;
  metode: string;
  titikPantau: number;
  jumlahTertangkap: number;
  indeksPopulasi: number;
  statusBakuMutu: "Memenuhi Syarat" | "Tidak Memenuhi Syarat";
  temuan: string;
  tindakan: string;
  hasilPengendalian: string;
  verifikasi: string;
}

export interface VectorSurveyTikus {
  tanggal: string;
  lokasi: string;
  jumlahPerangkap: number;
  tikusTertangkap: number;
  trapSuccess: number;
  indeksPinjal: number;
  statusBakuMutu: "Memenuhi Syarat" | "Tidak Memenuhi Syarat";
  temuan: string;
  tindakan: string;
  hasilPengendalian: string;
  verifikasi: string;
}

export interface TravelHealthNotice {
  alertTitle: string;
  location: string;
  cityMarker: string;
  alertLevel: string;
  whatToKnow: string;
  symptoms: string;
  transmission: string;
  prevention: string;
  actionBanner: string;
  source: string;
}

export interface EditorialMemberRow {
  position: string;
  name: string;
}

export interface ContributorRow {
  name: string;
  role: string;
}

export interface BulletinEditorial {
  enabled?: boolean;
  title: string;
  headName: string;
  headTitle: string;
  headNip?: string;
  headPhotoDataUrl?: string;
  headPhotoFit?: "cover" | "contain";
  greetingMessage: string;
  closingQuote?: string;
  editorialBoard: EditorialMemberRow[];
  contributors: ContributorRow[];
}

export interface BulletinData {
  meta: BulletinMeta;
  editorial?: BulletinEditorial;
  pagePhotos?: Record<string, FieldPhoto[]>;
  pagePhotoLayouts?: Record<string, PagePhotoLayout>;
  rubricA: {
    shipArrival: {
      totalInternational: number;
      wilkerBalikpapan: number;
      wilkerTanaPaser: number;
      wilkerSamboja: number;
      countries: CountryOriginItem[];
      rba: RbaRow[];
      dailyTrend: DailyWilkerRow[];
      narration: string;
    };
    shipDeparture: {
      dailyIntl: DailySingleRow[];
      dailyDomestic: DailyWilkerRow[];
      compareWilker: DepartureCompareRow[];
      narrationIntl: string;
      narrationDomestic: string;
    };
    flights: {
      dailyIntl: DailyFlightRow[];
      dailyDomestic: DailyFlightRow[];
      narrationIntl: string;
      narrationDomestic: string;
    };
  };
  rubricB: {
    travelerMetrics: TravelerGroupMetric[];
    narrationMetrics: string;
    sshp: {
      totalHijau: number;
      totalKuning: number;
      totalMerah: number;
      dailyTrend: DailySshpRow[];
      routesNote: string;
      narration: string;
      photos: FieldPhoto[];
    };
  };
  rubricC: {
    corpsePermit: {
      totalServices: number;
      causeNote: string;
      processNote: string;
      dailyTrend: DailySingleRow[];
    };
    specimen: {
      totalRequests: number;
      infectiousSamples: number;
      originNote: string;
    };
    narration: string;
  };
  rubricD: {
    activeActivities?: EnvActivityKey[];
    dbd: VectorSurveyDbd;
    malaria: VectorSurveyMalaria;
    lalat?: VectorSurveyLalat;
    kecoa?: VectorSurveyKecoa;
    tikus?: VectorSurveyTikus;
    narration: string;
  };
  rubricE: {
    globalEmerging: GlobalEmergingItem[];
    narrationGlobal: string;
    indonesiaEmerging: IndonesiaEmergingRow[];
    narrationIndonesia: string;
    migrasiMalaria?: MigrasiMalariaSection;
    ispa?: {
      kaltimTotal2026: number;
      kaltimLastWeekCases: number;
      kaltimWeekly: IspaWeekRow[];
      balikpapanTotal2026: number;
      balikpapanLastWeekCases: number;
      balikpapanWeekly: IspaWeekRow[];
      narration: string;
    };
    ebsKaltim: {
      reportWeekLabel: string;
      regions: EbsRegionRow[];
      narration: string;
    };
    skdrWilker: {
      balikpapan: SkdrUnitMatrix;
      kukar: SkdrUnitMatrix;
      ppu?: SkdrUnitMatrix;
      paser: SkdrUnitMatrix;
    };
    mbg: {
      kasusKeracunan: number;
      sembuhPulang: number;
      wilayahSekolah: string[];
      narration: string;
    };
  };
  rubricF: {
    conclusions: string[];
    recommendations: string[];
    travelNotice: TravelHealthNotice;
  };
}
