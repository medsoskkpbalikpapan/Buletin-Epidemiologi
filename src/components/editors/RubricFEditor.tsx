import React, { useState } from "react";
import { Sparkles, Loader2, Plus, Trash2 } from "lucide-react";
import { BulletinData } from "../../types/bulletin";
import { normalizeMigrasiMalaria } from "../../data/defaultBulletin";
import { generateAutoConclusions } from "../../utils/aiClient";
import { RubricPhotoDocumentationSection } from "../PageDocumentationPhotos";

export function RubricFEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const { rubricF } = data;
  const [loadingConclusions, setLoadingConclusions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateConclusions = async () => {
    setLoadingConclusions(true);
    setError(null);
    try {
      const summary = {
        meta: data.meta,
        rubricA_shipArrival: {
          totalInternational: data.rubricA.shipArrival.totalInternational,
          wilkerBalikpapan: data.rubricA.shipArrival.wilkerBalikpapan,
          wilkerTanaPaser: data.rubricA.shipArrival.wilkerTanaPaser,
          wilkerSamboja: data.rubricA.shipArrival.wilkerSamboja,
          rba: data.rubricA.shipArrival.rba,
          countries: data.rubricA.shipArrival.countries,
        },
        rubricA_shipDeparture: {
          intlTotal: data.rubricA.shipDeparture.dailyIntl.reduce((a, b) => a + b.count, 0),
          compareWilker: data.rubricA.shipDeparture.compareWilker,
        },
        rubricA_flights: {
          intlArrivals: data.rubricA.flights.dailyIntl.reduce((a, b) => a + b.kedatangan, 0),
          intlDepartures: data.rubricA.flights.dailyIntl.reduce((a, b) => a + b.keberangkatan, 0),
          domArrivals: data.rubricA.flights.dailyDomestic.reduce((a, b) => a + b.kedatangan, 0),
          domDepartures: data.rubricA.flights.dailyDomestic.reduce((a, b) => a + b.keberangkatan, 0),
        },
        rubricB: {
          travelerMetrics: data.rubricB.travelerMetrics,
          sshpTotals: {
            hijau: data.rubricB.sshp.totalHijau,
            kuning: data.rubricB.sshp.totalKuning,
            merah: data.rubricB.sshp.totalMerah,
          },
        },
        rubricC: {
          corpsePermitTotal: data.rubricC.corpsePermit.totalServices,
          causeNote: data.rubricC.corpsePermit.causeNote,
          specimenTotal: data.rubricC.specimen.totalRequests,
          specimenInfectious: data.rubricC.specimen.infectiousSamples,
        },
        rubricD: {
          dbd: data.rubricD.dbd,
          malaria: data.rubricD.malaria,
        },
        rubricE: (() => {
          const mm = normalizeMigrasiMalaria(data.rubricE);
          return {
            indonesiaEmergingActive: data.rubricE.indonesiaEmerging.filter(
              (r) => r.suspek > 0 || r.konfirmasi > 0
            ),
            surveilansAktifMigrasiMalaria: {
              totalKegiatan: mm.rows.length,
              totalDiperiksa: mm.rows.reduce((s, r) => s + (Number(r.jumlahDiperiksa) || 0), 0),
              totalPositif: mm.rows.reduce((s, r) => s + (Number(r.positif) || 0), 0),
              totalNegatif: mm.rows.reduce((s, r) => s + (Number(r.negatif) || 0), 0),
            },
            ebsRegions: data.rubricE.ebsKaltim.regions,
            mbg: data.rubricE.mbg,
          };
        })(),
      };

      const generated = await generateAutoConclusions(summary);
      if (generated.length > 0) {
        onChange({
          ...data,
          rubricF: { ...rubricF, conclusions: generated },
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal membuat kesimpulan otomatis.");
    } finally {
      setLoadingConclusions(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          F. Penutup & Edukasi Kesehatan Pelaku Perjalanan
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Susun 10 poin kesimpulan otomatis dari seluruh rubrik A–E, poin rekomendasi tindak lanjut, dan poster Info Kesehatan Pelaku Perjalanan.
        </p>
      </div>

      {/* F1: Kesimpulan 1-10 */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              F.1 Kesimpulan (Poin 1 – 10)
            </h3>
            <p className="text-xs text-slate-500">
              Merangkum keseluruhan angka surveilans dari Rubrik A hingga Rubrik E.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateConclusions}
            disabled={loadingConclusions}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loadingConclusions ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {loadingConclusions ? "Menyusun 10 Kesimpulan..." : "Generate Kesimpulan Otomatis"}
          </button>
        </div>

        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rubricF.conclusions.map((text, idx) => (
            <div key={idx} className="flex items-start gap-2.5 border border-slate-200 rounded-lg p-3 bg-slate-50/40">
              <div className="w-7 h-7 rounded bg-[#008080] text-white font-mono-num font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => {
                  const next = [...rubricF.conclusions];
                  next[idx] = e.target.value;
                  onChange({ ...data, rubricF: { ...rubricF, conclusions: next } });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs leading-relaxed"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Rekomendasi */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#008080]">
              Rekomendasi Tindak Lanjut
            </h3>
            <p className="text-xs text-slate-500">
              Poin rekomendasi strategis pengawasan kekarantinaan kesehatan minggu berjalan.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                rubricF: {
                  ...rubricF,
                  recommendations: [...rubricF.recommendations, "Rekomendasi tambahan..."],
                },
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Rekomendasi
          </button>
        </div>

        <div className="space-y-2.5">
          {rubricF.recommendations.map((rec, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-[#0B2D48] text-white font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                {idx + 1}
              </div>
              <input
                type="text"
                value={rec}
                onChange={(e) => {
                  const next = [...rubricF.recommendations];
                  next[idx] = e.target.value;
                  onChange({ ...data, rubricF: { ...rubricF, recommendations: next } });
                }}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    rubricF: {
                      ...rubricF,
                      recommendations: rubricF.recommendations.filter((_, i) => i !== idx),
                    },
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* F2: Info Kesehatan Pelaku Perjalanan */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          F.2 Poster Info Kesehatan Pelaku Perjalanan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Peringatan
            </label>
            <input
              type="text"
              value={rubricF.travelNotice.alertTitle}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, alertTitle: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#0B2D48]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Negara / Lokasi
            </label>
            <input
              type="text"
              value={rubricF.travelNotice.location}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, location: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Titik Kota / Fokus Peta
            </label>
            <input
              type="text"
              value={rubricF.travelNotice.cityMarker}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, cityMarker: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Level Kewaspadaan
            </label>
            <input
              type="text"
              value={rubricF.travelNotice.alertLevel}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, alertLevel: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sumber Peringatan
            </label>
            <input
              type="text"
              value={rubricF.travelNotice.source}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, source: e.target.value },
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
              Apa yang Perlu Diketahui
            </label>
            <textarea
              rows={2}
              value={rubricF.travelNotice.whatToKnow}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, whatToKnow: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Gejala
            </label>
            <textarea
              rows={2}
              value={rubricF.travelNotice.symptoms}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, symptoms: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Penularan
            </label>
            <textarea
              rows={2}
              value={rubricF.travelNotice.transmission}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, transmission: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pencegahan
            </label>
            <textarea
              rows={2}
              value={rubricF.travelNotice.prevention}
              onChange={(e) =>
                onChange({
                  ...data,
                  rubricF: {
                    ...rubricF,
                    travelNotice: { ...rubricF.travelNotice, prevention: e.target.value },
                  },
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Imbauan Tindakan Jika Bergejala
          </label>
          <input
            type="text"
            value={rubricF.travelNotice.actionBanner}
            onChange={(e) =>
              onChange({
                ...data,
                rubricF: {
                  ...rubricF,
                  travelNotice: { ...rubricF.travelNotice, actionBanner: e.target.value },
                },
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </section>

      <RubricPhotoDocumentationSection
        data={data}
        onChange={onChange}
        rubricGroups={["F"]}
        heading="F.3 Foto Dokumentasi Info Kesehatan Pelaku Perjalanan"
      />
    </div>
  );
}
