import React from "react";
import { Upload, Trash2 } from "lucide-react";
import { BulletinData } from "../../types/bulletin";
import { parseIndonesianNumber } from "../../utils/csvPaste";
import { compressImageToDataUrl } from "../../utils/imageUpload";
import { SshpMultiLineChart } from "../BulletinCharts";
import { NarrationBox, ExcelPasteModalButton } from "../EditorHelpers";
import {
  PagePhotoEditorCard,
  getPagePhotos,
  setPagePhotos,
} from "../PageDocumentationPhotos";

export function RubricBEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const { travelerMetrics, narrationMetrics, sshp } = data.rubricB;
  const weekLabel = `Minggu ${data.meta.weekNumber}`;
  const dateRange = data.meta.dateRange;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const remaining = 3 - sshp.photos.length;
    if (remaining <= 0 || files.length === 0) return;

    const added = [];
    for (const file of files.slice(0, remaining)) {
      const url = await compressImageToDataUrl(file);
      added.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url,
        caption: file.name.replace(/\.[^.]+$/, ""),
      });
    }

    onChange({
      ...data,
      rubricB: {
        ...data.rubricB,
        sshp: {
          ...sshp,
          photos: [...sshp.photos, ...added].slice(0, 3),
        },
      },
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          B. Pengawasan Faktor Risiko Pada Pelaku Perjalanan
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Kelola rekapitulasi jumlah kru dan penumpang datang/berangkat serta tren pengisian ALL INDONESIA / SSHP PPLN di Bandara SAMS Sepinggan.
        </p>
      </div>

      {/* B1: Rekapitulasi Jumlah Orang */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-display font-bold text-base text-[#008080]">
          B.1 Rekapitulasi Jumlah Orang (Datang & Berangkat)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {travelerMetrics.map((m, idx) => (
            <div key={m.id} className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40">
              <div className="font-semibold text-sm text-[#0B2D48]">{m.label}</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Datang (Orang)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={m.datang}
                    onChange={(e) => {
                      const next = [...travelerMetrics];
                      next[idx] = { ...m, datang: Number(e.target.value) || 0 };
                      onChange({
                        ...data,
                        rubricB: { ...data.rubricB, travelerMetrics: next },
                      });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#008080]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Berangkat (Orang)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={m.berangkat}
                    onChange={(e) => {
                      const next = [...travelerMetrics];
                      next[idx] = { ...m, berangkat: Number(e.target.value) || 0 };
                      onChange({
                        ...data,
                        rubricB: { ...data.rubricB, travelerMetrics: next },
                      });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-bold text-[#0B2D48]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Hasil / Keterangan Skrining
                </label>
                <input
                  type="text"
                  value={m.hasil}
                  onChange={(e) => {
                    const next = [...travelerMetrics];
                    next[idx] = { ...m, hasil: e.target.value };
                    onChange({
                      ...data,
                      rubricB: { ...data.rubricB, travelerMetrics: next },
                    });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>

        <NarrationBox
          label="Narasi Pengawasan Pelaku Perjalanan"
          value={narrationMetrics}
          onChange={(nextNarration) =>
            onChange({
              ...data,
              rubricB: { ...data.rubricB, narrationMetrics: nextNarration },
            })
          }
          sectionTitle="Rekapitulasi Pengawasan Faktor Risiko Pada Pelaku Perjalanan"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={travelerMetrics}
          rows={2}
        />

        <PagePhotoEditorCard
          pageNumber={4}
          title="Dokumentasi Rekapitulasi Pelaku Perjalanan"
          photos={getPagePhotos(data, "page4")}
          onChangePhotos={(next) => onChange(setPagePhotos(data, "page4", next))}
        />
      </section>

      {/* B2: Pengisian ALL INDONESIA / SSHP PPLN */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            B.2 Pengisian ALL INDONESIA / SSHP PPLN (Bandara SAMS Sepinggan)
          </h3>
          <button
            type="button"
            onClick={() => {
              const totalHijau = sshp.dailyTrend.reduce((a, b) => a + b.hijau, 0);
              const totalKuning = sshp.dailyTrend.reduce((a, b) => a + b.kuning, 0);
              const totalMerah = sshp.dailyTrend.reduce((a, b) => a + b.merah, 0);
              onChange({
                ...data,
                rubricB: {
                  ...data.rubricB,
                  sshp: { ...sshp, totalHijau, totalKuning, totalMerah },
                },
              });
            }}
            className="text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
          >
            Hitung Total Otomatis dari Tren Harian
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg border border-green-200 bg-green-50/60 p-3">
            <label className="block text-xs font-semibold text-green-800 mb-1">
              Total Status Hijau (Orang)
            </label>
            <input
              type="number"
              min={0}
              value={sshp.totalHijau}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricB: {
                    ...data.rubricB,
                    sshp: { ...sshp, totalHijau: Number(e.target.value) || 0 },
                  },
                })
              }
              className="w-full rounded border border-green-300 bg-white px-3 py-1.5 text-base font-mono-num font-bold text-green-700"
            />
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
            <label className="block text-xs font-semibold text-amber-800 mb-1">
              Total Status Kuning (Orang)
            </label>
            <input
              type="number"
              min={0}
              value={sshp.totalKuning}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricB: {
                    ...data.rubricB,
                    sshp: { ...sshp, totalKuning: Number(e.target.value) || 0 },
                  },
                })
              }
              className="w-full rounded border border-amber-300 bg-white px-3 py-1.5 text-base font-mono-num font-bold text-amber-700"
            />
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50/60 p-3">
            <label className="block text-xs font-semibold text-red-800 mb-1">
              Total Status Merah (Orang)
            </label>
            <input
              type="number"
              min={0}
              value={sshp.totalMerah}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricB: {
                    ...data.rubricB,
                    sshp: { ...sshp, totalMerah: Number(e.target.value) || 0 },
                  },
                })
              }
              className="w-full rounded border border-red-300 bg-white px-3 py-1.5 text-base font-mono-num font-bold text-red-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Tren Harian Pengisian ALL INDONESIA (7 Hari)
              </span>
              <ExcelPasteModalButton
                title="Tempel Data Harian SSHP"
                hint="Tempel 7 baris: [Opsional Tgl], Hijau, Kuning, Merah."
                onApplyRows={(grid) => {
                  const next = sshp.dailyTrend.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 4 ? 1 : 0;
                    return {
                      day: offset ? g[0] || row.day : row.day,
                      hijau: parseIndonesianNumber(g[offset]),
                      kuning: parseIndonesianNumber(g[offset + 1]),
                      merah: parseIndonesianNumber(g[offset + 2]),
                    };
                  });
                  onChange({
                    ...data,
                    rubricB: { ...data.rubricB, sshp: { ...sshp, dailyTrend: next } },
                  });
                }}
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Tgl</th>
                    <th className="text-right px-2 py-2 font-semibold text-green-700">Hijau</th>
                    <th className="text-right px-2 py-2 font-semibold text-amber-600">Kuning</th>
                    <th className="text-right px-2 py-2 font-semibold text-red-600">Merah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sshp.dailyTrend.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono-num font-semibold">{row.day}</td>
                      {(["hijau", "kuning", "merah"] as const).map((field) => (
                        <td key={field} className="px-2 py-1 text-right">
                          <input
                            type="number"
                            min={0}
                            value={row[field]}
                            onChange={(e) => {
                              const next = [...sshp.dailyTrend];
                              next[idx] = { ...row, [field]: Number(e.target.value) || 0 };
                              onChange({
                                ...data,
                                rubricB: {
                                  ...data.rubricB,
                                  sshp: { ...sshp, dailyTrend: next },
                                },
                              });
                            }}
                            className="w-16 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <SshpMultiLineChart
              data={sshp.dailyTrend}
              title={`Tren Pengisian All Indonesia Bandara SAMS Sepinggan (${weekLabel})`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Catatan Rute Penerbangan Internasional
          </label>
          <input
            type="text"
            value={sshp.routesNote}
            onChange={(e) =>
              onChange({
                ...data,
                rubricB: { ...data.rubricB, sshp: { ...sshp, routesNote: e.target.value } },
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>

        {/* Upload max 3 field photos */}
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-700">
                Dokumentasi Lapangan ({sshp.photos.length}/3 Foto)
              </span>
              <p className="text-[11px] text-slate-500">
                Unggah maksimal 3 foto kegiatan pengawasan PPLN di Bandara SAMS Sepinggan.
              </p>
            </div>
            {sshp.photos.length < 3 && (
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#008080]" />
                Unggah Foto ({3 - sshp.photos.length} tersisa)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {sshp.photos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sshp.photos.map((photo, idx) => (
                <div key={photo.id} className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <div className="aspect-[4/3] relative bg-slate-100">
                    <img
                      src={photo.url}
                      alt={photo.caption || `Dokumentasi ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          rubricB: {
                            ...data.rubricB,
                            sshp: {
                              ...sshp,
                              photos: sshp.photos.filter((p) => p.id !== photo.id),
                            },
                          },
                        })
                      }
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-600 shadow hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-2">
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) => {
                        const next = [...sshp.photos];
                        next[idx] = { ...photo, caption: e.target.value };
                        onChange({
                          ...data,
                          rubricB: { ...data.rubricB, sshp: { ...sshp, photos: next } },
                        });
                      }}
                      placeholder="Keterangan foto..."
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <NarrationBox
          label="Narasi Pengisian ALL INDONESIA / SSHP"
          value={sshp.narration}
          onChange={(narration) =>
            onChange({
              ...data,
              rubricB: { ...data.rubricB, sshp: { ...sshp, narration } },
            })
          }
          sectionTitle="Pengisian ALL INDONESIA / SSHP PPLN di Bandara SAMS Sepinggan"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={{
            totalHijau: sshp.totalHijau,
            totalKuning: sshp.totalKuning,
            totalMerah: sshp.totalMerah,
            dailyTrend: sshp.dailyTrend,
          }}
        />
      </section>
    </div>
  );
}
