import React, { useState } from "react";
import { Camera, ImagePlus, Trash2, Loader2 } from "lucide-react";
import { BulletinData, FieldPhoto } from "../types/bulletin";
import { ENV_ACTIVITY_LABELS, normalizeRubricD } from "../data/defaultBulletin";
import { compressImageToDataUrl } from "../utils/imageUpload";

export interface PagePhotoMeta {
  pageKey: string;
  pageNumber: number;
  title: string;
  rubricGroup: "A" | "B" | "C" | "D" | "E" | "F";
}

export const PAGE_PHOTO_DEFINITIONS: PagePhotoMeta[] = [
  { pageKey: "page1", pageNumber: 1, title: "Kedatangan Kapal Karantina", rubricGroup: "A" },
  { pageKey: "page2", pageNumber: 2, title: "Keberangkatan Kapal Intl & Domestik", rubricGroup: "A" },
  { pageKey: "page3", pageNumber: 3, title: "Pengawasan Pesawat (Bandara SAMS)", rubricGroup: "A" },
  { pageKey: "page4", pageNumber: 4, title: "Rekapitulasi Pelaku Perjalanan", rubricGroup: "B" },
  { pageKey: "page5", pageNumber: 5, title: "ALL INDONESIA / SSHP PPLN", rubricGroup: "B" },
  { pageKey: "page6", pageNumber: 6, title: "Pengawasan Barang (Jenazah & Spesimen)", rubricGroup: "C" },
  { pageKey: "page7", pageNumber: 7, title: "Survey Vektor DBD", rubricGroup: "D" },
  { pageKey: "page8", pageNumber: 8, title: "Survey Vektor Malaria", rubricGroup: "D" },
  { pageKey: "page9", pageNumber: 9, title: "Situasi Global Emerging", rubricGroup: "E" },
  { pageKey: "page10", pageNumber: 10, title: "Emerging Indonesia & Tren ISPA", rubricGroup: "E" },
  { pageKey: "page11", pageNumber: 11, title: "Event-Based Surveilans Kaltim", rubricGroup: "E" },
  { pageKey: "page12", pageNumber: 12, title: "Surveilans SKDR Wilayah Kerja", rubricGroup: "E" },
  { pageKey: "page13", pageNumber: 13, title: "Pengawasan Program MBG", rubricGroup: "E" },
  { pageKey: "page14", pageNumber: 14, title: "Kesimpulan Buletin", rubricGroup: "F" },
  { pageKey: "page15", pageNumber: 15, title: "Rekomendasi Tindak Lanjut", rubricGroup: "F" },
  { pageKey: "page16", pageNumber: 16, title: "Info Kesehatan Pelaku Perjalanan", rubricGroup: "F" },
];

export function getActivePagePhotoDefinitions(data: BulletinData): PagePhotoMeta[] {
  const normD = normalizeRubricD(data.rubricD);
  const preD = PAGE_PHOTO_DEFINITIONS.filter((d) =>
    ["A", "B", "C"].includes(d.rubricGroup)
  );
  const envPages: PagePhotoMeta[] = normD.activeActivities.map((key, idx) => ({
    pageKey: ENV_ACTIVITY_LABELS[key].pageKey,
    pageNumber: 7 + idx,
    title: ENV_ACTIVITY_LABELS[key].short,
    rubricGroup: "D",
  }));
  const postOffset = 7 + envPages.length;
  const postD = PAGE_PHOTO_DEFINITIONS.filter((d) =>
    ["E", "F"].includes(d.rubricGroup)
  ).map((d, idx) => ({
    ...d,
    pageNumber: postOffset + idx,
  }));

  return [...preD, ...envPages, ...postD];
}

export function getPagePhotos(data: BulletinData, pageKey: string): FieldPhoto[] {
  if (pageKey === "page5") {
    return data.rubricB.sshp.photos;
  }
  return data.pagePhotos?.[pageKey] ?? [];
}

