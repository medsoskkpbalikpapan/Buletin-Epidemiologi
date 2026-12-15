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
  Phone,
  Globe,
  ClipboardList,
  Plane,
  Activity,
} from "lucide-react";
import { BulletinData } from "../types/bulletin";
import { normalizeRubricD } from "../data/defaultBulletin";
import { formatIdNumber } from "../utils/csvPaste";
import { resolveTheme } from "./BulletinTheme";
import {
  KemenkesBkkLogo,
  BulletinPageHeader,
  BulletinPageFooter,
  CountryFlagBadge,
  WorldEmergingMapSvg,
} from "./BrandAssets";
import { IspaComboChart, SkdrClusteredBarChart } from "./BulletinCharts";
import { KaltimPageBackdrop, UlapDoyoRibbon } from "./KaltimOrnaments";
import {
  KaltimEbsSatelliteMap,
  MbgRegionsSatelliteMap,
  TravelNoticeSatelliteMap,
  SatelliteMapMode,
} from "./SatelliteMaps";
import {
  A4PagePhotoSlot,
  getPagePhotos,
  setPagePhotos,
} from "./PageDocumentationPhotos";

export function BulletinPreviewPart2({
  data,
  mapMode = "hybrid",
  onChange,
}: {
  data: BulletinData;
  mapMode?: SatelliteMapMode;
  onChange?: (next: BulletinData) => void;
}) {
  const { meta, rubricE, rubricF } = data;
  const wk = meta.weekNumber;
  const theme = resolveTheme(meta.theme);
  const p = 7 + normalizeRubricD(data.rubricD).activeActivities.length;

  const updatePhotos = (pageKey: string) =>
    onChange
      ? (next: BulletinData["rubricB"]["sshp"]["photos"]) =>
          onChange(setPagePhotos(data, pageKey, next))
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

          <div className="border border-slate-200 rounded-xl p-2 bg-white/95 h-[215px]">
            <WorldEmergingMapSvg />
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
            imageHeightClass="h-[135px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p} />
      </div>

      {/* HALAMAN 10: SITUASI PENYAKIT EMERGING INDONESIA & TREN ISPA KARHUTLA */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 1}
          weekNumber={wk}
          rubricLabel="Situasi Penyakit Infeksi Emerging & Tren ISPA"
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
                  <th className="px-2 py-1.5 text-left">No</th>
                  <th className="px-2 py-1.5 text-left">Penyakit</th>
                  <th className="px-2 py-1.5 text-center">+Suspek & Wilayah</th>
                  <th className="px-2 py-1.5 text-center">+Konfirmasi & Wilayah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rubricE.indonesiaEmerging.map((row, idx) => (
                  <tr key={row.disease} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                    <td className="px-2 py-1 font-mono-num text-center">{idx + 1}</td>
                    <td className="px-2 py-1 font-bold text-[#008080]">{row.disease}</td>
                    <td className="px-2 py-1 text-center">
                      <span className="font-mono-num font-bold text-[#0B2D48]">{row.suspek}</span>
                      {row.wilayahSuspek && row.wilayahSuspek !== "-" && (
                        <span className="block text-[8.5px] text-slate-600 line-clamp-2">
                          ({row.wilayahSuspek})
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-1 text-center">
                      <span className="font-mono-num font-bold text-[#0B2D48]">{row.konfirmasi}</span>
                      {row.wilayahKonfirmasi && row.wilayahKonfirmasi !== "-" && (
                        <span className="block text-[8.5px] text-slate-600 line-clamp-2">
                          ({row.wilayahKonfirmasi})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="theme-heading font-display font-extrabold text-base text-[#0B2D48] pt-1">
            Situasi Penyakit ISPA di Kalimantan Timur (Daerah Terdampak Karhutla)
          </h3>

          <div className="space-y-2">
            <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
              <IspaComboChart
                data={rubricE.ispa.kaltimWeekly}
                regionLabel="Kalimantan Timur"
                height={105}
              />
              <div className="flex justify-between text-[10px] font-semibold text-[#0B2D48] mt-1 pt-1 border-t border-slate-100">
                <span>Total {meta.year}: {formatIdNumber(rubricE.ispa.kaltimTotal2026)}</span>
                <span>M-{wk}: {formatIdNumber(rubricE.ispa.kaltimLastWeekCases)} kasus</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-2 bg-white/95">
              <IspaComboChart
                data={rubricE.ispa.balikpapanWeekly}
                regionLabel="Kota Balikpapan"
                height={105}
              />
              <div className="flex justify-between text-[10px] font-semibold text-[#0B2D48] mt-1 pt-1 border-t border-slate-100">
                <span>Total {meta.year}: {formatIdNumber(rubricE.ispa.balikpapanTotal2026)}</span>
                <span>M-{wk}: {formatIdNumber(rubricE.ispa.balikpapanLastWeekCases)} kasus</span>
              </div>
            </div>
          </div>

          <div className="text-[9.5px] text-slate-600 flex justify-between">
            <span>Sumber: https://surveilans.id</span>
            <span className="max-w-[75%] text-right truncate">{rubricE.ispa.narration}</span>
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 1}
            title="Emerging Indonesia & Tren ISPA"
            photos={getPagePhotos(data, "page10")}
            onChangePhotos={updatePhotos("page10")}
            imageHeightClass="h-[110px]"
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
                <KaltimEbsSatelliteMap
                  regions={rubricE.ebsKaltim.regions}
                  mapTypeId={mapMode}
                />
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
        <div className="relative z-10 px-7 py-3 space-y-2.5 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-xl text-[#006652]">
            Surveilans Penyakit Potensial KLB di Wilayah Kerja
          </h2>

          {(["balikpapan", "kukar", "paser"] as const).map((key) => {
            const matrix = rubricE.skdrWilker[key];
            return (
              <div key={key} className="border border-slate-200 rounded-lg overflow-hidden bg-white/95">
                <div className="bg-[#0B2D48] text-white px-3.5 py-1 text-[11px] font-bold flex justify-between">
                  <span>
                    {matrix.regionTitle} — {matrix.subtitle}
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-3 p-2 items-center">
                  <div className="col-span-8">
                    <SkdrClusteredBarChart
                      matrix={matrix}
                      weekNumber={wk}
                      dateRange={meta.dateRange}
                      height={145}
                    />
                  </div>
                  <div className="col-span-4 text-[10px] text-slate-700 leading-snug bg-slate-50 border border-slate-100 rounded p-2">
                    {matrix.narration}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="text-[10px] text-slate-500">
            Sumber: https://skdr.surveilans.org
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 3}
            title="Surveilans SKDR Wilayah Kerja"
            photos={getPagePhotos(data, "page12")}
            onChangePhotos={updatePhotos("page12")}
            imageHeightClass="h-[115px]"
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
              <MbgRegionsSatelliteMap
                wilayahSekolah={rubricE.mbg.wilayahSekolah}
                mapTypeId={mapMode}
              />
            </div>
          </div>

          <div className="text-[10px] text-slate-500">Sumber: https://skdr.surveilans.org</div>

          <A4PagePhotoSlot
            pageNumber={p + 4}
            title="Pengawasan Program MBG"
            photos={getPagePhotos(data, "page13")}
            onChangePhotos={updatePhotos("page13")}
            imageHeightClass="h-[140px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 4} />
      </div>

      {/* HALAMAN 14: KESIMPULAN */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 5}
          weekNumber={wk}
          rubricLabel="Penutup dan Informasi"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-3xl text-[#006652]">
            Kesimpulan
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {rubricF.conclusions.slice(0, 10).map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-lg overflow-hidden bg-white/95 flex items-stretch"
              >
                <div className="w-9 bg-[#006652] text-white font-mono-num font-extrabold text-base flex items-center justify-center shrink-0">
                  {idx + 1}
                </div>
                <div className="p-2.5 text-[10.5px] text-slate-800 leading-snug flex-1">
                  {item}
                </div>
              </div>
            ))}
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 5}
            title="Dokumentasi Kesimpulan"
            photos={getPagePhotos(data, "page14")}
            onChangePhotos={updatePhotos("page14")}
            imageHeightClass="h-[175px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 5} />
      </div>

      {/* HALAMAN 15: REKOMENDASI */}
      <div data-theme={theme} className="a4-page">
        <KaltimPageBackdrop theme={theme} />
        <BulletinPageHeader theme={theme}
          pageNumber={p + 6}
          weekNumber={wk}
          rubricLabel="Penutup dan Informasi"
        />
        <div className="relative z-10 px-7 py-4 space-y-4 flex-1">
          <h2 className="theme-heading font-display font-extrabold text-3xl text-[#0B2D48]">
            Rekomendasi
          </h2>

          <div className="space-y-3">
            {rubricF.recommendations.map((rec, idx) => {
              const colors = [
                "bg-[#006652]",
                "bg-[#008080]",
                "bg-[#0B2D48]",
                "bg-[#0D9488]",
                "bg-[#EA580C]",
              ];
              const icons = [ClipboardList, ShieldCheck, Users, Activity, Plane];
              const Icon = icons[idx % icons.length];
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-white/95 flex items-stretch"
                >
                  <div
                    className={`w-14 ${colors[idx % colors.length]} text-white font-mono-num font-extrabold text-2xl flex items-center justify-center shrink-0`}
                  >
                    {idx + 1}
                  </div>
                  <div className="w-16 border-r border-slate-200 flex items-center justify-center shrink-0 bg-slate-50">
                    <Icon className="w-7 h-7 text-[#0B2D48]" />
                  </div>
                  <div className="p-3.5 text-xs font-medium text-slate-800 leading-relaxed flex items-center">
                    {rec}
                  </div>
                </div>
              );
            })}
          </div>

          <A4PagePhotoSlot
            pageNumber={p + 6}
            title="Dokumentasi Rekomendasi"
            photos={getPagePhotos(data, "page15")}
            onChangePhotos={updatePhotos("page15")}
            imageHeightClass="h-[160px]"
          />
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
              <TravelNoticeSatelliteMap
                location={rubricF.travelNotice.location}
                cityMarker={rubricF.travelNotice.cityMarker}
                mapTypeId={mapMode}
              />
            </div>
          </div>

          {/* 3 Cards */}
          <div className="grid grid-cols-3 gap-3.5">
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95">
              <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-xs">
                <AlertCircle className="w-5 h-5 text-[#1E40AF]" />
                APA YANG PERLU DIKETAHUI
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.whatToKnow}
              </p>
            </div>
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95">
              <div className="flex items-center gap-2 text-[#0B2D48] font-display font-bold text-xs">
                <Thermometer className="w-5 h-5 text-[#1E40AF]" />
                GEJALA
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {rubricF.travelNotice.symptoms}
              </p>
            </div>
            <div className="border border-slate-300 rounded-xl p-4 space-y-2 bg-white/95">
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
          <div className="border border-slate-300 rounded-xl p-4 bg-white/95 flex items-start gap-3.5">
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
          <div className="rounded-xl bg-[#0B2D48] text-white p-4 flex items-center gap-4">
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
            imageHeightClass="h-[140px]"
          />
        </div>
        <BulletinPageFooter theme={theme} pageNumber={p + 7} />
      </div>

      {/* BACK COVER: ANTI-GRATIFIKASI */}
      <div
        data-theme={theme}
        className={`a4-page text-white justify-between ${
          theme === "borneo-emas"
            ? "bg-gradient-to-b from-[#143D32] via-[#1B2A22] to-[#1A140E]"
            : theme === "nusantara-modern"
            ? "bg-gradient-to-b from-[#0F294A] via-[#172554] to-[#081226]"
            : "bg-gradient-to-b from-[#064E3B] via-[#0B2D48] to-[#071929]"
        }`}
      >
        <KaltimPageBackdrop variant="dark" theme={theme} />
        <div className="relative z-10 pt-8 px-9 flex flex-col items-center space-y-4">
          <div className="bg-white rounded-xl px-6 py-3 shadow">
            <KemenkesBkkLogo />
          </div>
          <div className="font-display font-bold text-base tracking-wide text-center text-teal-200">
            BALAI KEKARANTINAAN KESEHATAN KELAS I BALIKPAPAN
          </div>
        </div>

        <div className="relative z-10 px-10 space-y-6 text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-red-600/20 border-4 border-red-500 flex items-center justify-center">
            <span className="font-display font-extrabold text-3xl text-red-400">NO</span>
          </div>

          <div
            className={`rounded-2xl border-2 p-7 space-y-3 ${
              theme === "borneo-emas"
                ? "border-amber-400/50 bg-[#0F2C23]/90"
                : theme === "nusantara-modern"
                ? "border-sky-400/45 bg-[#0A1E3D]/90"
                : "border-teal-400/40 bg-[#062238]/90"
            }`}
          >
            <div className="font-display font-extrabold text-5xl text-amber-400 tracking-wide">
              TIDAK
            </div>
            <div className="font-display font-extrabold text-3xl text-white">
              MENERIMA
            </div>
            <div className="font-display font-extrabold text-4xl text-orange-400">
              SUAP DAN/ATAU GRATIFIKASI
            </div>
            <div className="inline-block bg-amber-400 text-[#0B2D48] font-display font-extrabold text-lg px-6 py-2 rounded-lg mt-2">
              DALAM BENTUK APAPUN
            </div>
          </div>

          <div
            className={`rounded-xl border p-5 space-y-3 max-w-md mx-auto ${
              theme === "borneo-emas"
                ? "border-amber-400/35 bg-[#123328]/85"
                : theme === "nusantara-modern"
                ? "border-sky-400/35 bg-[#0F274D]/85"
                : "border-teal-400/30 bg-[#0A2F4B]/80"
            }`}
          >
            <div className="text-xs font-bold tracking-wide text-slate-200">
              JIKA TERDAPAT POTENSI SUAP ATAU GRATIFIKASI SILAKAN LAPORKAN MELALUI
            </div>
            <div className="bg-[#008080] text-white rounded-lg py-2.5 px-4 font-display font-bold text-base flex items-center justify-center gap-2.5">
              <Phone className="w-5 h-5" />
              <span>HALO KEMENKES 1500567</span>
            </div>
            <div className="bg-amber-400 text-[#0B2D48] rounded-lg py-2.5 px-4 font-display font-bold text-base flex items-center justify-center gap-2.5">
              <Globe className="w-5 h-5" />
              <span>HTTPS://WBS.KEMKES.GO.ID</span>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <UlapDoyoRibbon theme={theme} />
          <div
            className={`px-9 py-4 flex items-center justify-center gap-4 text-sm font-display font-bold ${
              theme === "borneo-emas"
                ? "bg-[#111915]"
                : theme === "nusantara-modern"
                ? "bg-[#071124]"
                : "bg-[#061829]"
            }`}
          >
            <span className="tracking-widest text-white">BERAKHLAK</span>
            <span className="text-teal-400">|</span>
            <span className="text-amber-300">Berani Jujur Hebat</span>
          </div>
        </div>
      </div>
    </>
  );
}
