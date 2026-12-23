import React, { useMemo } from "react";
import { geoNaturalEarth1, geoPath, geoGraticule10, geoCentroid, geoBounds } from "d3-geo";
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
    populatedFeatures,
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

// Known city coordinates [lng, lat] for crisp regional pin placement on Info Kesehatan travel alerts
const CITY_COORDS: Record<string, [number, number]> = {
  nairobi: [36.82, -1.29],
  mombasa: [39.67, -4.04],
  jakarta: [106.85, -6.21],
  balikpapan: [116.83, -1.24],
  denpasar: [115.22, -8.67],
  surabaya: [112.75, -7.25],
  singapore: [103.82, 1.35],
  singapura: [103.82, 1.35],
  "kuala lumpur": [101.69, 3.14],
  "bandar seri begawan": [114.94, 4.9],
  bangkok: [100.5, 13.76],
  manila: [120.98, 14.6],
  hanoi: [105.83, 21.03],
  "ho chi minh": [106.63, 10.82],
  beijing: [116.4, 39.9],
  shanghai: [121.47, 31.23],
  "hong kong": [114.17, 22.32],
  hongkong: [114.17, 22.32],
  taipei: [121.56, 25.03],
  tokyo: [139.69, 35.69],
  osaka: [135.5, 34.69],
  seoul: [126.98, 37.57],
  jeddah: [39.19, 21.49],
  makkah: [39.83, 21.39],
  mekkah: [39.83, 21.39],
  madinah: [39.61, 24.47],
  riyadh: [46.68, 24.71],
  delhi: [77.21, 28.61],
  "new delhi": [77.21, 28.61],
  mumbai: [72.88, 19.08],
  karachi: [67.0, 24.86],
  kabul: [69.17, 34.53],
  kinshasa: [15.27, -4.44],
  kampala: [32.58, 0.35],
  kigali: [30.06, -1.94],
  lagos: [3.38, 6.52],
  abuja: [7.49, 9.06],
  cairo: [31.24, 30.04],
  kairo: [31.24, 30.04],
  london: [-0.13, 51.51],
  paris: [2.35, 48.86],
  "new york": [-74.0, 40.71],
  washington: [-77.04, 38.9],
  sydney: [151.21, -33.87],
  montevideo: [-56.16, -34.9],
};

const TRAVEL_WIDTH = 300;
const TRAVEL_HEIGHT = 180;

/**
 * Peta vektor regional siap cetak (non-satelit) bergaya sama dengan Peta Dunia Global
 * untuk Halaman Info Kesehatan Pelaku Perjalanan (Halaman 16).
 */