export function setPagePhotos(
  data: BulletinData,
  pageKey: string,
  photos: FieldPhoto[]
): BulletinData {
  const limited = photos.slice(0, 3);
  if (pageKey === "page5") {
    return {
      ...data,
      rubricB: {
        ...data.rubricB,
        sshp: {
          ...data.rubricB.sshp,
          photos: limited,
        },
      },
    };
  }
  return {
    ...data,
    pagePhotos: {
      ...(data.pagePhotos ?? {}),
      [pageKey]: limited,
    },
  };
}

async function processPhotoFiles(
  files: File[],
  existing: FieldPhoto[],
  maxPhotos = 3
): Promise<FieldPhoto[]> {
  const remaining = Math.max(0, maxPhotos - existing.length);
  const selected = files.slice(0, remaining);
  const added: FieldPhoto[] = [];

  for (const file of selected) {
    const url = await compressImageToDataUrl(file);
    added.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url,
      caption: file.name.replace(/\.[^.]+$/, ""),
    });
  }

  return [...existing, ...added].slice(0, maxPhotos);
}

/**
 * Interactive A4-embedded documentation photo section.
 * - Shows a compact `.no-print` upload prompt in remaining space when empty (so empty boxes never print).
 * - Renders print-ready photo cards with inline `.no-print` caption editing and delete/add controls when filled.
 */
