import React, { useEffect, useRef, useState } from "react";
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { Loader2, MapPin } from "lucide-react";
import { EbsRegionRow } from "../types/bulletin";
import { BalikpapanPortsMapSvg, KaltimMapSvg } from "./BrandAssets";

export type SatelliteMapMode = "hybrid" | "satellite";

interface ResolvedPin {
  id: string;
  label: string;
  subtitle?: string;
  lat: number;
  lng: number;
  background: string;
  borderColor: string;
  glyphColor: string;
}

const CACHE_KEY = "epibulletin_gmp_places_cache_v1";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (< 30 day ToS cap)

// Module-level deduplication across StrictMode remounts
const inFlightLookups: Record<string, Promise<{ lat: number; lng: number; name: string } | null>> = {};

function readCache(): Record<string, { lat: number; lng: number; name: string; ts: number }> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, { lat: number; lng: number; name: string; ts: number }>;
  } catch {
    return {};
  }
}

function writeCacheEntry(key: string, val: { lat: number; lng: number; name: string }) {
  try {
    const cache = readCache();
    cache[key] = { ...val, ts: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

function getCachedEntry(key: string): { lat: number; lng: number; name: string } | null {
  const cache = readCache();
  const entry = cache[key];
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
  return { lat: entry.lat, lng: entry.lng, name: entry.name };
}

export function SatelliteMapProvider({ children }: { children: React.ReactNode }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  if (!apiKey) {
    return <>{children}</>;
  }
  return (
    <APIProvider apiKey={apiKey} libraries={["places", "marker"]} language="id" region="ID">
      {children}
    </APIProvider>
  );
}

interface PlaceTarget {
  id: string;
  query: string;
  label: string;
  subtitle?: string;
  background: string;
  borderColor: string;
  glyphColor: string;
}

function SatellitePinLayer({
  targetsKey,
  targets,
  onPinsResolved,
  onApiFailure,
}: {
  targetsKey: string;
  targets: PlaceTarget[];
  onPinsResolved: (pins: ResolvedPin[]) => void;
  onApiFailure: (reason: string) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const coreLib = useMapsLibrary("core");
  const [pins, setPins] = useState<ResolvedPin[]>([]);
  const [activePin, setActivePin] = useState<ResolvedPin | null>(null);
  const lastResolvedKeyRef = useRef<string>("");
  const targetsRef = useRef<PlaceTarget[]>(targets);
  const onPinsResolvedRef = useRef(onPinsResolved);
  const onApiFailureRef = useRef(onApiFailure);

  targetsRef.current = targets;
  onPinsResolvedRef.current = onPinsResolved;
  onApiFailureRef.current = onApiFailure;

  useEffect(() => {
    if (!map || !placesLib || !coreLib) return;
    if (lastResolvedKeyRef.current === targetsKey) return;

    let cancelled = false;
    const currentTargets = targetsRef.current;

    const resolveAll = async () => {
      const resolvedList: ResolvedPin[] = [];

      for (const target of currentTargets) {
        const cached = getCachedEntry(target.query);
        if (cached) {
          resolvedList.push({
            id: target.id,
            label: target.label,
            subtitle: target.subtitle,
            lat: cached.lat,
            lng: cached.lng,
            background: target.background,
            borderColor: target.borderColor,
            glyphColor: target.glyphColor,
          });
          continue;
        }

        try {
          if (!inFlightLookups[target.query]) {
            inFlightLookups[target.query] = placesLib.Place.searchByText({
              textQuery: target.query,
              fields: ["displayName", "location"],
              maxResultCount: 1,
              language: "id",
            })
              .then(({ places }) => {
                const first = places?.[0];
                if (!first?.location) return null;
                const result = {
                  lat: first.location.lat(),
                  lng: first.location.lng(),
                  name: first.displayName ?? target.label,
                };
                writeCacheEntry(target.query, result);
                return result;
              })
              .catch((err: unknown) => {
                const msg = err instanceof Error ? err.message : String(err);
                if (
                  msg.includes("429") ||
                  msg.includes("RESOURCE_EXHAUSTED") ||
                  msg.includes("OVER_QUERY_LIMIT") ||
                  msg.includes("Quota")
                ) {
                  window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
                }
                throw err;
              });
          }

          const found = await inFlightLookups[target.query];
          if (found) {
            resolvedList.push({
              id: target.id,
              label: target.label,
              subtitle: target.subtitle,
              lat: found.lat,
              lng: found.lng,
              background: target.background,
              borderColor: target.borderColor,
              glyphColor: target.glyphColor,
            });
          }
        } catch (err: unknown) {
          if (!cancelled) {
            const msg = err instanceof Error ? err.message : "Gagal memuat lokasi peta satelit.";
            onApiFailureRef.current(msg);
          }
        }
      }

      if (cancelled) return;
      lastResolvedKeyRef.current = targetsKey;
      setPins(resolvedList);
      onPinsResolvedRef.current(resolvedList);

      if (resolvedList.length === 1) {
        map.setCenter({ lat: resolvedList[0].lat, lng: resolvedList[0].lng });
        map.setZoom(9);
      } else if (resolvedList.length > 1) {
        const bounds = new coreLib.LatLngBounds();
        resolvedList.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
        map.fitBounds(bounds, 36);
      }
    };

    void resolveAll();

    return () => {
      cancelled = true;
    };
  }, [map, placesLib, coreLib, targetsKey]);

  return (
    <>
      {pins.map((pin) => (
        <AdvancedMarker
          key={pin.id}
          position={{ lat: pin.lat, lng: pin.lng }}
          title={pin.label}
          onClick={() => setActivePin(pin)}
        >
          <Pin
            background={pin.background}
            borderColor={pin.borderColor}
            glyphColor={pin.glyphColor}
            scale={0.95}
          />
        </AdvancedMarker>
      ))}

      {activePin && (
        <InfoWindow
          position={{ lat: activePin.lat, lng: activePin.lng }}
          onCloseClick={() => setActivePin(null)}
          maxWidth={220}
        >
          <div className="text-xs text-slate-800 space-y-0.5 p-0.5">
            <div className="font-bold text-[#0B2D48]">{activePin.label}</div>
            {activePin.subtitle && (
              <div className="text-[11px] text-slate-600">{activePin.subtitle}</div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function SatelliteMapShell({
  targets,
  mapTypeId = "hybrid",
  heightClass = "h-full",
  fallback,
  caption,
}: {
  targets: PlaceTarget[];
  mapTypeId?: SatelliteMapMode;
  heightClass?: string;
  fallback: React.ReactNode;
  caption?: string;
}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [quotaError, setQuotaError] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [resolvedCount, setResolvedCount] = useState(0);

  useEffect(() => {
    const handler = () => setQuotaError(true);
    window.addEventListener("gmp-quota-exceeded", handler);
    return () => window.removeEventListener("gmp-quota-exceeded", handler);
  }, []);

  if (!apiKey || quotaError) {
    return <div className={`w-full ${heightClass}`}>{fallback}</div>;
  }

  const targetsKey = targets.map((t) => `${t.id}:${t.query}:${t.subtitle ?? ""}`).join("|");

  return (
    <div className={`relative w-full ${heightClass} rounded-lg overflow-hidden border border-slate-200 bg-slate-900`}>
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
        defaultCenter={{ lat: 22.54992, lng: 0 }}
        defaultZoom={3}
        mapTypeId={mapTypeId}
        gestureHandling="cooperative"
        disableDefaultUI={true}
        zoomControl={true}
        style={{ width: "100%", height: "100%" }}
      >
        <SatellitePinLayer
          targetsKey={targetsKey}
          targets={targets}
          onPinsResolved={(pins) => setResolvedCount(pins.length)}
          onApiFailure={(msg) => setApiError(msg)}
        />
      </GoogleMap>

      {resolvedCount === 0 && !apiError && (
        <div className="no-print absolute top-2 left-2 bg-slate-900/75 text-white text-[10px] px-2.5 py-1 rounded flex items-center gap-1.5">
          <Loader2 className="w-3 h-3 animate-spin" />
          Memuat citra satelit & koordinat...
        </div>
      )}

      {apiError && resolvedCount === 0 && (
        <div className="no-print absolute bottom-2 left-2 right-2 bg-amber-50/95 border border-amber-200 text-amber-900 text-[10px] px-2.5 py-1 rounded flex items-center gap-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">Citra satelit aktif · Pin lokasi: {apiError}</span>
        </div>
      )}

      {caption && (
        <div className="absolute bottom-1.5 left-1.5 bg-[#0B2D48]/85 text-white text-[9px] font-semibold px-2 py-0.5 rounded">
          {caption}
        </div>
      )}
    </div>
  );
}

export function BalikpapanPortsSatelliteMap({
  mapTypeId = "hybrid",
}: {
  mapTypeId?: SatelliteMapMode;
}) {
  const targets: PlaceTarget[] = [
    {
      id: "bpn",
      query: "Pelabuhan Semayang Balikpapan, Kalimantan Timur, Indonesia",
      label: "Wilker Pelabuhan Laut Balikpapan",
      subtitle: "Pos Pengawasan Pelabuhan Semayang",
      background: "#008080",
      borderColor: "#FFFFFF",
      glyphColor: "#FFFFFF",
    },
    {
      id: "samboja",
      query: "Pelabuhan Kuala Samboja, Kutai Kartanegara, Kalimantan Timur, Indonesia",
      label: "Pelabuhan Kuala Samboja",
      subtitle: "Wilayah Kerja Kuala Samboja",
      background: "#F59E0B",
      borderColor: "#FFFFFF",
      glyphColor: "#0B2D48",
    },
    {
      id: "paser",
      query: "Pelabuhan Pondong Tana Paser, Kabupaten Paser, Kalimantan Timur, Indonesia",
      label: "Pelabuhan Tana Paser",
      subtitle: "Wilayah Kerja Tana Paser",
      background: "#0B2D48",
      borderColor: "#FFFFFF",
      glyphColor: "#FFFFFF",
    },
  ];

  return (
    <SatelliteMapShell
      targets={targets}
      mapTypeId={mapTypeId}
      fallback={<BalikpapanPortsMapSvg />}
      caption="Citra Satelit · Sebaran Pelabuhan Pengawasan BKK Balikpapan"
    />
  );
}

export function KaltimEbsSatelliteMap({
  regions,
  mapTypeId = "hybrid",
}: {
  regions: EbsRegionRow[];
  mapTypeId?: SatelliteMapMode;
}) {
  const queryMap: Record<string, string> = {
    "Kab. Mahakam Ulu": "Ujoh Bilang, Kabupaten Mahakam Ulu, Kalimantan Timur, Indonesia",
    "Kab. Kubar": "Sendawar, Kabupaten Kutai Barat, Kalimantan Timur, Indonesia",
    "Kab. Kukar": "Tenggarong, Kabupaten Kutai Kartanegara, Kalimantan Timur, Indonesia",
    "Kab. Berau": "Tanjung Redeb, Kabupaten Berau, Kalimantan Timur, Indonesia",
    "Kab. Kutim": "Sangatta, Kabupaten Kutai Timur, Kalimantan Timur, Indonesia",
    "Kab. Paser": "Tanah Grogot, Kabupaten Paser, Kalimantan Timur, Indonesia",
    "Kab. PPU": "Penajam, Kabupaten Penajam Paser Utara, Kalimantan Timur, Indonesia",
    Balikpapan: "Kota Balikpapan, Kalimantan Timur, Indonesia",
    Samarinda: "Kota Samarinda, Kalimantan Timur, Indonesia",
    Bontang: "Kota Bontang, Kalimantan Timur, Indonesia",
  };

  const targets: PlaceTarget[] = regions.map((r) => {
    const hasAlert =
      r.diseases.trim().length > 0 &&
      !r.diseases.toLowerCase().includes("tidak ada laporan");
    return {
      id: r.region,
      query: queryMap[r.region] ?? `${r.region}, Kalimantan Timur, Indonesia`,
      label: r.region,
      subtitle: r.diseases,
      background: hasAlert ? "#DC2626" : "#008080",
      borderColor: "#FFFFFF",
      glyphColor: "#FFFFFF",
    };
  });

  return (
    <SatelliteMapShell
      targets={targets}
      mapTypeId={mapTypeId}
      fallback={<KaltimMapSvg />}
      caption="Citra Satelit · Kalimantan Timur (Merah: Ada Laporan EBS · Toska: Nihil)"
    />
  );
}

export function MbgRegionsSatelliteMap({
  wilayahSekolah,
  mapTypeId = "hybrid",
}: {
  wilayahSekolah: string[];
  mapTypeId?: SatelliteMapMode;
}) {
  const targets: PlaceTarget[] = wilayahSekolah.slice(0, 5).map((w, idx) => ({
    id: `mbg-${idx}`,
    query: `${w}, Kalimantan Timur, Indonesia`,
    label: w,
    subtitle: "Wilayah Pengawasan Program MBG",
    background: idx % 2 === 0 ? "#006652" : "#F59E0B",
    borderColor: "#FFFFFF",
    glyphColor: idx % 2 === 0 ? "#FFFFFF" : "#0B2D48",
  }));

  return (
    <SatelliteMapShell
      targets={targets}
      mapTypeId={mapTypeId}
      fallback={
        <div className="w-full h-full bg-teal-50 rounded-lg flex items-center justify-center text-xs text-[#0B2D48] font-semibold">
          {wilayahSekolah.join(" · ")}
        </div>
      }
      caption="Citra Satelit · Wilayah Pengawasan MBG"
    />
  );
}

export function TravelNoticeSatelliteMap({
  location,
  cityMarker,
  mapTypeId = "hybrid",
}: {
  location: string;
  cityMarker: string;
  mapTypeId?: SatelliteMapMode;
}) {
  const cleanCountry = location.replace(/^DI\s+/i, "").trim();
  const query = [cityMarker, cleanCountry].filter(Boolean).join(", ");

  const targets: PlaceTarget[] = [
    {
      id: "travel-alert",
      query: query || "Nairobi, Kenya",
      label: `${cityMarker || cleanCountry}`,
      subtitle: `Fokus Kewaspadaan: ${cleanCountry}`,
      background: "#F59E0B",
      borderColor: "#0B2D48",
      glyphColor: "#0B2D48",
    },
  ];

  return (
    <SatelliteMapShell
      targets={targets}
      mapTypeId={mapTypeId}
      fallback={
        <div className="w-full h-full bg-[#1E40AF] text-white flex flex-col items-center justify-center p-4">
          <div className="font-display font-extrabold text-xl">{cleanCountry}</div>
          <div className="mt-1 px-3 py-0.5 rounded bg-amber-400 text-[#0B2D48] text-xs font-bold">
            {cityMarker}
          </div>
        </div>
      }
      caption={`Citra Satelit · ${cityMarker || cleanCountry}`}
    />
  );
}
