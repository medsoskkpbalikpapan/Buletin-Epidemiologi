import React from "react";
import { BulletinThemeId } from "../types/bulletin";
import { resolveTheme } from "./BulletinTheme";

export function KemenkesBkkLogo({
  compact = false,
}: {
  compact?: boolean;
  lightText?: boolean;
}) {
  return (
    <div
      className={`flex items-center select-none ${
        compact ? "gap-1.5" : "gap-3"
      }`}
    >
      <img
        src="/assets/aistudio/image_b05a8f74.png"
        alt="Logo Kemenkes BKK Balikpapan"
        className={
          compact
            ? "h-5 w-auto object-contain shrink-0"
            : "h-9 w-auto object-contain shrink-0"
        }
      />
      <img
        src="/assets/aistudio/image_0ca854de.png"
        alt="Logo Karantina Kesehatan Husada Adyatama"
        className={
          compact
            ? "h-6 w-auto object-contain shrink-0"
            : "h-10 w-auto object-contain shrink-0"
        }
      />
    </div>
  );
}

export function BulletinPageHeader({
  pageNumber,
  weekNumber,
  rubricLabel,
  rightTitle = "BULETIN EPIDEMIOLOGI",
  theme,
}: {
  pageNumber: number;
  weekNumber: number;
  rubricLabel?: string;
  rightTitle?: string;
  theme?: BulletinThemeId;
}) {
  const t = resolveTheme(theme);
  const borderClass =
    t === "borneo-emas"
      ? "border-b-2 border-amber-500/45 bg-amber-50/75"
      : t === "nusantara-modern"
      ? "border-b-2 border-blue-700/25 bg-white/95"
      : "border-b border-teal-800/15 bg-white/90";

  const weekBadgeClass =
    t === "borneo-emas"
      ? "bg-[#B45309] text-white"
      : t === "nusantara-modern"
      ? "bg-[#1E40AF] text-white"
      : "bg-[#008080] text-white";

  const pageBadgeClass =
    t === "borneo-emas"
      ? "bg-[#143D32] text-white"
      : t === "nusantara-modern"
      ? "bg-[#0F294A] text-white"
      : "bg-[#0B2D48] text-white";

  return (
    <div
      className={`relative z-10 w-full px-7 pt-4 pb-2.5 flex items-center justify-between ${borderClass}`}
    >
      <div className="flex items-center gap-4">
        <KemenkesBkkLogo compact />
        <div className="h-6 w-px bg-slate-200" />
        <div>
          <div className="text-[11px] font-display font-bold tracking-wide text-[#0B2D48]">
            {rightTitle}
          </div>
          {rubricLabel ? (
            <div className="text-[10px] text-slate-600 font-medium leading-tight">
              {rubricLabel}
            </div>
          ) : (
            <div className="text-[10px] text-[#008080] font-semibold">
              Minggu Epidemiologi ke-{weekNumber}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className={`px-2.5 py-1 rounded text-[10px] font-mono-num font-semibold ${weekBadgeClass}`}>
          M {weekNumber}
        </div>
        <div
          className={`w-8 h-8 rounded flex flex-col items-center justify-center leading-none ${pageBadgeClass}`}
        >
          <span className="text-[7px] tracking-wider text-amber-200">HAL</span>
          <span className="text-xs font-mono-num font-bold">{pageNumber}</span>
        </div>
      </div>
    </div>
  );
}

export function BulletinPageFooter({
  pageNumber,
  theme,
}: {
  pageNumber: number;
  theme?: BulletinThemeId;
}) {
  const t = resolveTheme(theme);
  const topBarClass =
    t === "borneo-emas"
      ? "bg-gradient-to-r from-[#78350F] via-[#D97706] to-[#143D32]"
      : t === "nusantara-modern"
      ? "bg-gradient-to-r from-[#0F294A] via-[#1E40AF] to-[#0D9488]"
      : "bg-gradient-to-r from-[#065F46] via-[#008080] to-[#F59E0B]";

  const footerBgClass =
    t === "borneo-emas"
      ? "bg-[#143D32]"
      : t === "nusantara-modern"
      ? "bg-[#0F294A]"
      : "bg-[#0B2D48]";

  return (
    <div className="mt-auto w-full relative z-10">
      <div className={`h-1.5 w-full ${topBarClass}`} />
      <div
        className={`px-7 py-2 ${footerBgClass} text-white flex items-center justify-between text-[9.5px]`}
      >
        <div className="flex items-center gap-3">
          <span className="font-semibold text-teal-200">bkkbalikpapan.id</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-200">@bkkbalikpapan</span>
        </div>
        <div className="text-amber-300 font-semibold tracking-wider text-[9px]">
          KUBANGUN · KUJAGA · KUBELA
        </div>
        <div className="font-mono-num text-teal-100">Halaman {pageNumber}</div>
      </div>
    </div>
  );
}

export function CountryFlagBadge({ country }: { country: string }) {
  const key = country.trim().toLowerCase();
  if (key.includes("china") || key.includes("tiongkok")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#DE2910" />
        <polygon points="5,2.5 5.8,4.9 8.3,4.9 6.3,6.3 7,8.7 5,7.2 3,8.7 3.7,6.3 1.7,4.9 4.2,4.9" fill="#FFDE00" />
      </svg>
    );
  }
  if (key.includes("hongkong") || key.includes("hong kong")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#DE2910" />
        <circle cx="12" cy="8" r="3.8" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 1.5" />
        <circle cx="12" cy="8" r="1.2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key.includes("vietnam")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#DA251D" />
        <polygon points="12,3.5 13.3,7.3 17.3,7.3 14.1,9.6 15.3,13.4 12,11.1 8.7,13.4 9.9,9.6 6.7,7.3 10.7,7.3" fill="#FFFF00" />
      </svg>
    );
  }
  if (key.includes("filipina") || key.includes("philippines")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="8" fill="#0038A8" />
        <rect y="8" width="24" height="8" fill="#CE1126" />
        <polygon points="0,0 11,8 0,16" fill="#FFFFFF" />
        <circle cx="4" cy="8" r="2" fill="#FCD116" />
      </svg>
    );
  }
  if (key.includes("malaysia")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12, 14].map((y) => (
          <rect key={y} y={y} width="24" height="1.1" fill="#CC0001" />
        ))}
        <rect width="12" height="9" fill="#010066" />
        <circle cx="5.5" cy="4.5" r="2.5" fill="#FFCC00" />
        <circle cx="6.5" cy="4.5" r="2.1" fill="#010066" />
      </svg>
    );
  }
  if (key.includes("singapura") || key.includes("singapore")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="8" fill="#EF3340" />
        <rect y="8" width="24" height="8" fill="#FFFFFF" />
        <circle cx="5" cy="4" r="2.3" fill="#FFFFFF" />
        <circle cx="6" cy="4" r="2" fill="#EF3340" />
      </svg>
    );
  }
  if (key.includes("indonesia")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="8" fill="#CE1126" />
        <rect y="8" width="24" height="8" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key.includes("thailand")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#A51931" />
        <rect y="2.6" width="24" height="10.8" fill="#F4F5F8" />
        <rect y="5.2" width="24" height="5.6" fill="#2D2A4A" />
      </svg>
    );
  }
  if (key.includes("jepang") || key.includes("japan")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#FFFFFF" />
        <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
      </svg>
    );
  }
  if (key.includes("korsel") || key.includes("korea")) {
    return (
      <svg viewBox="0 0 24 16" className="w-7 h-5 rounded-xs border border-slate-200 shrink-0">
        <rect width="24" height="16" fill="#FFFFFF" />
        <circle cx="12" cy="8" r="4" fill="#CD2E3A" />
        <path d="M8 8A4 4 0 0 0 16 8Z" fill="#0047A0" />
      </svg>
    );
  }
  // Clean fallback initials badge
  return (
    <div className="w-7 h-5 rounded-xs bg-[#0B2D48] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
      {country.slice(0, 2).toUpperCase()}
    </div>
  );
}

