import React from "react";
import { BulletinThemeId } from "../types/bulletin";
import { resolveTheme } from "./BulletinTheme";

/**
 * Ilustrasi sampul default kaya detail yang memadukan:
 * 1. Pengawasan Pesawat Udara (Bandara SAMS Sepinggan)
 * 2. Pengawasan Kapal Laut (Pelabuhan Laut Balikpapan / Teluk Balikpapan)
 * 3. Pemeriksaan Laboratorium & Biosekuriti BKK Kelas I Balikpapan
 */
export function CoverHeroMontageSvg({ theme }: { theme?: BulletinThemeId }) {
  const t = resolveTheme(theme);
  const skyStart =
    t === "borneo-emas" ? "#FEF3C7" : t === "nusantara-modern" ? "#DBEAFE" : "#E0F2FE";
  const skyEnd =
    t === "borneo-emas" ? "#FFFDF7" : t === "nusantara-modern" ? "#F0F9FF" : "#ECFDF5";
  const primaryDark =
    t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";
  const accentTeal =
    t === "borneo-emas" ? "#B45309" : t === "nusantara-modern" ? "#1E40AF" : "#008080";
  const seaColor =
    t === "borneo-emas" ? "#0F766E" : t === "nusantara-modern" ? "#1D4ED8" : "#0E7490";

  return (
    <svg
      viewBox="0 0 600 280"
      className="w-full h-full object-cover"
      aria-label="Ilustrasi Terpadu Pengawasan Kapal, Pesawat, dan Laboratorium BKK Kelas I Balikpapan"
    >
      <defs>
        <linearGradient id={`heroSky-${t}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyStart} />
          <stop offset="68%" stopColor={skyEnd} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id={`heroSea-${t}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={primaryDark} />
          <stop offset="55%" stopColor={seaColor} />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id={`heroSun-${t}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Sky Backdrop */}
      <rect width="600" height="280" fill={`url(#heroSky-${t})`} />

      {/* Sun / Halo */}
      <circle cx="485" cy="54" r="28" fill={`url(#heroSun-${t})`} opacity="0.85" />
      <circle cx="485" cy="54" r="40" fill="#FDE047" opacity="0.2" className="anim-lab-pulse" />

      {/* Soft Clouds */}
      <g fill="#FFFFFF" opacity="0.9">
        <ellipse cx="92" cy="48" rx="44" ry="14" />
        <ellipse cx="122" cy="44" rx="28" ry="12" />
        <ellipse cx="348" cy="36" rx="48" ry="13" />
      </g>

      {/* Distant Borneo Emerald Hills */}
      <path
        d="M0 198 Q95 142 205 182 T415 170 T600 185 L600 220 L0 220 Z"
        fill="#15803D"
        opacity="0.22"
      />
      <path
        d="M0 206 Q135 162 270 192 T600 188 L600 225 L0 225 Z"
        fill="#065F46"
        opacity="0.3"
      />

      {/* SAMS Sepinggan ATC Tower & Terminal Skyline (Right Background) */}
      <g transform="translate(365, 114)" opacity="0.88">
        <rect x="64" y="18" width="12" height="72" fill={primaryDark} />
        <polygon points="56,18 84,18 79,6 61,6" fill={accentTeal} />
        <rect x="60" y="9" width="20" height="5" fill="#7DD3FC" />
        {/* Terminal wings */}
        <path d="M0 78 L62 68 L62 90 L0 90 Z" fill="#CBD5E1" />
        <path d="M78 68 L175 76 L175 90 L78 90 Z" fill="#94A3B8" />
        <rect x="12" y="79" width="42" height="5" fill="#0EA5E9" opacity="0.7" />
        <rect x="86" y="78" width="76" height="5" fill="#0EA5E9" opacity="0.7" />
      </g>

      {/* Flight Path & Animated Commercial Aircraft */}
      <path
        d="M42 126 Q180 42 355 56"
        fill="none"
        stroke={accentTeal}
        strokeWidth="2"
        strokeDasharray="6 6"
        opacity="0.55"
      />
      <g transform="translate(262, 34)" className="anim-plane-glide">
        {/* Fuselage */}
        <path d="M6 20 L68 11 C78 10 86 13 88 17 C86 21 76 23 64 23 L10 24 Z" fill="#FFFFFF" stroke={primaryDark} strokeWidth="1.5" />
        {/* Tail Fin */}
        <polygon points="8,20 2,6 15,6 22,18" fill={accentTeal} />
        {/* Wing */}
        <polygon points="34,19 52,32 62,32 48,19" fill={primaryDark} />
        <polygon points="38,15 48,6 56,6 47,15" fill="#94A3B8" />
        {/* Windows & Cabin Accent */}
        <line x1="25" y1="18" x2="66" y2="14.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="74" cy="15.5" r="2" fill="#0EA5E9" />
      </g>

      {/* Balikpapan Quarantine Building & Lab Centerpiece (Center-Right) */}
      <g transform="translate(232, 128)">
        <rect x="0" y="16" width="166" height="84" rx="5" fill="#FFFFFF" stroke={primaryDark} strokeWidth="1.6" />
        <polygon points="-8,18 83,-8 174,18" fill={primaryDark} />
        <rect x="16" y="24" width="134" height="16" rx="2" fill={accentTeal} />
        <text x="83" y="35" textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF" fontFamily="Outfit, sans-serif">
          BKK KELAS I BALIKPAPAN
        </text>
        {/* Windows */}
        {[18, 42, 108, 132].map((wx) => (
          <rect key={wx} x={wx} y="48" width="16" height="20" rx="2" fill="#BAE6FD" stroke={primaryDark} strokeWidth="1" />
        ))}
        {/* Glass entrance */}
        <rect x="66" y="48" width="34" height="52" rx="2" fill="#0F766E" />
        <rect x="70" y="53" width="12" height="45" fill="#99F6E4" />
        <rect x="84" y="53" width="12" height="45" fill="#99F6E4" />
      </g>

      {/* Lab Inspection Card Inset (Bottom-Right Foreground) */}
      <g transform="translate(422, 146)">
        <rect width="154" height="114" rx="10" fill="#FFFFFF" stroke={accentTeal} strokeWidth="2" />
        <rect width="154" height="22" rx="8" fill={primaryDark} />
        <text x="77" y="14.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#FDE047" fontFamily="Outfit, sans-serif">
          LAB & BIOSEKURITI
        </text>

        {/* Pulsing Radar Circle behind Microscope */}
        <circle cx="48" cy="68" r="26" fill="#0D9488" opacity="0.12" className="anim-radar-ring" />
        <circle cx="48" cy="68" r="22" fill="#F0FDFA" stroke="#14B8A6" strokeWidth="1.2" />

        {/* Stylized Microscope */}
        <g transform="translate(30, 44)">
          <rect x="8" y="42" width="24" height="5" rx="2" fill={primaryDark} />
          <path d="M26 42 C32 32 32 18 22 14" fill="none" stroke={primaryDark} strokeWidth="3.5" strokeLinecap="round" />
          <rect x="12" y="8" width="7" height="19" rx="2" transform="rotate(-24 15 17)" fill={accentTeal} />
          <line x1="10" y1="33" x2="25" y2="33" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="3" fill="#F59E0B" />
        </g>

        {/* Test Tubes / Sample Vials */}
        <g transform="translate(92, 42)" className="anim-float-slow">
          {/* Rack */}
          <rect x="2" y="34" width="46" height="4" rx="1.5" fill={primaryDark} />
          <rect x="2" y="50" width="46" height="5" rx="1.5" fill={primaryDark} />
          {/* Tube 1 */}
          <rect x="8" y="10" width="9" height="40" rx="4.5" fill="#E0F2FE" stroke={primaryDark} strokeWidth="1.2" />
          <rect x="9.5" y="28" width="6" height="20" rx="3" fill="#14B8A6" />
          <rect x="7" y="7" width="11" height="4" rx="1.5" fill="#DC2626" />
          {/* Tube 2 */}
          <rect x="21" y="6" width="9" height="44" rx="4.5" fill="#FEF3C7" stroke={primaryDark} strokeWidth="1.2" />
          <rect x="22.5" y="25" width="6" height="23" rx="3" fill="#F59E0B" />
          <rect x="20" y="3" width="11" height="4" rx="1.5" fill={primaryDark} />
          {/* Tube 3 */}
          <rect x="34" y="12" width="9" height="38" rx="4.5" fill="#ECFDF5" stroke={primaryDark} strokeWidth="1.2" />
          <rect x="35.5" y="30" width="6" height="18" rx="3" fill="#008080" />
          <rect x="33" y="9" width="11" height="4" rx="1.5" fill="#008080" />
        </g>

        {/* Petri Dish Micro-dot */}
        <circle cx="116" cy="102" r="2.2" fill="#16A34A" className="anim-lab-pulse" />
        <circle cx="126" cy="102" r="2.2" fill="#F59E0B" className="anim-lab-pulse" />
        <circle cx="136" cy="102" r="2.2" fill="#008080" className="anim-lab-pulse" />
      </g>

      {/* Balikpapan Bay Water Band */}
      <rect x="0" y="212" width="415" height="68" fill={`url(#heroSea-${t})`} />
      <rect x="415" y="212" width="185" height="68" fill={primaryDark} opacity="0.14" />

      {/* Animated Quarantine Ship (Left Foreground) */}
      <g transform="translate(24, 152)" className="anim-ship-bob">
        {/* Hull */}
        <path d="M8 46 L184 46 L168 68 L22 68 Z" fill={primaryDark} />
        <path d="M12 46 L180 46 L176 53 L16 53 Z" fill="#DC2626" />
        {/* Deck & Superstructure */}
        <rect x="28" y="32" width="118" height="14" rx="2" fill="#FFFFFF" stroke={primaryDark} strokeWidth="1.2" />
        <rect x="40" y="18" width="54" height="14" rx="2" fill="#F8FAFC" stroke={primaryDark} strokeWidth="1.2" />
        <rect x="48" y="6" width="24" height="12" rx="1.5" fill={accentTeal} />
        {/* Funnel / Smokestack */}
        <rect x="108" y="14" width="14" height="18" rx="2" fill="#F59E0B" stroke={primaryDark} strokeWidth="1.2" />
        <rect x="108" y="14" width="14" height="5" fill={primaryDark} />
        {/* Bridge Windows */}
        <rect x="46" y="22" width="38" height="5" rx="1" fill="#38BDF8" />
        {/* Health Quarantine Green/Yellow Flag */}
        <line x1="78" y1="6" x2="78" y2="-6" stroke={primaryDark} strokeWidth="1.5" />
        <rect x="78" y="-6" width="15" height="9" fill="#FACC15" stroke={primaryDark} strokeWidth="0.8" />
        {/* Medical Cross on Hull */}
        <circle cx="152" cy="39" r="5" fill="#10B981" />
        <rect x="150.8" y="36" width="2.4" height="6" fill="#FFFFFF" />
        <rect x="149" y="37.8" width="6" height="2.4" fill="#FFFFFF" />
      </g>

      {/* Animated Water Ripples */}
      <g className="anim-wave-drift" fill="none" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" opacity="0.65">
        <path d="M12 232 Q36 226 60 232 T108 232 T156 232 T204 232 T252 232" />
        <path d="M28 248 Q56 242 84 248 T140 248 T196 248 T252 248 T308 248" opacity="0.5" />
        <path d="M65 262 Q95 256 125 262 T185 262 T245 262" opacity="0.4" />
      </g>
    </svg>
  );
}

/**
 * Ilustrasi Kapal Karantina untuk header Halaman 1 & 2 (Alat Angkut Laut).
 */
export function MaritimeShipBannerSvg({
  theme,
  className = "w-32 h-14 shrink-0",
}: {
  theme?: BulletinThemeId;
  className?: string;
}) {
  const t = resolveTheme(theme);
  const hull = t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";
  const accent = t === "borneo-emas" ? "#D97706" : t === "nusantara-modern" ? "#1E40AF" : "#008080";

  return (
    <svg viewBox="0 0 150 68" className={className} aria-label="Ilustrasi Kapal Karantina">
      <rect width="150" height="68" rx="10" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1.2" />
      <path d="M0 48 Q38 42 75 48 T150 48 L150 68 L0 68 Z" fill="#0E7490" opacity="0.2" />
      <g transform="translate(18, 12)" className="anim-ship-bob">
        <path d="M6 26 L108 26 L98 38 L16 38 Z" fill={hull} />
        <path d="M9 26 L105 26 L102 30 L12 30 Z" fill="#DC2626" />
        <rect x="24" y="16" width="64" height="10" rx="1.5" fill="#FFFFFF" stroke={hull} strokeWidth="1" />
        <rect x="34" y="7" width="32" height="9" rx="1.5" fill={accent} />
        <rect x="74" y="9" width="9" height="7" rx="1" fill="#F59E0B" />
        <rect x="39" y="10" width="22" height="3" fill="#BAE6FD" />
      </g>
      <path
        d="M14 55 Q36 51 58 55 T102 55 T136 55"
        fill="none"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        className="anim-wave-drift"
      />
    </svg>
  );
}

/**
 * Ilustrasi Pesawat Udara untuk header Halaman 3 (Bandara SAMS Sepinggan).
 */
export function AviationPlaneBannerSvg({
  theme,
  className = "w-32 h-14 shrink-0",
}: {
  theme?: BulletinThemeId;
  className?: string;
}) {
  const t = resolveTheme(theme);
  const navy = t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";
  const accent = t === "borneo-emas" ? "#D97706" : t === "nusantara-modern" ? "#1E40AF" : "#008080";

  return (
    <svg viewBox="0 0 150 68" className={className} aria-label="Ilustrasi Pesawat Udara">
      <rect width="150" height="68" rx="10" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      {/* Flight trail */}
      <path
        d="M12 48 Q56 26 102 28"
        fill="none"
        stroke={accent}
        strokeWidth="1.6"
        strokeDasharray="4 4"
        opacity="0.6"
      />
      {/* Radar pulse near ATC */}
      <circle cx="122" cy="46" r="10" fill="none" stroke={accent} strokeWidth="1.4" className="anim-radar-ring" />
      <rect x="118" y="36" width="8" height="22" fill={navy} />
      <polygon points="114,36 130,36 127,31 117,31" fill={accent} />
      {/* Airplane */}
      <g transform="translate(26, 12)" className="anim-plane-glide">
        <path d="M4 17 L64 9 C73 8 80 11 82 14 C80 17 71 19 60 19 L8 20 Z" fill="#FFFFFF" stroke={navy} strokeWidth="1.4" />
        <polygon points="6,17 1,5 12,5 18,15" fill={accent} />
        <polygon points="32,16 48,28 57,28 45,16" fill={navy} />
        <polygon points="35,13 44,5 51,5 43,13" fill="#94A3B8" />
        <line x1="22" y1="15.5" x2="62" y2="12" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Ilustrasi Pemeriksaan Laboratorium & Spesimen untuk Halaman 6 & 7.
 */
export function LabExaminationBannerSvg({
  theme,
  className = "w-32 h-14 shrink-0",
}: {
  theme?: BulletinThemeId;
  className?: string;
}) {
  const t = resolveTheme(theme);
  const navy = t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";
  const accent = t === "borneo-emas" ? "#B45309" : t === "nusantara-modern" ? "#1E40AF" : "#008080";

  return (
    <svg viewBox="0 0 150 68" className={className} aria-label="Ilustrasi Pemeriksaan Laboratorium">
      <rect width="150" height="68" rx="10" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1.2" />
      <circle cx="42" cy="34" r="22" fill="#14B8A6" opacity="0.14" className="anim-lab-pulse" />
      {/* Microscope */}
      <g transform="translate(24, 11)">
        <rect x="4" y="42" width="26" height="5" rx="2" fill={navy} />
        <path d="M23 42 C30 32 30 16 20 12" fill="none" stroke={navy} strokeWidth="3.2" strokeLinecap="round" />
        <rect x="8" y="6" width="7" height="19" rx="2" transform="rotate(-24 11 15)" fill={accent} />
        <line x1="6" y1="33" x2="22" y2="33" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* Test Tubes */}
      <g transform="translate(76, 12)" className="anim-float-slow">
        <rect x="0" y="34" width="54" height="4" rx="1.5" fill={navy} />
        <rect x="7" y="8" width="9" height="34" rx="4.5" fill="#FFFFFF" stroke={navy} strokeWidth="1.2" />
        <rect x="8.5" y="21" width="6" height="19" rx="3" fill="#14B8A6" />
        <rect x="22" y="5" width="9" height="37" rx="4.5" fill="#FFFFFF" stroke={navy} strokeWidth="1.2" />
        <rect x="23.5" y="19" width="6" height="21" rx="3" fill="#F59E0B" />
        <rect x="37" y="10" width="9" height="32" rx="4.5" fill="#FFFFFF" stroke={navy} strokeWidth="1.2" />
        <rect x="38.5" y="23" width="6" height="17" rx="3" fill="#DC2626" />
      </g>
    </svg>
  );
}

/**
 * Ilustrasi Surveilans Vektor Lingkungan (Lalat, Kecoa, Tikus & Pinjal).
 */
export function VectorSurveillanceBannerSvg({
  kind,
  theme,
  className = "w-32 h-14 shrink-0",
}: {
  kind: "lalat" | "kecoa" | "tikus";
  theme?: BulletinThemeId;
  className?: string;
}) {
  const t = resolveTheme(theme);
  const navy = t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";
  const accent = t === "borneo-emas" ? "#B45309" : t === "nusantara-modern" ? "#1E40AF" : "#008080";

  return (
    <svg
      viewBox="0 0 150 68"
      className={className}
      aria-label={`Ilustrasi Pengawasan Vektor ${kind}`}
    >
      <rect width="150" height="68" rx="10" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1.2" />
      {/* Surveillance Radar Ring */}
      <circle cx="46" cy="34" r="22" fill="#0D9488" opacity="0.12" className="anim-radar-ring" />
      <circle cx="46" cy="34" r="18" fill="#FFFFFF" stroke={accent} strokeWidth="1.4" />

      {kind === "lalat" && (
        <g transform="translate(27, 16)">
          {/* Fly Grill Grid in Corner */}
          <g transform="translate(56, 2)" stroke={accent} strokeWidth="1.6" opacity="0.75">
            <line x1="0" y1="6" x2="36" y2="6" />
            <line x1="0" y1="14" x2="36" y2="14" />
            <line x1="0" y1="22" x2="36" y2="22" />
            <line x1="0" y1="30" x2="36" y2="30" />
            <line x1="6" y1="2" x2="6" y2="34" />
            <line x1="30" y1="2" x2="30" y2="34" />
          </g>
          {/* Stylized Fly */}
          <g transform="translate(6, 5)" className="anim-float-slow">
            <ellipse cx="13" cy="14" rx="7" ry="4" transform="rotate(-35 13 14)" fill="#BAE6FD" stroke={navy} strokeWidth="1" />
            <ellipse cx="13" cy="20" rx="7" ry="4" transform="rotate(35 13 20)" fill="#BAE6FD" stroke={navy} strokeWidth="1" />
            <ellipse cx="14" cy="17" rx="8" ry="4.5" fill={navy} />
            <circle cx="22" cy="17" r="3" fill="#DC2626" />
          </g>
        </g>
      )}

      {kind === "kecoa" && (
        <g transform="translate(26, 15)">
          {/* Sticky Trap Icon on Right */}
          <g transform="translate(54, 4)">
            <rect x="0" y="2" width="40" height="30" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
            <line x1="6" y1="10" x2="34" y2="10" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="3 2" />
            <line x1="6" y1="18" x2="34" y2="18" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="20" cy="24" r="3" fill={accent} className="anim-lab-pulse" />
          </g>
          {/* Stylized Cockroach */}
          <g transform="translate(5, 5)">
            <path d="M22 14 Q28 7 32 8" fill="none" stroke={navy} strokeWidth="1.1" />
            <path d="M22 18 Q28 25 32 24" fill="none" stroke={navy} strokeWidth="1.1" />
            <ellipse cx="14" cy="16" rx="9" ry="5.5" fill="#92400E" stroke={navy} strokeWidth="1.1" />
            <line x1="8" y1="16" x2="20" y2="16" stroke="#FDE047" strokeWidth="0.9" opacity="0.7" />
          </g>
        </g>
      )}

      {kind === "tikus" && (
        <g transform="translate(24, 15)">
          {/* Live Trap Cage on Right */}
          <g transform="translate(54, 4)">
            <rect x="0" y="4" width="44" height="28" rx="3" fill="#FFFFFF" stroke={navy} strokeWidth="1.4" />
            <line x1="11" y1="4" x2="11" y2="32" stroke="#94A3B8" strokeWidth="1" />
            <line x1="22" y1="4" x2="22" y2="32" stroke="#94A3B8" strokeWidth="1" />
            <line x1="33" y1="4" x2="33" y2="32" stroke="#94A3B8" strokeWidth="1" />
            <line x1="0" y1="18" x2="44" y2="18" stroke="#94A3B8" strokeWidth="1" />
            <circle cx="38" cy="10" r="2.5" fill="#10B981" className="anim-lab-pulse" />
          </g>
          {/* Stylized Rat Silhouette */}
          <g transform="translate(6, 7)">
            <path d="M4 17 Q-2 15 1 10" fill="none" stroke={navy} strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="14" cy="15" rx="9" ry="5.5" fill={navy} />
            <circle cx="22" cy="14" r="4" fill={navy} />
            <circle cx="19" cy="9" r="2.6" fill="#64748B" />
            <circle cx="23.5" cy="13.5" r="1" fill="#FACC15" />
          </g>
        </g>
      )}
    </svg>
  );
}

/**
 * Ilustrasi vektor terintegrasi tanpa bingkai kotak untuk Sampul Belakang
 * Anti-Korupsi & Tolak Gratifikasi BKK Kelas I Balikpapan:
 * memadukan Bandara SAMS Sepinggan, Kapal Karantina, dan Perisai Tolak Suap/Gratifikasi.
 */
export function AntiGratifikasiHeroSvg({ theme }: { theme?: BulletinThemeId }) {
  const t = resolveTheme(theme);
  const accent =
    t === "borneo-emas" ? "#FBBF24" : t === "nusantara-modern" ? "#38BDF8" : "#2DD4BF";
  const accentSoft =
    t === "borneo-emas" ? "#F59E0B" : t === "nusantara-modern" ? "#60A5FA" : "#14B8A6";
  const deepInk =
    t === "borneo-emas" ? "#143D32" : t === "nusantara-modern" ? "#0F294A" : "#0B2D48";

  return (
    <svg
      viewBox="0 0 640 255"
      className="w-full h-full"
      aria-label="Ilustrasi Integritas Tolak Gratifikasi di Bandara dan Pelabuhan Balikpapan"
    >
      <defs>
        <radialGradient id={`antiHalo-${t}`} cx="50%" cy="48%" r="45%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="65%" stopColor={accentSoft} stopOpacity="0.08" />
          <stop offset="100%" stopColor={accentSoft} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`shieldFill-${t}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.92" />
          <stop offset="100%" stopColor={deepInk} stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id={`goldRim-${t}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>

      {/* Soft seamless radial light aura */}
      <ellipse cx="320" cy="126" rx="280" ry="118" fill={`url(#antiHalo-${t})`} />

      {/* Subtle architectural meridian arcs */}
      <g fill="none" stroke={accent} strokeOpacity="0.16" strokeWidth="1.2">
        <circle cx="320" cy="128" r="96" strokeDasharray="4 6" />
        <circle cx="320" cy="128" r="134" strokeDasharray="2 8" />
        <path d="M40 205 Q180 155 320 185 T600 170" />
      </g>

      {/* Left: Bandara SAMS Sepinggan Terminal & Commercial Aircraft */}
      <g transform="translate(18, 62)" opacity="0.92">
        {/* Flight path arc */}
        <path
          d="M12 46 Q92 -10 175 18"
          fill="none"
          stroke={accent}
          strokeWidth="1.6"
          strokeDasharray="5 5"
          strokeOpacity="0.6"
        />
        {/* Airplane */}
        <g transform="translate(88, -6)" className="anim-plane-glide">
          <path
            d="M4 18 L58 10 C67 9 74 11.5 76 15 C74 18.5 65 20.5 54 20.5 L7 21 Z"
            fill="#F8FAFC"
            stroke={deepInk}
            strokeWidth="1.2"
          />
          <polygon points="6,18 1,6 13,6 19,16" fill={accentSoft} />
          <polygon points="30,17 45,28 54,28 42,17" fill={accent} />
          <line x1="20" y1="16.5" x2="55" y2="13" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Terminal & ATC silhouette */}
        <rect x="116" y="70" width="9" height="60" fill="#FFFFFF" fillOpacity="0.18" />
        <polygon points="110,70 131,70 127,61 114,61" fill={accent} fillOpacity="0.85" />
        <path d="M6 112 L114 96 L114 130 L6 130 Z" fill="#FFFFFF" fillOpacity="0.12" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" />
        <path d="M126 98 L194 108 L194 130 L126 130 Z" fill="#FFFFFF" fillOpacity="0.1" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
        <rect x="16" y="114" width="84" height="5" rx="1" fill={accent} fillOpacity="0.55" />
        <text x="16" y="146" fontSize="8.5" fontWeight="700" fill="#E2E8F0" fillOpacity="0.85" fontFamily="Outfit, sans-serif">
          BANDARA SAMS SEPINGGAN
        </text>
      </g>

      {/* Right: Pelabuhan Laut & Kapal Karantina */}
      <g transform="translate(428, 72)" opacity="0.92">
        {/* Water line */}
        <path
          d="M6 114 Q45 108 84 114 T162 114 T196 114"
          fill="none"
          stroke={accent}
          strokeWidth="1.8"
          strokeOpacity="0.7"
          className="anim-wave-drift"
        />
        <path
          d="M22 124 Q65 119 108 124 T182 124"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeOpacity="0.32"
        />

        {/* Quarantine Vessel */}
        <g transform="translate(24, 52)" className="anim-ship-bob">
          <path d="M6 38 L146 38 L134 56 L18 56 Z" fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M10 38 L142 38 L139 44 L13 44 Z" fill="#EF4444" fillOpacity="0.85" />
          <rect x="24" y="25" width="92" height="13" rx="2" fill="#F8FAFC" fillOpacity="0.92" />
          <rect x="36" y="13" width="44" height="12" rx="1.5" fill={accentSoft} />
          <rect x="88" y="15" width="12" height="10" rx="1.5" fill="#FBBF24" />
          <rect x="42" y="17" width="28" height="4" rx="1" fill="#0F172A" fillOpacity="0.75" />
          {/* Yellow Quarantine Flag */}
          <line x1="60" y1="13" x2="60" y2="2" stroke="#FFFFFF" strokeWidth="1.3" />
          <rect x="60" y="2" width="12" height="7" fill="#FDE047" />
        </g>
        <text x="102" y="138" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#E2E8F0" fillOpacity="0.85" fontFamily="Outfit, sans-serif">
          PELABUHAN LAUT BALIKPAPAN
        </text>
      </g>

      {/* Center Focal Emblem: Perisai Integritas & Tolak Suap/Gratifikasi */}
      <g transform="translate(230, 18)">
        {/* Laurel Wreath subtle backdrop */}
        <path
          d="M26 164 C4 134 2 90 24 54"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 5"
          opacity="0.65"
        />
        <path
          d="M154 164 C176 134 178 90 156 54"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 5"
          opacity="0.65"
        />

        {/* Shield Body */}
        <path
          d="M90 10 L152 34 L152 104 C152 148 122 180 90 198 C58 180 28 148 28 104 L28 34 Z"
          fill={`url(#shieldFill-${t})`}
          stroke={`url(#goldRim-${t})`}
          strokeWidth="3.2"
        />
        <path
          d="M90 20 L142 40 L142 102 C142 140 116 168 90 184 C64 168 38 140 38 102 L38 40 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.2"
          strokeWidth="1"
        />

        {/* Top Ribbon Banner inside Shield */}
        <rect x="44" y="37" width="92" height="20" rx="4" fill="#DC2626" />
        <text x="90" y="50.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFFFFF" fontFamily="Outfit, sans-serif" letterSpacing="0.8">
          TOLAK GRATIFIKASI
        </text>

        {/* Crossed Gift Box + Envelope Symbol */}
        <g transform="translate(52, 68)">
          {/* Prohibited Circle */}
          <circle cx="38" cy="40" r="34" fill="#0F172A" fillOpacity="0.55" stroke="#EF4444" strokeWidth="5" />
          {/* Gift Box */}
          <rect x="21" y="34" width="34" height="24" rx="2.5" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="19" y="29" width="38" height="7" rx="1.5" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="35.5" y="29" width="5" height="29" fill="#FACC15" />
          <path d="M38 29 C32 21 24 23 29 29 Z" fill="#FACC15" />
          <path d="M38 29 C44 21 52 23 47 29 Z" fill="#FACC15" />
          {/* Diagonal Slash */}
          <line x1="15" y1="63" x2="61" y2="17" stroke="#EF4444" strokeWidth="5.5" strokeLinecap="round" />
        </g>

        {/* Bottom Check Seal */}
        <text x="90" y="164" textAnchor="middle" fontSize="8" fontWeight="800" fill="#FDE047" fontFamily="Outfit, sans-serif" letterSpacing="1.2">
          WBK · WBBM
        </text>
      </g>
    </svg>
  );
}
