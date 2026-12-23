import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import kaltimAtlas from "../data/kaltim-topo.json";
import { EbsRegionRow } from "../types/bulletin";

interface KaltimProps {
  provinsi?: string;
  kabkot?: string;
}

const REGION_ALIASES: Record<string, string> = {
  paser: "Paser",
  "kab. paser": "Paser",
  "kabupaten paser": "Paser",
  "tana paser": "Paser",
  "tanah grogot": "Paser",
  kubar: "Kutai Barat",
  "kab. kubar": "Kutai Barat",
  "kutai barat": "Kutai Barat",
  "kab. kutai barat": "Kutai Barat",
  "kabupaten kutai barat": "Kutai Barat",
  kukar: "Kutai Kartanegara",
  "kab. kukar": "Kutai Kartanegara",
  "kutai kartanegara": "Kutai Kartanegara",
  "kab. kutai kartanegara": "Kutai Kartanegara",
  "kabupaten kutai kartanegara": "Kutai Kartanegara",
  kutim: "Kutai Timur",
  "kab. kutim": "Kutai Timur",
  "kutai timur": "Kutai Timur",
  "kab. kutai timur": "Kutai Timur",
  "kabupaten kutai timur": "Kutai Timur",
  berau: "Berau",
  "kab. berau": "Berau",
  "kabupaten berau": "Berau",
  ppu: "Penajam Paser Utara",
  "kab. ppu": "Penajam Paser Utara",
  "penajam paser utara": "Penajam Paser Utara",
  "kab. penajam paser utara": "Penajam Paser Utara",
  "kabupaten penajam paser utara": "Penajam Paser Utara",
  penajam: "Penajam Paser Utara",
  "mahakam ulu": "Mahakam Ulu",
  "kab. mahakam ulu": "Mahakam Ulu",
  "kabupaten mahakam ulu": "Mahakam Ulu",
  mahulu: "Mahakam Ulu",
  balikpapan: "Balikpapan",
  "kota balikpapan": "Balikpapan",
  samarinda: "Samarinda",
  "kota samarinda": "Samarinda",
  bontang: "Bontang",
  "kota bontang": "Bontang",
};

const SHORT_LABEL: Record<string, string> = {
  "Mahakam Ulu": "Mahakam Ulu",
  "Kutai Barat": "Kutai Barat",
  "Kutai Kartanegara": "Kukar",
  "Kutai Timur": "Kutai Timur",
  Berau: "Berau",
  Paser: "Paser",
  "Penajam Paser Utara": "PPU",
  Balikpapan: "Balikpapan",
  Samarinda: "Samarinda",
  Bontang: "Bontang",
};

function resolveKabkot(input: string): string | null {
  const clean = input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (REGION_ALIASES[clean]) return REGION_ALIASES[clean];
  for (const [alias, canonical] of Object.entries(REGION_ALIASES)) {
    if (clean.includes(alias)) return canonical;
  }
  return null;
}

const KALTIM_FC: FeatureCollection<Geometry, KaltimProps> = (() => {
  const topology = kaltimAtlas as unknown as Topology<{
    "kalimantan-timur": GeometryCollection<KaltimProps>;
  }>;
  return feature(
    topology,
    topology.objects["kalimantan-timur"]
  ) as unknown as FeatureCollection<Geometry, KaltimProps>;
})();

// Precompute EBS portrait map (300 x 345) matching col-span-5 h-[345px]
const EBS_WIDTH = 300;
const EBS_HEIGHT = 345;
const EBS_MAP = (() => {
  const projection = geoMercator().fitExtent(
    [
      [12, 26],
      [230, 294],
    ],
    KALTIM_FC
  );
  const pathGenerator = geoPath(projection);
  const shapes = KALTIM_FC.features.map((feat, idx) => {
    const name = feat.properties?.kabkot ?? `Reg-${idx}`;
    return {
      name,
      d: pathGenerator(feat) ?? "",
      centroid: pathGenerator.centroid(feat) as [number, number],
    };
  });
  const byName = new Map(shapes.map((s) => [s.name, s]));
  return { shapes, byName };
})();

// Non-overlapping label placement for EBS map (eastern coastal cities use crisp leader lines)
const EBS_LABEL_LAYOUT: Record<
  string,
  {
    lx: number;
    ly: number;
    anchor: "start" | "middle" | "end";
    leader?: boolean;
  }
