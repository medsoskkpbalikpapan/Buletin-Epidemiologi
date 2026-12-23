import React, { useMemo } from "react";
import { geoNaturalEarth1, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import worldAtlas from "world-atlas/countries-110m.json";
import { GlobalEmergingItem } from "../types/bulletin";

interface CountryProps {
  name?: string;
}

const COUNTRY_TO_ATLAS: Record<string, string> = {
  china: "China",
  tiongkok: "China",
  korsel: "South Korea",
  "korea selatan": "South Korea",
  "south korea": "South Korea",
  jepang: "Japan",
  japan: "Japan",
  singapura: "Singapore",
  singapore: "Singapore",
  indonesia: "Indonesia",
  thailand: "Thailand",
  australia: "Australia",
  afghanistan: "Afghanistan",
  pakistan: "Pakistan",
  kongo: "Dem. Rep. Congo",
  "rd kongo": "Dem. Rep. Congo",
  "rep. kongo": "Congo",
  congo: "Dem. Rep. Congo",
  nigeria: "Nigeria",
  "amerika serikat": "United States of America",
  usa: "United States of America",
  as: "United States of America",
  "united states": "United States of America",
  uruguay: "Uruguay",
  malaysia: "Malaysia",
  vietnam: "Vietnam",
  filipina: "Philippines",
  philippines: "Philippines",
  india: "India",
  "arab saudi": "Saudi Arabia",
  "saudi arabia": "Saudi Arabia",
  kenya: "Kenya",
  mesir: "Egypt",
  egypt: "Egypt",
  inggris: "United Kingdom",
  uk: "United Kingdom",
  prancis: "France",
  france: "France",
  jerman: "Germany",
  germany: "Germany",
  spanyol: "Spain",
  italy: "Italy",
  italia: "Italy",
  belanda: "Netherlands",
  brasil: "Brazil",
  brazil: "Brazil",
  kanada: "Canada",
  canada: "Canada",
  meksiko: "Mexico",
  mexico: "Mexico",
  rusia: "Russia",
  russia: "Russia",
  turki: "Turkey",
  turkey: "Turkey",
  "afrika selatan": "South Africa",
  "south africa": "South Africa",
  brunei: "Brunei",
  "brunei darussalam": "Brunei",
  hongkong: "Hong Kong",
  "hong kong": "Hong Kong",
  taiwan: "Taiwan",
  bangladesh: "Bangladesh",
  myanmar: "Myanmar",
  kamboja: "Cambodia",
  laos: "Laos",
  ethiopia: "Ethiopia",
  uganda: "Uganda",
  tanzania: "Tanzania",
  peru: "Peru",
  kolombia: "Colombia",
  argentina: "Argentina",
};

// Visual center overrides [lng, lat] for multi-island, archipelagic, or micro-state territories
const VISUAL_COORDS: Record<string, [number, number]> = {
  "United States of America": [-98.5, 39.5],
  China: [104.2, 35.8],
  "South Korea": [127.8, 36.2],
  Japan: [138.2, 36.4],
  Singapore: [103.82, 1.35],
  "Hong Kong": [114.17, 22.32],
  Brunei: [114.73, 4.54],
  Indonesia: [113.9, -1.5],
  Malaysia: [102.2, 3.8],
  Thailand: [100.8, 15.2],
  Australia: [134.5, -25.2],
  Russia: [95.0, 61.5],
  Canada: [-106.3, 56.1],
};

// Clean non-overlapping label placement offsets per atlas country name
const LABEL_OFFSETS: Record<
  string,
  { dx: number; dy: number; anchor: "start" | "middle" | "end" }
> = {
  "United States of America": { dx: 0, dy: -9, anchor: "middle" },
  Uruguay: { dx: 7, dy: 3, anchor: "start" },
  Nigeria: { dx: -7, dy: 3, anchor: "end" },
  "Dem. Rep. Congo": { dx: 7, dy: 4, anchor: "start" },
  Afghanistan: { dx: -6, dy: -6, anchor: "end" },
  Pakistan: { dx: 6, dy: 8, anchor: "start" },
  China: { dx: 0, dy: -9, anchor: "middle" },
  "South Korea": { dx: 6, dy: -6, anchor: "start" },
  Japan: { dx: 7, dy: 3, anchor: "start" },
  Thailand: { dx: -7, dy: -2, anchor: "end" },
  Singapore: { dx: -7, dy: 8, anchor: "end" },
  Indonesia: { dx: 7, dy: 7, anchor: "start" },
  Australia: { dx: 0, dy: 11, anchor: "middle" },
};

const MAP_WIDTH = 760;
const MAP_HEIGHT = 300;

function resolveAtlasName(countryInput: string): string {
  const key = countryInput.trim().toLowerCase();
  if (COUNTRY_TO_ATLAS[key]) return COUNTRY_TO_ATLAS[key];
  return countryInput.trim();
}

const PRECOMPUTED = (() => {
  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection<CountryProps>;
  }>;
  const geo = feature(
    topology,
    topology.objects.countries
  ) as unknown as FeatureCollection<Geometry, CountryProps>;

  const populatedFeatures = geo.features.filter(
    (f) => f.properties?.name !== "Antarctica" && String(f.id) !== "010"
  );

  const filteredCollection: FeatureCollection<Geometry, CountryProps> = {
    type: "FeatureCollection",
    features: populatedFeatures,
  };

  const projection = geoNaturalEarth1().fitExtent(
    [
      [12, 10],
      [MAP_WIDTH - 12, MAP_HEIGHT - 18],
    ],
    filteredCollection
  );

  const pathGenerator = geoPath(projection);
  const graticulePath = pathGenerator(geoGraticule10()) ?? "";
  const spherePath = pathGenerator({ type: "Sphere" }) ?? "";

  const countries = populatedFeatures.map((feat, idx) => {
    const name = feat.properties?.name ?? `Country-${idx}`;
    const d = pathGenerator(feat) ?? "";
    const centroid = pathGenerator.centroid(feat);
    return {
      id: String(feat.id ?? idx),
      name,
      d,
      centroid,
    };
  });

  const byName = new Map(
    countries.map((c) => [c.name.toLowerCase(), c])
  );

  return {
    spherePath,
    graticulePath,
    countries,
    byName,
    projection,
  };
})();

