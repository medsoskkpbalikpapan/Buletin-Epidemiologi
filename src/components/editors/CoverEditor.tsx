import React, { useState } from "react";
import { Upload, RotateCcw, Palette, Check, Loader2 } from "lucide-react";
import { BulletinMeta } from "../../types/bulletin";
import { compressImageToDataUrl } from "../../utils/imageUpload";
import { BULLETIN_THEMES, resolveTheme } from "../BulletinTheme";
import { CoverHeroMontageSvg } from "../QuarantineIllustrations";

export function CoverEditor({
  meta,
  onChange,
  onSyncDaysToCharts,
}: {
  meta: BulletinMeta;
  onChange: (next: BulletinMeta) => void;
  onSyncDaysToCharts: (days: string[]) => void;
}) {
  const [uploadingCover, setUploadingCover] = useState(false);
  const activeTheme = resolveTheme(meta.theme);
  const activeThemeConfig =
    BULLETIN_THEMES.find((t) => t.id === activeTheme) ?? BULLETIN_THEMES[0];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await compressImageToDataUrl(file);
      onChange({
        ...meta,
        coverPhotoDataUrl: url,
        coverPhotoCaption:
          meta.coverPhotoCaption || file.name.replace(/\.[^.]+$/, ""),
      });
    } finally {
      setUploadingCover(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          Pengaturan Umum, Template & Cover Buletin
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pilih 1 dari 3 template tampilan mingguan, atur identitas edisi, dan unggah foto dokumentasi apa saja untuk sampul depan A4.
        </p>
      </div>

      {/* 3 Template Picker */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#008080]" />
          <h3 className="font-display font-bold text-sm text-[#0B2D48]">
            Pilihan Template Tampilan Buletin (3 Desain Mingguan)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {BULLETIN_THEMES.map((tpl) => {
            const selected = tpl.id === activeTheme;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ ...meta, theme: tpl.id })}
                className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer space-y-2 ${
                  selected
                    ? "border-[#008080] bg-teal-50/50 ring-2 ring-[#008080]/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {tpl.swatches.map((hex) => (
                      <svg key={hex} viewBox="0 0 12 12" className="w-3 h-3 shrink-0">
                        <circle cx="6" cy="6" r="6" fill={hex} />
                      </svg>
                    ))}
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      selected
                        ? "bg-[#008080] text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {selected ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" /> Aktif
                      </span>
                    ) : (
                      tpl.badge
                    )}
                  </span>
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-[#0B2D48]">
                    {tpl.name}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                    {tpl.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nomor Minggu Epidemiologi
              </label>
              <input
                type="number"
                min={1}
                max={53}
                value={meta.weekNumber}
                onChange={(e) =>
                  onChange({
                    ...meta,
                    weekNumber: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rentang Tanggal
              </label>
              <input
                type="text"
                value={meta.dateRange}
                onChange={(e) => onChange({ ...meta, dateRange: e.target.value })}
                placeholder="25 – 31 Oktober 2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tahun
              </label>
              <input
                type="text"
                value={meta.year}
                onChange={(e) => onChange({ ...meta, year: e.target.value })}
                placeholder="2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Label 7 Hari Grafik Harian (Hari ke-1 s.d. ke-7)
              </label>
              <button
                type="button"
                onClick={() => onSyncDaysToCharts(meta.dayLabels)}
                className="text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
              >
                Terapkan ke Semua Grafik Harian
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {meta.dayLabels.map((lbl, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={lbl}
                  onChange={(e) => {
                    const next = [...meta.dayLabels];
                    next[idx] = e.target.value;
                    onChange({ ...meta, dayLabels: next });
                  }}
                  className="w-full text-center rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-mono-num focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
                />
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Foto Dokumentasi Sampul Depan (Bebas)
              </label>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Tidak harus foto gedung — dapat berupa foto kegiatan pengawasan kapal/pesawat, apel siaga, survei vektor, tim petugas, maupun dokumentasi lapangan lainnya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                {uploadingCover ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#008080]" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#008080]" />
                )}
                <span>{uploadingCover ? "Memproses..." : "Unggah Foto Dokumentasi Sampul"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploadingCover}
                />
              </label>

              {meta.coverPhotoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...meta,
                      coverPhotoDataUrl: undefined,
                      coverPhotoCaption: undefined,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Kembali ke Ilustrasi Bawaan
                </button>
              )}
            </div>

            {meta.coverPhotoDataUrl && (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Keterangan Foto Sampul (Opsional)
                    </label>
                    <input
                      type="text"
                      value={meta.coverPhotoCaption ?? ""}
                      onChange={(e) =>
                        onChange({ ...meta, coverPhotoCaption: e.target.value })
                      }
                      placeholder="Contoh: Pengawasan kedatangan kapal di Pelabuhan Semayang..."
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Penyesuaian Bingkai Foto
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => onChange({ ...meta, coverPhotoFit: "cover" })}
                        className={`py-1 px-2 rounded text-[11px] font-semibold cursor-pointer ${
                          (meta.coverPhotoFit ?? "cover") === "cover"
                            ? "bg-white text-[#0B2D48] shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        Penuh (Crop)
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange({ ...meta, coverPhotoFit: "contain" })}
                        className={`py-1 px-2 rounded text-[11px] font-semibold cursor-pointer ${
                          meta.coverPhotoFit === "contain"
                            ? "bg-white text-[#0B2D48] shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        Utuh (Fit)
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ukuran Tinggi Bingkai Sampul A4
                  </label>
                  <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
                    {(
                      [
                        { id: "sm", label: "Sedang" },
                        { id: "md", label: "Standar" },
                        { id: "lg", label: "Besar" },
                        { id: "xl", label: "Penuh" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ ...meta, coverPhotoSize: opt.id })}
                        className={`py-1 px-2 rounded text-[11px] font-semibold cursor-pointer ${
                          (meta.coverPhotoSize ?? "md") === opt.id
                            ? "bg-white text-[#0B2D48] shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-teal-50/70 border border-teal-200/80 p-3.5 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-[#0B2D48]">Identitas Resmi Terpasang Otomatis:</div>
            <div>Header: Kemenkes — BKK Balikpapan · Tagline: KUBANGUN, KUJAGA, KUBELA</div>
            <div>Portal & Media: bkkbalikpapan.id · @bkkbalikpapan</div>
            <div>Halaman Penutup: Kampanye Anti-Suap & Gratifikasi (BerAKHLAK · Halo Kemenkes 1500567 · WBS Kemenkes)</div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-700">Pratinjau Visual Sampul</div>
            <span className="text-[11px] font-bold text-[#008080]">
              {activeThemeConfig.name}
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-50 flex flex-col">
            <div className="flex-1 min-h-0 overflow-hidden">
              {meta.coverPhotoDataUrl ? (
                <img
                  src={meta.coverPhotoDataUrl}
                  alt={meta.coverPhotoCaption || "Foto Dokumentasi Sampul"}
                  className={`w-full h-full ${
                    meta.coverPhotoFit === "contain"
                      ? "object-contain p-1"
                      : "object-cover"
                  }`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <CoverHeroMontageSvg theme={activeTheme} />
              )}
            </div>
            {meta.coverPhotoDataUrl && meta.coverPhotoCaption && (
              <div className="bg-[#0B2D48] text-white text-[10px] font-semibold px-2.5 py-1 truncate">
                {meta.coverPhotoCaption}
              </div>
            )}
          </div>
          <div
            className={`p-3 rounded-lg text-white space-y-1 ${
              activeTheme === "borneo-emas"
                ? "bg-[#143D32] border-b-4 border-[#D97706]"
                : activeTheme === "nusantara-modern"
                ? "bg-[#0F294A] border-b-4 border-[#1E40AF]"
                : "bg-[#0B2D48] border-b-4 border-[#008080]"
            }`}
          >
            <div className="text-[11px] font-semibold text-amber-300">
              BULETIN EPIDEMIOLOGI · {activeThemeConfig.badge.toUpperCase()}
            </div>
            <div className="font-display font-bold text-base">
              MINGGU {meta.weekNumber} ({meta.dateRange.toUpperCase()})
            </div>
            <div className="text-xs text-slate-200">
              Balai Kekarantinaan Kesehatan Kelas I Balikpapan · Tahun {meta.year}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