export function BuildingCoverIllustrationSvg() {
  return (
    <svg viewBox="0 0 560 270" className="w-full h-full object-cover" aria-label="Ilustrasi Gedung Kantor BKK Kelas I Balikpapan">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#F0FDFA" />
        </linearGradient>
        <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9A3412" />
          <stop offset="100%" stopColor="#7C2D12" />
        </linearGradient>
      </defs>
      <rect width="560" height="270" fill="url(#skyGrad)" />
      {/* Subtle clouds */}
      <ellipse cx="95" cy="48" rx="46" ry="16" fill="#FFFFFF" opacity="0.85" />
      <ellipse cx="455" cy="54" rx="52" ry="18" fill="#FFFFFF" opacity="0.8" />
      {/* Distant palms / foliage */}
      <circle cx="72" cy="195" r="36" fill="#15803D" opacity="0.85" />
      <circle cx="485" cy="190" r="40" fill="#15803D" opacity="0.85" />
      {/* Main Building */}
      <rect x="85" y="72" width="390" height="155" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* Second floor accent wall */}
      <rect x="85" y="72" width="390" height="68" fill="#ECFDF5" />
      {/* Windows */}
      {[108, 150, 382, 424].map((x) => (
        <rect key={x} x={x} y="88" width="28" height="36" rx="2" fill="#0E7490" stroke="#0B2D48" strokeWidth="1.2" />
      ))}
      {/* Main Roof */}
      <polygon points="68,75 280,26 492,75" fill="url(#roofGrad)" />
      {/* Front Porch Roof */}
      <polygon points="168,142 280,104 392,142" fill="#B45309" stroke="#7C2D12" strokeWidth="1.5" />
      {/* Signage Banner */}
      <rect x="172" y="142" width="216" height="32" rx="3" fill="#F1F5F9" stroke="#008080" strokeWidth="1.5" />
      <text x="280" y="155" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0B2D48" fontFamily="Outfit, sans-serif">
        BALAI KEKARANTINAAN KESEHATAN BALIKPAPAN
      </text>
      <text x="280" y="168" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#008080" fontFamily="Outfit, sans-serif">
        KUBANGUN, KUJAGA, KUBELA
      </text>
      {/* Entrance Doors */}
      <rect x="242" y="182" width="76" height="45" fill="#008080" rx="2" />
      <rect x="250" y="188" width="28" height="39" fill="#99F6E4" />
      <rect x="282" y="188" width="28" height="39" fill="#99F6E4" />
      {/* Pillars */}
      <rect x="180" y="174" width="12" height="53" fill="#E2E8F0" />
      <rect x="368" y="174" width="12" height="53" fill="#E2E8F0" />
      {/* Ground / Plaza */}
      <rect y="227" width="560" height="43" fill="#008080" opacity="0.18" />
      <line x1="0" y1="227" x2="560" y2="227" stroke="#008080" strokeWidth="2" />
    </svg>
  );
}