> = {
  Berau: { lx: 158, ly: 74, anchor: "middle" },
  "Kutai Timur": { lx: 150, ly: 116, anchor: "middle" },
  "Mahakam Ulu": { lx: 56, ly: 124, anchor: "middle" },
  "Kutai Kartanegara": { lx: 122, ly: 150, anchor: "middle" },
  "Kutai Barat": { lx: 84, ly: 199, anchor: "middle" },
  Paser: { lx: 96, ly: 256, anchor: "middle" },
  Bontang: { lx: 222, ly: 158, anchor: "start", leader: true },
  Samarinda: { lx: 222, ly: 184, anchor: "start", leader: true },
  Balikpapan: { lx: 222, ly: 212, anchor: "start", leader: true },
  "Penajam Paser Utara": { lx: 222, ly: 238, anchor: "start", leader: true },
};

// Simple decorative lat/lng grid lines matching WorldEmergingMapSvg aesthetic
function GraticuleLines({
  width,
  height,
  stepX = 48,
  stepY = 48,
}: {
  width: number;
  height: number;
  stepX?: number;
  stepY?: number;
}) {
  const verticals: number[] = [];
  for (let x = stepX; x < width; x += stepX) verticals.push(x);
  const horizontals: number[] = [];
  for (let y = stepY; y < height; y += stepY) horizontals.push(y);

  return (
    <g stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2.5 2.5" opacity="0.72">
      {verticals.map((x) => (
        <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={height} />
      ))}
      {horizontals.map((y) => (
        <line key={`h-${y}`} x1={0} y1={y} x2={width} y2={y} />
      ))}
    </g>
  );
}

/**
 * Peta vektor Kalimantan Timur bergaya sama dengan Peta Dunia Situasi Penyakit Emerging
 * untuk Halaman Data Event-Based Surveilans (EBS / SKDR) Provinsi Kalimantan Timur.
 */
export function KaltimEbsVectorMap({ regions }: { regions: EbsRegionRow[] }) {
  const { statusByKabkot, alertCount, nihilCount } = useMemo(() => {
    const map = new Map<string, { hasAlert: boolean; diseases: string; rawLabel: string }>();
    let alerts = 0;
    let nihils = 0;

    regions.forEach((r) => {
      const kabkot = resolveKabkot(r.region);
      const text = r.diseases.trim();
      const hasAlert =
        text.length > 0 &&
        text !== "-" &&
        !text.toLowerCase().includes("tidak ada laporan") &&
        !text.toLowerCase().includes("nihil");

      if (hasAlert) alerts += 1;
      else nihils += 1;

      if (kabkot) {
        map.set(kabkot, {
          hasAlert,
          diseases: text || "Tidak Ada Laporan",
          rawLabel: r.region,
        });
      }
    });

    return { statusByKabkot: map, alertCount: alerts, nihilCount: nihils };
  }, [regions]);

  return (
    <svg
      viewBox={`0 0 ${EBS_WIDTH} ${EBS_HEIGHT}`}
      className="w-full h-full rounded-lg border border-[#BFDBFE]"
      aria-label="Peta Sebaran Event-Based Surveilans (EBS) Kalimantan Timur"
    >
      <defs>
        <linearGradient id="ebsOceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      {/* Ocean backdrop */}
      <rect width={EBS_WIDTH} height={EBS_HEIGHT} fill="url(#ebsOceanGrad)" />
      <GraticuleLines width={EBS_WIDTH} height={EBS_HEIGHT} stepX={50} stepY={50} />

      {/* Top micro header label */}
      <text
        x="10"
        y="16"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
        fill="#0B2D48"
        opacity="0.82"
      >
        PROV. KALIMANTAN TIMUR
      </text>

      {/* All 10 Kab/Kota Polygons */}
      <g>
        {EBS_MAP.shapes.map((shape) => {
          const info = statusByKabkot.get(shape.name);
          const fillColor = !info
            ? "#EA8C24"
            : info.hasAlert
            ? "#DC2626"
            : "#0D9488";
          const fillOpacity = !info ? 0.72 : info.hasAlert ? 0.92 : 0.88;

          return (
            <path
              key={shape.name}
              d={shape.d}
              fill={fillColor}
              fillOpacity={fillOpacity}
              stroke="#FFFFFF"
              strokeWidth={shape.name === "Balikpapan" || shape.name === "Samarinda" || shape.name === "Bontang" ? 0.9 : 1}
            >
              <title>
                {shape.name}: {info ? info.diseases : "Belum ada data"}
              </title>
            </path>
          );
        })}
      </g>

      {/* Leader lines for compact coastal cities & PPU */}
      <g stroke="#0B2D48" strokeWidth="0.8" strokeOpacity="0.55" fill="none">
        {EBS_MAP.shapes.map((shape) => {
          const layout = EBS_LABEL_LAYOUT[shape.name];
          if (!layout?.leader) return null;
          const [cx, cy] = shape.centroid;
          return (
            <polyline
              key={`leader-${shape.name}`}
              points={`${cx},${cy} ${layout.lx - 10},${layout.ly - 2.5} ${layout.lx - 3},${layout.ly - 2.5}`}
            />
          );
        })}
      </g>

      {/* Pin Markers & Crisp Non-Overlapping Labels */}
      <g>
        {EBS_MAP.shapes.map((shape) => {
          const [cx, cy] = shape.centroid;
          const layout = EBS_LABEL_LAYOUT[shape.name];
          if (!layout) return null;
          const display = SHORT_LABEL[shape.name] ?? shape.name;

          return (
            <g key={`pin-${shape.name}`}>
              <circle
                cx={cx}
                cy={cy}
                r="3.8"
                fill="#0B2D48"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <circle cx={cx} cy={cy} r="1.3" fill="#FACC15" />
              <text
                x={layout.lx}
                y={layout.ly}
                textAnchor={layout.anchor}
                fontSize="8"
                fontWeight="700"
                fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                fill="#0B2D48"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                paintOrder="stroke"
              >
                {display}
              </text>
            </g>
          );
        })}
      </g>

      {/* Bottom Legend Bar matching WorldEmergingMapSvg */}
      <g transform="translate(8, 312)">
        <rect
          x="0"
          y="0"
          width="284"
          height="24"
          rx="4"
          fill="#FFFFFF"
          fillOpacity="0.94"
          stroke="#CBD5E1"
          strokeWidth="0.7"
        />
        <rect x="8" y="7.5" width="9" height="9" rx="1.5" fill="#DC2626" />
        <text
          x="21"
          y="14.8"
          fontSize="8"
          fontWeight="700"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#0B2D48"
        >
          Ada Laporan ({alertCount})
        </text>
        <rect x="104" y="7.5" width="9" height="9" rx="1.5" fill="#0D9488" />
        <text
          x="117"
          y="14.8"
          fontSize="8"
          fontWeight="600"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#475569"
        >
          Nihil ({nihilCount})
        </text>
        <circle cx="176" cy="12" r="3.6" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="176" cy="12" r="1.2" fill="#FACC15" />
        <text
          x="184"
          y="14.8"
          fontSize="8"
          fontWeight="600"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#475569"
        >
          Titik Wilayah EBS
        </text>
      </g>
    </svg>
  );
}

