import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { BulletinData } from "../../types/bulletin";
import { parseIndonesianNumber } from "../../utils/csvPaste";
import {
  RbaGroupedBarChart,
  WilkerMultiLineChart,
  SingleLineChart,
  DepartureCompareBarChart,
  FlightDualLineChart,
} from "../BulletinCharts";
import { NarrationBox, ExcelPasteModalButton } from "../EditorHelpers";
import { RubricPhotoDocumentationSection } from "../PageDocumentationPhotos";

export function RubricAEditor({
  data,
  onChange,
}: {
  data: BulletinData;
  onChange: (next: BulletinData) => void;
}) {
  const { shipArrival, shipDeparture, flights } = data.rubricA;
  const weekLabel = `Minggu ${data.meta.weekNumber}`;
  const dateRange = data.meta.dateRange;

  const updateShipArrival = (patch: Partial<typeof shipArrival>) =>
    onChange({
      ...data,
      rubricA: { ...data.rubricA, shipArrival: { ...shipArrival, ...patch } },
    });

  const updateShipDeparture = (patch: Partial<typeof shipDeparture>) =>
    onChange({
      ...data,
      rubricA: { ...data.rubricA, shipDeparture: { ...shipDeparture, ...patch } },
    });

  const updateFlights = (patch: Partial<typeof flights>) =>
    onChange({
      ...data,
      rubricA: { ...data.rubricA, flights: { ...flights, ...patch } },
    });

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-[#0B2D48]">
          A. Pengawasan Faktor Risiko Pada Alat Angkut
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Input data kedatangan kapal internasional (karantina & RBA), keberangkatan kapal, dan lalu lintas pesawat di Bandara SAMS Sepinggan.
        </p>
      </div>

      {/* A1: Kedatangan Kapal Internasional */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-display font-bold text-base text-[#008080]">
            A.1 Kedatangan Kapal Internasional (Status Karantina)
          </h3>
          <button
            type="button"
            onClick={() => {
              const total =
                shipArrival.wilkerBalikpapan +
                shipArrival.wilkerTanaPaser +
                shipArrival.wilkerSamboja;
              updateShipArrival({ totalInternational: total });
            }}
            className="text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
          >
            Hitung Total Otomatis dari Wilker
          </button>
        </div>

        {/* KPI Inputs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Total Kapal Internasional
            </label>
            <input
              type="number"
              min={0}
              value={shipArrival.totalInternational}
              onChange={(e) =>
                updateShipArrival({ totalInternational: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num font-bold text-[#0B2D48]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pel. Laut Balikpapan
            </label>
            <input
              type="number"
              min={0}
              value={shipArrival.wilkerBalikpapan}
              onChange={(e) =>
                updateShipArrival({ wilkerBalikpapan: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pel. Tana Paser
            </label>
            <input
              type="number"
              min={0}
              value={shipArrival.wilkerTanaPaser}
              onChange={(e) =>
                updateShipArrival({ wilkerTanaPaser: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pel. Kuala Samboja
            </label>
            <input
              type="number"
              min={0}
              value={shipArrival.wilkerSamboja}
              onChange={(e) =>
                updateShipArrival({ wilkerSamboja: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-num"
            />
          </div>
        </div>

        {/* Negara Asal */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Distribusi Berdasarkan Asal Negara
            </span>
            <button
              type="button"
              onClick={() =>
                updateShipArrival({
                  countries: [...shipArrival.countries, { country: "Negara Baru", count: 1 }],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Negara
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {shipArrival.countries.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 border border-slate-200 rounded-lg p-2 bg-slate-50/50">
                <input
                  type="text"
                  value={item.country}
                  onChange={(e) => {
                    const next = [...shipArrival.countries];
                    next[idx] = { ...item, country: e.target.value };
                    updateShipArrival({ countries: next });
                  }}
                  className="flex-1 min-w-0 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                />
                <input
                  type="number"
                  min={0}
                  value={item.count}
                  onChange={(e) => {
                    const next = [...shipArrival.countries];
                    next[idx] = { ...item, count: Number(e.target.value) || 0 };
                    updateShipArrival({ countries: next });
                  }}
                  className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono-num text-right"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateShipArrival({
                      countries: shipArrival.countries.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* RBA Table + Live Grouped Bar Chart */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Tabel Risk Based Assessment (RBA) per Wilker
              </span>
              <ExcelPasteModalButton
                title="Tempel Data RBA per Wilker"
                hint="Tempel 3 baris x 3 atau 4 kolom dari Excel (urutan: [Opsional Nama Wilker], Merah, Kuning, Hijau)."
                onApplyRows={(grid) => {
                  const next = shipArrival.rba.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 4 ? 1 : 0;
                    return {
                      wilker: offset ? g[0] || row.wilker : row.wilker,
                      merah: parseIndonesianNumber(g[offset]),
                      kuning: parseIndonesianNumber(g[offset + 1]),
                      hijau: parseIndonesianNumber(g[offset + 2]),
                    };
                  });
                  updateShipArrival({ rba: next });
                }}
              />
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Wilayah Kerja</th>
                    <th className="text-right px-2 py-2 font-semibold text-red-600">Merah</th>
                    <th className="text-right px-2 py-2 font-semibold text-amber-600">Kuning</th>
                    <th className="text-right px-2 py-2 font-semibold text-green-600">Hijau</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipArrival.rba.map((row, idx) => (
                    <tr key={row.wilker}>
                      <td className="px-3 py-2 font-medium text-slate-800">{row.wilker}</td>
                      {(["merah", "kuning", "hijau"] as const).map((field) => (
                        <td key={field} className="px-2 py-1.5 text-right">
                          <input
                            type="number"
                            min={0}
                            value={row[field]}
                            onChange={(e) => {
                              const next = [...shipArrival.rba];
                              next[idx] = { ...row, [field]: Number(e.target.value) || 0 };
                              updateShipArrival({ rba: next });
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
            <RbaGroupedBarChart
              data={shipArrival.rba}
              title={`Distribusi RBA Kedatangan Kapal Internasional (${weekLabel})`}
            />
          </div>
        </div>

        {/* Daily Arrival Trend + Live Multi-Line Chart */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Tren Harian Kedatangan Kapal Internasional (7 Hari)
              </span>
              <ExcelPasteModalButton
                title="Tempel Tren Harian Kedatangan Kapal"
                hint="Tempel 7 baris (Hari 1 s.d. 7) dengan kolom: [Opsional Tanggal], Pel. Balikpapan, Kuala Samboja, Tana Paser."
                onApplyRows={(grid) => {
                  const next = shipArrival.dailyTrend.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 4 ? 1 : 0;
                    return {
                      day: offset ? g[0] || row.day : row.day,
                      balikpapan: parseIndonesianNumber(g[offset]),
                      samboja: parseIndonesianNumber(g[offset + 1]),
                      tanaPaser: parseIndonesianNumber(g[offset + 2]),
                    };
                  });
                  updateShipArrival({ dailyTrend: next });
                }}
              />
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Tgl</th>
                    <th className="text-right px-2 py-2 font-semibold">Balikpapan</th>
                    <th className="text-right px-2 py-2 font-semibold">Kuala Samboja</th>
                    <th className="text-right px-2 py-2 font-semibold">Tana Paser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipArrival.dailyTrend.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono-num font-semibold">{row.day}</td>
                      {(["balikpapan", "samboja", "tanaPaser"] as const).map((field) => (
                        <td key={field} className="px-2 py-1 text-right">
                          <input
                            type="number"
                            min={0}
                            value={row[field]}
                            onChange={(e) => {
                              const next = [...shipArrival.dailyTrend];
                              next[idx] = { ...row, [field]: Number(e.target.value) || 0 };
                              updateShipArrival({ dailyTrend: next });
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
            <WilkerMultiLineChart
              data={shipArrival.dailyTrend}
              title={`Distribusi Kedatangan Kapal Internasional (${weekLabel})`}
            />
          </div>
        </div>

        <NarrationBox
          label="Narasi Kedatangan Kapal Internasional"
          value={shipArrival.narration}
          onChange={(narration) => updateShipArrival({ narration })}
          sectionTitle="Pengawasan Kedatangan Kapal Internasional (Status Karantina & RBA)"
          weekLabel={weekLabel}
          dateRange={dateRange}
          dataSummary={{
            totalInternational: shipArrival.totalInternational,
            wilker: {
              balikpapan: shipArrival.wilkerBalikpapan,
              tanaPaser: shipArrival.wilkerTanaPaser,
              samboja: shipArrival.wilkerSamboja,
            },
            rba: shipArrival.rba,
            dailyTrend: shipArrival.dailyTrend,
            countries: shipArrival.countries,
          }}
        />
      </section>

      {/* A2: Keberangkatan Kapal Internasional & Domestik */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          A.2 Keberangkatan Kapal Internasional & Domestik
        </h3>

        {/* Keberangkatan Internasional 7 Hari */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Tren Harian Keberangkatan Kapal Internasional
              </span>
              <ExcelPasteModalButton
                title="Tempel Keberangkatan Kapal Internasional"
                hint="Tempel 7 baris angka (atau Tanggal + Jumlah)."
                onApplyRows={(grid) => {
                  const next = shipDeparture.dailyIntl.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    return {
                      day: g.length >= 2 ? g[0] || row.day : row.day,
                      count: parseIndonesianNumber(g.length >= 2 ? g[1] : g[0]),
                    };
                  });
                  updateShipDeparture({ dailyIntl: next });
                }}
              />
            </div>
            <div className="grid grid-cols-7 gap-2 border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              {shipDeparture.dailyIntl.map((row, idx) => (
                <div key={idx} className="space-y-1 text-center">
                  <div className="text-[11px] font-mono-num font-semibold text-slate-600">
                    Tgl {row.day}
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={row.count}
                    onChange={(e) => {
                      const next = [...shipDeparture.dailyIntl];
                      next[idx] = { ...row, count: Number(e.target.value) || 0 };
                      updateShipDeparture({ dailyIntl: next });
                    }}
                    className="w-full text-center rounded border border-slate-300 bg-white px-1 py-1.5 text-xs font-mono-num"
                  />
                </div>
              ))}
            </div>
            <NarrationBox
              label="Narasi Keberangkatan Kapal Internasional"
              value={shipDeparture.narrationIntl}
              onChange={(narrationIntl) => updateShipDeparture({ narrationIntl })}
              sectionTitle="Keberangkatan Kapal Internasional"
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={shipDeparture.dailyIntl}
              rows={2}
            />
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <SingleLineChart
              data={shipDeparture.dailyIntl}
              title={`Distribusi Keberangkatan Alat Angkut Internasional (${weekLabel})`}
              seriesName="Kapal"
              color="#DC2626"
            />
          </div>
        </div>

        {/* Keberangkatan Kapal Domestik 7 Hari */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start pt-2 border-t border-slate-100">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Tren Harian Keberangkatan Kapal Domestik per Wilker
              </span>
              <ExcelPasteModalButton
                title="Tempel Keberangkatan Kapal Domestik"
                hint="Tempel 7 baris: [Opsional Tgl], Pel. Balikpapan, Pel. Kuala Samboja, Pel. Tana Paser."
                onApplyRows={(grid) => {
                  const next = shipDeparture.dailyDomestic.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 4 ? 1 : 0;
                    return {
                      day: offset ? g[0] || row.day : row.day,
                      balikpapan: parseIndonesianNumber(g[offset]),
                      samboja: parseIndonesianNumber(g[offset + 1]),
                      tanaPaser: parseIndonesianNumber(g[offset + 2]),
                    };
                  });
                  updateShipDeparture({ dailyDomestic: next });
                }}
              />
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Tgl</th>
                    <th className="text-right px-2 py-2 font-semibold">Balikpapan</th>
                    <th className="text-right px-2 py-2 font-semibold">Kuala Samboja</th>
                    <th className="text-right px-2 py-2 font-semibold">Tana Paser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipDeparture.dailyDomestic.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono-num font-semibold">{row.day}</td>
                      {(["balikpapan", "samboja", "tanaPaser"] as const).map((field) => (
                        <td key={field} className="px-2 py-1 text-right">
                          <input
                            type="number"
                            min={0}
                            value={row[field]}
                            onChange={(e) => {
                              const next = [...shipDeparture.dailyDomestic];
                              next[idx] = { ...row, [field]: Number(e.target.value) || 0 };
                              updateShipDeparture({ dailyDomestic: next });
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
            <WilkerMultiLineChart
              data={shipDeparture.dailyDomestic}
              title={`Distribusi Keberangkatan Kapal Domestik (${weekLabel})`}
              colors={["#DC2626", "#16A34A", "#2563EB"]}
            />
          </div>
        </div>

        {/* Rekap Total Keberangkatan Domestik vs Internasional */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start pt-2 border-t border-slate-100">
          <div className="space-y-3">
            <span className="block text-xs font-semibold text-slate-700">
              Rekap Total Keberangkatan Domestik vs Internasional per Wilker
            </span>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Wilayah Kerja</th>
                    <th className="text-right px-2 py-2 font-semibold text-blue-700">Domestik</th>
                    <th className="text-right px-2 py-2 font-semibold text-orange-600">Internasional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipDeparture.compareWilker.map((row, idx) => (
                    <tr key={row.wilker}>
                      <td className="px-3 py-2 font-medium text-slate-800">{row.wilker}</td>
                      <td className="px-2 py-1.5 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.domestik}
                          onChange={(e) => {
                            const next = [...shipDeparture.compareWilker];
                            next[idx] = { ...row, domestik: Number(e.target.value) || 0 };
                            updateShipDeparture({ compareWilker: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.internasional}
                          onChange={(e) => {
                            const next = [...shipDeparture.compareWilker];
                            next[idx] = { ...row, internasional: Number(e.target.value) || 0 };
                            updateShipDeparture({ compareWilker: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <NarrationBox
              label="Narasi Keberangkatan Kapal Domestik & Rekapitulasi"
              value={shipDeparture.narrationDomestic}
              onChange={(narrationDomestic) => updateShipDeparture({ narrationDomestic })}
              sectionTitle="Pengawasan Keberangkatan Kapal Domestik & Perbandingan Internasional"
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={{
                dailyDomestic: shipDeparture.dailyDomestic,
                compareWilker: shipDeparture.compareWilker,
              }}
            />
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <DepartureCompareBarChart
              data={shipDeparture.compareWilker}
              title={`Keberangkatan Kapal Domestik vs Internasional (${weekLabel})`}
            />
          </div>
        </div>
      </section>

      {/* A3: Pengawasan Pesawat Internasional & Domestik */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <h3 className="font-display font-bold text-base text-[#008080] border-b border-slate-100 pb-3">
          A.3 Pengawasan Pesawat Internasional & Domestik (Bandara SAMS Sepinggan)
        </h3>

        {/* Pesawat Internasional */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Pesawat Internasional — Kedatangan vs Keberangkatan (7 Hari)
              </span>
              <ExcelPasteModalButton
                title="Tempel Data Pesawat Internasional"
                hint="Tempel 7 baris: [Opsional Tgl], Kedatangan, Keberangkatan."
                onApplyRows={(grid) => {
                  const next = flights.dailyIntl.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 3 ? 1 : 0;
                    return {
                      day: offset ? g[0] || row.day : row.day,
                      kedatangan: parseIndonesianNumber(g[offset]),
                      keberangkatan: parseIndonesianNumber(g[offset + 1]),
                    };
                  });
                  updateFlights({ dailyIntl: next });
                }}
              />
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Tgl</th>
                    <th className="text-right px-3 py-2 font-semibold text-blue-700">Kedatangan</th>
                    <th className="text-right px-3 py-2 font-semibold text-orange-600">Keberangkatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {flights.dailyIntl.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono-num font-semibold">{row.day}</td>
                      <td className="px-3 py-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.kedatangan}
                          onChange={(e) => {
                            const next = [...flights.dailyIntl];
                            next[idx] = { ...row, kedatangan: Number(e.target.value) || 0 };
                            updateFlights({ dailyIntl: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                      <td className="px-3 py-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.keberangkatan}
                          onChange={(e) => {
                            const next = [...flights.dailyIntl];
                            next[idx] = { ...row, keberangkatan: Number(e.target.value) || 0 };
                            updateFlights({ dailyIntl: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <NarrationBox
              label="Narasi Pengawasan Pesawat Internasional"
              value={flights.narrationIntl}
              onChange={(narrationIntl) => updateFlights({ narrationIntl })}
              sectionTitle="Pengawasan Pesawat Internasional di Bandara SAMS Sepinggan"
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={flights.dailyIntl}
            />
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <FlightDualLineChart
              data={flights.dailyIntl}
              title={`Distribusi Mobilisasi Pesawat Internasional Bandara SAMS Sepinggan (${weekLabel})`}
            />
          </div>
        </div>

        {/* Pesawat Domestik */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start pt-3 border-t border-slate-100">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Pesawat Domestik — Kedatangan vs Keberangkatan (7 Hari)
              </span>
              <ExcelPasteModalButton
                title="Tempel Data Pesawat Domestik"
                hint="Tempel 7 baris: [Opsional Tgl], Kedatangan, Keberangkatan."
                onApplyRows={(grid) => {
                  const next = flights.dailyDomestic.map((row, idx) => {
                    const g = grid[idx];
                    if (!g) return row;
                    const offset = g.length >= 3 ? 1 : 0;
                    return {
                      day: offset ? g[0] || row.day : row.day,
                      kedatangan: parseIndonesianNumber(g[offset]),
                      keberangkatan: parseIndonesianNumber(g[offset + 1]),
                    };
                  });
                  updateFlights({ dailyDomestic: next });
                }}
              />
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Tgl</th>
                    <th className="text-right px-3 py-2 font-semibold text-blue-700">Kedatangan</th>
                    <th className="text-right px-3 py-2 font-semibold text-orange-600">Keberangkatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {flights.dailyDomestic.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono-num font-semibold">{row.day}</td>
                      <td className="px-3 py-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.kedatangan}
                          onChange={(e) => {
                            const next = [...flights.dailyDomestic];
                            next[idx] = { ...row, kedatangan: Number(e.target.value) || 0 };
                            updateFlights({ dailyDomestic: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                      <td className="px-3 py-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.keberangkatan}
                          onChange={(e) => {
                            const next = [...flights.dailyDomestic];
                            next[idx] = { ...row, keberangkatan: Number(e.target.value) || 0 };
                            updateFlights({ dailyDomestic: next });
                          }}
                          className="w-20 text-right rounded border border-slate-300 px-2 py-1 font-mono-num"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <NarrationBox
              label="Narasi Pengawasan Pesawat Domestik"
              value={flights.narrationDomestic}
              onChange={(narrationDomestic) => updateFlights({ narrationDomestic })}
              sectionTitle="Pengawasan Pesawat Domestik di Bandara SAMS Sepinggan"
              weekLabel={weekLabel}
              dateRange={dateRange}
              dataSummary={flights.dailyDomestic}
            />
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <FlightDualLineChart
              data={flights.dailyDomestic}
              title={`Distribusi Mobilisasi Pesawat Domestik Bandara SAMS Sepinggan (${weekLabel})`}
            />
          </div>
        </div>
      </section>

      <RubricPhotoDocumentationSection
        data={data}
        onChange={onChange}
        rubricGroups={["A"]}
        heading="A.4 Foto Dokumentasi Rubrik Alat Angkut (Hal. 1 – 3)"
      />
    </div>
  );
}
