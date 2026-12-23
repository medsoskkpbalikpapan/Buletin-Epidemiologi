import React, { useState } from "react";
import {
  Printer,
  Satellite,
  Camera,
  ChevronDown,
  ChevronUp,
  Palette,
  ImagePlus,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import { BulletinData } from "../types/bulletin";
import { compressImageToDataUrl } from "../utils/imageUpload";
import { BULLETIN_THEMES, resolveTheme } from "./BulletinTheme";
import { BulletinPreviewPart1 } from "./BulletinPreviewPart1";
import { BulletinPreviewPart2 } from "./BulletinPreviewPart2";
import { SatelliteMapProvider, SatelliteMapMode } from "./SatelliteMaps";
import {
  getActivePagePhotoDefinitions,
  PagePhotoEditorCard,
  getPagePhotos,
  setPagePhotos,
  getPagePhotoLayout,
  setPagePhotoLayout,
} from "./PageDocumentationPhotos";

export function BulletinPreview({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const [mapMode, setMapMode] = useState<SatelliteMapMode>("hybrid");
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);

  const activeTheme = resolveTheme(data.meta.theme);

  const activePhotoDefs = getActivePagePhotoDefinitions(data);
  const maxPageNumber = activePhotoDefs[activePhotoDefs.length - 1]?.pageNumber ?? 16;

  const totalUploadedPhotos = activePhotoDefs.reduce(
    (sum, def) => sum + getPagePhotos(data, def.pageKey).length,
    0
  );

  const handleCoverPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await compressImageToDataUrl(file);
    onChange({
      ...data,
      meta: {
        ...data.meta,
        coverPhotoDataUrl: url,
        coverPhotoCaption:
          data.meta.coverPhotoCaption || file.name.replace(/\.[^.]+$/, ""),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Preview Controls */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[#0B2D48]">
              Live Preview Buletin Utuh (Format A4 Siap Cetak)
            </h2>
            <p className="text-xs text-slate-600">
              Pilih template tampilan mingguan, mode peta satelit, dan foto dokumentasi tiap halaman sebelum menyimpan PDF.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan sebagai PDF
          </button>
        </div>

        {/* Controls Bar: 3 Templates + Photo Menu + Satellite Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {/* 3 Template Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 mr-1">
              <Palette className="w-3.5 h-3.5 text-[#008080]" />
              Template:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {BULLETIN_THEMES.map((tpl) => {
                const active = tpl.id === activeTheme;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        meta: { ...data.meta, theme: tpl.id },
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-white text-[#0B2D48] shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900 font-medium"
                    }`}
                  >
                    <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 shrink-0">
                      <circle cx="5" cy="5" r="5" fill={tpl.swatches[0]} />
                    </svg>
                    <span>{tpl.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Documentation Photo Menu Toggle */}
            <button
              type="button"
              onClick={() => setPhotoMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                photoMenuOpen
                  ? "bg-teal-50 border-[#008080] text-[#008080]"
                  : "bg-white border-slate-300 text-[#0B2D48] hover:bg-slate-50"
              }`}
            >
              <Camera className="w-3.5 h-3.5 text-[#008080]" />
              <span>Input Foto Dokumentasi ({totalUploadedPhotos})</span>
              {photoMenuOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Satellite Layer Mode Selector */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              <Satellite className="w-3.5 h-3.5 text-[#008080] ml-1.5 mr-0.5" />
              <button
                type="button"
                onClick={() => setMapMode("hybrid")}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mapMode === "hybrid"
                    ? "bg-white text-[#0B2D48] shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Satelit + Label
              </button>
              <button
                type="button"
                onClick={() => setMapMode("satellite")}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mapMode === "satellite"
                    ? "bg-white text-[#0B2D48] shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Satelit Murni
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Documentation Photo Manager across Cover + Pages 1–16 */}
        {photoMenuOpen && (
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div>
              <h3 className="text-sm font-display font-bold text-[#0B2D48]">
                Menu Input Foto Dokumentasi Sampul & Halaman (Hal. 1 – {maxPageNumber})
              </h3>
              <p className="text-xs text-slate-600">
                Foto sampul dapat berupa dokumentasi kegiatan apa saja. Halaman isi yang belum diisi foto tetap bersih saat dicetak PDF.
              </p>
            </div>

            {/* Cover Photo Quick Slot */}
            <div className="border border-teal-200 rounded-lg p-3.5 bg-teal-50/40 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[#0B2D48]">
                  Foto Dokumentasi Sampul Depan (Bebas — Kegiatan / Tim / Gedung)
                </div>
                <div className="text-[11px] text-slate-600">
                  {data.meta.coverPhotoDataUrl
                    ? `Terpasang: ${data.meta.coverPhotoCaption || "Foto Sampul Kustom"}`
                    : "Saat ini menggunakan ilustrasi bawaan."}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={data.meta.coverPhotoSize ?? "md"}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      meta: {
                        ...data.meta,
                        coverPhotoSize: e.target.value as "sm" | "md" | "lg" | "xl",
                      },
                    })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2D48]"
                  title="Atur tinggi bingkai foto sampul"
                >
                  <option value="sm">Ukuran Sampul: Sedang</option>
                  <option value="md">Ukuran Sampul: Standar</option>
                  <option value="lg">Ukuran Sampul: Besar</option>
                  <option value="xl">Ukuran Sampul: Penuh</option>
                </select>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{data.meta.coverPhotoDataUrl ? "Ganti Foto Sampul" : "Unggah Foto Sampul"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverPhotoPick}
                    className="hidden"
                  />
                </label>
                {data.meta.coverPhotoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        meta: {
                          ...data.meta,
                          coverPhotoDataUrl: undefined,
                          coverPhotoCaption: undefined,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
              {activePhotoDefs.map((def) => (
                <PagePhotoEditorCard
                  key={def.pageKey}
                  pageNumber={def.pageNumber}
                  title={def.title}
                  photos={getPagePhotos(data, def.pageKey)}
                  onChangePhotos={(next) =>
                    onChange(setPagePhotos(data, def.pageKey, next))
                  }
                  layout={getPagePhotoLayout(data, def.pageKey)}
                  onChangeLayout={(nextLayout) =>
                    onChange(setPagePhotoLayout(data, def.pageKey, nextLayout))
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* A4 Pages Container wrapped in SatelliteMapProvider */}
      <SatelliteMapProvider>
        <motion.div
          key={activeTheme}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="print-only-container flex flex-col items-center gap-8 py-4 overflow-x-auto"
        >
          <BulletinPreviewPart1
            data={data}
            mapMode={mapMode}
            onChange={onChange}
          />
          <BulletinPreviewPart2
            data={data}
            mapMode={mapMode}
            onChange={onChange}
          />
        </motion.div>
      </SatelliteMapProvider>
    </div>
  );
}
