import React from "react";
import {
  Ship,
  Plane,
  Users,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ClipboardCheck,
  Search,
  FlaskConical,
  ArrowRight,
  ImagePlus,
  Quote,
} from "lucide-react";
import { BulletinData, EnvActivityKey, PagePhotoLayout } from "../types/bulletin";
import {
  ENV_ACTIVITY_LABELS,
  normalizeEditorial,
  normalizeRubricD,
} from "../data/defaultBulletin";
import { formatIdNumber } from "../utils/csvPaste";
import { compressImageToDataUrl } from "../utils/imageUpload";
import { resolveTheme } from "./BulletinTheme";
import {
  KemenkesBkkLogo,
  BulletinPageHeader,
  BulletinPageFooter,
  CountryFlagBadge,
} from "./BrandAssets";
import {
  CoverHeroMontageSvg,
  MaritimeShipBannerSvg,
  AviationPlaneBannerSvg,
  LabExaminationBannerSvg,
  VectorSurveillanceBannerSvg,
} from "./QuarantineIllustrations";
import {
  RbaGroupedBarChart,
  WilkerMultiLineChart,
  SingleLineChart,
  DepartureCompareBarChart,
  FlightDualLineChart,
  SshpMultiLineChart,
} from "./BulletinCharts";
import {
  KaltimCoverIllustrationAccents,
  KaltimPageBackdrop,
  UlapDoyoRibbon,
} from "./KaltimOrnaments";
import { BalikpapanPortsVectorMap } from "./KaltimVectorMaps";
import {
  A4PagePhotoSlot,
  getPagePhotos,
  setPagePhotos,
  getPagePhotoLayout,
  setPagePhotoLayout,
} from "./PageDocumentationPhotos";