export function TravelNoticeVectorMap({
  location,
  cityMarker,
}: {
  location: string;
  cityMarker: string;
}) {
  const cleanCountry = location.replace(/^DI\s+/i, "").trim();
  const cleanCity = cityMarker.trim();

  const mapData = useMemo(() => {
    const atlasName = resolveAtlasName(cleanCountry);
    const targetLower = atlasName.toLowerCase();
    const targetFeat = PRECOMPUTED.populatedFeatures.find(
      (f) => (f.properties?.name ?? "").toLowerCase() === targetLower
    );

    if (!targetFeat) {
      return {
        matched: false as const,
        spherePath: PRECOMPUTED.spherePath,
        paths: PRECOMPUTED.countries.map((c) => ({
          id: c.id,
          name: c.name,
          d: c.d,
          isTarget: false,
        })),
        pin: null as [number, number] | null,
      };
    }

    // Compute exact spherical [lng, lat] bounds & visual center for the target country
    const [[minLng, minLat], [maxLng, maxLat]] = geoBounds(targetFeat);
    const rawLngSpan = Math.max(Math.abs(maxLng - minLng), 1);
    const rawLatSpan = Math.max(Math.abs(maxLat - minLat), 1);
    const centroid = geoCentroid(targetFeat);
    const rawCenter: [number, number] = VISUAL_COORDS[atlasName] ?? (
      Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])
        ? [centroid[0], centroid[1]]
        : [0, 0]
    );

    const isHuge = atlasName === "Russia" || atlasName === "United States of America" || atlasName === "Canada";
    const spanLng = isHuge ? 75 : Math.min(Math.max(rawLngSpan * 2.8, 26), 64);
    const spanLat = isHuge ? 38 : Math.min(Math.max(rawLatSpan * 2.6, 18), 42);

    const focusBox: FeatureCollection<Geometry> = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Point",
            coordinates: [rawCenter[0] - spanLng / 2, Math.max(-72, rawCenter[1] - spanLat / 2)],
          },
        },
        {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Point",
            coordinates: [rawCenter[0] + spanLng / 2, Math.min(78, rawCenter[1] + spanLat / 2)],
          },
        },
      ],
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [10, 12],
        [TRAVEL_WIDTH - 10, TRAVEL_HEIGHT - 22],
      ],
      focusBox
    );
    const pg = geoPath(projection);
    const paths = PRECOMPUTED.populatedFeatures.map((f, idx) => {
      const name = f.properties?.name ?? `Country-${idx}`;
      return {
        id: String(f.id ?? idx),
        name,
        d: pg(f) ?? "",
        isTarget: name.toLowerCase() === targetLower,
      };
    });

    const cityCoord = CITY_COORDS[cleanCity.toLowerCase()];
    const pinLngLat: [number, number] = cityCoord ?? rawCenter;
    const projectedPin = projection(pinLngLat);

    return {
      matched: true as const,
      spherePath: pg({ type: "Sphere" }) ?? "",
      paths,
      pin: projectedPin ? ([projectedPin[0], projectedPin[1]] as [number, number]) : null,
      targetName: cleanCountry || atlasName,
    };
  }, [cleanCountry, cleanCity]);

  const graticuleCols = [50, 100, 150, 200, 250];
  const graticuleRows = [45, 90, 135];

  return (
    <svg
      viewBox={`0 0 ${TRAVEL_WIDTH} ${TRAVEL_HEIGHT}`}
      className="w-full h-full rounded-xl border border-[#BFDBFE] block"
      aria-label={`Peta Vektor Lokasi Waspada ${cleanCity || cleanCountry}`}
    >
      <defs>
        <linearGradient id="travelOceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <clipPath id="travelMapClip">
          <rect width={TRAVEL_WIDTH} height={TRAVEL_HEIGHT} />
        </clipPath>
      </defs>

      <g clipPath="url(#travelMapClip)">
        <rect width={TRAVEL_WIDTH} height={TRAVEL_HEIGHT} fill="url(#travelOceanGrad)" />
        <g stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2.5 2.5" opacity="0.7">
          {graticuleCols.map((x) => (
            <line key={`tv-${x}`} x1={x} y1={0} x2={x} y2={TRAVEL_HEIGHT} />
          ))}
          {graticuleRows.map((y) => (
            <line key={`th-${y}`} x1={0} y1={y} x2={TRAVEL_WIDTH} y2={y} />
          ))}
        </g>

        <g>
          {mapData.paths.map((country) => {
            if (!country.d) return null;
            return (
              <path
                key={`tr-${country.id}-${country.name}`}
                d={country.d}
                fill={country.isTarget ? "#DC2626" : "#EA8C24"}
                fillOpacity={country.isTarget ? 0.94 : 0.52}
                stroke="#FFFFFF"
                strokeWidth={country.isTarget ? 1.25 : 0.65}
              >
                <title>{country.name}</title>
              </path>
            );
          })}
        </g>

        {/* Focal City / Country Pin */}
        {mapData.pin && (
          <g transform={`translate(${mapData.pin[0]}, ${mapData.pin[1]})`}>
            <circle r="11" fill="#FACC15" fillOpacity="0.32" stroke="#DC2626" strokeWidth="1" />
            <circle r="4.8" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle r="1.6" fill="#FACC15" />

            <g transform="translate(0, -18)">
              <rect
                x="-46"
                y="-9"
                width="92"
                height="16"
                rx="4"
                fill="#0B2D48"
                stroke="#FACC15"
                strokeWidth="0.9"
              />
              <text
                x="0"
                y="2"
                textAnchor="middle"
                fontSize="7.8"
                fontWeight="800"
                letterSpacing="0.5"
                fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                fill="#FFFFFF"
              >
                {(cleanCity || cleanCountry).toUpperCase().slice(0, 18)}
              </text>
            </g>
          </g>
        )}

        {/* Fallback overlay label when country name isn't in world-atlas */}
        {!mapData.matched && (
          <g transform="translate(150, 86)">
            <rect
              x="-86"
              y="-22"
              width="172"
              height="44"
              rx="6"
              fill="#0B2D48"
              fillOpacity="0.92"
              stroke="#FACC15"
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="-4"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fill="#FFFFFF"
            >
              {cleanCountry.toUpperCase()}
            </text>
            <text
              x="0"
              y="12"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fill="#FACC15"
            >
              {cleanCity.toUpperCase()}
            </text>
          </g>
        )}

        {/* Top-left compact badge */}
        <g transform="translate(8, 8)">
          <rect
            width="102"
            height="16"
            rx="3.5"
            fill="#FFFFFF"
            fillOpacity="0.94"
            stroke="#CBD5E1"
            strokeWidth="0.7"
          />
          <text
            x="6"
            y="10.8"
            fontSize="6.7"
            fontWeight="800"
            letterSpacing="0.4"
            fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
            fill="#0B2D48"
          >
            PETA LOKASI WASPADA
          </text>
        </g>

        {/* Bottom Legend */}
        <g transform="translate(8, 155)">
          <rect
            width="206"
            height="18"
            rx="3.5"
            fill="#FFFFFF"
            fillOpacity="0.94"
            stroke="#CBD5E1"
            strokeWidth="0.7"
          />
          <rect x="7" y="5" width="8" height="8" rx="1.5" fill="#DC2626" />
          <text
            x="19"
            y="11.5"
            fontSize="7"
            fontWeight="700"
            fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
            fill="#0B2D48"
          >
            {cleanCountry || "Wilayah Waspada"}
          </text>
          <rect x="108" y="5" width="8" height="8" rx="1.5" fill="#EA8C24" opacity="0.65" />
          <text
            x="120"
            y="11.5"
            fontSize="7"
            fontWeight="600"
            fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
            fill="#475569"
          >
            Negara Sekitar
          </text>
        </g>
      </g>
    </svg>
  );
}