// Precompute MBG landscape map (410 x 165) matching col-span-7 h-[165px]
const MBG_WIDTH = 410;
const MBG_HEIGHT = 165;
const MBG_MAP = (() => {
  const projection = geoMercator().fitExtent(
    [
      [108, 10],
      [252, 152],
    ],
    KALTIM_FC
  );
  const pathGenerator = geoPath(projection);
  const shapes = KALTIM_FC.features.map((feat, idx) => {
    const name = feat.properties?.kabkot ?? `Reg-${idx}`;
    return {
      name,
      d: pathGenerator(feat) ?? "",
      centroid: pathGenerator.centroid(feat) as [number, number],
    };
  });
  const byName = new Map(shapes.map((s) => [s.name, s]));
  return { shapes, byName };
})();

/**
 * Peta vektor Kalimantan Timur bergaya sama dengan Peta Dunia Situasi Penyakit Emerging
 * untuk Halaman Pengawasan Program Makan Bergizi Gratis (MBG).
 */
export function MbgRegionsVectorMap({
  wilayahSekolah,
  kasusKeracunan = 0,
}: {
  wilayahSekolah: string[];
  kasusKeracunan?: number;
}) {
  const hasCases = kasusKeracunan > 0;
  const activeColor = hasCases ? "#DC2626" : "#006652";

  const { activeSet, calloutItems } = useMemo(() => {
    const set = new Set<string>();
    const items: Array<{
      key: string;
      label: string;
      cx: number;
      cy: number;
      ly: number;
      matched: boolean;
    }> = [];

    wilayahSekolah.slice(0, 6).forEach((raw) => {
      const kabkot = resolveKabkot(raw);
      if (kabkot) {
        if (set.has(kabkot)) return;
        set.add(kabkot);
        const shape = MBG_MAP.byName.get(kabkot);
        items.push({
          key: `${kabkot}-${raw}`,
          label: raw.trim(),
          cx: shape ? shape.centroid[0] : 185,
          cy: shape ? shape.centroid[1] : 95,
          ly: 0,
          matched: Boolean(shape),
        });
      } else if (raw.trim()) {
        items.push({
          key: `other-${raw}`,
          label: raw.trim(),
          cx: 185,
          cy: 95,
          ly: 0,
          matched: false,
        });
      }
    });

    // Sort top-to-bottom by geographic Y (and east-to-west on ties) so leader lines never cross
    items.sort((a, b) =>
      Math.abs(a.cy - b.cy) < 4 ? b.cx - a.cx : a.cy - b.cy
    );
    const startY = Math.max(40, 82 - ((items.length - 1) * 20) / 2);
    items.forEach((item, idx) => {
      item.ly = startY + idx * 20;
    });

    return { activeSet: set, calloutItems: items };
  }, [wilayahSekolah]);

  return (
    <svg
      viewBox={`0 0 ${MBG_WIDTH} ${MBG_HEIGHT}`}
      className="w-full h-full rounded-lg border border-[#BFDBFE]"
      aria-label="Peta Wilayah Pengawasan Program MBG di Kalimantan Timur"
    >
      <defs>
        <linearGradient id="mbgOceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      {/* Ocean backdrop */}
      <rect width={MBG_WIDTH} height={MBG_HEIGHT} fill="url(#mbgOceanGrad)" />
      <GraticuleLines width={MBG_WIDTH} height={MBG_HEIGHT} stepX={52} stepY={42} />

      {/* Left Title & Legend Panel */}
      <g transform="translate(10, 12)">
        <text
          x="0"
          y="9"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#0B2D48"
        >
          KALIMANTAN TIMUR
        </text>
        <text
          x="0"
          y="20"
          fontSize="7"
          fontWeight="600"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#475569"
        >
          Peta Pengawasan MBG
        </text>

        <rect
          x="0"
          y="92"
          width="102"
          height="50"
          rx="4"
          fill="#FFFFFF"
          fillOpacity="0.93"
          stroke="#CBD5E1"
          strokeWidth="0.7"
        />
        <rect x="7" y="100" width="8.5" height="8.5" rx="1.5" fill={activeColor} />
        <text
          x="19"
          y="107"
          fontSize="7"
          fontWeight="700"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#0B2D48"
        >
          Lokasi MBG ({activeSet.size})
        </text>
        <rect x="7" y="114" width="8.5" height="8.5" rx="1.5" fill="#EA8C24" opacity="0.82" />
        <text
          x="19"
          y="121"
          fontSize="7"
          fontWeight="600"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#475569"
        >
          Kab/Kota Lainnya
        </text>
        <circle cx="11.2" cy="131.5" r="3.4" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="11.2" cy="131.5" r="1.1" fill="#FACC15" />
        <text
          x="19"
          y="134"
          fontSize="7"
          fontWeight="600"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#475569"
        >
          Titik Pemantauan
        </text>
      </g>

      {/* All 10 Kab/Kota Polygons */}
      <g>
        {MBG_MAP.shapes.map((shape) => {
          const isTarget = activeSet.has(shape.name);
          return (
            <path
              key={shape.name}
              d={shape.d}
              fill={isTarget ? activeColor : "#EA8C24"}
              fillOpacity={isTarget ? 0.94 : 0.78}
              stroke="#FFFFFF"
              strokeWidth={isTarget ? 0.95 : 0.6}
            >
              <title>
                {shape.name}
                {isTarget ? " (Wilayah Pengawasan MBG)" : ""}
              </title>
            </path>
          );
        })}
      </g>

      {/* Clean Leader Lines & Right Callout List */}
      <g>
        <text
          x="266"
          y="22"
          fontSize="7.2"
          fontWeight="700"
          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
          fill="#0B2D48"
          opacity="0.82"
        >
          WILAYAH FOKUS ({wilayahSekolah.length})
        </text>

        {calloutItems.map((item) => (
          <g key={item.key}>
            {item.matched && (
              <>
                <polyline
                  points={`${item.cx},${item.cy} 250,${item.ly} 262,${item.ly}`}
                  fill="none"
                  stroke="#0B2D48"
                  strokeWidth="0.85"
                  strokeOpacity="0.65"
                />
                <circle
                  cx={item.cx}
                  cy={item.cy}
                  r="3.8"
                  fill="#0B2D48"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <circle cx={item.cx} cy={item.cy} r="1.3" fill="#FACC15" />
              </>
            )}

            <rect
              x="264"
              y={item.ly - 8}
              width="136"
              height="16"
              rx="3"
              fill="#FFFFFF"
              fillOpacity="0.95"
              stroke={hasCases ? "#FCA5A5" : "#99F6E4"}
              strokeWidth="0.8"
            />
            <circle cx="272" cy={item.ly} r="2.6" fill={activeColor} />
            <text
              x="279"
              y={item.ly + 2.6}
              fontSize="7.6"
              fontWeight="700"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fill="#0B2D48"
            >
              {item.label.length > 26 ? `${item.label.slice(0, 24)}…` : item.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
