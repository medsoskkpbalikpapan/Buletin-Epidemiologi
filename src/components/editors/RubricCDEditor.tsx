import React from "react";
import { ArrowRight, CheckSquare, Square, Bug, ShieldCheck } from "lucide-react";
import { BulletinData, EnvActivityKey } from "../../types/bulletin";
import {
  ENV_ACTIVITY_ORDER,
  ENV_ACTIVITY_LABELS,
  normalizeRubricD,
} from "../../data/defaultBulletin";
import { parseIndonesianNumber } from "../../utils/csvPaste";
import { SingleLineChart } from "../BulletinCharts";
import { NarrationBox, ExcelPasteModalButton } from "../EditorHelpers";
import { RubricPhotoDocumentationSection } from "../PageDocumentationPhotos";

export function RubricCDEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const { rubricC } = data;
  const rubricD = normalizeRubricD(data.rubricD);
  const weekLabel = `Minggu ${data.meta.weekNumber}`;
  const dateRange = data.meta.dateRange;

  const activeSet = new Set<EnvActivityKey>(rubricD.activeActivities);

  const toggleActivity = (key: EnvActivityKey) => {
    const nextRaw = activeSet.has(key)
      ? rubricD.activeActivities.filter((k) => k !== key)
      : ENV_ACTIVITY_ORDER.filter((k) => k === key || activeSet.has(k));
    onChange({
      ...data,
      rubricD: { ...rubricD, activeActivities: nextRaw },
    });
  };

  const setPresetActivities = (nextList: EnvActivityKey[]) => {
    onChange({
      ...data,
      rubricD: { ...rubricD, activeActivities: nextList },
    });
  };

  const activeNarrationSummary = rubricD.activeActivities.reduce<Record<string, unknown>>(
    (acc, key) => {
      acc[key] = rubricD[key];
      return acc;
    },
    {}
  );

  const activeTitlesLabel =
    rubricD.activeActivities.length > 0
      ? rubricD.activeActivities.map((k) => ENV_ACTIVITY_LABELS[k].short).join(", ")
      : "Tidak ada kegiatan lapangan minggu ini";

  return (
    <div className="space-y-10">
      {/* RUBRIK C */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="font-display text-xl font-bold text-[#0B2D48]">
            C. Pengawasan Faktor Risiko Pada Barang
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Input layanan izin angkut jenazah (tren 7 hari) dan permohonan pengiriman spesimen biologi.
          </p>
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              C.1 Pengawasan Izin Angkut Jenazah
            </h3>
            <button
              type="button"
              onClick={() => {
                const totalServices = rubricC.corpsePermit.dailyTrend.reduce(
                  (sum, r) => sum + r.count,
                  0
                );
                onChange({
                  ...data,
                  rubricC: {
                    ...rubricC,
                    corpsePermit: { ...rubricC.corpsePermit, totalServices },
                  },
                });
              }}
              className="text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
            >
              Hitung Total dari Tren Harian
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Total Layanan Jenazah
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rubricC.corpsePermit.totalServices}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        rubricC: {
                          ...rubricC,
                          corpsePermit: {
                            ...rubricC.corpsePermit,
                            totalServices: Number(e.target.value) || 0,
                          },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-mono-num font-bold text-[#008080]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan Penyebab Kematian
                  </label>
                  <input
                    type="text"
                    value={rubricC.corpsePermit.causeNote}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        rubricC: {
                          ...rubricC,
                          corpsePermit: {
                            ...rubricC.corpsePermit,
                            causeNote: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proses Pengawasan
                </label>
                <textarea
                  rows={2}
                  value={rubricC.corpsePermit.processNote}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubricC: {
                        ...rubricC,
                        corpsePermit: {
                          ...rubricC.corpsePermit,
                          processNote: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Tren Harian Layanan Jenazah (7 Hari)
                  </span>
                  <ExcelPasteModalButton
                    title="Tempel Tren Harian Layanan Jenazah"
                    hint="Tempel 7 baris angka (atau Tanggal + Jumlah)."
                    onApplyRows={(grid) => {
                      const next = rubricC.corpsePermit.dailyTrend.map((row, idx) => {
                        const g = grid[idx];
                        if (!g) return row;
                        return {
                          day: g.length >= 2 ? g[0] || row.day : row.day,
                          count: parseIndonesianNumber(g.length >= 2 ? g[1] : g[0]),
                        };
                      });
                      onChange({
                        ...data,
                        rubricC: {
                          ...rubricC,
                          corpsePermit: { ...rubricC.corpsePermit, dailyTrend: next },
                        },
                      });
                    }}
                  />
                </div>
                <div className="grid grid-cols-7 gap-2 border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  {rubricC.corpsePermit.dailyTrend.map((row, idx) => (
                    <div key={idx} className="space-y-1 text-center">
                      <div className="text-[11px] font-mono-num font-semibold text-slate-600">
                        {row.day}
                      </div>
                      <input
                        type="number"
                        min={0}
                        value={row.count}
                        onChange={(e) => {
                          const next = [...rubricC.corpsePermit.dailyTrend];
                          next[idx] = { ...row, count: Number(e.target.value) || 0 };
                          onChange({
                            ...data,
                            rubricC: {
                              ...rubricC,
                              corpsePermit: { ...rubricC.corpsePermit, dailyTrend: next },
                            },
                          });
                        }}
                        className="w-full text-center rounded border border-slate-300 bg-white px-1 py-1.5 text-xs font-mono-num"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3 bg-white">
              <SingleLineChart
                data={rubricC.corpsePermit.dailyTrend}
                title={`Distribusi Pengiriman Jenazah di BKK Kelas I Balikpapan (${weekLabel})`}
                seriesName="Jumlah Layanan"
                color="#DC2626"
              />
            </div>
          </div>

          {/* C2: Pengiriman Spesimen Biologi */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h3 className="font-display font-bold text-base text-[#008080]">
              C.2 Pengawasan Pengiriman Spesimen Biologi
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Permohonan
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricC.specimen.totalRequests}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubricC: {
                        ...rubricC,
                        specimen: {
                          ...rubricC.specimen,
                          totalRequests: Number(e.target.value) || 0,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-mono-num font-bold text-[#0B2D48]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sampel Penyakit Menular
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricC.specimen.infectiousSamples}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubricC: {
                        ...rubricC,
                        specimen: {
                          ...rubricC.specimen,
                          infectiousSamples: Number(e.target.value) || 0,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-mono-num font-bold text-[#008080]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Asal Fasilitas Kesehatan
                </label>
                <input
                  type="text"
                  value={rubricC.specimen.originNote}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubricC: {
                        ...rubricC,
                        specimen: { ...rubricC.specimen, originNote: e.target.value },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <NarrationBox
              label="Narasi Pengawasan Barang (Jenazah & Spesimen)"
              value={rubricC.narration}
              onChange={(narration) =>
                onChange({ ...data, rubricC: { ...rubricC, narration } })
              }
              sectionTitle="Pengawasan Faktor Risiko Pada Barang (Izin Angkut Jenazah & Spesimen Biologi)"
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={{
                corpsePermit: rubricC.corpsePermit,
                specimen: rubricC.specimen,
              }}
            />
          </div>
        </section>
      </div>

      {/* RUBRIK D */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="font-display text-xl font-bold text-[#0B2D48]">
            D. Pengawasan Faktor Risiko Pada Lingkungan
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Pilih jenis pengawasan vektor yang dilaksanakan pada minggu ini (Nyamuk DBD, Nyamuk Malaria, Lalat, Kecoa, dan/atau Tikus & Pinjal). Hanya kegiatan yang dicentang yang ditampilkan di buletin.
          </p>
        </div>

        {/* Selector Kegiatan Lingkungan */}
        <section className="bg-white border border-teal-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Bug className="w-4 h-4 text-[#008080]" />
              <div>
                <h3 className="font-display font-bold text-sm text-[#0B2D48]">
                  Pilih Kegiatan Lingkungan yang Ditampilkan di Buletin ({rubricD.activeActivities.length}/5 Aktif)
                </h3>
                <p className="text-xs text-slate-500">
                  Klik kartu untuk mengaktifkan atau menyembunyikan kegiatan yang tidak dilaksanakan minggu ini.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPresetActivities([...ENV_ACTIVITY_ORDER])}
                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-[#0B2D48] hover:bg-slate-50 cursor-pointer"
              >
                Pilih Semua (5)
              </button>
              <button
                type="button"
                onClick={() => setPresetActivities(["dbd", "malaria"])}
                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-[#008080] hover:bg-teal-50 cursor-pointer"
              >
                Nyamuk Saja
              </button>
              <button
                type="button"
                onClick={() => setPresetActivities([])}
                className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {ENV_ACTIVITY_ORDER.map((key) => {
              const info = ENV_ACTIVITY_LABELS[key];
              const isSelected = activeSet.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleActivity(key)}
                  className={`text-left rounded-xl border p-3 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? "border-[#008080] bg-teal-50/70 shadow-2xs"
                      : "border-slate-200 bg-slate-50/60 opacity-75 hover:opacity-100 hover:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs font-display font-bold ${
                        isSelected ? "text-[#006652]" : "text-slate-600"
                      }`}
                    >
                      {info.short}
                    </span>
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#008080] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10.5px] text-slate-600 leading-snug">
                    {info.subtitle}
                  </div>
                  <div
                    className={`text-[10px] font-semibold ${
                      isSelected ? "text-[#008080]" : "text-slate-400"
                    }`}
                  >
                    {isSelected ? "Ditampilkan" : "Tidak dilaksanakan"}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {rubricD.activeActivities.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-1.5">
            <div className="text-sm font-display font-bold text-[#0B2D48]">
              Tidak Ada Kegiatan Pengawasan Vektor Dipilih Minggu Ini
            </div>
            <p className="text-xs text-slate-600">
              Halaman pengawasan lingkungan tidak akan dicetak pada edisi ini. Klik salah satu kartu di atas jika ingin menampilkan kegiatan pengawasan vektor.
            </p>
          </div>
        )}

        {/* D1: Survey Vektor DBD */}
        {activeSet.has("dbd") && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              D.1 Survey Vektor Nyamuk DBD (Aedes aegypti)
            </h3>
            <span className="px-2.5 py-0.5 rounded bg-teal-50 text-[#006652] text-[11px] font-semibold">
              Aktif di Buletin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan
              </label>
              <input
                type="text"
                value={rubricD.dbd.tanggal}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: { ...rubricD, dbd: { ...rubricD.dbd, tanggal: e.target.value } },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi (Buffer / Perimeter)
              </label>
              <input
                type="text"
                value={rubricD.dbd.lokasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: { ...rubricD, dbd: { ...rubricD.dbd, lokasi: e.target.value } },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status HI / CI
              </label>
              <select
                value={rubricD.dbd.statusHiCi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      dbd: {
                        ...rubricD.dbd,
                        statusHiCi: e.target.value as "Memenuhi Syarat" | "Tidak Memenuhi Syarat",
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="Memenuhi Syarat">Memenuhi Syarat</option>
                <option value="Tidak Memenuhi Syarat">Tidak Memenuhi Syarat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bangunan Positif Jentik
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.dbd.bangunanPositif}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      dbd: { ...rubricD.dbd, bangunanPositif: Number(e.target.value) || 0 },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Container Positif Jentik
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.dbd.containerPositif}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      dbd: { ...rubricD.dbd, containerPositif: Number(e.target.value) || 0 },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                1. Temuan Jentik / Nyamuk Dewasa
              </label>
              <input
                type="text"
                value={rubricD.dbd.temuanRingkas}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      dbd: { ...rubricD.dbd, temuanRingkas: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                2. Tindakan Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.dbd.tindakan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: { ...rubricD, dbd: { ...rubricD.dbd, tindakan: e.target.value } },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Hasil Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.dbd.hasilPengendalian}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      dbd: { ...rubricD.dbd, hasilPengendalian: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Verifikasi
              </label>
              <textarea
                rows={2}
                value={rubricD.dbd.verifikasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: { ...rubricD, dbd: { ...rubricD.dbd, verifikasi: e.target.value } },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Live 4-step Flowchart Preview */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-[11px] font-bold text-[#0B2D48] tracking-wide mb-3">
              PRATINJAU DIAGRAM ALUR 4 LANGKAH PENGENDALIAN VEKTOR DBD
            </div>
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2 items-center">
              {[
                { step: "1. TEMUAN", bg: "bg-[#006652]", body: rubricD.dbd.temuanRingkas },
                { step: "2. TINDAKAN", bg: "bg-[#008080]", body: rubricD.dbd.tindakan },
                { step: "3. HASIL PENGENDALIAN", bg: "bg-[#0B2D48]", body: rubricD.dbd.hasilPengendalian },
                { step: "4. VERIFIKASI", bg: "bg-[#D97706]", body: rubricD.dbd.verifikasi },
              ].map((card, i) => (
                <React.Fragment key={card.step}>
                  <div className="md:col-span-1 border border-slate-200 rounded-lg bg-white p-2.5 h-full flex flex-col">
                    <div className={`${card.bg} text-white text-[10px] font-bold px-2 py-1 rounded text-center mb-2`}>
                      {card.step}
                    </div>
                    <p className="text-[11px] text-slate-700 leading-snug">{card.body}</p>
                  </div>
                  {i < 3 && (
                    <div className="hidden md:flex justify-center text-[#008080]">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* D2: Survey Vektor Malaria */}
        {activeSet.has("malaria") && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              D.2 Survey Vektor Nyamuk Malaria (Anopheles sp.)
            </h3>
            <span className="px-2.5 py-0.5 rounded bg-teal-50 text-[#006652] text-[11px] font-semibold">
              Aktif di Buletin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan
              </label>
              <input
                type="text"
                value={rubricD.malaria.tanggal}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, tanggal: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi Survey
              </label>
              <input
                type="text"
                value={rubricD.malaria.lokasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, lokasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status MBR & MHD
              </label>
              <select
                value={rubricD.malaria.statusMbrMhd}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: {
                        ...rubricD.malaria,
                        statusMbrMhd: e.target.value as
                          | "Memenuhi Syarat"
                          | "Tidak Memenuhi Syarat",
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="Memenuhi Syarat">Memenuhi Syarat</option>
                <option value="Tidak Memenuhi Syarat">Tidak Memenuhi Syarat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cakupan Area Buffer (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rubricD.malaria.cakupanBuffer}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, cakupanBuffer: Number(e.target.value) || 0 },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cakupan Area Perimeter (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rubricD.malaria.cakupanPerimeter}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: {
                        ...rubricD.malaria,
                        cakupanPerimeter: Number(e.target.value) || 0,
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Survey Jentik
              </label>
              <input
                type="text"
                value={rubricD.malaria.temuanJentik}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, temuanJentik: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Survey Anopheles Dewasa
              </label>
              <input
                type="text"
                value={rubricD.malaria.temuanDewasa}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, temuanDewasa: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hasil Pengendalian (MBR / MHD)
              </label>
              <input
                type="text"
                value={rubricD.malaria.hasilPengendalian}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, hasilPengendalian: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Verifikasi & Kesimpulan Area
              </label>
              <input
                type="text"
                value={rubricD.malaria.verifikasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      malaria: { ...rubricD.malaria, verifikasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>
        )}

        {/* D3: Survey Vektor Lalat */}
        {activeSet.has("lalat") && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              D.3 Pengawasan Kepadatan Vektor Lalat (Fly Grill)
            </h3>
            <span className="px-2.5 py-0.5 rounded bg-teal-50 text-[#006652] text-[11px] font-semibold">
              Aktif di Buletin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan
              </label>
              <input
                type="text"
                value={rubricD.lalat.tanggal}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, tanggal: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi Pengamatan
              </label>
              <input
                type="text"
                value={rubricD.lalat.lokasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, lokasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Baku Mutu (≤ 2 ekor/block grill)
              </label>
              <select
                value={rubricD.lalat.statusBakuMutu}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: {
                        ...rubricD.lalat,
                        statusBakuMutu: e.target.value as
                          | "Memenuhi Syarat"
                          | "Tidak Memenuhi Syarat",
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="Memenuhi Syarat">Memenuhi Syarat</option>
                <option value="Tidak Memenuhi Syarat">Tidak Memenuhi Syarat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Metode Pengukuran
              </label>
              <input
                type="text"
                value={rubricD.lalat.metode}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, metode: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Titik Pantau
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.lalat.titikPantau}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, titikPantau: Number(e.target.value) || 0 },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indeks Kepadatan Lalat (ekor/block)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={rubricD.lalat.indeksKepadatan}
                onChange={(e) => {
                  const val = Number(e.target.value) || 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: {
                        ...rubricD.lalat,
                        indeksKepadatan: val,
                        statusBakuMutu:
                          val <= 2 ? "Memenuhi Syarat" : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num font-bold text-[#008080]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                1. Temuan Lapangan
              </label>
              <textarea
                rows={2}
                value={rubricD.lalat.temuan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, temuan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                2. Tindakan Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.lalat.tindakan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, tindakan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Hasil Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.lalat.hasilPengendalian}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, hasilPengendalian: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Verifikasi
              </label>
              <textarea
                rows={2}
                value={rubricD.lalat.verifikasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      lalat: { ...rubricD.lalat, verifikasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>
        )}

        {/* D4: Survey Vektor Kecoa */}
        {activeSet.has("kecoa") && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              D.4 Pengawasan Vektor Kecoa (Periplaneta / Blattella)
            </h3>
            <span className="px-2.5 py-0.5 rounded bg-teal-50 text-[#006652] text-[11px] font-semibold">
              Aktif di Buletin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan
              </label>
              <input
                type="text"
                value={rubricD.kecoa.tanggal}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, tanggal: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi Pengamatan
              </label>
              <input
                type="text"
                value={rubricD.kecoa.lokasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, lokasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Baku Mutu (&lt; 2 ekor/titik)
              </label>
              <select
                value={rubricD.kecoa.statusBakuMutu}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: {
                        ...rubricD.kecoa,
                        statusBakuMutu: e.target.value as
                          | "Memenuhi Syarat"
                          | "Tidak Memenuhi Syarat",
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="Memenuhi Syarat">Memenuhi Syarat</option>
                <option value="Tidak Memenuhi Syarat">Tidak Memenuhi Syarat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Metode Pengamatan
              </label>
              <input
                type="text"
                value={rubricD.kecoa.metode}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, metode: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Titik / Perangkap
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.kecoa.titikPantau}
                onChange={(e) => {
                  const titik = Number(e.target.value) || 0;
                  const indeks =
                    titik > 0
                      ? Number((rubricD.kecoa.jumlahTertangkap / titik).toFixed(2))
                      : 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: {
                        ...rubricD.kecoa,
                        titikPantau: titik,
                        indeksPopulasi: indeks,
                        statusBakuMutu:
                          indeks < 2 ? "Memenuhi Syarat" : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Kecoa Tertangkap
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.kecoa.jumlahTertangkap}
                onChange={(e) => {
                  const jml = Number(e.target.value) || 0;
                  const indeks =
                    rubricD.kecoa.titikPantau > 0
                      ? Number((jml / rubricD.kecoa.titikPantau).toFixed(2))
                      : 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: {
                        ...rubricD.kecoa,
                        jumlahTertangkap: jml,
                        indeksPopulasi: indeks,
                        statusBakuMutu:
                          indeks < 2 ? "Memenuhi Syarat" : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indeks Populasi (ekor/titik)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={rubricD.kecoa.indeksPopulasi}
                onChange={(e) => {
                  const val = Number(e.target.value) || 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: {
                        ...rubricD.kecoa,
                        indeksPopulasi: val,
                        statusBakuMutu:
                          val < 2 ? "Memenuhi Syarat" : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num font-bold text-[#008080]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                1. Temuan Lapangan
              </label>
              <textarea
                rows={2}
                value={rubricD.kecoa.temuan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, temuan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                2. Tindakan Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.kecoa.tindakan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, tindakan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Hasil Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.kecoa.hasilPengendalian}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, hasilPengendalian: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Verifikasi
              </label>
              <textarea
                rows={2}
                value={rubricD.kecoa.verifikasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      kecoa: { ...rubricD.kecoa, verifikasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>
        )}

        {/* D5: Survey Tikus & Pinjal */}
        {activeSet.has("tikus") && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#008080]">
              D.5 Pengawasan Vektor / Reservoir Tikus & Pinjal (Rattus sp.)
            </h3>
            <span className="px-2.5 py-0.5 rounded bg-teal-50 text-[#006652] text-[11px] font-semibold">
              Aktif di Buletin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan
              </label>
              <input
                type="text"
                value={rubricD.tikus.tanggal}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, tanggal: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi Pemasangan Perangkap
              </label>
              <input
                type="text"
                value={rubricD.tikus.lokasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, lokasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Baku Mutu (Trap Success &lt; 1%, Pinjal &lt; 1)
              </label>
              <select
                value={rubricD.tikus.statusBakuMutu}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: {
                        ...rubricD.tikus,
                        statusBakuMutu: e.target.value as
                          | "Memenuhi Syarat"
                          | "Tidak Memenuhi Syarat",
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="Memenuhi Syarat">Memenuhi Syarat</option>
                <option value="Tidak Memenuhi Syarat">Tidak Memenuhi Syarat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Perangkap (Live Trap)
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.tikus.jumlahPerangkap}
                onChange={(e) => {
                  const traps = Number(e.target.value) || 0;
                  const ts =
                    traps > 0
                      ? Number(((rubricD.tikus.tikusTertangkap / traps) * 100).toFixed(2))
                      : 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: {
                        ...rubricD.tikus,
                        jumlahPerangkap: traps,
                        trapSuccess: ts,
                        statusBakuMutu:
                          ts < 1 && rubricD.tikus.indeksPinjal < 1
                            ? "Memenuhi Syarat"
                            : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tikus Tertangkap (Ekor)
              </label>
              <input
                type="number"
                min={0}
                value={rubricD.tikus.tikusTertangkap}
                onChange={(e) => {
                  const caught = Number(e.target.value) || 0;
                  const ts =
                    rubricD.tikus.jumlahPerangkap > 0
                      ? Number(((caught / rubricD.tikus.jumlahPerangkap) * 100).toFixed(2))
                      : 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: {
                        ...rubricD.tikus,
                        tikusTertangkap: caught,
                        trapSuccess: ts,
                        statusBakuMutu:
                          ts < 1 && rubricD.tikus.indeksPinjal < 1
                            ? "Memenuhi Syarat"
                            : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Trap Success (%)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={rubricD.tikus.trapSuccess}
                onChange={(e) => {
                  const ts = Number(e.target.value) || 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: {
                        ...rubricD.tikus,
                        trapSuccess: ts,
                        statusBakuMutu:
                          ts < 1 && rubricD.tikus.indeksPinjal < 1
                            ? "Memenuhi Syarat"
                            : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num font-bold text-[#008080]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indeks Pinjal (Xenopsylla sp.)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={rubricD.tikus.indeksPinjal}
                onChange={(e) => {
                  const ip = Number(e.target.value) || 0;
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: {
                        ...rubricD.tikus,
                        indeksPinjal: ip,
                        statusBakuMutu:
                          rubricD.tikus.trapSuccess < 1 && ip < 1
                            ? "Memenuhi Syarat"
                            : "Tidak Memenuhi Syarat",
                      },
                    },
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num font-bold text-[#0B2D48]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                1. Temuan Lapangan
              </label>
              <textarea
                rows={2}
                value={rubricD.tikus.temuan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, temuan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                2. Tindakan Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.tikus.tindakan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, tindakan: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Hasil Pengendalian
              </label>
              <textarea
                rows={2}
                value={rubricD.tikus.hasilPengendalian}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, hasilPengendalian: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Verifikasi
              </label>
              <textarea
                rows={2}
                value={rubricD.tikus.verifikasi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubricD: {
                      ...rubricD,
                      tikus: { ...rubricD.tikus, verifikasi: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>
        )}

        {/* Narasi Ringkasan Rubrik D (mengikuti kegiatan aktif) */}
        {rubricD.activeActivities.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#008080]" />
              <h3 className="font-display font-bold text-sm text-[#0B2D48]">
                Ringkasan Narasi Pengawasan Lingkungan ({activeTitlesLabel})
              </h3>
            </div>
            <NarrationBox
              label="Narasi Pengawasan Faktor Risiko Lingkungan"
              value={rubricD.narration}
              onChange={(narration) =>
                onChange({ ...data, rubricD: { ...rubricD, narration } })
              }
              sectionTitle={`Pengawasan Faktor Risiko Lingkungan (${activeTitlesLabel})`}
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={activeNarrationSummary}
            />
          </section>
        )}
      </div>

      <RubricPhotoDocumentationSection
        data={data}
        onChange={onChange}
        rubricGroups={["C", "D"]}
        heading="Foto Dokumentasi Pengawasan Barang & Lingkungan Aktif"
      />
    </div>
  );
}
