import React from "react";
import { BulletinThemeId } from "../types/bulletin";
import { resolveTheme } from "./BulletinTheme";

/**
 * Motif Tenun Ulap Doyo & Ukiran Sulur Gelung khas Kalimantan Timur (Benua Etam)
 * dengan 3 varian gaya untuk variasi tampilan mingguan.
 */
export function UlapDoyoRibbon({
  className = "",
  theme,
}: {
  className?: string;
  theme?: BulletinThemeId;
}) {
  const t = resolveTheme(theme);
  const patternId = `ulapDoyoPattern-${t}`;

  const palette =
    t === "borneo-emas"
      ? { bg: "#143D32", stroke: "#FBBF24", diamond: "#B45309", side: "#78350F", dot: "#FEF3C7" }
      : t === "nusantara-modern"
      ? { bg: "#0F294A", stroke: "#38BDF8", diamond: "#1E40AF", side: "#0D9488", dot: "#E0F2FE" }
      : { bg: "#0B2D48", stroke: "#F59E0B", diamond: "#008080", side: "#065F46", dot: "#FDE047" };

  return (
    <svg
      viewBox="0 0 600 18"
      preserveAspectRatio="none"
      className={`w-full h-3.5 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patternId} width="36" height="18" patternUnits="userSpaceOnUse">
          <rect width="36" height="18" fill={palette.bg} />
          <polygon
            points="18,1 26,9 18,17 10,9"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="1.4"
          />
          <polygon points="18,4 22,9 18,14 14,9" fill={palette.diamond} />
          <path d="M0,9 L8,1 L8,17 Z" fill={palette.side} opacity="0.88" />
          <path d="M36,9 L28,1 L28,17 Z" fill={palette.side} opacity="0.88" />
          <circle cx="18" cy="9" r="1.4" fill={palette.dot} />
        </pattern>
      </defs>
      <rect width="600" height="18" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Ornamen latar belakang halaman isi A4 & sampul belakang sesuai template aktif.
 */
export function KaltimPageBackdrop({
  variant = "inner",
  theme,
}: {
  variant?: "cover" | "inner" | "dark";
  theme?: BulletinThemeId;
}) {
  const t = resolveTheme(theme);

  if (variant === "dark") {
    const strokeMain = t === "nusantara-modern" ? "#38BDF8" : "#F59E0B";
    const dotA = t === "borneo-emas" ? "#FBBF24" : "#14B8A6";
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 220 220" className="absolute -top-4 -right-4 w-56 h-56 opacity-20">
          <path
            d="M210,10 C170,15 155,48 180,68 C196,80 175,105 148,92 C125,80 130,45 102,52 C74,60 82,95 108,108 C132,120 120,152 92,145 C68,138 66,105 38,118"
            fill="none"
            stroke={strokeMain}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="176" cy="46" r="8" fill={dotA} />
          <circle cx="118" cy="76" r="6" fill="#FACC15" />
          <circle cx="88" cy="128" r="5" fill={dotA} />
        </svg>

        <svg viewBox="0 0 200 200" className="absolute -bottom-6 -left-6 w-52 h-52 opacity-15">
          <polygon points="20,180 95,105 170,180" fill="none" stroke={dotA} strokeWidth="3" />
          <polygon points="45,180 95,130 145,180" fill="none" stroke={strokeMain} strokeWidth="2.5" />
          <circle cx="95" cy="155" r="7" fill="#FACC15" />
        </svg>
      </div>
    );
  }

  const sidePatternId = `kaltimSideWeave-${t}`;

  if (t === "borneo-emas") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50/45 via-[#FFFDF7] to-amber-50/55" />
        {/* Warm golden Dayak tenun border on left */}
        <svg
          viewBox="0 0 14 400"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 bottom-0 w-3 h-full opacity-90"
        >
          <defs>
            <pattern id={sidePatternId} width="14" height="28" patternUnits="userSpaceOnUse">
              <rect width="14" height="28" fill="#143D32" />
              <polygon points="7,2 12,14 7,26 2,14" fill="#B45309" />
              <polygon points="7,7 10,14 7,21 4,14" fill="#FBBF24" />
              <circle cx="7" cy="14" r="1.4" fill="#FEF3C7" />
            </pattern>
          </defs>
          <rect width="14" height="400" fill={`url(#${sidePatternId})`} />
        </svg>

        {/* Gold Sulur Gelung Top-Right */}
        <svg viewBox="0 0 180 180" className="absolute top-10 right-0 w-40 h-40 opacity-[0.16]">
          <path
            d="M175,8 C140,14 132,42 154,58 C170,70 148,94 124,82 C100,70 112,38 82,48 C56,56 72,90 96,102"
            fill="none"
            stroke="#D97706"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="145" cy="30" r="5" fill="#143D32" />
          <circle cx="106" cy="64" r="4" fill="#B45309" />
        </svg>

        {/* Bottom-right warm frame motif */}
        <svg viewBox="0 0 220 120" className="absolute bottom-8 right-2 w-48 h-24 opacity-[0.13]">
          <path d="M20,100 Q90,65 160,92 T215,82" fill="none" stroke="#B45309" strokeWidth="3" />
          <path d="M40,112 Q115,82 180,104" fill="none" stroke="#143D32" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  if (t === "nusantara-modern") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-50/55 via-[#F8FBFF] to-teal-50/35" />
        {/* Crisp Architectural IKN Diamond Weave Left Strip */}
        <svg
          viewBox="0 0 14 400"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 bottom-0 w-2.5 h-full opacity-90"
        >
          <defs>
            <pattern id={sidePatternId} width="14" height="28" patternUnits="userSpaceOnUse">
              <rect width="14" height="28" fill="#0F294A" />
              <polygon points="7,1 13,14 7,27 1,14" fill="#1E40AF" />
              <polygon points="7,7 10,14 7,21 4,14" fill="#38BDF8" />
            </pattern>
          </defs>
          <rect width="14" height="400" fill={`url(#${sidePatternId})`} />
        </svg>

        {/* Top-right geometric architectural corner */}
        <svg viewBox="0 0 180 180" className="absolute top-12 right-0 w-36 h-36 opacity-[0.13]">
          <polygon points="180,0 70,0 180,110" fill="#1E40AF" />
          <polygon points="180,25 105,25 180,100" fill="none" stroke="#0D9488" strokeWidth="3" />
          <polygon points="145,45 158,58 145,71 132,58" fill="#0F294A" />
        </svg>

        {/* Bottom-left subtle grid chevron */}
        <svg viewBox="0 0 220 120" className="absolute bottom-8 left-4 w-44 h-24 opacity-[0.11]">
          <polyline points="10,95 45,60 80,95 115,60 150,95" fill="none" stroke="#1E40AF" strokeWidth="3" />
          <polyline points="20,110 55,75 90,110 125,75 160,110" fill="none" stroke="#0D9488" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  // Default: pesisir-mahakam
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-teal-50/40 via-[#FCFDFC] to-emerald-50/35" />

      <svg
        viewBox="0 0 14 400"
        preserveAspectRatio="none"
        className="absolute left-0 top-0 bottom-0 w-2.5 h-full opacity-80"
      >
        <defs>
          <pattern id={sidePatternId} width="14" height="28" patternUnits="userSpaceOnUse">
            <rect width="14" height="28" fill="#065F46" />
            <polygon points="7,2 12,14 7,26 2,14" fill="#008080" />
            <polygon points="7,7 10,14 7,21 4,14" fill="#F59E0B" />
            <circle cx="7" cy="14" r="1.4" fill="#FFFFFF" />
          </pattern>
        </defs>
        <rect width="14" height="400" fill={`url(#${sidePatternId})`} />
      </svg>

      <svg viewBox="0 0 180 180" className="absolute top-10 right-0 w-36 h-36 opacity-[0.14]">
        <path
          d="M175,8 C140,14 132,42 154,58 C170,70 148,94 124,82 C100,70 112,38 82,48 C56,56 72,90 96,102"
          fill="none"
          stroke="#008080"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M168,32 C145,38 140,62 158,74"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="145" cy="30" r="4.5" fill="#D97706" />
        <circle cx="106" cy="64" r="4" fill="#065F46" />
      </svg>

      <svg viewBox="0 0 220 120" className="absolute bottom-8 left-3 w-48 h-24 opacity-[0.11]">
        <path d="M25,95 C42,60 72,48 110,58 C92,68 78,80 65,98 Z" fill="#065F46" />
        <path d="M95,52 C112,38 136,34 158,42 C138,48 122,55 110,62 Z" fill="#D97706" />
        <path
          d="M14,104 C40,86 72,96 98,108 C126,118 156,100 184,110"
          fill="none"
          stroke="#008080"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function KaltimCoverIllustrationAccents({ theme }: { theme?: BulletinThemeId }) {
  const t = resolveTheme(theme);
  const patternId = `coverUlapDoyo-${t}`;

  if (t === "borneo-emas") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-emerald-50/60" />

        {/* Gold & Forest Corner Ornament */}
        <svg viewBox="0 0 280 280" className="absolute -bottom-4 -right-4 w-72 h-72 opacity-20">
          <circle cx="220" cy="220" r="140" fill="none" stroke="#B45309" strokeWidth="18" strokeDasharray="10 8" />
          <circle cx="220" cy="220" r="102" fill="none" stroke="#143D32" strokeWidth="4" />
        </svg>

        {/* Right vertical golden Ulap Doyo border */}
        <svg
          viewBox="0 0 22 400"
          preserveAspectRatio="none"
          className="absolute right-0 top-0 bottom-0 w-4 h-full"
        >
          <defs>
            <pattern id={patternId} width="22" height="36" patternUnits="userSpaceOnUse">
              <rect width="22" height="36" fill="#143D32" />
              <polygon points="11,2 19,18 11,34 3,18" fill="#B45309" stroke="#FDE68A" strokeWidth="1.2" />
              <polygon points="11,9 15,18 11,27 7,18" fill="#FBBF24" />
              <circle cx="11" cy="18" r="2" fill="#143D32" />
            </pattern>
          </defs>
          <rect width="22" height="400" fill={`url(#${patternId})`} />
        </svg>
      </div>
    );
  }

  if (t === "nusantara-modern") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-[#F8FBFF] to-sky-100/50" />

        {/* Architectural IKN diagonal wing top-right */}
        <svg viewBox="0 0 320 320" className="absolute top-0 right-0 w-80 h-80 opacity-20">
          <polygon points="320,0 90,0 320,230" fill="#1E40AF" />
          <polygon points="320,30 145,30 320,205" fill="none" stroke="#0D9488" strokeWidth="5" />
          <polygon points="320,75 215,75 320,180" fill="#38BDF8" opacity="0.5" />
        </svg>

        {/* Left crisp Indigo-Cyan spine */}
        <svg
          viewBox="0 0 22 400"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 bottom-0 w-4 h-full"
        >
          <defs>
            <pattern id={patternId} width="22" height="36" patternUnits="userSpaceOnUse">
              <rect width="22" height="36" fill="#0F294A" />
              <polygon points="11,2 19,18 11,34 3,18" fill="#1E40AF" stroke="#38BDF8" strokeWidth="1.2" />
              <polygon points="11,9 15,18 11,27 7,18" fill="#0D9488" />
              <circle cx="11" cy="18" r="2" fill="#E0F2FE" />
            </pattern>
          </defs>
          <rect width="22" height="400" fill={`url(#${patternId})`} />
        </svg>
      </div>
    );
  }

  // Default: pesisir-mahakam
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/70" />

      <svg viewBox="0 0 260 260" className="absolute -top-2 -right-2 w-64 h-64 opacity-85">
        <path
          d="M260,0 L120,0 C145,28 175,38 205,36 C228,34 244,54 232,76 C220,98 242,126 260,136 Z"
          fill="#008080"
          opacity="0.16"
        />
        <path
          d="M248,18 C206,24 190,56 218,78 C236,92 214,122 184,108 C156,94 166,54 134,64 C104,74 114,116 146,130"
          fill="none"
          stroke="#D97706"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M236,44 C208,48 204,76 226,88"
          fill="none"
          stroke="#065F46"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="204" cy="40" r="6" fill="#F59E0B" />
        <circle cx="156" cy="84" r="5" fill="#008080" />
      </svg>

      <svg
        viewBox="0 0 22 400"
        preserveAspectRatio="none"
        className="absolute left-0 top-0 bottom-0 w-4 h-full"
      >
        <defs>
          <pattern id={patternId} width="22" height="36" patternUnits="userSpaceOnUse">
            <rect width="22" height="36" fill="#0B2D48" />
            <polygon points="11,2 19,18 11,34 3,18" fill="#065F46" stroke="#F59E0B" strokeWidth="1.2" />
            <polygon points="11,9 15,18 11,27 7,18" fill="#008080" />
            <circle cx="11" cy="18" r="2" fill="#FDE047" />
          </pattern>
        </defs>
        <rect width="22" height="400" fill={`url(#${patternId})`} />
      </svg>

      <svg viewBox="0 0 320 90" className="absolute bottom-14 right-6 w-72 h-20 opacity-20">
        <path d="M10,75 Q80,55 160,72 T310,68" fill="none" stroke="#008080" strokeWidth="3" />
        <path d="M20,84 Q95,66 175,80 T315,78" fill="none" stroke="#D97706" strokeWidth="2" />
      </svg>
    </div>
  );
}
