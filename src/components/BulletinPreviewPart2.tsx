import React from "react";
import {
  BellRing,
  Building2,
  Home,
  AlertCircle,
  Thermometer,
  Users,
  Hand,
  ShieldCheck,
  ClipboardList,
  Plane,
  Activity,
  Phone,
  Globe,
  Handshake,
  HeartHandshake,
  Ship,
} from "lucide-react";
import { BulletinData, PagePhotoLayout } from "../types/bulletin";
import {
  normalizeMigrasiMalaria,
  normalizeRubricD,
  normalizeSkdrWilker,
  SKDR_REGION_ORDER,
} from "../data/defaultBulletin";
import { formatIdNumber } from "../utils/csvPaste";
import { resolveTheme } from "./BulletinTheme";
import {
  BulletinPageHeader,
  BulletinPageFooter,
  CountryFlagBadge,
  WorldEmergingMapSvg,
} from "./BrandAssets";
import { AntiGratifikasiHeroSvg } from "./QuarantineIllustrations";
import { SkdrClusteredBarChart } from "./BulletinCharts";
import { KaltimPageBackdrop, UlapDoyoRibbon } from "./KaltimOrnaments";
import { KaltimEbsVectorMap, MbgRegionsVectorMap } from "./KaltimVectorMaps";
import { TravelNoticeVectorMap } from "./WorldEmergingMap";
import {
  A4PagePhotoSlot,
  getPagePhotos,
  setPagePhotos,
  getPagePhotoLayout,
  setPagePhotoLayout,
} from "./PageDocumentationPhotos";

