import React, { useState } from "react";
import { Upload, Trash2, Plus, RotateCcw, Loader2, UserRound } from "lucide-react";
import { BulletinData, BulletinEditorial } from "../../types/bulletin";
import { normalizeEditorial } from "../../data/defaultBulletin";
import { compressImageToDataUrl } from "../../utils/imageUpload";

export function EditorialEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const editorial = normalizeEditorial(data.editorial);
  const [uploading, setUploading] = useState(false);

  const updateEditorial = (patch: Partial<BulletinEditorial>) => {
    onChange({
      ...data,
      editorial: { ...editorial, ...patch },
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await compressImageToDataUrl(file);
      updateEditorial({ headPhotoDataUrl: url });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B2D48]">
            Selayang Pandang, Susunan Redaksi & Kontributor
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Atur kata sambutan dan foto Kepala Balai Kekarantinaan Kesehatan Kelas I Balikpapan, susunan redaksi, serta daftar kontributor buletin.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0B2D48] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={editorial.enabled !== false}
            onChange={(e) => updateEditorial({ enabled: e.target.checked })}
            className="rounded border-slate-300 text-[#008080] focus:ring-[#008080]"
          />
          Tampilkan di Cetak Buletin
        </label>
      </div>

      {/* Section 1: Selayang Pandang Kepala Balai */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          1. Selayang Pandang Kepala Balai
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Portrait upload column */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              Foto Kepala Balai
            </div>
            <div className="aspect-[3/4] max-w-[220px] mx-auto lg:mx-0 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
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
                <div className="text-center p-4 space-y-2">
                  <div className="w-16 h-16 mx-auto rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center">
                    <UserRound className="w-8 h-8 text-[#008080]/70" />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Belum ada foto Kepala Balai. Unggah pas foto formal berlatar rapi.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] cursor-pointer">
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>
                  {uploading
                    ? "Memproses..."
                    : editorial.headPhotoDataUrl
                    ? "Ganti Foto"
                    : "Unggah Foto"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              {editorial.headPhotoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateEditorial({ headPhotoDataUrl: undefined })}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Hapus
                </button>
              )}
            </div>

            {editorial.headPhotoDataUrl && (
              <div className="max-w-[220px]">
                <div className="text-[11px] font-semibold text-slate-600 mb-1">
                  Penyesuaian Bingkai
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => updateEditorial({ headPhotoFit: "cover" })}
                    className={`py-1 px-2 rounded text-[11px] font-semibold cursor-pointer ${
                      (editorial.headPhotoFit ?? "cover") === "cover"
                        ? "bg-white text-[#0B2D48] shadow-2xs"
                        : "text-slate-600"
                    }`}
                  >
                    Penuh (Crop)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateEditorial({ headPhotoFit: "contain" })}
                    className={`py-1 px-2 rounded text-[11px] font-semibold cursor-pointer ${
                      editorial.headPhotoFit === "contain"
                        ? "bg-white text-[#0B2D48] shadow-2xs"
                        : "text-slate-600"
                    }`}
                  >
                    Utuh (Fit)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Text inputs column */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Halaman
                </label>
                <input
                  type="text"
                  value={editorial.title}
                  onChange={(e) => updateEditorial({ title: e.target.value })}
                  placeholder="Selayang Pandang"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B2D48]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Kepala Balai
                </label>
                <input
                  type="text"
                  value={editorial.headName}
                  onChange={(e) => updateEditorial({ headName: e.target.value })}
                  placeholder="Contoh: dr. Nama Lengkap, M.Kes"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B2D48]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  value={editorial.headTitle}
                  onChange={(e) => updateEditorial({ headTitle: e.target.value })}
                  placeholder="Kepala Balai Kekarantinaan Kesehatan Kelas I Balikpapan"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NIP (Opsional)
                </label>
                <input
                  type="text"
                  value={editorial.headNip ?? ""}
                  onChange={(e) => updateEditorial({ headNip: e.target.value })}
                  placeholder="19XXXXXXXXXXXXXX"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Isi Selayang Pandang / Sambutan
              </label>
              <textarea
                rows={7}
                value={editorial.greetingMessage}
                onChange={(e) => updateEditorial({ greetingMessage: e.target.value })}
                placeholder="Tuliskan sambutan atau selayang pandang edisi minggu ini..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Gunakan tombol Enter dua kali untuk membuat paragraf baru.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kutipan / Motto Penutup (Opsional)
              </label>
              <input
                type="text"
                value={editorial.closingQuote ?? ""}
                onChange={(e) => updateEditorial({ closingQuote: e.target.value })}
                placeholder="KUBANGUN, KUJAGA, KUBELA — ..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs italic"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Susunan Redaksi */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              2. Susunan Redaksi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Nama dan posisi dapat diubah, ditambah, maupun dihapus sesuai struktur tim redaksi terbaru.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateEditorial({
                editorialBoard: [
                  ...editorial.editorialBoard,
                  { position: "", name: "" },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Posisi Redaksi
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0B2D48] text-white">
              <tr>
                <th className="text-center px-2 py-2 font-semibold w-10">No</th>
                <th className="text-left px-3 py-2 font-semibold w-[36%]">Posisi</th>
                <th className="text-left px-3 py-2 font-semibold">
                  Diisi oleh (Nama / Jabatan)
                </th>
                <th className="text-center px-2 py-2 font-semibold w-10" aria-label="Hapus"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {editorial.editorialBoard.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                    Belum ada susunan redaksi. Klik{" "}
                    <span className="font-semibold text-[#008080]">Tambah Posisi Redaksi</span>{" "}
                    untuk mengisi.
                  </td>
                </tr>
              ) : (
                editorial.editorialBoard.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="px-2 py-2 text-center font-mono-num text-slate-500 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.position}
                        placeholder="mis. Penanggung Jawab"
                        onChange={(e) => {
                          const next = [...editorial.editorialBoard];
                          next[idx] = { ...row, position: e.target.value };
                          updateEditorial({ editorialBoard: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-[#0B2D48]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.name}
                        placeholder="mis. dr. Nama Lengkap / Kepala BKK"
                        onChange={(e) => {
                          const next = [...editorial.editorialBoard];
                          next[idx] = { ...row, name: e.target.value };
                          updateEditorial({ editorialBoard: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-800"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        title="Hapus baris redaksi"
                        onClick={() =>
                          updateEditorial({
                            editorialBoard: editorial.editorialBoard.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Kontributor */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              3. Daftar Kontributor
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambahkan nama-nama kontributor atau unit kerja penyedia data dan laporan buletin.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateEditorial({
                contributors: [
                  ...editorial.contributors,
                  { name: "", role: "" },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#008080] text-[#008080] text-xs font-semibold hover:bg-teal-50 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Kontributor
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#006652] text-white">
              <tr>
                <th className="text-center px-2 py-2 font-semibold w-10">No</th>
                <th className="text-left px-3 py-2 font-semibold w-[50%]">
                  Nama Kontributor / Tim
                </th>
                <th className="text-left px-3 py-2 font-semibold">
                  Jabatan / Unit / Wilayah Kerja
                </th>
                <th className="text-center px-2 py-2 font-semibold w-10" aria-label="Hapus"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {editorial.contributors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                    Belum ada daftar kontributor. Klik{" "}
                    <span className="font-semibold text-[#008080]">Tambah Kontributor</span>{" "}
                    untuk menambahkan nama.
                  </td>
                </tr>
              ) : (
                editorial.contributors.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="px-2 py-2 text-center font-mono-num text-slate-500 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.name}
                        placeholder="Nama kontributor atau tim kerja..."
                        onChange={(e) => {
                          const next = [...editorial.contributors];
                          next[idx] = { ...row, name: e.target.value };
                          updateEditorial({ contributors: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-[#0B2D48]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.role}
                        placeholder="Jabatan / Unit / Wilker..."
                        onChange={(e) => {
                          const next = [...editorial.contributors];
                          next[idx] = { ...row, role: e.target.value };
                          updateEditorial({ contributors: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-700"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        title="Hapus kontributor"
                        onClick={() =>
                          updateEditorial({
                            contributors: editorial.contributors.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