export function BulletinPreviewPart1({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange?: (next: BulletinData) => void;
}) {
  const { meta, rubricA, rubricB, rubricC } = data;
  const editorial = normalizeEditorial(data.editorial);
  const rubricD = normalizeRubricD(data.rubricD);
  const activeEnv = rubricD.activeActivities;
  const postDStart = 7 + activeEnv.length;
  const firstActiveEnv = activeEnv[0];
  const getEnvPageNumber = (key: EnvActivityKey) => 7 + activeEnv.indexOf(key);
  const envTocLabel =
    activeEnv.length === 0
      ? "—"
      : activeEnv.length === 1
      ? "7"
      : `7–${6 + activeEnv.length}`;
  const wk = meta.weekNumber;
  const theme = resolveTheme(meta.theme);

  const updatePhotos = (pageKey: string) =>
    onChange
      ? (next: BulletinData["rubricB"]["sshp"]["photos"]) =>
          onChange(setPagePhotos(data, pageKey, next))
      : undefined;

  const updatePhotoLayout = (pageKey: string) =>
    onChange
      ? (nextLayout: PagePhotoLayout) =>
          onChange(setPagePhotoLayout(data, pageKey, nextLayout))
      : undefined;

  const coverHeightClass =
    meta.coverPhotoSize === "sm"
      ? "h-[235px]"
      : meta.coverPhotoSize === "lg"
      ? "h-[345px]"
      : meta.coverPhotoSize === "xl"
      ? "h-[395px]"
      : "h-[295px]";

  const handleCoverPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onChange) return;
    const url = await compressImageToDataUrl(file);
    onChange({
      ...data,
      meta: {
        ...meta,
        coverPhotoDataUrl: url,
        coverPhotoCaption:
          meta.coverPhotoCaption || file.name.replace(/\.[^.]+$/, ""),
      },
    });
  };

  const coverImageNode = (
    <div className="relative w-full h-full bg-slate-50 flex flex-col">
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {meta.coverPhotoDataUrl ? (
          <img
            src={meta.coverPhotoDataUrl}
            alt={meta.coverPhotoCaption || "Dokumentasi Sampul Buletin BKK Kelas I Balikpapan"}
            className={`w-full h-full ${
              meta.coverPhotoFit === "contain" ? "object-contain p-1" : "object-cover"
            }`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <CoverHeroMontageSvg theme={theme} />
        )}

        {onChange && (
          <div className="no-print absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-0.5 bg-white/95 border border-slate-300 rounded-lg p-0.5 shadow-sm text-[9.5px]">
              {(
                [
                  { id: "sm", label: "S" },
                  { id: "md", label: "M" },
                  { id: "lg", label: "L" },
                  { id: "xl", label: "XL" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={`Ukuran sampul ${opt.label}`}
                  onClick={() =>
                    onChange({
                      ...data,
                      meta: { ...meta, coverPhotoSize: opt.id },
                    })
                  }
                  className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                    (meta.coverPhotoSize ?? "md") === opt.id
                      ? "bg-[#008080] text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 border border-slate-300 text-[#0B2D48] text-[10.5px] font-semibold shadow-sm hover:bg-teal-50 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#008080]" />
              <span>{meta.coverPhotoDataUrl ? "Ganti Foto Sampul" : "Input Foto Sampul"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverPhotoPick}
                className="hidden"
              />
            </label>
          </div>
        )}
      </div>

      {meta.coverPhotoDataUrl && meta.coverPhotoCaption && (
        <div
          className={`px-3.5 py-1.5 text-[10.5px] font-semibold text-white truncate ${
            theme === "borneo-emas"
              ? "bg-[#143D32]"
              : theme === "nusantara-modern"
              ? "bg-[#0F294A]"
              : "bg-[#0B2D48]"
          }`}
        >
          {meta.coverPhotoCaption}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* COVER PAGE (3 Templates) */}
      {theme === "borneo-emas" ? (
        <div data-theme={theme} className="a4-page justify-between">
          <KaltimCoverIllustrationAccents theme={theme} />

          {/* Top Executive Forest Masthead Band */}
          <div className="relative z-10 bg-[#143D32] text-white px-10 pt-7 pb-6 border-b-4 border-[#D97706]">
            <div className="flex items-start justify-between">
              <div className="bg-white rounded-xl px-4 py-2 shadow-sm">
                <KemenkesBkkLogo />
              </div>
              <div className="text-right space-y-0.5">
                <div className="text-[11px] font-bold tracking-widest text-amber-300">
                  KEMENTERIAN KESEHATAN RI
                </div>
                <div className="text-[10.5px] font-semibold text-emerald-100">
                  KALIMANTAN TIMUR · BALIKPAPAN
                </div>
                <div className="inline-block mt-1 px-2.5 py-0.5 rounded bg-[#D97706] text-[#143D32] font-mono-num font-extrabold text-[10px]">
                  EDISI M-{wk} · {meta.year}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <div className="text-xs font-bold tracking-[0.22em] text-amber-300">
                LAPORAN SURVEILANS MINGGUAN
              </div>
              <h1 className="font-display font-extrabold text-[44px] leading-[1.02] tracking-tight text-white">
                BULETIN <span className="text-amber-400">EPIDEMIOLOGI</span>
              </h1>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="bg-amber-400 text-[#143D32] px-4 py-1 rounded font-display font-extrabold text-xs tracking-wide">
                  BKK KELAS I BALIKPAPAN
                </span>
                <span className="text-xs font-semibold text-emerald-100">
                  {meta.dateRange.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Framed Documentation Showcase */}
          <div className="relative z-10 px-10 py-4 flex-1 flex flex-col justify-center">
            <div className={`w-full ${coverHeightClass} rounded-2xl overflow-hidden border-2 border-[#D97706] shadow-xl bg-white`}>
              {coverImageNode}
            </div>
          </div>

          {/* Bottom Strip & Ribbon */}
          <div className="relative z-10 px-10 pb-3 flex items-end justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#143D32] text-amber-300 flex items-center justify-center">
                <Ship className="w-6 h-6" strokeWidth={1.7} />
              </div>
              <div>
                <div className="text-xs font-bold text-[#143D32]">
                  SURVEILANS KEKARANTINAAN KESEHATAN
                </div>
                <div className="text-[11px] text-slate-600">
                  Pengawasan Pintu Masuk Pelabuhan Laut, Bandara & Wilayah Kerja Kaltim
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-display font-bold text-[#9A3412]">
                KUBANGUN, KUJAGA, KUBELA
              </div>
              <div className="text-[10px] text-[#143D32] font-semibold">
                Tahun {meta.year}
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <UlapDoyoRibbon theme={theme} />
            <div className="bg-[#143D32] text-white px-10 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-6 text-xs font-semibold">
                <span>@bkkbalikpapan</span>
                <span className="text-amber-400">|</span>
                <span className="text-amber-200">bkkbalikpapan.id</span>
              </div>
              <div className="text-xs font-bold text-amber-300 tracking-wide">
                KEMENKES RI · BKK KELAS I BALIKPAPAN
              </div>
            </div>
          </div>
        </div>
      ) : theme === "nusantara-modern" ? (
        <div data-theme={theme} className="a4-page justify-between">
          <KaltimCoverIllustrationAccents theme={theme} />

          {/* Header Bar */}
          <div className="relative z-10 px-10 pt-8 flex items-center justify-between">
            <KemenkesBkkLogo />
            <div className="border-r-4 border-[#1E40AF] pr-3 text-right">
              <div className="text-[11px] font-bold tracking-widest text-[#1E40AF]">
                KEMENTERIAN KESEHATAN RI
              </div>
              <div className="text-[10px] font-semibold text-slate-600">
                WILAYAH PENYANGGA IKN · BALIKPAPAN
              </div>
            </div>
          </div>

          {/* Geometric Title Split */}
          <div className="relative z-10 px-10 pt-3 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-8 space-y-2.5">
              <div className="inline-flex items-center gap-2 bg-[#0F294A] text-sky-300 px-3.5 py-1 rounded text-[10.5px] font-mono-num font-bold tracking-wider">
                <span>MINGGU {wk}</span>
                <span>·</span>
                <span>{meta.dateRange.toUpperCase()}</span>
              </div>
              <h1 className="font-display font-extrabold text-[44px] leading-[1.0] tracking-tight text-[#0F294A]">
                BULETIN
                <span className="block text-[#1E40AF]">EPIDEMIOLOGI</span>
              </h1>
            </div>
            <div className="col-span-4 bg-[#0D9488] text-white p-3.5 rounded-xl text-right space-y-0.5">
              <div className="text-[9.5px] font-bold tracking-wider text-teal-100">
                INSTANSI PENERBIT
              </div>
              <div className="font-display font-bold text-xs leading-snug">
                BALAI KEKARANTINAAN KESEHATAN KELAS I BALIKPAPAN
              </div>
            </div>
          </div>

          {/* Architectural Showcase Card */}
          <div className="relative z-10 px-10 py-4 flex-1 flex items-center justify-center">
            <div className={`w-full ${coverHeightClass} rounded-xl overflow-hidden border-2 border-[#0F294A] shadow-xl bg-white`}>
              {coverImageNode}
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="relative z-10 px-10 pb-3 flex items-end justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#1E40AF] text-white flex items-center justify-center">
                <Plane className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F294A]">
                  SURVEILANS KEKARANTINAAN KESEHATAN
                </div>
                <div className="text-[11px] text-slate-600">
                  Pelabuhan Laut, Bandara SAMS Sepinggan & Wilayah Penyangga Kaltim
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-display font-bold text-[#1E40AF]">
                KUBANGUN, KUJAGA, KUBELA
              </div>
              <div className="text-[10px] text-slate-600 font-semibold">
                Tahun {meta.year}
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <UlapDoyoRibbon theme={theme} />
            <div className="bg-[#0F294A] text-white px-10 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-6 text-xs font-semibold">
                <span>@bkkbalikpapan</span>
                <span className="text-sky-400">|</span>
                <span className="text-sky-200">bkkbalikpapan.id</span>
              </div>
              <div className="text-xs font-bold text-sky-300 tracking-wide">
                KEMENKES RI · BKK KELAS I BALIKPAPAN
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div data-theme={theme} className="a4-page bg-white justify-between">
          <KaltimCoverIllustrationAccents theme={theme} />

          <div className="relative z-10 px-10 pt-8 flex items-start justify-between">
            <KemenkesBkkLogo />
            <div className="text-right">
              <div className="text-[11px] font-bold tracking-widest text-[#008080]">
                KEMENTERIAN KESEHATAN RI
              </div>
              <div className="text-[10px] font-semibold text-slate-600">
                KALIMANTAN TIMUR · BALIKPAPAN
              </div>
            </div>
          </div>

          <div className="relative z-10 px-10 pt-4 space-y-3">
            <h1 className="font-display font-extrabold text-[46px] leading-[1.02] tracking-tight text-[#0B2D48]">
              BULETIN
              <span className="block text-[#008080]">EPIDEMIOLOGI</span>
            </h1>
            <div className="inline-block bg-[#0B2D48] text-white px-5 py-2 rounded-md font-display font-bold text-sm tracking-wide">
              BALAI KEKARANTINAAN KESEHATAN KELAS I BALIKPAPAN
            </div>
            <div>
              <div className="inline-flex items-center gap-2 bg-[#008080] text-white px-4 py-1.5 rounded-md font-display font-bold text-xs tracking-wider">
                <span>MINGGU {wk}</span>
                <span>·</span>
                <span>{meta.dateRange.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 px-10 py-4 flex-1 flex items-center justify-center">
            <div className={`w-full ${coverHeightClass} rounded-2xl overflow-hidden border-4 border-white shadow-lg ring-1 ring-teal-900/15 bg-white`}>
              {coverImageNode}
            </div>
          </div>

          <div className="relative z-10 px-10 pb-3 flex items-end justify-between">
            <div className="flex items-center gap-4 text-[#0B2D48]">
              <Ship className="w-11 h-11 text-[#008080]" strokeWidth={1.6} />
              <div>
                <div className="text-xs font-bold text-[#006652]">
                  SURVEILANS KEKARANTINAAN KESEHATAN
                </div>
                <div className="text-[11px] text-slate-600">
                  Pengawasan Pintu Masuk Pelabuhan Laut, Bandara & Wilayah Kerja Kaltim
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-display font-bold text-[#0B2D48]">
                KUBANGUN, KUJAGA, KUBELA
              </div>
              <div className="text-[10px] text-amber-700 font-semibold">
                Tahun {meta.year}
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <UlapDoyoRibbon theme={theme} />
            <div className="bg-[#0B2D48] text-white px-10 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-6 text-xs font-semibold">
                <span>@bkkbalikpapan</span>
                <span className="text-teal-400">|</span>
                <span className="text-teal-200">bkkbalikpapan.id</span>
              </div>
              <div className="text-xs font-bold text-amber-300 tracking-wide">
                KEMENKES RI · BKK KELAS I BALIKPAPAN
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DAFTAR ISI PAGE */}
      <div data-theme={theme} className="a4-page bg-white flex-row">
        <KaltimPageBackdrop theme={theme} />
        <div className="relative z-10 flex flex-1 h-full">
          {/* Left Spine */}
          <div
            className={`w-[46mm] text-white p-6 flex flex-col justify-between shrink-0 relative overflow-hidden ${
              theme === "borneo-emas"
                ? "bg-gradient-to-b from-[#78350F] via-[#B45309] to-[#143D32]"
                : theme === "nusantara-modern"
                ? "bg-gradient-to-b from-[#0F294A] via-[#1E40AF] to-[#0D9488]"
                : "bg-gradient-to-b from-[#065F46] via-[#008080] to-[#0B2D48]"
            }`}
          >
            <div className="space-y-4 relative z-10">
              <div className="bg-white/95 rounded-lg p-2.5">
                <KemenkesBkkLogo compact />
              </div>
              <div className="pt-4 space-y-1">
                <div className="font-display font-bold text-lg leading-tight">
                  BULETIN EPIDEMIOLOGI
                </div>
                <div className="text-amber-300 font-bold text-xs">
                  MINGGU {wk} · TAHUN {meta.year}
                </div>
              </div>
              <div className="pt-3 grid grid-cols-3 gap-1.5 opacity-90">
                <div className="rounded bg-white/15 p-1.5 flex items-center justify-center">
                  <Ship className="w-4 h-4 text-teal-100 anim-ship-bob" />
                </div>
                <div className="rounded bg-white/15 p-1.5 flex items-center justify-center">
                  <Plane className="w-4 h-4 text-amber-200 anim-plane-glide" />
                </div>
                <div className="rounded bg-white/15 p-1.5 flex items-center justify-center">
                  <FlaskConical className="w-4 h-4 text-emerald-200 anim-lab-pulse" />
                </div>
              </div>
            </div>
            <div className="space-y-2 relative z-10">
              <UlapDoyoRibbon theme={theme} className="rounded-xs" />
              <div className="space-y-1 text-[10px] text-teal-100 pt-1">
                <div className="font-bold text-white">KUBANGUN, KUJAGA, KUBELA</div>
                <div>bkkbalikpapan.id</div>
              </div>
            </div>
          </div>

          {/* Right TOC Content */}
          <div className="flex-1 p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div
                className={`border-b-2 pb-3 flex items-end justify-between ${
                  theme === "borneo-emas"
                    ? "border-[#D97706]"
                    : theme === "nusantara-modern"
                    ? "border-[#1E40AF]"
                    : "border-[#008080]"
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold tracking-widest text-[#008080] uppercase">
                    SI-BEKANTAN · EDISI MINGGU {wk}
                  </div>
                  <h2 className="theme-heading font-display font-extrabold text-3xl text-[#006652]">
                    Daftar Isi
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Periode {meta.dateRange} · Balai Kekarantinaan Kesehatan Kelas I Balikpapan
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-amber-100 text-[#0B2D48] font-mono-num font-bold text-[10px]">
                  TAHUN {meta.year}
                </span>
              </div>

              {[
                {
                  group: "PENGAWASAN FAKTOR RISIKO PADA PINTU MASUK",
                  color:
                    theme === "borneo-emas"
                      ? "bg-gradient-to-r from-[#143D32] to-[#1E5242]"
                      : theme === "nusantara-modern"
                      ? "bg-gradient-to-r from-[#0F294A] to-[#1E40AF]"
                      : "bg-gradient-to-r from-[#065F46] to-[#008080]",
                  items: [
                    ["Pengawasan Faktor Risiko Kesehatan Pada Alat Angkut", "1"],
                    ["Pengawasan Faktor Risiko Kesehatan Pada Pelaku Perjalanan", "4"],
                    ["Pengawasan Faktor Risiko Kesehatan Pada Barang", "6"],
                    [
                      activeEnv.length > 0
                        ? `Pengawasan Faktor Risiko Kesehatan Pada Lingkungan (${activeEnv
                            .map((k) => ENV_ACTIVITY_LABELS[k].short)
                            .join(", ")})`
                        : "Pengawasan Faktor Risiko Kesehatan Pada Lingkungan (Nihil)",
                      envTocLabel,
                    ],
                  ],
                },
                {
                  group: "SITUASI PENYAKIT",
                  color:
                    theme === "borneo-emas"
                      ? "bg-gradient-to-r from-[#B45309] to-[#D97706]"
                      : theme === "nusantara-modern"
                      ? "bg-gradient-to-r from-[#1E40AF] to-[#0284C7]"
                      : "bg-gradient-to-r from-[#008080] to-[#0D9488]",
                  items: [
                    ["Situasi Global Penyakit Infeksi Emerging", String(postDStart)],
                    [
                      "Situasi Penyakit Emerging Indonesia & Surveilans Migrasi Malaria",
                      String(postDStart + 1),
                    ],
                  ],
                },
                {
                  group: "SURVEILANS DAN KEWASPADAAN",
                  color:
                    theme === "borneo-emas"
                      ? "bg-gradient-to-r from-[#78350F] to-[#B45309]"
                      : theme === "nusantara-modern"
                      ? "bg-gradient-to-r from-[#0D9488] to-[#0F294A]"
                      : "bg-gradient-to-r from-[#0B2D48] to-[#0E7490]",
                  items: [
                    [
                      "Data Event-Based Surveilans di Kalimantan Timur",
                      String(postDStart + 2),
                    ],
                    [
                      "Surveilans Penyakit Potensial KLB di Wilayah Kerja",
                      String(postDStart + 3),
                    ],
                    ["Pengawasan Program Pemenuhan Gizi (MBG)", String(postDStart + 4)],
                  ],
                },
                {
                  group: "PENUTUP DAN INFORMASI",
                  color:
                    theme === "borneo-emas"
                      ? "bg-gradient-to-r from-[#D97706] to-[#B45309]"
                      : theme === "nusantara-modern"
                      ? "bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF]"
                      : "bg-gradient-to-r from-[#D97706] to-[#EA580C]",
                  items: [
                    ["Kesimpulan", String(postDStart + 5)],
                    ["Rekomendasi", String(postDStart + 6)],
                    ["Info Kesehatan Untuk Pelaku Perjalanan", String(postDStart + 7)],
                  ],
                },
              ].map((sec) => (
                <div
                  key={sec.group}
                  className="rounded-xl border border-slate-200/80 bg-white/95 overflow-hidden shadow-2xs"
                >
                  <div
                    className={`${sec.color} text-white px-3.5 py-1.5 font-display font-bold text-[11px] tracking-wide`}
                  >
                    {sec.group}
                  </div>
                  <div className="divide-y divide-slate-100 px-3.5">
                    {sec.items.map(([label, pg]) => (
                      <div
                        key={label}
                        className="py-1.5 flex items-center justify-between text-xs text-slate-800"
                      >
                        <span className="font-medium">{label}</span>
                        <span className="font-mono-num font-bold text-[11px] text-[#0B2D48] bg-slate-100 px-2 py-0.5 rounded ml-3 shrink-0">
                          Hal. {pg}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl border border-teal-200/80 bg-teal-50/70 px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-display font-bold text-[#0B2D48]">
                    SI-BEKANTAN · Sistem Informasi Buletin Epidemiologi Kekarantinaan Kesehatan
                  </div>
                  <div className="text-[9.5px] text-slate-600">
                    Diterbitkan mingguan oleh Tim Kerja Surveilans & Penindakan Pelanggaran Kekarantinaan Kesehatan
                  </div>
                </div>
                <img
                  src="/assets/aistudio/image_0ca854de.png"
                  alt="Karantina Kesehatan"
                  className="w-8 h-8 object-contain shrink-0"
                />
              </div>

              <div className="text-[10px] text-slate-500 border-t border-slate-200 pt-2.5 flex justify-between">
                <span>Balai Kekarantinaan Kesehatan Kelas I Balikpapan</span>
                <span>Kalimantan Timur · Kementerian Kesehatan RI</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SELAYANG PANDANG KEPALA BALAI & SUSUNAN REDAKSI */}
      {editorial.enabled !== false && (
        <div data-theme={theme} className="a4-page bg-white flex flex-col">
          <KaltimPageBackdrop theme={theme} />
          <div className="relative z-10 flex flex-col flex-1">
            {/* Top accent ribbon */}
            <UlapDoyoRibbon theme={theme} />

            {/* Clean institutional masthead */}
            <div className="px-9 pt-5 pb-3.5 border-b border-slate-200 flex items-center justify-between gap-4 bg-white/95">
              <img
                src="/assets/aistudio/image_b05a8f74.png"
                alt="Logo Kemenkes BKK Balikpapan"
                className="h-9 w-auto object-contain"
              />
              <div className="flex items-center gap-3">
                <div className="text-right leading-tight">
                  <div className="text-[9.5px] font-display font-bold tracking-widest uppercase text-[#008080]">
                    SI-BEKANTAN · EDISI MINGGU {wk}
                  </div>
                  <div className="text-[10px] text-slate-600 font-medium">
                    {meta.dateRange} · Tahun {meta.year}
                  </div>
                </div>
                <img
                  src="/assets/aistudio/image_0ca854de.png"
                  alt="Logo Karantina Kesehatan Husada Adyatama"
                  className="h-10 w-10 object-contain shrink-0"
                />
              </div>
            </div>

            {/* Body content */}
            <div className="flex-1 px-9 py-6 flex flex-col justify-between gap-5">
              {/* Top Section: Selayang Pandang */}
              <div className="space-y-4">
                <div className="flex items-end justify-between gap-4 border-b-2 pb-2.5 border-[#006652]">
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#008080]">
                      Pengantar Kepala Balai
                    </div>
                    <h2 className="theme-heading font-display font-extrabold text-[26px] leading-tight text-[#006652]">
                      {editorial.title || "Selayang Pandang"}
                    </h2>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 font-medium leading-snug shrink-0">
                    <div>Balai Kekarantinaan Kesehatan</div>
                    <div className="font-semibold text-[#0B2D48]">Kelas I Balikpapan</div>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-6 items-start">
                  {/* Head Portrait */}
                  <div className="col-span-4 space-y-2.5">
                    <div
                      className={`rounded-xl overflow-hidden border-2 bg-slate-50 aspect-[3/4] flex items-center justify-center shadow-2xs ${
                        theme === "borneo-emas"
                          ? "border-[#D97706]/70"
                          : theme === "nusantara-modern"
                          ? "border-[#1E40AF]/60"
                          : "border-[#008080]/60"
                      }`}
                    >
                      {editorial.headPhotoDataUrl ? (
                        <img
                          src={editorial.headPhotoDataUrl}
                          alt={editorial.headName || "Foto Kepala Balai"}
                          className={`w-full h-full ${
                            editorial.headPhotoFit === "contain"
                              ? "object-contain p-1.5"
                              : "object-cover object-top"
                          }`}
                        />
                      ) : (
                        <div className="text-center px-4 py-6 space-y-3">
                          <img
                            src="/assets/aistudio/image_0ca854de.png"
                            alt="Karantina Kesehatan"
                            className="w-16 h-16 mx-auto object-contain opacity-90"
                          />
                          <div className="text-[10px] font-semibold text-slate-500 leading-snug">
                            Ruang Foto Resmi Kepala Balai Kekarantinaan Kesehatan Kelas I Balikpapan
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="text-center space-y-0.5 px-1">
                      <div className="font-display font-bold text-xs text-[#0B2D48] leading-snug">
                        {editorial.headName || "Kepala Balai"}
                      </div>
                      <div className="text-[9.5px] text-slate-600 leading-snug">
                        {editorial.headTitle}
                      </div>
                      {editorial.headNip && editorial.headNip.trim() !== "" && (
                        <div className="text-[9px] font-mono-num text-slate-500 pt-0.5">
                          NIP. {editorial.headNip}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Greeting Message */}
                  <div className="col-span-8 flex flex-col justify-between space-y-3.5 pt-0.5">
                    <div className="relative pl-4 border-l-2 border-teal-200/90 space-y-2.5">
                      <Quote
                        className={`w-6 h-6 -ml-1 ${
                          theme === "borneo-emas"
                            ? "text-[#D97706]/50"
                            : theme === "nusantara-modern"
                            ? "text-[#1E40AF]/45"
                            : "text-[#008080]/45"
                        }`}
                      />
                      <div className="space-y-2.5 text-[11px] text-slate-700 leading-[1.68] text-justify">
                        {(editorial.greetingMessage || "")
                          .split(/\n{2,}/)
                          .map((para) => para.trim())
                          .filter(Boolean)
                          .map((para, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                              {para}
                            </p>
                          ))}
                      </div>
                    </div>

                    {editorial.closingQuote && editorial.closingQuote.trim() !== "" && (
                      <div
                        className={`rounded-r-lg border-l-4 px-4 py-2.5 text-[10.5px] italic font-medium leading-relaxed ${
                          theme === "borneo-emas"
                            ? "border-[#D97706] bg-amber-50/75 text-[#78350F]"
                            : theme === "nusantara-modern"
                            ? "border-[#1E40AF] bg-blue-50/70 text-[#0F294A]"
                            : "border-[#008080] bg-teal-50/75 text-[#064E3B]"
                        }`}
                      >
                        “{editorial.closingQuote}”
                      </div>
                    )}

                    <div className="pt-1 text-right text-[10px] text-slate-600">
                      <div>Balikpapan, {meta.dateRange}</div>
                      <div className="font-display font-bold text-[#0B2D48] mt-0.5">
                        {editorial.headTitle}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editorial Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-slate-200" />
                <span className="text-[9.5px] font-display font-bold tracking-[0.2em] uppercase text-[#008080]">
                  Redaksi & Kontributor
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              {/* Bottom Section: Susunan Redaksi & Kontributor */}
              <div className="grid grid-cols-12 gap-7 items-start">
                {/* Susunan Redaksi — clean hairline table */}
                <div className="col-span-7 space-y-2">
                  <h3 className="font-display font-bold text-sm text-[#0B2D48]">
                    Susunan Redaksi
                  </h3>
                  <div className="border-t-2 border-[#0B2D48]">
                    <table className="w-full text-[10.5px] leading-snug border-collapse">
                      <thead>
                        <tr className="border-b border-slate-300 text-[#0B2D48]">
                          <th className="py-1.5 pr-3 text-left font-bold w-[40%]">
                            Posisi
                          </th>
                          <th className="py-1.5 text-left font-bold">
                            Diisi oleh
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {editorial.editorialBoard.length === 0 ? (
                          <tr>
                            <td colSpan={2} className="py-3 text-slate-400 italic">
                              Belum ada susunan redaksi.
                            </td>
                          </tr>
                        ) : (
                          editorial.editorialBoard.map((row, idx) => (
                            <tr key={idx}>
                              <td className="py-1.5 pr-3 font-semibold text-[#0B2D48] align-top">
                                {row.position || "-"}
                              </td>
                              <td className="py-1.5 text-slate-700 align-top">
                                {row.name || "-"}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Kontributor */}
                <div className="col-span-5 space-y-2">
                  <h3 className="font-display font-bold text-sm text-[#0B2D48]">
                    Kontributor
                  </h3>
                  <div className="border-t-2 border-[#006652] bg-slate-50/75 rounded-b-lg px-3.5 py-1.5">
                    {editorial.contributors.length === 0 ? (
                      <div className="py-3 text-[10px] text-slate-400 italic">
                        Belum ada daftar kontributor.
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-200/80">
                        {editorial.contributors.map((item, idx) => (
                          <li key={idx} className="py-2 space-y-0.5">
                            <div className="text-[10.5px] font-semibold text-[#0B2D48] leading-snug">
                              {item.name || "-"}
                            </div>
                            {item.role && (
                              <div className="text-[9.5px] text-slate-600 leading-snug">
                                {item.role}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Institutional Strip */}
            <div className="bg-[#0B2D48] text-white px-9 py-2.5 flex items-center justify-between text-[9.5px]">
              <span className="font-semibold text-teal-200">
                Balai Kekarantinaan Kesehatan Kelas I Balikpapan · Kementerian Kesehatan RI
              </span>
              <span className="text-slate-200">
                bkkbalikpapan.id · @bkkbalikpapan
              </span>
            </div>
          </div>
        </div>
      )}

      {/* HALAMAN 1: KEDATANGAN KAPAL DALAM STATUS KARANTINA */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={1}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Alat Angkut"
        />
        <div className="relative z-10 px-7 py-4 space-y-3.5 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[22px] leading-tight text-[#006652]">
                PENGAWASAN KEDATANGAN KAPAL DALAM STATUS KARANTINA
              </h2>
              <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">
                Pengawasan kedatangan kapal internasional dalam status karantina dilakukan menggunakan pendekatan berbasis risiko untuk mencegah masuk dan keluarnya faktor risiko kesehatan.
              </p>
            </div>
            <MaritimeShipBannerSvg theme={theme} />
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-4 gap-2.5">
            <div className="rounded-lg bg-[#006652] text-white p-3 flex flex-col justify-between">
              <div className="text-[10px] font-semibold text-teal-100">TOTAL INTERNASIONAL</div>
              <div className="font-mono-num font-extrabold text-3xl mt-1">
                {rubricA.shipArrival.totalInternational}
              </div>
              <div className="text-[10px] text-teal-100">Kapal Internasional</div>
            </div>
            <div className="rounded-lg border border-teal-700/30 bg-white/95 p-3">
              <div className="text-[10px] font-bold text-[#008080]">WILKER BALIKPAPAN</div>
              <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48] mt-1">
                {rubricA.shipArrival.wilkerBalikpapan}
              </div>
              <div className="text-[9.5px] text-slate-600">Kapal Pel. Laut Balikpapan</div>
            </div>
            <div className="rounded-lg border border-slate-300 bg-white/95 p-3">
              <div className="text-[10px] font-bold text-[#0B2D48]">PEL. TANA PASER</div>
              <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48] mt-1">
                {rubricA.shipArrival.wilkerTanaPaser}
              </div>
              <div className="text-[9.5px] text-slate-600">Kapal Pelabuhan Tana Paser</div>
            </div>
            <div className="rounded-lg border border-amber-300 bg-amber-50/85 p-3">
              <div className="text-[10px] font-bold text-amber-800">PEL. KUALA SAMBOJA</div>
              <div className="font-mono-num font-extrabold text-2xl text-amber-700 mt-1">
                {rubricA.shipArrival.wilkerSamboja}
              </div>
              <div className="text-[9.5px] text-slate-600">Kapal Pelabuhan Samboja</div>
            </div>
          </div>

          {/* RBA Chart + Countries Table */}
          <div className="grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-7 border border-slate-200 rounded-lg overflow-hidden bg-white/95 flex flex-col">
              <div className="bg-[#0B2D48] text-white text-[10.5px] font-bold px-3 py-1.5 text-center">
                RINGKASAN RISK BASED ASSESSMENT (RBA)
              </div>
              <div className="p-2 flex-1">
                <RbaGroupedBarChart
                  data={rubricA.shipArrival.rba}
                  title={`Distribusi RBA Kedatangan Kapal Internasional Minggu ${wk} (${meta.dateRange})`}
                  height={195}
                />
              </div>
            </div>

            <div className="col-span-5 border border-slate-200 rounded-lg overflow-hidden bg-white/95 flex flex-col">
              <div className="bg-[#0B2D48] text-white text-[10.5px] font-bold px-3 py-1.5 text-center">
                DISTRIBUSI BERDASARKAN ASAL NEGARA
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {rubricA.shipArrival.countries.slice(0, 6).map((c) => (
                  <div
                    key={c.country}
                    className="px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CountryFlagBadge country={c.country} />
                      <span className="font-bold text-[#0B2D48] uppercase text-[11px]">
                        {c.country}
                      </span>
                    </div>
                    <span className="font-mono-num font-bold text-[#008080]">
                      {c.count} KAPAL
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Print-Ready Vector Map */}
          <div className="border border-slate-200 rounded-lg p-3 bg-white/95 grid grid-cols-12 gap-3 items-center">
            <div className="col-span-4 space-y-2">
              <div className="font-display font-bold text-xs text-[#0B2D48]">
                PETA SEBARAN PELABUHAN PENGAWASAN
              </div>
              <ul className="space-y-1.5 text-[10.5px] text-slate-700">
                <li className="font-semibold text-[#008080]">• Wilker Pelabuhan Laut Balikpapan</li>
                <li className="font-semibold text-[#0B2D48]">• Pelabuhan Tana Paser</li>
                <li className="font-semibold text-amber-700">• Pelabuhan Kuala Samboja</li>
              </ul>
            </div>
            <div className="col-span-8 h-[170px]">
              <BalikpapanPortsVectorMap />
            </div>
          </div>

          <A4PagePhotoSlot
            pageNumber={1}
            title="Kedatangan Kapal Karantina"
            photos={getPagePhotos(data, "page1")}
            onChangePhotos={updatePhotos("page1")}
            layout={getPagePhotoLayout(data, "page1")}
            onChangeLayout={updatePhotoLayout("page1")}
            imageHeightClass="h-[135px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={1} />
      </div>

      {/* HALAMAN 2: PENGAWASAN KAPAL INTERNASIONAL & DOMESTIK */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={2}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Alat Angkut"
        />
        <div className="relative z-10 px-7 py-3.5 space-y-3 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="theme-heading font-display font-extrabold text-xl text-[#006652]">
              PENGAWASAN FAKTOR RISIKO KESEHATAN PADA ALAT ANGKUT
            </h2>
            <MaritimeShipBannerSvg theme={theme} />
          </div>

          {/* Section 1: Kapal Internasional */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#006652] text-white px-4 py-1.5 rounded-md font-display font-bold text-xs">
              <span>1. PENGAWASAN KAPAL INTERNASIONAL</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
                <WilkerMultiLineChart
                  data={rubricA.shipArrival.dailyTrend}
                  title={`Distribusi Kedatangan Kapal Internasional Minggu ${wk}`}
                  height={165}
                />
              </div>
              <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
                <SingleLineChart
                  data={rubricA.shipDeparture.dailyIntl}
                  title={`Distribusi Keberangkatan Alat Angkut Internasional Minggu ${wk}`}
                  seriesName="Kapal"
                  color="#DC2626"
                  height={165}
                />
              </div>
            </div>
            <p className="text-[10.5px] text-slate-700 leading-relaxed bg-white/95 border border-slate-200 rounded-lg px-3.5 py-2">
              {rubricA.shipArrival.narration}
            </p>
          </div>

          {/* Section 2: Kapal Domestik */}
          <div className="space-y-2 pt-0.5">
            <div className="inline-flex items-center gap-2 bg-[#0B2D48] text-white px-4 py-1.5 rounded-md font-display font-bold text-xs">
              <span>2. PENGAWASAN KAPAL DOMESTIK</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
                <WilkerMultiLineChart
                  data={rubricA.shipDeparture.dailyDomestic}
                  title={`Distribusi Keberangkatan Kapal Domestik Minggu ${wk}`}
                  colors={["#DC2626", "#16A34A", "#2563EB"]}
                  height={165}
                />
              </div>
              <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
                <DepartureCompareBarChart
                  data={rubricA.shipDeparture.compareWilker}
                  title={`Keberangkatan Kapal Domestik & Internasional Minggu ${wk}`}
                  height={165}
                />
              </div>
            </div>
            <p className="text-[10.5px] text-slate-700 leading-relaxed bg-white/95 border border-slate-200 rounded-lg px-3.5 py-2">
              {rubricA.shipDeparture.narrationDomestic}
            </p>
          </div>

          <A4PagePhotoSlot
            pageNumber={2}
            title="Keberangkatan Kapal Intl & Domestik"
            photos={getPagePhotos(data, "page2")}
            onChangePhotos={updatePhotos("page2")}
            layout={getPagePhotoLayout(data, "page2")}
            onChangeLayout={updatePhotoLayout("page2")}
            imageHeightClass="h-[115px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={2} />
      </div>

      {/* HALAMAN 3: PENGAWASAN PESAWAT INTERNASIONAL & DOMESTIK */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={3}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Alat Angkut (Bandara)"
        />
        <div className="relative z-10 px-7 py-3.5 space-y-3.5 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="theme-heading font-display font-extrabold text-xl text-[#006652]">
              PENGAWASAN FAKTOR RISIKO KESEHATAN PADA ALAT ANGKUT
            </h2>
            <AviationPlaneBannerSvg theme={theme} />
          </div>

          {/* Section 1: Pesawat Internasional */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#006652] text-white px-4 py-1.5 rounded-md font-display font-bold text-xs">
              <Plane className="w-3.5 h-3.5" />
              <span>1. PENGAWASAN PESAWAT INTERNASIONAL</span>
            </div>
            <div className="border border-slate-200 rounded-lg p-2.5 bg-white/95">
              <FlightDualLineChart
                data={rubricA.flights.dailyIntl}
                title={`Distribusi Mobilisasi Pesawat Internasional di Bandara SAMS Sepinggan Minggu ${wk} (${meta.dateRange})`}
                height={180}
              />
            </div>
            <p className="text-[10.5px] text-slate-700 leading-relaxed bg-white/95 border border-slate-200 rounded-lg px-3.5 py-2">
              {rubricA.flights.narrationIntl}
            </p>
          </div>

          {/* Section 2: Pesawat Domestik */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#0B2D48] text-white px-4 py-1.5 rounded-md font-display font-bold text-xs">
              <Plane className="w-3.5 h-3.5" />
              <span>2. PENGAWASAN PESAWAT DOMESTIK</span>
            </div>
            <div className="border border-slate-200 rounded-lg p-2.5 bg-white/95">
              <FlightDualLineChart
                data={rubricA.flights.dailyDomestic}
                title={`Distribusi Mobilisasi Pesawat Domestik di Bandara SAMS Sepinggan Balikpapan M ${wk} (${meta.dateRange})`}
                height={180}
              />
            </div>
            <p className="text-[10.5px] text-slate-700 leading-relaxed bg-white/95 border border-slate-200 rounded-lg px-3.5 py-2">
              {rubricA.flights.narrationDomestic}
            </p>
          </div>

          <A4PagePhotoSlot
            pageNumber={3}
            title="Pengawasan Pesawat (Bandara SAMS)"
            photos={getPagePhotos(data, "page3")}
            onChangePhotos={updatePhotos("page3")}
            layout={getPagePhotoLayout(data, "page3")}
            onChangeLayout={updatePhotoLayout("page3")}
            imageHeightClass="h-[115px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={3} />
      </div>

      {/* HALAMAN 4: REKAPITULASI PELAKU PERJALANAN */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={4}
          weekNumber={wk}
          rightTitle="BULETIN EPIDEMIOLOGI"
          rubricLabel={`Minggu Epidemiologi ke-${wk} Tahun ${meta.year}`}
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div>
            <h2 className="theme-heading font-display font-extrabold text-[22px] leading-tight text-[#006652]">
              PENGAWASAN FAKTOR RISIKO KESEHATAN PADA PELAKU PERJALANAN
            </h2>
            <p className="text-[11px] text-slate-600 mt-1">
              Data pengawasan faktor risiko kesehatan pada pelaku perjalanan melalui pintu masuk negara dan dalam negeri.
            </p>
          </div>

          <div className="space-y-3.5">
            {rubricB.travelerMetrics.map((m, idx) => {
              const barColor = idx % 2 === 0 ? "bg-[#006652]" : "bg-[#0B2D48]";
              const textColor = idx % 2 === 0 ? "text-[#008080]" : "text-[#0B2D48]";
              return (
                <div
                  key={m.id}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-white/95"
                >
                  <div className="grid grid-cols-12">
                    <div
                      className={`col-span-9 ${barColor} text-white px-4 py-1.5 text-xs font-bold flex items-center gap-2`}
                    >
                      <span>{idx + 1}.</span>
                      <span>PENGAWASAN {m.label.toUpperCase()}</span>
                    </div>
                    <div className="col-span-3 bg-[#008080] text-white px-3 py-1.5 text-xs font-bold text-center">
                      HASIL
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center p-3.5 gap-3">
                    <div className="col-span-1 flex justify-center">
                      {m.id.includes("kapal") ? (
                        <Ship className={`w-9 h-9 ${textColor}`} />
                      ) : m.id.includes("pesawat") || m.id.includes("pnp") ? (
                        <Plane className={`w-9 h-9 ${textColor}`} />
                      ) : (
                        <Users className={`w-9 h-9 ${textColor}`} />
                      )}
                    </div>
                    <div className="col-span-4 text-center border-r border-dashed border-slate-200 pr-2">
                      <div className="text-[10px] font-bold text-slate-500">DATANG</div>
                      <div className={`font-mono-num font-extrabold text-2xl ${textColor}`}>
                        {formatIdNumber(m.datang)}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">ORANG</div>
                    </div>
                    <div className="col-span-4 text-center border-r border-dashed border-slate-200 pr-2">
                      <div className="text-[10px] font-bold text-slate-500">BERANGKAT</div>
                      <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48]">
                        {formatIdNumber(m.berangkat)}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">ORANG</div>
                    </div>
                    <div className="col-span-3 text-[10.5px] font-semibold text-slate-700 leading-snug text-center">
                      {m.hasil}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-700 bg-teal-50/85 border border-teal-200 rounded-lg px-4 py-2.5 leading-relaxed">
            {rubricB.narrationMetrics}
          </p>

          <A4PagePhotoSlot
            pageNumber={4}
            title="Rekapitulasi Pelaku Perjalanan"
            photos={getPagePhotos(data, "page4")}
            onChangePhotos={updatePhotos("page4")}
            layout={getPagePhotoLayout(data, "page4")}
            onChangeLayout={updatePhotoLayout("page4")}
            imageHeightClass="h-[130px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={4} />
      </div>

      {/* HALAMAN 5: ALL INDONESIA / SSHP PPLN */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={5}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Pelaku Perjalanan (PPLN)"
        />
        <div className="relative z-10 px-7 py-4 space-y-3.5 flex-1">
          <div>
            <h2 className="theme-heading font-display font-extrabold text-xl text-[#006652]">
              Distribusi Pengisian ALL INDONESIA Penumpang PPLN di Bandara SAMS Sepinggan Balikpapan
            </h2>
            <div className="text-xs font-semibold text-[#0B2D48] mt-1">
              Minggu {wk} ({meta.dateRange})
            </div>
          </div>

          {/* Summary Status Boxes */}
          <div className="grid grid-cols-3 gap-3">
            <div className="border border-green-200 bg-green-50/80 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="font-bold text-sm text-green-800">Hijau</span>
              </div>
              <div className="text-right">
                <span className="font-mono-num font-extrabold text-2xl text-green-700">
                  {formatIdNumber(rubricB.sshp.totalHijau)}
                </span>
                <span className="block text-[10px] text-green-700 font-semibold">orang</span>
              </div>
            </div>

            <div className="border border-amber-200 bg-amber-50/80 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
                <span className="font-bold text-sm text-amber-800">Kuning</span>
              </div>
              <div className="text-right">
                <span className="font-mono-num font-extrabold text-2xl text-amber-700">
                  {formatIdNumber(rubricB.sshp.totalKuning)}
                </span>
                <span className="block text-[10px] text-amber-700 font-semibold">orang</span>
              </div>
            </div>

            <div className="border border-red-200 bg-red-50/80 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-600" />
                <span className="font-bold text-sm text-red-800">Merah</span>
              </div>
              <div className="text-right">
                <span className="font-mono-num font-extrabold text-2xl text-red-700">
                  {formatIdNumber(rubricB.sshp.totalMerah)}
                </span>
                <span className="block text-[10px] text-red-700 font-semibold">orang</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0B2D48] text-white px-4 py-1.5 rounded-md text-xs font-bold">
            Distribusi Harian Pengisian ALL INDONESIA
          </div>

          <div className="grid grid-cols-12 gap-3 items-start">
            <div className="col-span-8 border border-slate-200 rounded-lg p-2.5 bg-white/95">
              <SshpMultiLineChart
                data={rubricB.sshp.dailyTrend}
                title={`Tren Pengisian All Indonesia Bandara SAMS Sepinggan M ${wk} (${meta.dateRange})`}
                height={195}
              />
            </div>
            <div className="col-span-4 space-y-2.5 text-[10.5px] text-slate-700">
              <div className="border border-slate-200 rounded-lg p-2.5 bg-white/95">
                <div className="font-bold text-red-700 mb-1">Protokol SSHP Merah:</div>
                <p className="leading-snug">
                  PPLN dengan status SSHP merah dilakukan anamnesa, pengambilan sampel laboratorium, dan notifikasi ke daerah tujuan.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-2.5 bg-white/95">
                <div className="font-bold text-[#0B2D48] mb-1">Rute Internasional:</div>
                <p className="leading-snug">{rubricB.sshp.routesNote}</p>
              </div>
              <div className="border border-teal-200 rounded-lg p-2.5 bg-teal-50/85">
                <p className="leading-snug font-medium">{rubricB.sshp.narration}</p>
              </div>
            </div>
          </div>

          {/* Dokumentasi Lapangan (max 3 foto) */}
          <A4PagePhotoSlot
            pageNumber={5}
            title="Pengawasan Lapangan Bandara SAMS Sepinggan"
            photos={getPagePhotos(data, "page5")}
            onChangePhotos={updatePhotos("page5")}
            layout={getPagePhotoLayout(data, "page5")}
            onChangeLayout={updatePhotoLayout("page5")}
            imageHeightClass="h-[108px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={5} />
      </div>

      {/* HALAMAN 6: PENGAWASAN BARANG */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={6}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Barang"
        />
        <div className="relative z-10 px-7 py-5 space-y-5 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="theme-heading font-display font-extrabold text-[24px] text-[#006652]">
              Pengawasan Faktor Risiko Kesehatan Pada Barang
            </h2>
            <LabExaminationBannerSvg theme={theme} />
          </div>

          {/* 01 Izin Angkut Jenazah */}
          <div className="space-y-3">
            <div className="text-sm font-display font-bold text-[#008080] border-b-2 border-amber-400 pb-1">
              01 Pengawasan Izin Angkut Jenazah
            </div>
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-4 space-y-3">
                <div className="rounded-xl bg-[#008080] text-white p-4 text-center">
                  <div className="text-xs font-semibold text-teal-100">Jumlah Layanan</div>
                  <div className="font-mono-num font-extrabold text-5xl my-1">
                    {rubricC.corpsePermit.totalServices}
                  </div>
                  <div className="text-xs font-medium">layanan</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-white/95 text-[11px] text-slate-700 leading-snug">
                  <div className="font-bold text-[#0B2D48] mb-0.5">Keterangan Kematian:</div>
                  {rubricC.corpsePermit.causeNote}
                </div>
              </div>

              <div className="col-span-8 space-y-2.5">
                <div className="border border-slate-200 rounded-lg p-2.5 bg-white/95">
                  <SingleLineChart
                    data={rubricC.corpsePermit.dailyTrend}
                    title={`Distribusi Pengiriman Jenazah di BKK Kelas I Balikpapan Minggu ${wk}`}
                    seriesName="Jumlah"
                    color="#DC2626"
                    height={175}
                  />
                </div>
                <div className="border border-teal-200 rounded-lg p-3 bg-teal-50/80 text-[11px] text-slate-700">
                  <span className="font-bold text-[#008080]">Proses Pengawasan: </span>
                  {rubricC.corpsePermit.processNote}
                </div>
              </div>
            </div>
          </div>

          {/* 02 Spesimen Biologi */}
          <div className="space-y-3 pt-2">
            <div className="text-sm font-display font-bold text-[#008080] border-b-2 border-[#0B2D48] pb-1">
              02 Pengawasan Pengiriman Spesimen Biologi
            </div>
            <div className="grid grid-cols-12 gap-4 items-stretch">
              <div className="col-span-4 rounded-xl bg-[#0B2D48] text-white p-5 flex flex-col items-center justify-center text-center">
                <div className="text-xs font-semibold text-teal-200">Jumlah Permohonan</div>
                <div className="font-mono-num font-extrabold text-5xl my-1">
                  {rubricC.specimen.totalRequests}
                </div>
                <div className="text-xs text-slate-200">permohonan</div>
              </div>
              <div className="col-span-8 grid grid-cols-2 gap-3">
                <div className="border border-slate-200 rounded-xl p-4 bg-white/95 flex flex-col justify-center">
                  <div className="text-xs font-bold text-[#0B2D48] mb-1">Asal Fasilitas Kesehatan</div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {rubricC.specimen.originNote}
                  </p>
                </div>
                <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/80 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-[#008080] font-bold text-xs mb-1">
                    <FlaskConical className="w-4 h-4" />
                    Sampel Penyakit Menular
                  </div>
                  <div className="font-mono-num font-extrabold text-3xl text-[#006652]">
                    {rubricC.specimen.infectiousSamples}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    dari total {rubricC.specimen.totalRequests} permohonan spesimen
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#006652] text-white px-5 py-3 text-xs leading-relaxed">
            {rubricC.narration}
          </div>

          <A4PagePhotoSlot
            pageNumber={6}
            title="Pengawasan Barang (Jenazah & Spesimen)"
            photos={getPagePhotos(data, "page6")}
            onChangePhotos={updatePhotos("page6")}
            layout={getPagePhotoLayout(data, "page6")}
            onChangeLayout={updatePhotoLayout("page6")}
            imageHeightClass="h-[150px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={6} />
      </div>

      {/* HALAMAN RUBRIK D.1: SURVEY VEKTOR DBD (Jika Dipilih) */}
      {activeEnv.includes("dbd") && (
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={getEnvPageNumber("dbd")}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Lingkungan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[22px] text-[#006652]">
                Pengawasan Faktor Risiko Kesehatan Pada Lingkungan
              </h2>
              <div className="mt-2 space-y-0.5">
                <div className="text-xs font-bold tracking-wider text-[#0B2D48]">FOKUS KEGIATAN</div>
                <div className="theme-heading font-display font-extrabold text-xl text-[#0B2D48]">
                  Pelaksanaan Survey Faktor Risiko Penyakit DBD
                </div>
                <div className="text-xs text-slate-700">
                  Dilaksanakan pada <span className="font-bold">{rubricD.dbd.tanggal}</span> di{" "}
                  <span className="font-bold">{rubricD.dbd.lokasi}</span>
                </div>
              </div>
            </div>
            <LabExaminationBannerSvg theme={theme} />
          </div>

          {/* 3 Highlight Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#006652] text-white p-4 space-y-1.5">
              <div className="text-[10px] font-bold text-teal-200">TEMUAN JENTIK</div>
              <div className="font-mono-num font-extrabold text-xl">
                {rubricD.dbd.bangunanPositif} bangunan · {rubricD.dbd.containerPositif} container
              </div>
              <p className="text-[10.5px] text-teal-50 leading-snug">
                Positif jentik Aedes aegypti pada area survei.
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-1.5">
              <div className="text-[10px] font-bold text-[#008080]">STATUS HI & CI</div>
              <div
                className={`font-display font-extrabold text-lg ${
                  rubricD.dbd.statusHiCi === "Memenuhi Syarat"
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {rubricD.dbd.statusHiCi}
              </div>
              <p className="text-[10.5px] text-slate-700 leading-snug">
                Penilaian indeks kepadatan jentik pada area Buffer & Perimeter.
              </p>
            </div>
            <div className="rounded-xl bg-[#EA580C] text-white p-4 space-y-1.5">
              <div className="text-[10px] font-bold text-orange-100">TINDAKAN PENGENDALIAN</div>
              <div className="font-display font-bold text-sm leading-snug">
                {rubricD.dbd.tindakan}
              </div>
            </div>
          </div>

          {/* 4-Step Flow Diagram */}
          <div className="space-y-2.5 pt-1">
            <div className="text-center font-display font-bold text-xs tracking-wider text-[#0B2D48] border-y border-slate-200 py-1.5 bg-white/80">
              ALUR TEMUAN MENUJU TINDAKAN PENGENDALIAN
            </div>
            <div className="grid grid-cols-11 gap-1.5 items-stretch">
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#006652] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  1. TEMUAN
                </div>
                <div className="flex justify-center my-1">
                  <Search className="w-6 h-6 text-[#006652]" />
                </div>
                <p className="text-[10px] text-slate-700 leading-snug mt-1">
                  {rubricD.dbd.temuanRingkas}
                </p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#008080] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  2. TINDAKAN
                </div>
                <div className="flex justify-center my-1">
                  <FlaskConical className="w-6 h-6 text-[#008080]" />
                </div>
                <p className="text-[10px] text-slate-700 leading-snug mt-1">
                  {rubricD.dbd.tindakan}
                </p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#0B2D48] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  3. HASIL
                </div>
                <div className="flex justify-center my-1">
                  <ShieldCheck className="w-6 h-6 text-[#0B2D48]" />
                </div>
                <p className="text-[10px] text-slate-700 leading-snug mt-1">
                  {rubricD.dbd.hasilPengendalian}
                </p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#D97706] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  4. VERIFIKASI
                </div>
                <div className="flex justify-center my-1">
                  <ClipboardCheck className="w-6 h-6 text-[#D97706]" />
                </div>
                <p className="text-[10px] text-slate-700 leading-snug mt-1">
                  {rubricD.dbd.verifikasi}
                </p>
              </div>
            </div>
          </div>

          {firstActiveEnv === "dbd" && (
            <div className="rounded-xl bg-[#0B2D48] text-white px-5 py-3 text-xs leading-relaxed">
              {rubricD.narration}
            </div>
          )}

          <A4PagePhotoSlot
            pageNumber={getEnvPageNumber("dbd")}
            title="Survey Vektor DBD"
            photos={getPagePhotos(data, "page7")}
            onChangePhotos={updatePhotos("page7")}
            layout={getPagePhotoLayout(data, "page7")}
            onChangeLayout={updatePhotoLayout("page7")}
            imageHeightClass="h-[160px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={getEnvPageNumber("dbd")} />
      </div>
      )}

      {/* HALAMAN RUBRIK D.2: SURVEY VEKTOR MALARIA (Jika Dipilih) */}
      {activeEnv.includes("malaria") && (
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={getEnvPageNumber("malaria")}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Lingkungan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div>
            <div className="text-xs font-bold text-[#008080]">
              PENGAWASAN FAKTOR RISIKO KESEHATAN PADA LINGKUNGAN
            </div>
            <h2 className="theme-heading font-display font-extrabold text-[24px] leading-tight text-[#0B2D48] mt-0.5">
              PELAKSANAAN SURVEY{" "}
              <span className="text-[#006652]">FAKTOR RISIKO PENYAKIT MALARIA</span>
            </h2>
          </div>

          <div className="border border-slate-200 rounded-xl p-3.5 bg-white/95 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-slate-500">WAKTU PELAKSANAAN</div>
              <div className="font-display font-bold text-base text-[#0B2D48]">
                {rubricD.malaria.tanggal}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold text-slate-500">LOKASI SURVEY</div>
              <div className="text-xs font-semibold text-[#008080]">
                {rubricD.malaria.lokasi}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-7 space-y-3">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white/95">
                <div className="bg-[#0B2D48] text-white px-3.5 py-1.5 text-xs font-bold">
                  SURVEY JENTIK (LARVA ANOPHELES SP.)
                </div>
                <div className="p-3.5 text-xs text-slate-700 leading-relaxed">
                  {rubricD.malaria.temuanJentik}
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white/95">
                <div className="bg-[#008080] text-white px-3.5 py-1.5 text-xs font-bold">
                  SURVEY ANOPHELES SP. DEWASA
                </div>
                <div className="p-3.5 text-xs text-slate-700 leading-relaxed">
                  {rubricD.malaria.temuanDewasa}
                </div>
              </div>
            </div>

            <div className="col-span-5 border border-slate-200 rounded-xl overflow-hidden bg-white/95 flex flex-col">
              <div className="bg-[#006652] text-white px-3 py-2 text-xs font-bold text-center">
                STATUS HASIL PENILAIAN
              </div>
              <div className="p-5 flex-1 flex flex-col items-center justify-center text-center space-y-2">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    rubricD.malaria.statusMbrMhd === "Memenuhi Syarat"
                      ? "bg-[#006652] text-white"
                      : "bg-red-600 text-white"
                  }`}
                >
                  <ShieldCheck className="w-9 h-9" />
                </div>
                <div
                  className={`font-display font-extrabold text-xl uppercase ${
                    rubricD.malaria.statusMbrMhd === "Memenuhi Syarat"
                      ? "text-[#006652]"
                      : "text-red-600"
                  }`}
                >
                  {rubricD.malaria.statusMbrMhd}
                </div>
                <p className="text-[11px] text-slate-600">
                  {rubricD.malaria.hasilPengendalian}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0B2D48] text-white px-4 py-1.5 rounded-md text-xs font-bold text-center">
            CAKUPAN AREA SURVEY
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between bg-white/95">
              <div>
                <div className="text-xs font-bold text-[#0B2D48]">AREA BUFFER</div>
                <div className="text-[10.5px] text-slate-600">Cakupan pemeriksaan vektor</div>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-[#008080] flex items-center justify-center font-mono-num font-extrabold text-sm text-[#008080]">
                {rubricD.malaria.cakupanBuffer}%
              </div>
            </div>
            <div className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between bg-white/95">
              <div>
                <div className="text-xs font-bold text-[#0B2D48]">AREA PERIMETER</div>
                <div className="text-[10.5px] text-slate-600">Cakupan pemeriksaan vektor</div>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-[#0B2D48] flex items-center justify-center font-mono-num font-extrabold text-sm text-[#0B2D48]">
                {rubricD.malaria.cakupanPerimeter}%
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-amber-300 bg-amber-50/80 px-4 py-2.5 text-xs text-slate-700 leading-relaxed">
            {rubricD.malaria.verifikasi}
          </div>

          {firstActiveEnv === "malaria" && (
            <div className="rounded-xl bg-[#0B2D48] text-white px-5 py-3 text-xs leading-relaxed">
              {rubricD.narration}
            </div>
          )}

          <A4PagePhotoSlot
            pageNumber={getEnvPageNumber("malaria")}
            title="Survey Vektor Malaria"
            photos={getPagePhotos(data, "page8")}
            onChangePhotos={updatePhotos("page8")}
            layout={getPagePhotoLayout(data, "page8")}
            onChangeLayout={updatePhotoLayout("page8")}
            imageHeightClass="h-[150px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={getEnvPageNumber("malaria")} />
      </div>
      )}

      {/* HALAMAN RUBRIK D.3: VEKTOR LALAT (Jika Dipilih) */}
      {activeEnv.includes("lalat") && (
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={getEnvPageNumber("lalat")}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Lingkungan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[22px] text-[#006652]">
                Pengawasan Kepadatan Vektor Lalat
              </h2>
              <div className="mt-2 space-y-0.5">
                <div className="text-xs font-bold tracking-wider text-[#0B2D48]">FOKUS KEGIATAN</div>
                <div className="theme-heading font-display font-extrabold text-lg text-[#0B2D48]">
                  Pengukuran Kepadatan Populasi Lalat (Musca sp.)
                </div>
                <div className="text-xs text-slate-700">
                  Dilaksanakan pada <span className="font-bold">{rubricD.lalat.tanggal}</span> di{" "}
                  <span className="font-bold">{rubricD.lalat.lokasi}</span>
                </div>
              </div>
            </div>
            <VectorSurveillanceBannerSvg kind="lalat" theme={theme} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#006652] text-white p-4 space-y-1">
              <div className="text-[10px] font-bold text-teal-200">INDEKS KEPADATAN LALAT</div>
              <div className="font-mono-num font-extrabold text-2xl">
                {rubricD.lalat.indeksKepadatan} ekor/block
              </div>
              <p className="text-[10.5px] text-teal-50 leading-snug">
                Ambang batas baku mutu Kemenkes RI: ≤ 2 ekor/block grill.
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#008080]">METODE & TITIK PANTAU</div>
              <div className="font-mono-num font-extrabold text-lg text-[#0B2D48]">
                {rubricD.lalat.titikPantau} Titik Pengamatan
              </div>
              <p className="text-[10.5px] text-slate-700 leading-snug">
                {rubricD.lalat.metode}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#0B2D48]">STATUS BAKU MUTU</div>
              <div
                className={`font-display font-extrabold text-lg ${
                  rubricD.lalat.statusBakuMutu === "Memenuhi Syarat"
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {rubricD.lalat.statusBakuMutu}
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                Sanitasi area TPS, kantin & jasaboga pintu masuk.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="text-center font-display font-bold text-xs tracking-wider text-[#0B2D48] border-y border-slate-200 py-1.5 bg-white/80">
              ALUR TEMUAN MENUJU TINDAKAN PENGENDALIAN VEKTOR LALAT
            </div>
            <div className="grid grid-cols-11 gap-1.5 items-stretch">
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#006652] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  1. TEMUAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.lalat.temuan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#008080] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  2. TINDAKAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.lalat.tindakan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#0B2D48] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  3. HASIL
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.lalat.hasilPengendalian}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#D97706] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  4. VERIFIKASI
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.lalat.verifikasi}</p>
              </div>
            </div>
          </div>

          {firstActiveEnv === "lalat" && (
            <div className="rounded-xl bg-[#0B2D48] text-white px-5 py-3 text-xs leading-relaxed">
              {rubricD.narration}
            </div>
          )}

          <A4PagePhotoSlot
            pageNumber={getEnvPageNumber("lalat")}
            title="Survey Vektor Lalat"
            photos={getPagePhotos(data, "page_lalat")}
            onChangePhotos={updatePhotos("page_lalat")}
            layout={getPagePhotoLayout(data, "page_lalat")}
            onChangeLayout={updatePhotoLayout("page_lalat")}
            imageHeightClass="h-[175px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={getEnvPageNumber("lalat")} />
      </div>
      )}

      {/* HALAMAN RUBRIK D.4: VEKTOR KECOA (Jika Dipilih) */}
      {activeEnv.includes("kecoa") && (
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={getEnvPageNumber("kecoa")}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Lingkungan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[22px] text-[#006652]">
                Pengawasan Vektor Kecoa (Blattaria)
              </h2>
              <div className="mt-2 space-y-0.5">
                <div className="text-xs font-bold tracking-wider text-[#0B2D48]">FOKUS KEGIATAN</div>
                <div className="theme-heading font-display font-extrabold text-lg text-[#0B2D48]">
                  Monitoring Keberadaan & Kepadatan Populasi Kecoa
                </div>
                <div className="text-xs text-slate-700">
                  Dilaksanakan pada <span className="font-bold">{rubricD.kecoa.tanggal}</span> di{" "}
                  <span className="font-bold">{rubricD.kecoa.lokasi}</span>
                </div>
              </div>
            </div>
            <VectorSurveillanceBannerSvg kind="kecoa" theme={theme} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0B2D48] text-white p-4 space-y-1">
              <div className="text-[10px] font-bold text-teal-200">TEMUAN KECOA</div>
              <div className="font-mono-num font-extrabold text-2xl">
                {rubricD.kecoa.jumlahTertangkap} ekor ({rubricD.kecoa.titikPantau} titik)
              </div>
              <p className="text-[10.5px] text-slate-200 leading-snug">
                Metode: {rubricD.kecoa.metode}
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#008080]">INDEKS POPULASI KECOA</div>
              <div className="font-mono-num font-extrabold text-2xl text-[#006652]">
                {rubricD.kecoa.indeksPopulasi} ekor/titik
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                Ambang baku mutu lingkungan: &lt; 2 ekor per titik pengamatan.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#0B2D48]">STATUS BAKU MUTU</div>
              <div
                className={`font-display font-extrabold text-lg ${
                  rubricD.kecoa.statusBakuMutu === "Memenuhi Syarat"
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {rubricD.kecoa.statusBakuMutu}
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                Evaluasi dapur jasaboga, kantin & gudang pelabuhan.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="text-center font-display font-bold text-xs tracking-wider text-[#0B2D48] border-y border-slate-200 py-1.5 bg-white/80">
              ALUR TEMUAN MENUJU TINDAKAN PENGENDALIAN VEKTOR KECOA
            </div>
            <div className="grid grid-cols-11 gap-1.5 items-stretch">
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#006652] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  1. TEMUAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.kecoa.temuan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#008080] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  2. TINDAKAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.kecoa.tindakan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#0B2D48] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  3. HASIL
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.kecoa.hasilPengendalian}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#D97706] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  4. VERIFIKASI
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.kecoa.verifikasi}</p>
              </div>
            </div>
          </div>

          {firstActiveEnv === "kecoa" && (
            <div className="rounded-xl bg-[#0B2D48] text-white px-5 py-3 text-xs leading-relaxed">
              {rubricD.narration}
            </div>
          )}

          <A4PagePhotoSlot
            pageNumber={getEnvPageNumber("kecoa")}
            title="Survey Vektor Kecoa"
            photos={getPagePhotos(data, "page_kecoa")}
            onChangePhotos={updatePhotos("page_kecoa")}
            layout={getPagePhotoLayout(data, "page_kecoa")}
            onChangeLayout={updatePhotoLayout("page_kecoa")}
            imageHeightClass="h-[175px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={getEnvPageNumber("kecoa")} />
      </div>
      )}

      {/* HALAMAN RUBRIK D.5: VEKTOR TIKUS & PINJAL (Jika Dipilih) */}
      {activeEnv.includes("tikus") && (
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={getEnvPageNumber("tikus")}
          weekNumber={wk}
          rubricLabel="Pengawasan Faktor Risiko Kesehatan Pada Lingkungan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[22px] text-[#006652]">
                Pengawasan Reservoir Tikus & Pinjal
              </h2>
              <div className="mt-2 space-y-0.5">
                <div className="text-xs font-bold tracking-wider text-[#0B2D48]">FOKUS KEGIATAN</div>
                <div className="theme-heading font-display font-extrabold text-lg text-[#0B2D48]">
                  Pemasangan Perangkap Tikus (Live Trap) & Indeks Pinjal
                </div>
                <div className="text-xs text-slate-700">
                  Dilaksanakan pada <span className="font-bold">{rubricD.tikus.tanggal}</span> di{" "}
                  <span className="font-bold">{rubricD.tikus.lokasi}</span>
                </div>
              </div>
            </div>
            <VectorSurveillanceBannerSvg kind="tikus" theme={theme} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#006652] text-white p-4 space-y-1">
              <div className="text-[10px] font-bold text-teal-200">TRAP SUCCESS</div>
              <div className="font-mono-num font-extrabold text-2xl">
                {rubricD.tikus.trapSuccess}%
              </div>
              <p className="text-[10.5px] text-teal-50 leading-snug">
                {rubricD.tikus.tikusTertangkap} tikus dari {rubricD.tikus.jumlahPerangkap} perangkap (baku mutu &lt; 1%).
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#008080]">INDEKS PINJAL (XENOPSYLLA)</div>
              <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48]">
                {rubricD.tikus.indeksPinjal}
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                Ambang baku mutu indeks pinjal khusus: &lt; 1.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-1">
              <div className="text-[10px] font-bold text-[#0B2D48]">STATUS BAKU MUTU</div>
              <div
                className={`font-display font-extrabold text-lg ${
                  rubricD.tikus.statusBakuMutu === "Memenuhi Syarat"
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {rubricD.tikus.statusBakuMutu}
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                Pencegahan risiko pes, leptospirosis & penyakit tular rodensia.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="text-center font-display font-bold text-xs tracking-wider text-[#0B2D48] border-y border-slate-200 py-1.5 bg-white/80">
              ALUR TEMUAN MENUJU TINDAKAN PENGENDALIAN TIKUS & PINJAL
            </div>
            <div className="grid grid-cols-11 gap-1.5 items-stretch">
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#006652] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  1. TEMUAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.tikus.temuan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#008080] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  2. TINDAKAN
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.tikus.tindakan}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#0B2D48] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  3. HASIL
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.tikus.hasilPengendalian}</p>
              </div>
              <div className="flex items-center justify-center text-[#008080]">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 bg-white/95 p-2.5 flex flex-col">
                <div className="bg-[#D97706] text-white text-[9.5px] font-bold text-center py-1 rounded mb-2">
                  4. VERIFIKASI
                </div>
                <p className="text-[10px] text-slate-700 leading-snug">{rubricD.tikus.verifikasi}</p>
              </div>
            </div>
          </div>

          {firstActiveEnv === "tikus" && (
            <div className="rounded-xl bg-[#0B2D48] text-white px-5 py-3 text-xs leading-relaxed">
              {rubricD.narration}
            </div>
          )}

          <A4PagePhotoSlot
            pageNumber={getEnvPageNumber("tikus")}
            title="Survey Tikus & Pinjal"
            photos={getPagePhotos(data, "page_tikus")}
            onChangePhotos={updatePhotos("page_tikus")}
            layout={getPagePhotoLayout(data, "page_tikus")}
            onChangeLayout={updatePhotoLayout("page_tikus")}
            imageHeightClass="h-[175px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={getEnvPageNumber("tikus")} />
      </div>
      )}
    </>
  );
}