export function BalikpapanPortsMapSvg() {
  return (
    <svg viewBox="0 0 420 175" className="w-full h-full" aria-label="Peta Sebaran Pelabuhan Pengawasan BKK Balikpapan">
      <rect width="420" height="175" rx="6" fill="#E0F2FE" />
      {/* Sea grid lines */}
      <path d="M0 40H420 M0 85H420 M0 130H420" stroke="#BAE6FD" strokeWidth="0.7" strokeDasharray="3 3" />
      {/* East Kalimantan Coastline */}
      <path
        d="M0 0 L290 0 C285 28 270 46 250 58 C236 66 238 82 222 92 C202 104 190 124 176 140 C162 156 150 165 142 175 L0 175 Z"
        fill="#D9E8C5"
        stroke="#84A968"
        strokeWidth="1.5"
      />
      {/* Bay indentation */}
      <path d="M188 102 C175 110 165 122 178 130 C192 122 200 112 195 103 Z" fill="#BAE6FD" />
      {/* Marker 1: Pelabuhan Kuala Samboja */}
      <g transform="translate(262, 34)">
        <circle r="7" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
        <text x="12" y="3" fontSize="9.5" fontWeight="700" fill="#0B2D48">Pelabuhan Kuala Samboja</text>
      </g>
      {/* Marker 2: Wilker Pelabuhan Laut Balikpapan */}
      <g transform="translate(212, 86)">
        <circle r="8.5" fill="#008080" stroke="#FFFFFF" strokeWidth="2" />
        <text x="14" y="2" fontSize="10" fontWeight="700" fill="#0B2D48">Wilker Pelabuhan Laut</text>
        <text x="14" y="13" fontSize="10" fontWeight="700" fill="#008080">Balikpapan</text>
      </g>
      {/* Marker 3: Pelabuhan Tana Paser */}
      <g transform="translate(132, 142)">
        <circle r="7.5" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="2" />
        <text x="13" y="3" fontSize="9.5" fontWeight="700" fill="#0B2D48">Pelabuhan Tana Paser</text>
      </g>
      {/* Ship silhouette */}
      <g transform="translate(320, 118)" opacity="0.25">
        <path d="M10 26 L70 26 L62 38 L18 38 Z" fill="#0B2D48" />
        <rect x="22" y="14" width="32" height="12" fill="#008080" />
        <rect x="34" y="6" width="8" height="8" fill="#0B2D48" />
      </g>
    </svg>
  );
}

