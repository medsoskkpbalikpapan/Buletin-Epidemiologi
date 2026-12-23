import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { BulletinData, MigrasiMalariaRow, SkdrUnitMatrix } from "../../types/bulletin";
import {
  normalizeMigrasiMalaria,
  normalizeSkdrWilker,
  SKDR_REGION_ORDER,
  SkdrRegionKey,
} from "../../data/defaultBulletin";
import { parseIndonesianNumber } from "../../utils/csvPaste";
import { SkdrClusteredBarChart } from "../BulletinCharts";
import { NarrationBox, ExcelPasteModalButton } from "../EditorHelpers";
import { RubricPhotoDocumentationSection } from "../PageDocumentationPhotos";

export function RubricEEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const { rubricE } = data;
  const migrasiMalaria = normalizeMigrasiMalaria(rubricE);
  const weekLabel = `Minggu ${data.meta.weekNumber}`;
  const dateRange = data.meta.dateRange;

  const updateE = (patch: Partial<typeof rubricE>) =>
    onChange({ ...data, rubricE: { ...rubricE, ...patch } });

  const updateMalaria = (patch: Partial<typeof migrasiMalaria>) =>
    updateE({
      migrasiMalaria: { ...migrasiMalaria, ...patch },
    });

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

  const skdrWilker = normalizeSkdrWilker(rubricE.skdrWilker);

  const updateSkdrRegion = (key: SkdrRegionKey, nextMatrix: SkdrUnitMatrix) => {
    updateE({
      skdrWilker: { ...skdrWilker, [key]: nextMatrix },
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          E. Situasi Penyakit & Kewaspadaan Dini (SKDR)
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Kelola situasi emerging global dan nasional, kegiatan surveilans aktif migrasi malaria, EBS Kaltim, matriks SKDR 4 wilayah kerja, dan pengawasan MBG.
        </p>
      </div>

      {/* E1: Situasi Global */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            E.1 Situasi Global Penyakit Infeksi Emerging
          </h3>
          <button
            type="button"
            onClick={() =>
              updateE({
                globalEmerging: [
                  ...rubricE.globalEmerging,
                  { country: "Negara Baru", diseases: ["Covid-19"] },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Negara
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {rubricE.globalEmerging.map((item, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50/40">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.country}
                  onChange={(e) => {
                    const next = [...rubricE.globalEmerging];
                    next[idx] = { ...item, country: e.target.value };
                    updateE({ globalEmerging: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#0B2D48]"
                  placeholder="Nama Negara"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateE({
                      globalEmerging: rubricE.globalEmerging.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={item.diseases.join(", ")}
                onChange={(e) => {
                  const next = [...rubricE.globalEmerging];
                  next[idx] = {
                    ...item,
                    diseases: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  updateE({ globalEmerging: next });
                }}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                placeholder="Pisahkan penyakit dengan koma"
              />
            </div>
          ))}
        </div>

        <NarrationBox
          label="Narasi Situasi Penyakit Emerging Global"
          value={rubricE.narrationGlobal}
          onChange={(narrationGlobal) => updateE({ narrationGlobal })}
          sectionTitle="Situasi Global Penyakit Infeksi Emerging"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={rubricE.globalEmerging}
          rows={2}
        />
      </section>

      {/* E2: Situasi Penyakit Emerging di Indonesia */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              E.2 Situasi Penyakit Emerging di Indonesia
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Nama penyakit bebas diubah, ditambah, atau dihapus sesuai kondisi epidemiologi terbaru.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExcelPasteModalButton
              title="Tempel Tabel Penyakit Emerging Indonesia"
              hint="Tempel baris dari Excel: Penyakit, Suspek, Wilayah Suspek, Konfirmasi, Wilayah Konfirmasi. (Jumlah baris bebas sesuai kebutuhan.)"
              onApplyRows={(grid) => {
                const next = grid
                  .filter((g) => g.some((cell) => String(cell ?? "").trim() !== ""))
                  .map((g, idx) => {
                    const existing = rubricE.indonesiaEmerging[idx];
                    const offset = g.length >= 5 ? 1 : 0;
                    return {
                      disease: offset
                        ? (g[0] ?? "").trim() || existing?.disease || `Penyakit ${idx + 1}`
                        : existing?.disease || `Penyakit ${idx + 1}`,
                      suspek: parseIndonesianNumber(g[offset]),
                      wilayahSuspek: g[offset + 1] ?? existing?.wilayahSuspek ?? "-",
                      konfirmasi: parseIndonesianNumber(g[offset + 2]),
                      wilayahKonfirmasi:
                        g[offset + 3] ?? existing?.wilayahKonfirmasi ?? "-",
                    };
                  });
                if (next.length > 0) {
                  updateE({ indonesiaEmerging: next });
                }
              }}
            />
            <button
              type="button"
              onClick={() =>
                updateE({
                  indonesiaEmerging: [
                    ...rubricE.indonesiaEmerging,
                    {
                      disease: "",
                      suspek: 0,
                      wilayahSuspek: "-",
                      konfirmasi: 0,
                      wilayahKonfirmasi: "-",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#008080] text-[#008080] text-xs font-semibold hover:bg-teal-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Penyakit
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#006652] text-white">
              <tr>
                <th className="text-center px-2 py-2 font-semibold w-10">No</th>
                <th className="text-left px-3 py-2 font-semibold min-w-[165px]">Penyakit</th>
                <th className="text-right px-2 py-2 font-semibold w-24">+Suspek</th>
                <th className="text-left px-3 py-2 font-semibold min-w-[180px]">Wilayah Suspek</th>
                <th className="text-right px-2 py-2 font-semibold w-24">+Konfirmasi</th>
                <th className="text-left px-3 py-2 font-semibold min-w-[180px]">Wilayah Konfirmasi</th>
                <th className="text-center px-2 py-2 font-semibold w-10" aria-label="Hapus"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rubricE.indonesiaEmerging.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                    Belum ada daftar penyakit. Klik <span className="font-semibold text-[#008080]">Tambah Penyakit</span> untuk mulai mengisi sesuai situasi terbaru.
                  </td>
                </tr>
              ) : (
                rubricE.indonesiaEmerging.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="px-2 py-1.5 text-center font-mono-num text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.disease}
                        placeholder="Nama penyakit terbaru..."
                        onChange={(e) => {
                          const next = [...rubricE.indonesiaEmerging];
                          next[idx] = { ...row, disease: e.target.value };
                          updateE({ indonesiaEmerging: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold text-[#0B2D48]"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={row.suspek}
                        onChange={(e) => {
                          const next = [...rubricE.indonesiaEmerging];
                          next[idx] = { ...row, suspek: Number(e.target.value) || 0 };
                          updateE({ indonesiaEmerging: next });
                        }}
                        className="w-16 text-right rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.wilayahSuspek}
                        placeholder="-"
                        onChange={(e) => {
                          const next = [...rubricE.indonesiaEmerging];
                          next[idx] = { ...row, wilayahSuspek: e.target.value };
                          updateE({ indonesiaEmerging: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={row.konfirmasi}
                        onChange={(e) => {
                          const next = [...rubricE.indonesiaEmerging];
                          next[idx] = { ...row, konfirmasi: Number(e.target.value) || 0 };
                          updateE({ indonesiaEmerging: next });
                        }}
                        className="w-16 text-right rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.wilayahKonfirmasi}
                        placeholder="-"
                        onChange={(e) => {
                          const next = [...rubricE.indonesiaEmerging];
                          next[idx] = { ...row, wilayahKonfirmasi: e.target.value };
                          updateE({ indonesiaEmerging: next });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        title="Hapus baris penyakit"
                        onClick={() =>
                          updateE({
                            indonesiaEmerging: rubricE.indonesiaEmerging.filter(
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

        <NarrationBox
          label="Narasi Penyakit Emerging Indonesia"
          value={rubricE.narrationIndonesia}
          onChange={(narrationIndonesia) => updateE({ narrationIndonesia })}
          sectionTitle="Situasi Penyakit Infeksi Emerging di Indonesia"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={rubricE.indonesiaEmerging}
          rows={2}
        />
      </section>

      {/* E3: Kegiatan Surveilans Aktif Migrasi Malaria */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              E.3 Kegiatan Surveilans Aktif Migrasi Malaria
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Catat pelaksanaan pemeriksaan RDT / mikroskopis malaria bagi sasaran pelaku perjalanan atau pekerja migran.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExcelPasteModalButton
              title="Tempel Tabel Surveilans Aktif Migrasi Malaria"
              hint="Tempel baris dari Excel: Tanggal Kegiatan, Lokasi Kegiatan, Sasaran, Jumlah Diperiksa, Positif, Negatif."
              onApplyRows={(grid) => {
                const nextRows: MigrasiMalariaRow[] = grid
                  .filter((g) => g.some((cell) => String(cell ?? "").trim() !== ""))
                  .map((g) => {
                    const hasNo =
                      g.length >= 7 && /^\d+$/.test((g[0] ?? "").trim());
                    const o = hasNo ? 1 : 0;
                    const jumlah = parseIndonesianNumber(g[o + 3]);
                    const pos = parseIndonesianNumber(g[o + 4]);
                    const neg =
                      g[o + 5] !== undefined && g[o + 5] !== ""
                        ? parseIndonesianNumber(g[o + 5])
                        : Math.max(0, jumlah - pos);
                    return {
                      tanggal: (g[o] ?? "").trim(),
                      lokasi: (g[o + 1] ?? "").trim(),
                      sasaran: (g[o + 2] ?? "").trim(),
                      jumlahDiperiksa: jumlah,
                      positif: pos,
                      negatif: neg,
                    };
                  });
                if (nextRows.length > 0) {
                  updateMalaria({ rows: nextRows });
                }
              }}
            />
            <button
              type="button"
              onClick={() =>
                updateMalaria({
                  rows: [
                    ...migrasiMalaria.rows,
                    {
                      tanggal: "",
                      lokasi: "",
                      sasaran: "",
                      jumlahDiperiksa: 0,
                      positif: 0,
                      negatif: 0,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Kegiatan
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">Total Kegiatan</div>
            <div className="font-mono-num font-extrabold text-lg text-[#0B2D48]">
              {migrasiMalaria.rows.length}
            </div>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-[#006652]">Jumlah Diperiksa</div>
            <div className="font-mono-num font-extrabold text-lg text-[#006652]">
              {totalMalariaDiperiksa}
            </div>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50/70 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-red-700">Hasil Positif</div>
            <div className="font-mono-num font-extrabold text-lg text-red-700">
              {totalMalariaPositif}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-emerald-700">Hasil Negatif</div>
            <div className="font-mono-num font-extrabold text-lg text-emerald-700">
              {totalMalariaNegatif}
            </div>
          </div>
        </div>

        {/* Editable Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0B2D48] text-white">
              <tr>
                <th rowSpan={2} className="text-center px-2 py-2 font-semibold w-10 border-r border-white/15">
                  No
                </th>
                <th rowSpan={2} className="text-left px-3 py-2 font-semibold min-w-[140px] border-r border-white/15">
                  Tanggal Kegiatan
                </th>
                <th rowSpan={2} className="text-left px-3 py-2 font-semibold min-w-[180px] border-r border-white/15">
                  Lokasi Kegiatan
                </th>
                <th rowSpan={2} className="text-left px-3 py-2 font-semibold min-w-[180px] border-r border-white/15">
                  Sasaran
                </th>
                <th rowSpan={2} className="text-center px-2 py-2 font-semibold w-28 border-r border-white/15">
                  Jumlah yang Diperiksa
                </th>
                <th colSpan={2} className="text-center px-2 py-1 font-semibold border-b border-white/20">
                  Hasil
                </th>
                <th rowSpan={2} className="text-center px-2 py-2 font-semibold w-10 border-l border-white/15" aria-label="Hapus"></th>
              </tr>
              <tr className="bg-[#0E3A5C]">
                <th className="text-center px-2 py-1 font-semibold w-20 text-rose-200 border-r border-white/15">
                  Positif
                </th>
                <th className="text-center px-2 py-1 font-semibold w-20 text-emerald-200">
                  Negatif
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {migrasiMalaria.rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                    Belum ada kegiatan surveilans aktif migrasi malaria. Klik <span className="font-semibold text-[#008080]">Tambah Kegiatan</span> untuk menambah baris.
                  </td>
                </tr>
              ) : (
                migrasiMalaria.rows.map((row, idx) => {
                  const isOverflow =
                    row.positif + row.negatif > row.jumlahDiperiksa &&
                    row.jumlahDiperiksa > 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/60 align-top">
                      <td className="px-2 py-2 text-center font-mono-num text-slate-500 font-semibold">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={row.tanggal}
                          placeholder="mis. 27 Okt 2026"
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = { ...row, tanggal: e.target.value };
                            updateMalaria({ rows: next });
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={row.lokasi}
                          placeholder="mis. Pelabuhan Semayang"
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = { ...row, lokasi: e.target.value };
                            updateMalaria({ rows: next });
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={row.sasaran}
                          placeholder="mis. Pekerja migran / penumpang"
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = { ...row, sasaran: e.target.value };
                            updateMalaria({ rows: next });
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.jumlahDiperiksa}
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = {
                              ...row,
                              jumlahDiperiksa: Number(e.target.value) || 0,
                            };
                            updateMalaria({ rows: next });
                          }}
                          className={`w-full text-center rounded border px-2 py-1.5 font-mono-num font-bold bg-white ${
                            isOverflow ? "border-amber-500 text-amber-700" : "border-slate-300 text-[#0B2D48]"
                          }`}
                        />
                        {isOverflow && (
                          <div className="text-[9px] text-amber-700 text-center mt-0.5 leading-tight">
                            &lt; Pos + Neg
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.positif}
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = {
                              ...row,
                              positif: Number(e.target.value) || 0,
                            };
                            updateMalaria({ rows: next });
                          }}
                          className="w-full text-center rounded border border-rose-300 bg-rose-50/40 px-2 py-1.5 font-mono-num font-bold text-rose-700"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.negatif}
                          onChange={(e) => {
                            const next = [...migrasiMalaria.rows];
                            next[idx] = {
                              ...row,
                              negatif: Number(e.target.value) || 0,
                            };
                            updateMalaria({ rows: next });
                          }}
                          className="w-full text-center rounded border border-emerald-300 bg-emerald-50/40 px-2 py-1.5 font-mono-num font-bold text-emerald-700"
                        />
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          title="Hapus kegiatan"
                          onClick={() =>
                            updateMalaria({
                              rows: migrasiMalaria.rows.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <NarrationBox
          label="Narasi Kegiatan Surveilans Aktif Migrasi Malaria"
          value={migrasiMalaria.narration}
          onChange={(narration) => updateMalaria({ narration })}
          sectionTitle="Kegiatan Surveilans Aktif Migrasi Malaria"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={{
            totalKegiatan: migrasiMalaria.rows.length,
            totalDiperiksa: totalMalariaDiperiksa,
            totalPositif: totalMalariaPositif,
            totalNegatif: totalMalariaNegatif,
            kegiatan: migrasiMalaria.rows,
          }}
          rows={2}
        />
      </section>

      {/* E4: Event-Based Surveilans (EBS) Kaltim */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            E.4 Event-Based Surveilans (EBS) Kalimantan Timur
          </h3>
          <input
            type="text"
            value={rubricE.ebsKaltim.reportWeekLabel}
            onChange={(e) =>
              updateE({
                ebsKaltim: { ...rubricE.ebsKaltim, reportWeekLabel: e.target.value },
              })
            }
            className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rubricE.ebsKaltim.regions.map((item, idx) => (
            <div key={item.region} className="flex items-center gap-3 border border-slate-200 rounded-lg p-2.5 bg-slate-50/40">
              <div className="w-36 shrink-0 text-xs font-bold text-[#0B2D48]">
                {item.region}
              </div>
              <input
                type="text"
                value={item.diseases}
                onChange={(e) => {
                  const next = [...rubricE.ebsKaltim.regions];
                  next[idx] = { ...item, diseases: e.target.value };
                  updateE({ ebsKaltim: { ...rubricE.ebsKaltim, regions: next } });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>

        <NarrationBox
          label="Narasi EBS Kalimantan Timur"
          value={rubricE.ebsKaltim.narration}
          onChange={(narration) =>
            updateE({ ebsKaltim: { ...rubricE.ebsKaltim, narration } })
          }
          sectionTitle="Data Event-Based Surveilans (EBS) di Kalimantan Timur"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={rubricE.ebsKaltim.regions}
          rows={2}
        />
      </section>

      {/* E5: Surveilans Penyakit Potensial KLB di Wilayah Kerja (4 Wilayah) */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            E.5 Surveilans Penyakit Potensial KLB di Wilayah Kerja (SKDR)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Input angka manual, ubah nama penyakit maupun unit pelapor, serta tambah atau hapus baris penyakit sesuai laporan mingguan SKDR di 4 wilayah kerja.
          </p>
        </div>

        {SKDR_REGION_ORDER.map((key) => {
          const matrix = skdrWilker[key];
          return (
            <div
              key={key}
              className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-[200px]">
                  <div className="font-display font-bold text-sm text-[#0B2D48]">
                    {matrix.regionTitle}
                  </div>
                  <div className="text-xs text-slate-600">{matrix.subtitle}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ExcelPasteModalButton
                    title={`Tempel Matriks SKDR — ${matrix.regionTitle}`}
                    hint={`Tempel baris dari Excel: [Opsional Nama Penyakit], diikuti ${matrix.units.length} kolom angka (${matrix.units.join(", ")}). Jumlah baris bebas.`}
                    onApplyRows={(grid) => {
                      const nextRows = grid
                        .filter((g) => g.some((cell) => String(cell ?? "").trim() !== ""))
                        .map((g, rIdx) => {
                          const existing = matrix.rows[rIdx];
                          const offset = g.length > matrix.units.length ? 1 : 0;
                          return {
                            disease: offset
                              ? (g[0] ?? "").trim() || existing?.disease || `Penyakit ${rIdx + 1}`
                              : existing?.disease || `Penyakit ${rIdx + 1}`,
                            counts: matrix.units.map((_, uIdx) =>
                              parseIndonesianNumber(g[offset + uIdx])
                            ),
                          };
                        });
                      if (nextRows.length > 0) {
                        updateSkdrRegion(key, { ...matrix, rows: nextRows });
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextUnits = [...matrix.units, `Unit ${matrix.units.length + 1}`];
                      const nextRows = matrix.rows.map((r) => ({
                        ...r,
                        counts: [...r.counts, 0],
                      }));
                      updateSkdrRegion(key, {
                        ...matrix,
                        units: nextUnits,
                        rows: nextRows,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Unit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSkdrRegion(key, {
                        ...matrix,
                        rows: [
                          ...matrix.rows,
                          {
                            disease: "",
                            counts: matrix.units.map(() => 0),
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#008080] text-[#008080] text-xs font-semibold hover:bg-teal-50 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Penyakit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-7 overflow-x-auto border border-slate-200 rounded-lg bg-white">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="text-left px-2.5 py-2 font-semibold min-w-[140px]">
                          Penyakit
                        </th>
                        {matrix.units.map((u, uIdx) => (
                          <th key={uIdx} className="px-1.5 py-1.5 font-semibold min-w-[96px]">
                            <div className="flex items-center gap-1 justify-end">
                              <input
                                type="text"
                                value={u}
                                title="Ubah nama unit pelapor"
                                onChange={(e) => {
                                  const nextUnits = [...matrix.units];
                                  nextUnits[uIdx] = e.target.value;
                                  updateSkdrRegion(key, {
                                    ...matrix,
                                    units: nextUnits,
                                    subtitle: nextUnits.filter(Boolean).join(", "),
                                  });
                                }}
                                className="w-full text-right text-[11px] font-semibold text-slate-700 bg-transparent hover:bg-white focus:bg-white border border-transparent focus:border-slate-300 rounded px-1 py-0.5 outline-none"
                              />
                              {matrix.units.length > 1 && (
                                <button
                                  type="button"
                                  title="Hapus unit pelapor"
                                  onClick={() => {
                                    const nextUnits = matrix.units.filter((_, i) => i !== uIdx);
                                    const nextRows = matrix.rows.map((r) => ({
                                      ...r,
                                      counts: r.counts.filter((_, i) => i !== uIdx),
                                    }));
                                    updateSkdrRegion(key, {
                                      ...matrix,
                                      units: nextUnits,
                                      subtitle: nextUnits.filter(Boolean).join(", "),
                                      rows: nextRows,
                                    });
                                  }}
                                  className="text-slate-300 hover:text-red-500 shrink-0 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </th>
                        ))}
                        <th className="w-9 px-1 py-2" aria-label="Hapus penyakit"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {matrix.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={matrix.units.length + 2}
                            className="px-4 py-5 text-center text-slate-500"
                          >
                            Belum ada penyakit. Klik{" "}
                            <span className="font-semibold text-[#008080]">Tambah Penyakit</span>{" "}
                            untuk menambahkan baris baru.
                          </td>
                        </tr>
                      ) : (
                        matrix.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/60">
                            <td className="px-2 py-1.5">
                              <input
                                type="text"
                                value={row.disease}
                                placeholder="Nama penyakit..."
                                onChange={(e) => {
                                  const nextRows = [...matrix.rows];
                                  nextRows[rIdx] = { ...row, disease: e.target.value };
                                  updateSkdrRegion(key, { ...matrix, rows: nextRows });
                                }}
                                className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-medium text-slate-800"
                              />
                            </td>
                            {matrix.units.map((u, uIdx) => (
                              <td key={uIdx} className="px-1.5 py-1.5 text-right">
                                <input
                                  type="number"
                                  min={0}
                                  value={row.counts[uIdx] ?? 0}
                                  onChange={(e) => {
                                    const nextRows = [...matrix.rows];
                                    const nextCounts = matrix.units.map(
                                      (_, ci) => row.counts[ci] ?? 0
                                    );
                                    nextCounts[uIdx] = Number(e.target.value) || 0;
                                    nextRows[rIdx] = { ...row, counts: nextCounts };
                                    updateSkdrRegion(key, { ...matrix, rows: nextRows });
                                  }}
                                  className="w-16 text-right rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                                />
                              </td>
                            ))}
                            <td className="px-1 py-1.5 text-center">
                              <button
                                type="button"
                                title="Hapus baris penyakit"
                                onClick={() =>
                                  updateSkdrRegion(key, {
                                    ...matrix,
                                    rows: matrix.rows.filter((_, i) => i !== rIdx),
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

                <div className="xl:col-span-5 border border-slate-200 rounded-lg p-3 bg-white">
                  <SkdrClusteredBarChart
                    matrix={matrix}
                    weekNumber={data.meta.weekNumber}
                    dateRange={dateRange}
                    height={195}
                  />
                </div>
              </div>

              <NarrationBox
                label={`Narasi SKDR — ${matrix.regionTitle}`}
                value={matrix.narration}
                onChange={(narration) => updateSkdrRegion(key, { ...matrix, narration })}
                sectionTitle={`Surveilans Penyakit Potensial KLB (SKDR) — ${matrix.regionTitle}`}
                weekLabel={weekLabel}
                dateRange={dateRange}
                dataSummary={{ units: matrix.units, rows: matrix.rows }}
                rows={2}
              />
            </div>
          );
        })}
      </section>

      {/* E6: Pengawasan Program MBG */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          E.6 Pengawasan Program Makan Bergizi Gratis (MBG)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kasus Keracunan Pangan
            </label>
            <input
              type="number"
              min={0}
              value={rubricE.mbg.kasusKeracunan}
              onChange={(e) =>
                updateE({
                  mbg: { ...rubricE.mbg, kasusKeracunan: Number(e.target.value) || 0 },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-mono-num font-bold text-[#0B2D48]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sembuh / Pulang Setelah Penanganan
            </label>
            <input
              type="number"
              min={0}
              value={rubricE.mbg.sembuhPulang}
              onChange={(e) =>
                updateE({
                  mbg: { ...rubricE.mbg, sembuhPulang: Number(e.target.value) || 0 },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-mono-num font-bold text-[#008080]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Wilayah Sekolah yang Diawasi (Pisahkan Koma)
            </label>
            <input
              type="text"
              value={rubricE.mbg.wilayahSekolah.join(", ")}
              onChange={(e) =>
                updateE({
                  mbg: {
                    ...rubricE.mbg,
                    wilayahSekolah: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <NarrationBox
          label="Narasi Pengawasan Program MBG"
          value={rubricE.mbg.narration}
          onChange={(narration) => updateE({ mbg: { ...rubricE.mbg, narration } })}
          sectionTitle="Pengawasan Program Pemenuhan Gizi (MBG)"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={rubricE.mbg}
          rows={2}
        />
      </section>

      <RubricPhotoDocumentationSection
        data={data}
        onChange={onChange}
        rubricGroups={["E"]}
        heading="E.7 Foto Dokumentasi Situasi Penyakit & SKDR (Hal. 9 – 13)"
      />
    </div>
  );
}