export function WorldEmergingMapSvg({
  items = [],
}: {
  items?: GlobalEmergingItem[];
}) {
  const { highlightedNames, markers } = useMemo(() => {
    const nameSet = new Set<string>();
    const markerList: Array<{
      key: string;
      displayLabel: string;
      diseaseCount: number;
      x: number;
      y: number;
      dx: number;
      dy: number;
      anchor: "start" | "middle" | "end";
    }> = [];

    items.forEach((item) => {
      const atlasName = resolveAtlasName(item.country);
      const lower = atlasName.toLowerCase();
      nameSet.add(lower);

      let coords: [number, number] | null = null;
      const override = VISUAL_COORDS[atlasName];
      if (override) {
        const projected = PRECOMPUTED.projection(override);
        if (projected) coords = [projected[0], projected[1]];
      } else {
        const matched = PRECOMPUTED.byName.get(lower);
        if (
          matched &&
          Number.isFinite(matched.centroid[0]) &&
          Number.isFinite(matched.centroid[1])
        ) {
          coords = [matched.centroid[0], matched.centroid[1]];
        }
      }

      if (coords) {
        const offset = LABEL_OFFSETS[atlasName] ?? {
          dx: 0,
          dy: -8,
          anchor: "middle" as const,
        };
        markerList.push({
          key: `${item.country}-${atlasName}`,
          displayLabel: item.country,
          diseaseCount: item.diseases.length,
          x: coords[0],
          y: coords[1],
          dx: offset.dx,
          dy: offset.dy,
          anchor: offset.anchor,
        });
      }
    });

    return { highlightedNames: nameSet, markers: markerList };
  }, [items]);

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="w-full h-full"
      aria-label="Peta Dunia Situasi Penyakit Infeksi Emerging Global"
    >
      <defs>
        <linearGradient id="worldOceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      {/* Globe Ocean Silhouette */}
      <path
        d={PRECOMPUTED.spherePath}
        fill="url(#worldOceanGrad)"
        stroke="#BFDBFE"
        strokeWidth="1.2"
      />

      {/* Latitude / Longitude Graticule */}
      <path
        d={PRECOMPUTED.graticulePath}
        fill="none"
        stroke="#CBD5E1"
        strokeWidth="0.4"
        strokeDasharray="2 2"
        opacity="0.7"
      />

      {/* All World Countries */}
      <g>
        {PRECOMPUTED.countries.map((country) => {
          if (!country.d) return null;
          const isAffected = highlightedNames.has(country.name.toLowerCase());
          return (
            <path
              key={`${country.id}-${country.name}`}
              d={country.d}
              fill={isAffected ? "#DC2626" : "#EA8C24"}
              fillOpacity={isAffected ? 0.94 : 0.85}
              stroke="#FFFFFF"
              strokeWidth={isAffected ? 0.7 : 0.45}
            >
              <title>{country.name}</title>
            </path>
          );
        })}
      </g>

      {/* Reported Country Pin Markers & Non-Overlapping Labels */}
      <g>
        {markers.map((m) => (
          <g key={m.key} transform={`translate(${m.x}, ${m.y})`}>
            <circle
              r="4.2"
              fill="#0B2D48"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            <circle r="1.4" fill="#FACC15" />
            <text
              x={m.dx}
              y={m.dy}
              textAnchor={m.anchor}
              fontSize="7.5"
              fontWeight="700"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fill="#0B2D48"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              paintOrder="stroke"
            >
              {m.displayLabel}
            </text>
          </g>
        ))}
      </g>

      {/* Compact Legend */}
      <g transform="translate(14, 274)">
        <rect
          x="0"
          y="0"
          width="335"
          height="20"
          rx="4"
          fill="#FFFFFF"
          fillOpacity="0.92"
          stroke="#CBD5E1"
          strokeWidth="0.7"
        />
        <rect x="8" y="6" width="9" height="8" rx="1.5" fill="#DC2626" />
        <text x="21" y="13" fontSize="7.5" fontWeight="700" fill="#0B2D48">
          Negara Terlaporkan ({items.length})
        </text>
        <rect x="132" y="6" width="9" height="8" rx="1.5" fill="#EA8C24" />
        <text x="145" y="13" fontSize="7.5" fontWeight="600" fill="#475569">
          Negara Lainnya
        </text>
        <circle cx="222" cy="10" r="3.5" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="1" />
        <text x="229" y="13" fontSize="7.5" fontWeight="600" fill="#475569">
          Titik Pemantauan Global
        </text>
      </g>
    </svg>
  );
}