export function KaltimMapSvg() {
  return (
    <svg viewBox="0 0 260 320" className="w-full h-full" aria-label="Peta Wilayah Kalimantan Timur">
      <rect width="260" height="320" rx="6" fill="#F8FAFC" />
      {/* Mahakam Ulu */}
      <path d="M35 85 L95 45 L115 95 L75 135 L25 125 Z" fill="#14967F" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Berau */}
      <path d="M95 45 L185 32 L212 72 L152 105 L115 95 Z" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Kutai Barat */}
      <path d="M25 125 L75 135 L105 182 L68 205 L32 175 Z" fill="#0D9488" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Kutai Timur */}
      <path d="M115 95 L152 105 L212 72 L222 132 L162 152 L118 138 Z" fill="#115E59" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Kutai Kartanegara */}
      <path d="M75 135 L118 138 L162 152 L175 198 L125 210 L105 182 Z" fill="#065F46" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Samarinda & Bontang dots */}
      <circle cx="152" cy="176" r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="182" cy="146" r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" />
      {/* Balikpapan */}
      <path d="M125 210 L165 202 L154 226 L128 228 Z" fill="#0B2D48" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* PPU */}
      <path d="M95 205 L125 210 L128 238 L98 242 Z" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Paser */}
      <path d="M68 205 L95 205 L98 242 L112 276 L72 288 L56 244 Z" fill="#047857" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Labels */}
      <text x="155" y="220" fontSize="8.5" fontWeight="700" fill="#0B2D48">Balikpapan</text>
      <text x="115" y="172" fontSize="8" fontWeight="600" fill="#FFFFFF">Kukar</text>
      <text x="148" y="122" fontSize="8" fontWeight="600" fill="#FFFFFF">Kutim</text>
      <text x="145" y="65" fontSize="8" fontWeight="600" fill="#FFFFFF">Berau</text>
      <text x="72" y="255" fontSize="8" fontWeight="600" fill="#FFFFFF">Paser</text>
    </svg>
  );
}

export { WorldEmergingMapSvg } from "./WorldEmergingMap";