export function BulletinPreviewPart2({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange?: (next: BulletinData) => void;
}) {
  const { meta, rubricE, rubricF } = data;
  const migrasiMalaria = normalizeMigrasiMalaria(rubricE);
  const skdrWilker = normalizeSkdrWilker(rubricE.skdrWilker);
  const totalMalariaDiperiksa = migrasiMalaria.rows.reduce(
    (sum, r) => sum + (Number(r.jumlahDiperiksa) || 0),
    0
  );
  const totalMalariaPositif = migrasiMalaria.rows.reduce(
    (sum, r) => sum + (Number(r.positif) || 0),
    0
  );
  const totalMalariaNegatif = migrasiMalaria.rows.reduce(
    (sum, r) => sum + (Number(r.negatif) || 0),
    0
  );
  const wk = meta.weekNumber;
  const theme = resolveTheme(meta.theme);
  const p = 7 + normalizeRubricD(data.rubricD).activeActivities.length;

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

  return (
    <>
      {/* HALAMAN 9: SITUASI GLOBAL PENYAKIT INFEKSI EMERGING */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p}
          weekNumber={wk}
          rubricLabel="Situasi Global Penyakit Infeksi Emerging"
        />
        <div className="relative z-10 px-7 py-4 space-y-3.5 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-[24px] leading-tight text-[#006652]">
            Situasi Global Penyakit Infeksi Emerging
          </h2>

          <div className="border border-slate-200 rounded-xl p-2 bg-white/95 h-[260px]">
            <WorldEmergingMapSvg items={rubricE.globalEmerging} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {rubricE.globalEmerging.map((item) => (
              <div
                key={item.country}
                className="border border-slate-200 rounded-lg p-2.5 bg-white/95 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <CountryFlagBadge country={item.country} />
                  <span className="font-display font-bold text-xs text-[#0B2D48]">
                    {item.country}
                  </span>
                </div>
                <ul className="text-[10px] text-slate-700 leading-tight space-y-0.5 pl-1">
                  {item.diseases.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-[10.5px] text-slate-700 bg-teal-50/85 border border-teal-200 rounded-lg px-3.5 py-2 leading-relaxed">
            {rubricE.narrationGlobal}
          </p>

          <A4PagePhotoSlot
            pageNumber={p}
            title="Situasi Global Emerging"
            photos={getPagePhotos(data, "page9")}
            onChangePhotos={updatePhotos("page9")}
            layout={getPagePhotoLayout(data, "page9")}
            onChangeLayout={updatePhotoLayout("page9")}
            imageHeightClass="h-[135px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p} />
      </div>

      {/* HALAMAN 10: SITUASI PENYAKIT EMERGING INDONESIA & SURVEILANS AKTIF MIGRASI MALARIA */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 1}
          weekNumber={wk}
          rubricLabel="Emerging Indonesia & Surveilans Migrasi Malaria"
        />
        <div className="relative z-10 px-7 py-3.5 space-y-3 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-xl text-[#006652]">
            Situasi Penyakit Emerging di Indonesia
          </h2>

          {/* Emerging Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
            <table className="w-full text-[9.5px] leading-tight">
              <thead className="bg-[#006652] text-white">
                <tr>
                  <th className="px-2 py-1.5 text-center w-8">No</th>
                  <th className="px-2.5 py-1.5 text-left w-[28%]">Penyakit</th>
                  <th className="px-2.5 py-1.5 text-center">+Suspek & Wilayah</th>
                  <th className="px-2.5 py-1.5 text-center">+Konfirmasi & Wilayah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rubricE.indonesiaEmerging.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-3 text-center text-slate-500">
                      Tidak ada laporan penyakit emerging pada minggu ini.
                    </td>
                  </tr>
                ) : (
                  rubricE.indonesiaEmerging.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                      <td className="px-2 py-1 font-mono-num text-center text-slate-500">{idx + 1}</td>
                      <td className="px-2.5 py-1 font-bold text-[#008080]">{row.disease || "-"}</td>
                      <td className="px-2.5 py-1 text-center">
                        <span className="font-mono-num font-bold text-[#0B2D48]">{row.suspek}</span>
                        {row.wilayahSuspek && row.wilayahSuspek !== "-" && (
                          <span className="block text-[8.5px] text-slate-600 line-clamp-2">
                            ({row.wilayahSuspek})
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-1 text-center">
                        <span className="font-mono-num font-bold text-[#0B2D48]">{row.konfirmasi}</span>
                        {row.wilayahKonfirmasi && row.wilayahKonfirmasi !== "-" && (
                          <span className="block text-[8.5px] text-slate-600 line-clamp-2">
                            ({row.wilayahKonfirmasi})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {rubricE.narrationIndonesia && (
            <p className="text-[9.5px] text-slate-700 bg-slate-50/90 border border-slate-200 rounded-md px-3 py-1.5 leading-snug">
              {rubricE.narrationIndonesia}
            </p>
          )}

          {/* Surveilans Aktif Migrasi Malaria */}
          <div className="pt-1 space-y-2">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-1.5">
              <h3 className="theme-heading font-display font-extrabold text-base text-[#0B2D48]">
                Kegiatan Surveilans Aktif Migrasi Malaria
              </h3>
              <div className="flex items-center gap-1.5 text-[9.5px] font-semibold">
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[#0B2D48]">
                  {migrasiMalaria.rows.length} Kegiatan
                </span>
                <span className="px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-[#006652]">
                  Diperiksa: <span className="font-mono-num font-bold">{formatIdNumber(totalMalariaDiperiksa)}</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700">
                  Pos: <span className="font-mono-num font-bold">{formatIdNumber(totalMalariaPositif)}</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700">
                  Neg: <span className="font-mono-num font-bold">{formatIdNumber(totalMalariaNegatif)}</span>
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <table className="w-full text-[9.5px] leading-tight border-collapse">
                <thead className="bg-[#0B2D48] text-white">
                  <tr>
                    <th rowSpan={2} className="px-2 py-1.5 text-center w-8 border-r border-white/15">
                      No
                    </th>
                    <th rowSpan={2} className="px-2.5 py-1.5 text-left w-[17%] border-r border-white/15">
                      Tanggal Kegiatan
                    </th>
                    <th rowSpan={2} className="px-2.5 py-1.5 text-left w-[25%] border-r border-white/15">
                      Lokasi Kegiatan
                    </th>
                    <th rowSpan={2} className="px-2.5 py-1.5 text-left border-r border-white/15">
                      Sasaran
                    </th>
                    <th rowSpan={2} className="px-2 py-1.5 text-center w-[12%] border-r border-white/15">
                      Jumlah yang Diperiksa
                    </th>
                    <th colSpan={2} className="px-2 py-1 text-center border-b border-white/20">
                      Hasil
                    </th>
                  </tr>
                  <tr className="bg-[#0E3A5C]">
                    <th className="px-2 py-1 text-center w-[9%] text-rose-200 border-r border-white/15">
                      Positif
                    </th>
                    <th className="px-2 py-1 text-center w-[9%] text-emerald-200">
                      Negatif
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {migrasiMalaria.rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-4 text-center text-slate-500">
                        Tidak ada kegiatan surveilans aktif migrasi malaria pada minggu ini.
                      </td>
                    </tr>
                  ) : (
                    migrasiMalaria.rows.map((row, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                        <td className="px-2 py-1.5 text-center font-mono-num text-slate-600 border-r border-slate-100">
                          {idx + 1}
                        </td>
                        <td className="px-2.5 py-1.5 text-[#0B2D48] font-semibold border-r border-slate-100">
                          {row.tanggal || "-"}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-800 border-r border-slate-100">
                          {row.lokasi || "-"}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-700 border-r border-slate-100">
                          {row.sasaran || "-"}
                        </td>
                        <td className="px-2 py-1.5 text-center font-mono-num font-bold text-[#0B2D48] border-r border-slate-100">
                          {formatIdNumber(row.jumlahDiperiksa)}
                        </td>
                        <td className="px-2 py-1.5 text-center font-mono-num font-bold text-rose-700 bg-rose-50/35 border-r border-slate-100">
                          {formatIdNumber(row.positif)}
                        </td>
                        <td className="px-2 py-1.5 text-center font-mono-num font-bold text-emerald-700 bg-emerald-50/35">
                          {formatIdNumber(row.negatif)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {migrasiMalaria.rows.length > 0 && (
                  <tfoot>
                    <tr className="bg-teal-50/90 border-t border-teal-200 font-bold text-[#0B2D48]">
                      <td colSpan={4} className="px-2.5 py-1.5 text-right uppercase text-[9px] tracking-wide border-r border-teal-200/70">
                        Total Keseluruhan
                      </td>
                      <td className="px-2 py-1.5 text-center font-mono-num border-r border-teal-200/70">
                        {formatIdNumber(totalMalariaDiperiksa)}
                      </td>
                      <td className="px-2 py-1.5 text-center font-mono-num text-rose-700 border-r border-teal-200/70">
                        {formatIdNumber(totalMalariaPositif)}
                      </td>
                      <td className="px-2 py-1.5 text-center font-mono-num text-emerald-700">
                        {formatIdNumber(totalMalariaNegatif)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {migrasiMalaria.narration && (
              <p className="text-[10px] text-slate-700 bg-teal-50/85 border border-teal-200 rounded-lg px-3.5 py-2 leading-relaxed">
                {migrasiMalaria.narration}
              </p>
            )}
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 1}
            title="Emerging Indonesia & Surveilans Migrasi Malaria"
            photos={getPagePhotos(data, "page10")}
            onChangePhotos={updatePhotos("page10")}
            layout={getPagePhotoLayout(data, "page10")}
            onChangeLayout={updatePhotoLayout("page10")}
            imageHeightClass="h-[155px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 1} />
      </div>

      {/* HALAMAN 11: DATA EVENT-BASED SURVEILANS (EBS) KALTIM */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 2}
          weekNumber={wk}
          rubricLabel="Surveilans dan Kewaspadaan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div className="flex items-end justify-between border-b border-slate-200 pb-2">
            <div>
              <h2 className="theme-heading font-display font-extrabold text-[24px] leading-tight text-[#006652]">
                Data Event-Based Surveilans di Kalimantan Timur
              </h2>
            </div>
            <div className="text-xs font-bold text-[#0B2D48] bg-amber-100 px-3 py-1 rounded">
              {rubricE.ebsKaltim.reportWeekLabel}
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-5 border border-slate-200 rounded-xl p-2.5 bg-white/95 flex flex-col justify-between gap-2">
              <div className="h-[345px]">
                <KaltimEbsVectorMap regions={rubricE.ebsKaltim.regions} />
              </div>
              <div className="text-[10px] text-slate-600 border-t border-slate-200 pt-1.5">
                <span className="font-bold text-[#0B2D48]">Sumber Data:</span> https://skdr.surveilans.org
              </div>
            </div>

            <div className="col-span-7 border border-slate-200 rounded-xl overflow-hidden bg-white/95 flex flex-col">
              <div className="bg-[#0B2D48] text-white px-4 py-2 text-xs font-bold">
                Daftar Laporan per Wilayah
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {rubricE.ebsKaltim.regions.map((reg) => (
                  <div key={reg.region} className="px-4 py-2 flex items-start gap-3">
                    <div className="w-32 shrink-0 text-[11px] font-bold text-[#006652]">
                      {reg.region}
                    </div>
                    <div className="text-[11px] text-slate-700 leading-snug">
                      {reg.diseases}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-700 bg-white/95 border border-slate-200 rounded-lg px-4 py-2.5 leading-relaxed">
            {rubricE.ebsKaltim.narration}
          </p>

          <A4PagePhotoSlot
            pageNumber={p + 2}
            title="Event-Based Surveilans Kaltim"
            photos={getPagePhotos(data, "page11")}
            onChangePhotos={updatePhotos("page11")}
            layout={getPagePhotoLayout(data, "page11")}
            onChangeLayout={updatePhotoLayout("page11")}
            imageHeightClass="h-[160px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 2} />
      </div>

      {/* HALAMAN 12: SURVEILANS PENYAKIT POTENSIAL KLB DI WILAYAH KERJA */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 3}
          weekNumber={wk}
          rubricLabel="Surveilans Penyakit Potensial KLB di Wilayah Kerja (SKDR)"
        />
        <div className="relative z-10 px-7 py-2.5 space-y-2 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-[19px] text-[#006652]">
            Surveilans Penyakit Potensial KLB di Wilayah Kerja
          </h2>

          {SKDR_REGION_ORDER.map((key) => {
            const matrix = skdrWilker[key];
            return (
              <div key={key} className="border border-slate-200 rounded-lg overflow-hidden bg-white/95">
                <div className="bg-[#0B2D48] text-white px-3 py-1 text-[10px] font-bold flex justify-between gap-2">
                  <span className="truncate">
                    {matrix.regionTitle} — {matrix.subtitle}
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2.5 px-2 py-1.5 items-center">
                  <div className="col-span-8">
                    <SkdrClusteredBarChart
                      matrix={matrix}
                      weekNumber={wk}
                      dateRange={meta.dateRange}
                      height={120}
                    />
                  </div>
                  <div className="col-span-4 text-[9.5px] text-slate-700 leading-snug bg-slate-50 border border-slate-100 rounded p-2">
                    {matrix.narration}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="text-[9.5px] text-slate-500">
            Sumber: https://skdr.surveilans.org
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 3}
            title="Surveilans SKDR Wilayah Kerja"
            photos={getPagePhotos(data, "page12")}
            onChangePhotos={updatePhotos("page12")}
            layout={getPagePhotoLayout(data, "page12")}
            onChangeLayout={updatePhotoLayout("page12")}
            imageHeightClass="h-[100px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 3} />
      </div>

      {/* HALAMAN 13: PENGAWASAN PROGRAM PEMENUHAN GIZI (MBG) */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 4}
          weekNumber={wk}
          rubricLabel="Surveilans dan Kewaspadaan"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <div>
            <h2 className="theme-heading font-display font-extrabold text-[24px] leading-tight text-[#006652]">
              Pengawasan Program Pemenuhan Gizi (MBG)
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed mt-1.5 max-w-xl">
              {rubricE.mbg.narration}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#006652] text-white p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="font-mono-num font-extrabold text-3xl">
                  {rubricE.mbg.kasusKeracunan}
                </div>
                <div className="text-xs font-bold">kasus keracunan pangan</div>
              </div>
            </div>

            <div className="rounded-xl bg-[#008080] text-white p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="font-mono-num font-extrabold text-3xl">
                  {rubricE.mbg.sembuhPulang}
                </div>
                <div className="text-xs font-bold">sembuh/pulang setelah penanganan</div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-display font-bold text-xs tracking-wider text-[#0B2D48]">
              ALUR PENGAWASAN DAN PENANGANAN
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white/95">
                <div className="bg-[#0B2D48] text-white text-xs font-bold text-center py-1.5">
                  1. LAPORAN
                </div>
                <div className="p-3.5 text-center space-y-1.5">
                  <BellRing className="w-7 h-7 text-amber-500 mx-auto" />
                  <p className="text-[10.5px] text-slate-700 leading-snug">
                    Laporan keracunan pangan di sekolah penerima manfaat program MBG dilaporkan melalui menu Program MBG di SKDR.
                  </p>
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white/95">
                <div className="bg-[#008080] text-white text-xs font-bold text-center py-1.5">
                  2. PENANGANAN
                </div>
                <div className="p-3.5 text-center space-y-1.5">
                  <Building2 className="w-7 h-7 text-[#008080] mx-auto" />
                  <p className="text-[10.5px] text-slate-700 leading-snug">
                    Penanganan dilakukan di Fasilitas Pelayanan Kesehatan dan disertai investigasi lapangan.
                  </p>
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white/95">
                <div className="bg-[#EA580C] text-white text-xs font-bold text-center py-1.5">
                  3. PEMANTAUAN
                </div>
                <div className="p-3.5 text-center space-y-1.5">
                  <Home className="w-7 h-7 text-[#EA580C] mx-auto" />
                  <p className="text-[10.5px] text-slate-700 leading-snug">
                    Pemantauan Program MBG dilakukan melalui SKDR secara berkala untuk mendeteksi kejadian luar biasa.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-3 bg-white/95 grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-5 bg-[#006652] text-white rounded-lg p-3.5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold">WILAYAH PENGAWASAN MBG</div>
                <p className="text-[10px] text-teal-100 leading-snug mt-1">
                  Pengawasan dilakukan pada sekolah-sekolah penerima manfaat program MBG di Kalimantan Timur:
                </p>
              </div>
              <ul className="space-y-1 text-xs font-bold text-amber-200 pt-2">
                {rubricE.mbg.wilayahSekolah.map((w) => (
                  <li key={w}>• {w}</li>
                ))}
              </ul>
            </div>
            <div className="col-span-7 h-[165px]">
              <MbgRegionsVectorMap
                wilayahSekolah={rubricE.mbg.wilayahSekolah}
                kasusKeracunan={rubricE.mbg.kasusKeracunan}
              />
            </div>
          </div>

          <div className="text-[10px] text-slate-500">Sumber: https://skdr.surveilans.org</div>

          <A4PagePhotoSlot
            pageNumber={p + 4}
            title="Pengawasan Program MBG"
            photos={getPagePhotos(data, "page13")}
            onChangePhotos={updatePhotos("page13")}
            layout={getPagePhotoLayout(data, "page13")}
            onChangeLayout={updatePhotoLayout("page13")}
            imageHeightClass="h-[140px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 4} />
      </div>

      {/* HALAMAN 14: KESIMPULAN */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader
          theme={theme}
          pageNumber={p + 5}
          weekNumber={wk}
          rubricLabel="Penutup dan Informasi"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1 flex flex-col justify-between">
          {/* Editorial Hero Masthead */}
          <div
            className={`rounded-2xl p-6 text-white relative overflow-hidden flex items-center justify-between gap-6 ${
              theme === "borneo-emas"
                ? "bg-gradient-to-br from-[#143D32] via-[#1E5242] to-[#9A3412]"
                : theme === "nusantara-modern"
                ? "bg-gradient-to-br from-[#0F294A] via-[#1E40AF] to-[#0D9488]"
                : "bg-gradient-to-br from-[#065F46] via-[#008080] to-[#0B2D48]"
            }`}
          >
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2 text-[10px] font-medium tracking-wider text-amber-300 uppercase">
                <span>Rangkuman Surveilans Minggu {wk}</span>
                <span aria-hidden="true">·</span>
                <span>{meta.dateRange}</span>
                <span aria-hidden="true">·</span>
                <span>{meta.year}</span>
              </div>
              <h2 className="font-display font-extrabold text-[34px] leading-none text-white text-balance">
                Kesimpulan
              </h2>
              <p className="text-[11px] text-teal-50/90 leading-relaxed max-w-lg">
                Sintesis 10 temuan utama pengawasan alat angkut, pelaku perjalanan, barang, vektor lingkungan, dan kewaspadaan dini penyakit potensial wabah di wilayah kerja BKK Kelas I Balikpapan.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-center text-center pl-5 border-l border-white/15">
              <img
                src="/assets/aistudio/image_0ca854de.png"
                alt="Lambang Karantina Kesehatan Husada Adyatama"
                className="w-16 h-16 object-contain drop-shadow-sm"
              />
              <span className="mt-1.5 text-[9px] font-bold tracking-wider text-amber-200 uppercase">
                10 Poin Evaluasi
              </span>
            </div>
          </div>

          {/* 10 Editorial Conclusion Items */}
          <div className="grid grid-cols-2 gap-3 flex-1 content-start">
            {rubricF.conclusions.slice(0, 10).map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-xl bg-white/95 p-3.5 flex items-start gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-lg font-mono-num font-bold text-xs flex items-center justify-center shrink-0 text-white ${
                    idx % 2 === 0
                      ? theme === "borneo-emas"
                        ? "bg-[#143D32]"
                        : theme === "nusantara-modern"
                        ? "bg-[#1E40AF]"
                        : "bg-[#008080]"
                      : "bg-[#0B2D48]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <p className="text-[10.5px] text-slate-800 leading-relaxed flex-1">
                  {item}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom Editorial Seal */}
          <div className="rounded-xl border border-slate-200 bg-white/95 overflow-hidden">
            <UlapDoyoRibbon theme={theme} className="h-2.5" />
            <div className="px-5 py-2.5 flex items-center justify-between text-[10px]">
              <span className="font-display font-bold text-[#0B2D48]">
                Balai Kekarantinaan Kesehatan Kelas I Balikpapan
              </span>
              <span className="font-bold text-[#008080] tracking-wider">
                KUBANGUN · KUJAGA · KUBELA
              </span>
            </div>
          </div>
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 5} />
      </div>

      {/* HALAMAN 15: REKOMENDASI */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader
          theme={theme}
          pageNumber={p + 6}
          weekNumber={wk}
          rubricLabel="Penutup dan Informasi"
        />
        <div className="relative z-10 px-7 py-5 space-y-5 flex-1 flex flex-col justify-between">
          {/* Authoritative Editorial Header */}
          <div className="flex items-end justify-between border-b border-slate-200 pb-3.5">
            <div className="space-y-1">
              <div className="text-[10px] font-semibold tracking-widest text-[#008080] uppercase">
                Tindak Lanjut & Penguatan Kewaspadaan · Minggu {wk} · {meta.dateRange}
              </div>
              <h2 className="theme-heading font-display font-extrabold text-[32px] leading-tight text-[#0B2D48] text-balance">
                Rekomendasi
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <div className="text-[9.5px] font-bold tracking-wider text-[#0B2D48] uppercase">
                  Siaga Pintu Masuk Negara
                </div>
                <div className="text-[10px] text-slate-500">
                  BKK Kelas I Balikpapan
                </div>
              </div>
              <img
                src="/assets/aistudio/image_0ca854de.png"
                alt="Lambang Karantina Kesehatan"
                className="w-11 h-11 object-contain"
              />
            </div>
          </div>

          {/* Full-Width Numbered Recommendation Sequence */}
          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {rubricF.recommendations.map((rec, idx) => {
              const stepBgs = [
                "bg-[#065F46]",
                "bg-[#008080]",
                "bg-[#0B2D48]",
                "bg-[#1E40AF]",
                "bg-[#B45309]",
              ];
              const icons = [ClipboardList, ShieldCheck, Users, Activity, Plane];
              const Icon = icons[idx % icons.length];
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-xl bg-white/95 p-4 flex items-center gap-4"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${stepBgs[idx % stepBgs.length]} text-white font-mono-num font-extrabold text-base flex items-center justify-center shrink-0`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5 text-[#0B2D48]" />
                  </div>
                  <p className="text-[12px] font-medium text-slate-800 leading-relaxed flex-1">
                    {rec}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Pilar Kesiapsiagaan & Wilayah Kerja Footer */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="border border-slate-200 rounded-xl bg-white/95 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#006652] font-display font-bold text-[11px]">
                  <Ship className="w-4 h-4 shrink-0" />
                  <span>Alat Angkut & Pelabuhan</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-snug">
                  Pemeriksaan sanitasi kapal, pesawat, dan dokumen kesehatan karantina secara konsisten.
                </p>
              </div>
              <div className="border border-slate-200 rounded-xl bg-white/95 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-[11px]">
                  <Activity className="w-4 h-4 shrink-0" />
                  <span>Deteksi Dini & SKDR</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-snug">
                  Pemantauan tren penyakit potensial KLB serta respons cepat surveilans pelaku perjalanan.
                </p>
              </div>
              <div className="border border-slate-200 rounded-xl bg-white/95 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#B45309] font-display font-bold text-[11px]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Pengendalian Vektor</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-snug">
                  Surveilans nyamuk, lalat, kecoa, serta tikus & pinjal di area perimeter dan buffer.
                </p>
              </div>
            </div>

            <div
              className={`rounded-xl px-5 py-2.5 text-white flex items-center justify-between text-[10px] ${
                theme === "borneo-emas"
                  ? "bg-[#143D32]"
                  : theme === "nusantara-modern"
                  ? "bg-[#0F294A]"
                  : "bg-[#0B2D48]"
              }`}
            >
              <span className="font-semibold text-amber-300">
                Wilayah Kerja Pengawasan:
              </span>
              <span className="text-slate-100 font-medium">
                Pelabuhan Laut Balikpapan · Bandara SAMS Sepinggan · Kuala Samboja · Tana Paser
              </span>
            </div>
          </div>
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 6} />
      </div>

      {/* HALAMAN 16: INFO KESEHATAN PELAKU PERJALANAN */}
      <div data-theme={theme} className="a4-page bg-white">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 7}
          weekNumber={wk}
          rubricLabel="Info Kesehatan Untuk Pelaku Perjalanan"
        />
        <div className="relative z-10 px-7 py-5 space-y-5 flex-1">
          {/* Hero Poster Header with Satellite Map */}
          <div className="grid grid-cols-12 gap-4 items-center border-b-4 border-dashed border-amber-400 pb-5">
            <div className="col-span-7 space-y-3">
              <div className="theme-heading font-display font-extrabold text-[34px] leading-[1.05] text-[#0B2D48]">
                {rubricF.travelNotice.alertTitle}
              </div>
              <div className="theme-heading font-display font-extrabold text-2xl text-[#008080]">
                {rubricF.travelNotice.location}
              </div>
              <div className="inline-flex items-center gap-2.5 bg-amber-400 text-[#0B2D48] px-4 py-2 rounded-lg font-bold text-xs">
                <ShieldCheck className="w-5 h-5" />
                <span>{rubricF.travelNotice.alertLevel}</span>
              </div>
            </div>
            <div className="col-span-5 h-44">
              <TravelNoticeVectorMap
                location={rubricF.travelNotice.location}
                cityMarker={rubricF.travelNotice.cityMarker}
              />
            </div>
          </div>

          {/* 3 Cards */}
          <div className="grid grid-cols-3 gap-3.5">
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95 shadow-2xs">
              <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-xs">
                <AlertCircle className="w-5 h-5 text-[#1E40AF]" />
                APA YANG PERLU DIKETAHUI
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.whatToKnow}
              </p>
            </div>
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95 shadow-2xs">
              <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-xs">
                <Thermometer className="w-5 h-5 text-[#1E40AF]" />
                GEJALA
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.symptoms}
              </p>
            </div>
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95 shadow-2xs">
              <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-xs">
                <Users className="w-5 h-5 text-[#1E40AF]" />
                PENULARAN
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.transmission}
              </p>
            </div>
          </div>

          {/* Pencegahan */}
          <div className="border border-slate-300 rounded-xl p-4 bg-white/95 shadow-2xs flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#1E40AF] text-white flex items-center justify-center shrink-0">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-xs text-[#0B2D48] mb-1">
                PENCEGAHAN
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.prevention}
              </p>
            </div>
          </div>

          {/* Action Banner */}
          <div className="rounded-xl bg-gradient-to-r from-[#0B2D48] to-[#006652] text-white p-4 flex items-center gap-4 shadow-sm">
            <ShieldCheck className="w-9 h-9 text-amber-300 shrink-0" />
            <p className="text-sm font-bold leading-snug">
              {rubricF.travelNotice.actionBanner}
            </p>
          </div>

          <div className="text-center text-xs font-semibold text-slate-600 pt-1">
            Sumber: {rubricF.travelNotice.source}
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 7}
            title="Info Kesehatan Pelaku Perjalanan"
            photos={getPagePhotos(data, "page16")}
            onChangePhotos={updatePhotos("page16")}
            layout={getPagePhotoLayout(data, "page16")}
            onChangeLayout={updatePhotoLayout("page16")}
            imageHeightClass="h-[140px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 7} />
      </div>

      {/* BACK COVER: ANTI-KORUPSI & ANTI-GRATIFIKASI (Desain Editorial Tajam & Artistik) */}
      <div
        data-theme={theme}
        className={`a4-page justify-between ${
          theme === "borneo-emas"
            ? "bg-[#FFFDF7]"
            : theme === "nusantara-modern"
            ? "bg-[#F8FBFF]"
            : "bg-white"
        }`}
      >
        {/* Top Ulap Doyo Accent Strip */}
        <div className="relative z-10">
          <UlapDoyoRibbon theme={theme} className="h-3" />
        </div>

        {/* Crisp White Institutional Masthead with Large Official Logos */}
        <div className="relative z-10 bg-white px-9 py-5 flex items-center justify-between gap-6 border-b border-slate-200">
          <div className="flex items-center gap-4 shrink-0">
            <img
              src="/assets/aistudio/image_b05a8f74.png"
              alt="Logo Kementerian Kesehatan BKK Balikpapan"
              className="h-12 w-auto object-contain"
            />
            <div className="h-10 w-px bg-slate-200" aria-hidden="true" />
            <img
              src="/assets/aistudio/image_0ca854de.png"
              alt="Logo Karantina Kesehatan Husada Adyatama"
              className="h-14 w-auto object-contain"
            />
          </div>

          <div className="text-right space-y-0.5 min-w-0">
            <div
              className={`text-[10px] font-bold tracking-[0.2em] uppercase ${
                theme === "borneo-emas"
                  ? "text-[#B45309]"
                  : theme === "nusantara-modern"
                  ? "text-[#1E40AF]"
                  : "text-[#008080]"
              }`}
            >
              Zona Integritas · WBK / WBBM
            </div>
            <div className="text-xs font-display font-extrabold text-[#0B2D48] leading-snug">
              Balai Kekarantinaan Kesehatan
              <span className="block">Kelas I Balikpapan</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              Kementerian Kesehatan RI
            </div>
          </div>
        </div>

        {/* Full-Width Sharp Geometric Poster Hero (Bandara, Kapal, Perisai Tolak Gratifikasi) */}
        <div className="relative z-10 w-full h-[310px] shrink-0 overflow-hidden">
          <AntiGratifikasiHeroSvg theme={theme} />
        </div>

        {/* Editorial Content Area on Crisp High-Contrast Paper */}
        <div className="relative z-10 flex-1 px-9 py-6 flex flex-col justify-between gap-5">
          {/* Manifesto Headline */}
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <div
              className={`text-[10.5px] font-bold tracking-[0.22em] uppercase ${
                theme === "borneo-emas"
                  ? "text-[#B45309]"
                  : theme === "nusantara-modern"
                  ? "text-[#1E40AF]"
                  : "text-[#006652]"
              }`}
            >
              Komitmen Pelayanan Publik Bebas Korupsi
            </div>
            <h2
              className={`font-display font-extrabold text-[30px] leading-[1.12] text-balance ${
                theme === "borneo-emas"
                  ? "text-[#143D32]"
                  : theme === "nusantara-modern"
                  ? "text-[#0F294A]"
                  : "text-[#0B2D48]"
              }`}
            >
              Tidak Menerima Suap dan/atau Gratifikasi dalam Bentuk Apapun
            </h2>
            <p className="text-[12px] text-slate-600 leading-relaxed max-w-lg mx-auto">
              Seluruh jajaran BKK Kelas I Balikpapan menjunjung tinggi profesionalitas, akuntabilitas, dan transparansi pelayanan kekarantinaan kesehatan di pelabuhan laut dan bandar udara.
            </p>
          </div>

          {/* High-Contrast Solid Reporting Channel Cards */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
              <span className="text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase whitespace-nowrap">
                Laporkan Potensi Suap atau Gratifikasi
              </span>
              <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div
                className={`rounded-2xl p-5 text-white flex items-center gap-4 ${
                  theme === "borneo-emas"
                    ? "bg-[#143D32]"
                    : theme === "nusantara-modern"
                    ? "bg-[#0D9488]"
                    : "bg-[#006652]"
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-amber-400 text-[#0B2D48] flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold tracking-widest text-amber-200 uppercase">
                    Halo Kemenkes
                  </div>
                  <div className="font-mono-num font-extrabold text-[28px] leading-tight text-white">
                    1500-567
                  </div>
                  <div className="text-[10.5px] text-teal-50/90">
                    Layanan Informasi & Pengaduan 24 Jam
                  </div>
                </div>
              </div>

              <div
                className={`rounded-2xl p-5 text-white flex items-center gap-4 ${
                  theme === "borneo-emas"
                    ? "bg-[#78350F]"
                    : theme === "nusantara-modern"
                    ? "bg-[#0F294A]"
                    : "bg-[#0B2D48]"
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-white text-[#0B2D48] flex items-center justify-center shrink-0">
                  <Globe className="w-6 h-6" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                    Whistleblowing System
                  </div>
                  <div className="font-display font-extrabold text-[18px] leading-tight text-white whitespace-nowrap">
                    wbs.kemkes.go.id
                  </div>
                  <div className="text-[10.5px] text-slate-200">
                    https://wbs.kemkes.go.id · Rahasia Terjamin
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tiga Pilar Nilai Integritas (Open Editorial Hairline Layout) */}
          <div className="border-t border-b border-slate-200 py-4 grid grid-cols-3 divide-x divide-slate-200">
            <div className="pr-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-[#B45309] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11.5px] font-display font-bold text-[#0B2D48]">
                  Integritas Adalah Kita
                </div>
                <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                  Menolak segala bentuk suap, pungli, dan gratifikasi.
                </p>
              </div>
            </div>
            <div className="px-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-100 text-[#006652] flex items-center justify-center shrink-0">
                <Handshake className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11.5px] font-display font-bold text-[#0B2D48]">
                  Profesional Melayani
                </div>
                <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                  Pelayanan cepat, objektif, dan berstandar mutu tinggi.
                </p>
              </div>
            </div>
            <div className="pl-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0B2D48] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11.5px] font-display font-bold text-[#0B2D48]">
                  Sehat Bersama Kita Bisa
                </div>
                <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                  Sinergi menjaga ketahanan kesehatan di pintu masuk.
                </p>
              </div>
            </div>
          </div>

          {/* Institutional Metadata Row */}
          <div className="flex items-center justify-between text-[10.5px] text-slate-500">
            <div className="flex items-center gap-2 font-semibold text-[#0B2D48]">
              <span>bkkbalikpapan.id</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>@bkkbalikpapan</span>
            </div>
            <div className="text-right font-medium">
              Balai Kekarantinaan Kesehatan Kelas I Balikpapan · Kalimantan Timur
            </div>
          </div>
        </div>

        {/* Bottom Ulap Doyo & Executive Footer Band */}
        <div className="relative z-10">
          <UlapDoyoRibbon theme={theme} />
          <div
            className={`px-9 py-4 flex items-center justify-between text-xs font-display font-bold text-white ${
              theme === "borneo-emas"
                ? "bg-[#143D32]"
                : theme === "nusantara-modern"
                ? "bg-[#0F294A]"
                : "bg-[#0B2D48]"
            }`}
          >
            <span className="tracking-widest">BERAKHLAK</span>
            <span className="text-amber-300">Berani Jujur Hebat · Tolak Suap & Gratifikasi</span>
            <span className="text-teal-200">KUBANGUN · KUJAGA · KUBELA</span>
          </div>
        </div>
      </div>
    </>
  );
}
