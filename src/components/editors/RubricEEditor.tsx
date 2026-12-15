import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { BulletinData, SkdrUnitMatrix } from "../../types/bulletin";
import { parseIndonesianNumber } from "../../utils/csvPaste";
import { IspaComboChart, SkdrClusteredBarChart } from "../BulletinCharts";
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
  const weekLabel = `Minggu ${data.meta.weekNumber}`;
  const dateRange = data.meta.dateRange;

  const updateE = (patch: Partial<typeof rubricE>) =>
    onChange({ ...data, rubricE: { ...rubricE, ...patch } });

  const updateSkdrRegion = (
    key: "balikpapan" | "kukar" | "paser",
    nextMatrix: SkdrUnitMatrix
  ) => {
    updateE({
      skdrWilker: { ...rubricE.skdrWilker, [key]: nextMatrix },
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          E. Situasi Penyakit & Kewaspadaan Dini (SKDR)
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Kelola situasi emerging global dan nasional, tren ISPA karhutla Kaltim & Balikpapan, EBS Kaltim, matriks SKDR 3 wilayah kerja, dan pengawasan MBG.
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
          <h3 className="font-display font-bold text-base text-[#008080]">
            E.2 Situasi Penyakit Emerging di Indonesia
          </h3>
          <ExcelPasteModalButton
            title="Tempel Tabel Penyakit Emerging Indonesia"
            hint="Tempel 8 baris dari Excel: [Opsional Nama Penyakit], Suspek, Wilayah Suspek, Konfirmasi, Wilayah Konfirmasi."
            onApplyRows={(grid) => {
              const next = rubricE.indonesiaEmerging.map((row, idx) => {
                const g = grid[idx];
                if (!g) return row;
                const offset = g.length >= 5 ? 1 : 0;
                return {
                  disease: offset ? g[0] || row.disease : row.disease,
                  suspek: parseIndonesianNumber(g[offset]),
                  wilayahSuspek: g[offset + 1] ?? row.wilayahSuspek,
                  konfirmasi: parseIndonesianNumber(g[offset + 2]),
                  wilayahKonfirmasi: g[offset + 3] ?? row.wilayahKonfirmasi,
                };
              });
              updateE({ indonesiaEmerging: next });
            }}
          />
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#006652] text-white">
              <tr>
                <th className="text-left px-3 py-2 font-semibold">Penyakit</th>
                <th className="text-right px-2 py-2 font-semibold w-24">+Suspek</th>
                <th className="text-left px-3 py-2 font-semibold">Wilayah Suspek</th>
                <th className="text-right px-2 py-2 font-semibold w-24">+Konfirmasi</th>
                <th className="text-left px-3 py-2 font-semibold">Wilayah Konfirmasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rubricE.indonesiaEmerging.map((row, idx) => (
                <tr key={row.disease}>
                  <td className="px-3 py-2 font-semibold text-[#0B2D48]">{row.disease}</td>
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
                      className="w-16 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.wilayahSuspek}
                      onChange={(e) => {
                        const next = [...rubricE.indonesiaEmerging];
                        next[idx] = { ...row, wilayahSuspek: e.target.value };
                        updateE({ indonesiaEmerging: next });
                      }}
                      className="w-full rounded border border-slate-300 px-2 py-1"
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
                      className="w-16 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.wilayahKonfirmasi}
                      onChange={(e) => {
                        const next = [...rubricE.indonesiaEmerging];
                        next[idx] = { ...row, wilayahKonfirmasi: e.target.value };
                        updateE({ indonesiaEmerging: next });
                      }}
                      className="w-full rounded border border-slate-300 px-2 py-1"
                    />
                  </td>
                </tr>
              ))}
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

      {/* E3: Tren ISPA Karhutla Kaltim & Kota Balikpapan */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            E.3 Tren ISPA (Daerah Terdampak Karhutla) Kaltim & Kota Balikpapan
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kalimantan Timur */}
          <div className="space-y-3 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-[#0B2D48]">Kalimantan Timur</div>
              <ExcelPasteModalButton
                title="Tempel Data Mingguan ISPA Kaltim (M-1 s.d. M-43+)"
                hint="Tempel baris dari Excel: Minggu (mis. M-1), Kasus, [Opsional Suhu]. Atau langsung daftar angka kasus per minggu."
                onApplyRows={(grid) => {
                  const next = grid.map((g, idx) => {
                    const hasLabel = isNaN(Number(g[0]?.replace(/\./g, "")));
                    return {
                      week: hasLabel ? g[0] : `M-${idx + 1}`,
                      kasus: parseIndonesianNumber(hasLabel ? g[1] : g[0]),
                      suhu: Number(hasLabel ? g[2] : g[1]) || 31,
                    };
                  });
                  if (next.length > 0) {
                    const total = next.reduce((a, b) => a + b.kasus, 0);
                    updateE({
                      ispa: {
                        ...rubricE.ispa,
                        kaltimWeekly: next,
                        kaltimTotal2026: total,
                        kaltimLastWeekCases: next[next.length - 1].kasus,
                      },
                    });
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Total Kumulatif {data.meta.year}
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricE.ispa.kaltimTotal2026}
                  onChange={(e) =>
                    updateE({
                      ispa: { ...rubricE.ispa, kaltimTotal2026: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Kasus Minggu Terakhir (M-{rubricE.ispa.kaltimWeekly.length})
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricE.ispa.kaltimLastWeekCases}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    const weekly = [...rubricE.ispa.kaltimWeekly];
                    if (weekly.length > 0) {
                      weekly[weekly.length - 1] = { ...weekly[weekly.length - 1], kasus: val };
                    }
                    updateE({
                      ispa: { ...rubricE.ispa, kaltimLastWeekCases: val, kaltimWeekly: weekly },
                    });
                  }}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num font-bold"
                />
              </div>
            </div>

            {/* Edit last 4 weeks directly */}
            <div>
              <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                Edit 4 Minggu Terakhir:
              </div>
              <div className="grid grid-cols-4 gap-2">
                {rubricE.ispa.kaltimWeekly.slice(-4).map((w, idx) => {
                  const realIdx = rubricE.ispa.kaltimWeekly.length - 4 + idx;
                  return (
                    <div key={w.week} className="text-center">
                      <div className="text-[10px] font-mono-num text-slate-500">{w.week}</div>
                      <input
                        type="number"
                        min={0}
                        value={w.kasus}
                        onChange={(e) => {
                          const next = [...rubricE.ispa.kaltimWeekly];
                          const val = Number(e.target.value) || 0;
                          next[realIdx] = { ...w, kasus: val };
                          updateE({
                            ispa: {
                              ...rubricE.ispa,
                              kaltimWeekly: next,
                              kaltimLastWeekCases: next[next.length - 1].kasus,
                            },
                          });
                        }}
                        className="w-full text-center rounded border border-slate-300 px-1 py-1 text-xs font-mono-num"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <IspaComboChart
              data={rubricE.ispa.kaltimWeekly}
              regionLabel="Kalimantan Timur"
              height={155}
            />
          </div>

          {/* Kota Balikpapan */}
          <div className="space-y-3 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-[#0B2D48]">Kota Balikpapan</div>
              <ExcelPasteModalButton
                title="Tempel Data Mingguan ISPA Kota Balikpapan"
                hint="Tempel baris dari Excel: Minggu (mis. M-1), Kasus, [Opsional Suhu]. Atau langsung daftar angka kasus per minggu."
                onApplyRows={(grid) => {
                  const next = grid.map((g, idx) => {
                    const hasLabel = isNaN(Number(g[0]?.replace(/\./g, "")));
                    return {
                      week: hasLabel ? g[0] : `M-${idx + 1}`,
                      kasus: parseIndonesianNumber(hasLabel ? g[1] : g[0]),
                      suhu: Number(hasLabel ? g[2] : g[1]) || 30.5,
                    };
                  });
                  if (next.length > 0) {
                    const total = next.reduce((a, b) => a + b.kasus, 0);
                    updateE({
                      ispa: {
                        ...rubricE.ispa,
                        balikpapanWeekly: next,
                        balikpapanTotal2026: total,
                        balikpapanLastWeekCases: next[next.length - 1].kasus,
                      },
                    });
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Total Kumulatif {data.meta.year}
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricE.ispa.balikpapanTotal2026}
                  onChange={(e) =>
                    updateE({
                      ispa: {
                        ...rubricE.ispa,
                        balikpapanTotal2026: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Kasus Minggu Terakhir (M-{rubricE.ispa.balikpapanWeekly.length})
                </label>
                <input
                  type="number"
                  min={0}
                  value={rubricE.ispa.balikpapanLastWeekCases}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    const weekly = [...rubricE.ispa.balikpapanWeekly];
                    if (weekly.length > 0) {
                      weekly[weekly.length - 1] = { ...weekly[weekly.length - 1], kasus: val };
                    }
                    updateE({
                      ispa: {
                        ...rubricE.ispa,
                        balikpapanLastWeekCases: val,
                        balikpapanWeekly: weekly,
                      },
                    });
                  }}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num font-bold"
                />
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                Edit 4 Minggu Terakhir:
              </div>
              <div className="grid grid-cols-4 gap-2">
                {rubricE.ispa.balikpapanWeekly.slice(-4).map((w, idx) => {
                  const realIdx = rubricE.ispa.balikpapanWeekly.length - 4 + idx;
                  return (
                    <div key={w.week} className="text-center">
                      <div className="text-[10px] font-mono-num text-slate-500">{w.week}</div>
                      <input
                        type="number"
                        min={0}
                        value={w.kasus}
                        onChange={(e) => {
                          const next = [...rubricE.ispa.balikpapanWeekly];
                          const val = Number(e.target.value) || 0;
                          next[realIdx] = { ...w, kasus: val };
                          updateE({
                            ispa: {
                              ...rubricE.ispa,
                              balikpapanWeekly: next,
                              balikpapanLastWeekCases: next[next.length - 1].kasus,
                            },
                          });
                        }}
                        className="w-full text-center rounded border border-slate-300 px-1 py-1 text-xs font-mono-num"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <IspaComboChart
              data={rubricE.ispa.balikpapanWeekly}
              regionLabel="Kota Balikpapan"
              height={155}
            />
          </div>
        </div>

        <NarrationBox
          label="Narasi Tren ISPA (Karhutla)"
          value={rubricE.ispa.narration}
          onChange={(narration) => updateE({ ispa: { ...rubricE.ispa, narration } })}
          sectionTitle="Situasi Penyakit ISPA (Daerah Terdampak Karhutla) Kaltim & Balikpapan"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={{
            kaltimTotal2026: rubricE.ispa.kaltimTotal2026,
            kaltimLastWeekCases: rubricE.ispa.kaltimLastWeekCases,
            balikpapanTotal2026: rubricE.ispa.balikpapanTotal2026,
            balikpapanLastWeekCases: rubricE.ispa.balikpapanLastWeekCases,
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

      {/* E5: Surveilans Penyakit Potensial KLB di Wilayah Kerja (3 Wilayah) */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          E.5 Surveilans Penyakit Potensial KLB di Wilayah Kerja (SKDR)
        </h3>

        {(["balikpapan", "kukar", "paser"] as const).map((key) => {
          const matrix = rubricE.skdrWilker[key];
          return (
            <div
              key={key}
              className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-sm text-[#0B2D48]">
                    {matrix.regionTitle}
                  </div>
                  <div className="text-xs text-slate-600">{matrix.subtitle}</div>
                </div>
                <ExcelPasteModalButton
                  title={`Tempel Matriks SKDR — ${matrix.regionTitle}`}
                  hint={`Tempel ${matrix.rows.length} baris x ${matrix.units.length} kolom angka (atau sertakan kolom nama penyakit di depan).`}
                  onApplyRows={(grid) => {
                    const nextRows = matrix.rows.map((row, rIdx) => {
                      const g = grid[rIdx];
                      if (!g) return row;
                      const offset = g.length > matrix.units.length ? 1 : 0;
                      return {
                        disease: offset ? g[0] || row.disease : row.disease,
                        counts: matrix.units.map((_, uIdx) =>
                          parseIndonesianNumber(g[offset + uIdx])
                        ),
                      };
                    });
                    updateSkdrRegion(key, { ...matrix, rows: nextRows });
                  }}
                />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
                <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-700">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold">Penyakit</th>
                        {matrix.units.map((u) => (
                          <th key={u} className="text-right px-2 py-2 font-semibold">
                            {u}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {matrix.rows.map((row, rIdx) => (
                        <tr key={row.disease}>
                          <td className="px-3 py-1.5 font-medium text-slate-800">
                            {row.disease}
                          </td>
                          {matrix.units.map((u, uIdx) => (
                            <td key={u} className="px-2 py-1 text-right">
                              <input
                                type="number"
                                min={0}
                                value={row.counts[uIdx] ?? 0}
                                onChange={(e) => {
                                  const nextRows = [...matrix.rows];
                                  const nextCounts = [...row.counts];
                                  nextCounts[uIdx] = Number(e.target.value) || 0;
                                  nextRows[rIdx] = { ...row, counts: nextCounts };
                                  updateSkdrRegion(key, { ...matrix, rows: nextRows });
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

                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <SkdrClusteredBarChart
                    matrix={matrix}
                    weekNumber={data.meta.weekNumber}
                    dateRange={dateRange}
                    height={190}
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
