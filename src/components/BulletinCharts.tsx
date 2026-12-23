import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";
import {
  RbaRow,
  DailyWilkerRow,
  DailySingleRow,
  DepartureCompareRow,
  DailyFlightRow,
  DailySshpRow,
  IspaWeekRow,
  SkdrUnitMatrix,
} from "../types/bulletin";

const UNIT_COLORS = ["#0B2D48", "#16A34A", "#DC2626", "#F59E0B", "#008080"];

export function RbaGroupedBarChart({
  data,
  title,
  height = 200,
}: {
  data: RbaRow[];
  title: string;
  height?: number;
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 18, right: 12, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="wilker" tick={{ fontSize: 10, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="merah" name="Merah" fill="#DC2626" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="merah" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: "#DC2626" }} />
            </Bar>
            <Bar dataKey="kuning" name="Kuning" fill="#EAB308" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="kuning" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: "#B45309" }} />
            </Bar>
            <Bar dataKey="hijau" name="Hijau" fill="#16A34A" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="hijau" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: "#15803D" }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function WilkerMultiLineChart({
  data,
  title,
  height = 195,
  colors = ["#0B2D48", "#16A34A", "#DC2626"],
}: {
  data: DailyWilkerRow[];
  title: string;
  height?: number;
  colors?: [string, string, string];
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 16, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="balikpapan"
              name="Pel. Laut Balikpapan"
              stroke={colors[0]}
              strokeWidth={2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="balikpapan" position="top" style={{ fontSize: 9, fontWeight: 700, fill: colors[0] }} />
            </Line>
            <Line
              type="monotone"
              dataKey="samboja"
              name="Pel. Laut Kuala Samboja"
              stroke={colors[1]}
              strokeWidth={2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="samboja" position="top" style={{ fontSize: 9, fontWeight: 700, fill: colors[1] }} />
            </Line>
            <Line
              type="monotone"
              dataKey="tanaPaser"
              name="Pel. Laut Tana Paser"
              stroke={colors[2]}
              strokeWidth={2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="tanaPaser" position="bottom" style={{ fontSize: 9, fontWeight: 700, fill: colors[2] }} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SingleLineChart({
  data,
  title,
  seriesName = "Jumlah",
  color = "#DC2626",
  height = 195,
}: {
  data: DailySingleRow[];
  title: string;
  seriesName?: string;
  color?: string;
  height?: number;
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 16, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="count"
              name={seriesName}
              stroke={color}
              strokeWidth={2.2}
              dot={{ r: 4, fill: color }}
              isAnimationActive={false}
            >
              <LabelList dataKey="count" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: color }} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DepartureCompareBarChart({
  data,
  title,
  height = 195,
}: {
  data: DepartureCompareRow[];
  title: string;
  height?: number;
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 18, right: 12, left: -10, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="wilker" tick={{ fontSize: 9.5, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="domestik" name="Domestik" fill="#2563EB" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="domestik" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: "#1E40AF" }} />
            </Bar>
            <Bar dataKey="internasional" name="Internasional" fill="#F97316" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="internasional" position="top" style={{ fontSize: 9.5, fontWeight: 700, fill: "#C2410C" }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function FlightDualLineChart({
  data,
  title,
  height = 200,
}: {
  data: DailyFlightRow[];
  title: string;
  height?: number;
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 16, left: -12, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="kedatangan"
              name="Kedatangan"
              stroke="#2563EB"
              strokeWidth={2.2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="kedatangan" position="bottom" style={{ fontSize: 9, fontWeight: 700, fill: "#1D4ED8" }} />
            </Line>
            <Line
              type="monotone"
              dataKey="keberangkatan"
              name="Keberangkatan"
              stroke="#F97316"
              strokeWidth={2.2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="keberangkatan" position="top" style={{ fontSize: 9, fontWeight: 700, fill: "#C2410C" }} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SshpMultiLineChart({
  data,
  title,
  height = 200,
}: {
  data: DailySshpRow[];
  title: string;
  height?: number;
}) {
  return (
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0B2D48] text-center mb-1.5 leading-snug">
        {title}
      </div>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 16, left: -10, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#334155" }} />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line
              type="monotone"
              dataKey="hijau"
              name="Hijau"
              stroke="#16A34A"
              strokeWidth={2.2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="hijau" position="top" style={{ fontSize: 9, fontWeight: 700, fill: "#15803D" }} />
            </Line>
            <Line
              type="monotone"
              dataKey="kuning"
              name="Kuning"
              stroke="#EAB308"
              strokeWidth={2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="kuning" position="top" style={{ fontSize: 9, fontWeight: 700, fill: "#B45309" }} />
            </Line>
            <Line
              type="monotone"
              dataKey="merah"
              name="Merah"
              stroke="#DC2626"
              strokeWidth={2}
              dot={{ r: 3.5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function IspaComboChart({
  data,
  regionLabel,
  height = 145,
}: {
  data: IspaWeekRow[];
  regionLabel: string;
  height?: number;
}) {
  const lastFour = data.slice(-4);
  return (
    <div className="w-full grid grid-cols-12 gap-2 items-end">
      <div className="col-span-9">
        <div className="text-[11px] font-bold text-[#0B2D48] mb-1">{regionLabel} (M-1 s.d. M-{data.length})</div>
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="week" tick={{ fontSize: 8.5, fill: "#475569" }} interval={5} />
              <YAxis yAxisId="left" tick={{ fontSize: 8.5, fill: "#64748B" }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 8.5, fill: "#D97706" }} domain={[24, 38]} />
              <Tooltip contentStyle={{ fontSize: 10.5, borderRadius: 6 }} />
              <Bar yAxisId="left" dataKey="kasus" name="Kasus ISPA" fill="#93C5FD" radius={[1, 1, 0, 0]} isAnimationActive={false} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="kasus"
                name="Tren Kasus"
                stroke="#1D4ED8"
                strokeWidth={1.6}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="suhu"
                name="Indeks Suhu (°C)"
                stroke="#F59E0B"
                strokeWidth={1.5}
                strokeDasharray="3 2"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4 Minggu Akhir Mini Panel */}
      <div className="col-span-3 border border-slate-200 rounded p-1.5 bg-slate-50/70">
        <div className="bg-[#0B2D48] text-white text-[8.5px] font-bold text-center py-0.5 rounded-xs mb-1">
          4 MINGGU AKHIR
        </div>
        <div style={{ width: "100%", height: Math.max(95, height - 30) }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={lastFour} margin={{ top: 10, right: 4, left: -24, bottom: 0 }}>
              <XAxis dataKey="week" tick={{ fontSize: 8, fill: "#334155" }} />
              <YAxis tick={{ fontSize: 8, fill: "#64748B" }} />
              <Bar dataKey="kasus" fill="#60A5FA" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="kasus" position="top" style={{ fontSize: 7.5, fontWeight: 700, fill: "#1E3A8A" }} />
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function SkdrClusteredBarChart({
  matrix,
  weekNumber,
  dateRange,
  height = 175,
}: {
  matrix: SkdrUnitMatrix;
  weekNumber: number;
  dateRange: string;
  height?: number;
}) {
  const chartData = matrix.rows.map((row) => {
    const obj: Record<string, string | number> = {
      disease: row.disease || "-",
    };
    matrix.units.forEach((u, idx) => {
      obj[`u_${idx}`] = row.counts[idx] ?? 0;
    });
    return obj;
  });

  return (
    <div className="w-full">
      <div className="text-[10px] font-bold text-[#0B2D48] text-center mb-1 leading-snug">
        Distribusi Penyakit Potensial KLB di Unit Pelapor {matrix.regionTitle} M {weekNumber} ({dateRange})
      </div>
      {chartData.length === 0 ? (
        <div
          style={{ height }}
          className="flex items-center justify-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded"
        >
          Belum ada data penyakit untuk ditampilkan.
        </div>
      ) : (
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 14, right: 8, left: -18, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="disease"
                tick={{ fontSize: 8, fill: "#334155" }}
                interval={0}
              />
              <YAxis tick={{ fontSize: 8.5, fill: "#64748B" }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 10.5, borderRadius: 6 }} />
              <Legend wrapperStyle={{ fontSize: 8.5, lineHeight: "1.15" }} />
              {matrix.units.map((unit, idx) => (
                <Bar
                  key={`${idx}-${unit}`}
                  dataKey={`u_${idx}`}
                  name={unit}
                  fill={UNIT_COLORS[idx % UNIT_COLORS.length]}
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey={`u_${idx}`}
                    position="top"
                    style={{ fontSize: 7.5, fontWeight: 700, fill: UNIT_COLORS[idx % UNIT_COLORS.length] }}
                  />
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