export function A4PagePhotoSlot({
  pageNumber,
  title,
  photos,
  onChangePhotos,
  imageHeightClass = "h-[135px]",
  maxPhotos = 3,
}: {
  pageNumber: number;
  title: string;
  photos: FieldPhoto[];
  onChangePhotos?: (next: FieldPhoto[]) => void;
  imageHeightClass?: string;
  maxPhotos?: number;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length || !onChangePhotos) return;
    setUploading(true);
    try {
      const next = await processPhotoFiles(files, photos, maxPhotos);
      onChangePhotos(next);
    } finally {
      setUploading(false);
    }
  };

  if (photos.length === 0) {
    if (!onChangePhotos) return null;
    return (
      <div className="no-print border border-dashed border-teal-700/35 rounded-lg bg-teal-50/45 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#008080]/10 text-[#008080] flex items-center justify-center shrink-0">
            <Camera className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#0B2D48] truncate">
              Foto Dokumentasi · Halaman {pageNumber} ({title})
            </div>
            <div className="text-[10px] text-slate-600">
              Ruang kosong halaman dapat diisi 1–{maxPhotos} foto kegiatan (otomatis tersembunyi saat cetak jika kosong).
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#008080] text-white text-[11px] font-semibold hover:bg-[#006666] transition-colors shrink-0 cursor-pointer">
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImagePlus className="w-3.5 h-3.5" />
          )}
          <span>{uploading ? "Memproses..." : "Input Foto Dokumentasi"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>
    );
  }

  const gridClass =
    photos.length === 1
      ? "grid-cols-1 max-w-[420px]"
      : photos.length === 2
      ? "grid-cols-2"
      : "grid-cols-3";

  return (
    <div className="space-y-1.5 pt-0.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] font-display font-bold tracking-wide text-[#006652] uppercase">
          Dokumentasi Kegiatan · {title}
        </div>
        {onChangePhotos && photos.length < maxPhotos && (
          <label className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-[#008080] text-[10px] font-semibold hover:bg-teal-100 cursor-pointer">
            {uploading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <ImagePlus className="w-3 h-3" />
            )}
            <span>Tambah ({photos.length}/{maxPhotos})</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              className="hidden"
              disabled={uploading}
            />
          </label>
        )}
      </div>

      <div className={`grid ${gridClass} gap-2.5`}>
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className="relative border border-slate-200 rounded-lg overflow-hidden bg-white shadow-2xs"
          >
            <img
              src={photo.url}
              alt={photo.caption || `Dokumentasi Halaman ${pageNumber} #${idx + 1}`}
              className={`w-full ${imageHeightClass} object-cover`}
              referrerPolicy="no-referrer"
            />

            {onChangePhotos && (
              <button
                type="button"
                title="Hapus foto"
                onClick={() =>
                  onChangePhotos(photos.filter((p) => p.id !== photo.id))
                }
                className="no-print absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 text-red-600 shadow hover:bg-white cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}

            <div className="px-2 py-1 bg-white border-t border-slate-100">
              {onChangePhotos ? (
                <>
                  <input
                    type="text"
                    value={photo.caption}
                    onChange={(e) => {
                      const next = [...photos];
                      next[idx] = { ...photo, caption: e.target.value };
                      onChangePhotos(next);
                    }}
                    placeholder={`Keterangan foto ${idx + 1}...`}
                    className="no-print w-full text-[9.5px] text-slate-700 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-[#008080]"
                  />
                  <div className="hidden print:block text-[9px] font-medium text-slate-700 truncate">
                    {photo.caption || `Dokumentasi ${title} #${idx + 1}`}
                  </div>
                </>
              ) : (
                <div className="text-[9px] font-medium text-slate-700 truncate">
                  {photo.caption || `Dokumentasi ${title} #${idx + 1}`}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Editor card for uploading documentation photos per A4 page inside Rubric Editors and Preview Photo Menu.
 */
export function PagePhotoEditorCard({
  pageNumber,
  title,
  photos,
  onChangePhotos,
  maxPhotos = 3,
}: {
  pageNumber: number;
  title: string;
  photos: FieldPhoto[];
  onChangePhotos: (next: FieldPhoto[]) => void;
  maxPhotos?: number;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      const next = await processPhotoFiles(files, photos, maxPhotos);
      onChangePhotos(next);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[#0B2D48] text-white font-mono-num text-[11px] font-bold">
            Hal {pageNumber}
          </span>
          <span className="text-xs font-bold text-[#0B2D48]">{title}</span>
          <span className="text-[11px] text-slate-500 font-mono-num">
            ({photos.length}/{maxPhotos})
          </span>
        </div>

        {photos.length < maxPhotos && (
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#008080] hover:bg-teal-50 cursor-pointer">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ImagePlus className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? "Memproses..." : "Unggah Foto"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              className="hidden"
              disabled={uploading}
            />
          </label>
        )}
      </div>

      {photos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="border border-slate-200 rounded-lg overflow-hidden bg-white"
            >
              <div className="aspect-[16/10] relative bg-slate-100">
                <img
                  src={photo.url}
                  alt={photo.caption || `Dokumentasi Hal ${pageNumber}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangePhotos(photos.filter((p) => p.id !== photo.id))
                  }
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 text-red-600 shadow hover:bg-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-1.5">
                <input
                  type="text"
                  value={photo.caption}
                  onChange={(e) => {
                    const next = [...photos];
                    next[idx] = { ...photo, caption: e.target.value };
                    onChangePhotos(next);
                  }}
                  placeholder="Keterangan foto..."
                  className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[11px] text-slate-500">
          Belum ada foto. Unggah 1–{maxPhotos} foto untuk mengisi ruang bawah Halaman {pageNumber}.
        </div>
      )}
    </div>
  );
}

export function RubricPhotoDocumentationSection({
  data,
  onChange,
  rubricGroups,
  heading = "Foto Dokumentasi Halaman (Mengisi Ruang Kosong A4)",
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
  rubricGroups: Array<"A" | "B" | "C" | "D" | "E" | "F">;
  heading?: string;
}) {
  const defs = getActivePagePhotoDefinitions(data).filter((d) =>
    rubricGroups.includes(d.rubricGroup)
  );

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-[#008080]" />
          <h3 className="font-display font-bold text-base text-[#008080]">
            {heading}
          </h3>
        </div>
        <p className="text-xs text-slate-600 mt-0.5">
          Unggah 1–3 foto kegiatan untuk mengisi ruang kosong pada setiap halaman rubrik ini. Halaman tanpa foto akan otomatis bersih saat cetak PDF.
        </p>
      </div>

      <div className="space-y-3">
        {defs.map((def) => (
          <PagePhotoEditorCard
            key={def.pageKey}
            pageNumber={def.pageNumber}
            title={def.title}
            photos={getPagePhotos(data, def.pageKey)}
            onChangePhotos={(next) =>
              onChange(setPagePhotos(data, def.pageKey, next))
            }
          />
        ))}
      </div>
    </section>
  );
}
