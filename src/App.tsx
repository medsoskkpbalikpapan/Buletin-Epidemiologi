import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Ship,
  Users,
  Bug,
  Activity,
  ClipboardCheck,
  Printer,
  Download,
  Upload,
  RotateCcw,
  Eye,
  Edit3,
} from "lucide-react";
import { motion } from "motion/react";
import { BulletinData } from "./types/bulletin";
import { DEFAULT_BULLETIN_DATA, normalizeRubricD } from "./data/defaultBulletin";
import { CoverEditor } from "./components/editors/CoverEditor";
import { RubricAEditor } from "./components/editors/RubricAEditor";
import { RubricBEditor } from "./components/editors/RubricBEditor";
import { RubricCDEditor } from "./components/editors/RubricCDEditor";
import { RubricEEditor } from "./components/editors/RubricEEditor";
import { RubricFEditor } from "./components/editors/RubricFEditor";
import { BulletinPreview } from "./components/BulletinPreview";
import {
  MaritimeShipBannerSvg,
  AviationPlaneBannerSvg,
  LabExaminationBannerSvg,
} from "./components/QuarantineIllustrations";

const STORAGE_KEY = "epibulletin_bkk_balikpapan_v1";

type EditorSection =
  | "cover"
  | "rubricA"
  | "rubricB"
  | "rubricCD"
  | "rubricE"
  | "rubricF";

const NAV_ITEMS: Array<{
  id: EditorSection;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "cover", label: "Cover & Umum", sublabel: "Edisi, Tanggal, Sampul", icon: FileText },
  { id: "rubricA", label: "A. Alat Angkut", sublabel: "Kapal & Pesawat", icon: Ship },
  { id: "rubricB", label: "B. Pelaku Perjalanan", sublabel: "Orang & SSHP PPLN", icon: Users },
  { id: "rubricCD", label: "C & D. Barang & Lingkungan", sublabel: "Jenazah, Spesimen, Vektor", icon: Bug },
  { id: "rubricE", label: "E. Penyakit & SKDR", sublabel: "Emerging, ISPA, EBS, MBG", icon: Activity },
  { id: "rubricF", label: "F. Kesimpulan & Edukasi", sublabel: "Kesimpulan, Rekomendasi", icon: ClipboardCheck },
];

export default function App() {
  const [data, setData] = useState<BulletinData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as BulletinData;
        if (parsed?.rubricD) {
          return { ...parsed, rubricD: normalizeRubricD(parsed.rubricD) };
        }
        return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return DEFAULT_BULLETIN_DATA;
  });

  const [mode, setMode] = useState<"editor" | "preview">("editor");
  const [activeSection, setActiveSection] = useState<EditorSection>("cover");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota exceeded when large photos are uploaded
    }
  }, [data]);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3200);
  };

  const handleSyncDaysToCharts = (days: string[]) => {
    const syncArr = <T extends { day: string }>(arr: T[]): T[] =>
      arr.map((item, idx) => ({ ...item, day: days[idx] ?? item.day }));

    setData((prev) => ({
      ...prev,
      rubricA: {
        ...prev.rubricA,
        shipArrival: {
          ...prev.rubricA.shipArrival,
          dailyTrend: syncArr(prev.rubricA.shipArrival.dailyTrend),
        },
        shipDeparture: {
          ...prev.rubricA.shipDeparture,
          dailyIntl: syncArr(prev.rubricA.shipDeparture.dailyIntl),
          dailyDomestic: syncArr(prev.rubricA.shipDeparture.dailyDomestic),
        },
        flights: {
          ...prev.rubricA.flights,
          dailyIntl: syncArr(prev.rubricA.flights.dailyIntl),
          dailyDomestic: syncArr(prev.rubricA.flights.dailyDomestic),
        },
      },
      rubricB: {
        ...prev.rubricB,
        sshp: {
          ...prev.rubricB.sshp,
          dailyTrend: syncArr(prev.rubricB.sshp.dailyTrend),
        },
      },
      rubricC: {
        ...prev.rubricC,
        corpsePermit: {
          ...prev.rubricC.corpsePermit,
          dailyTrend: syncArr(prev.rubricC.corpsePermit.dailyTrend),
        },
      },
    }));
    showToast("Label 7 hari berhasil disinkronkan ke seluruh grafik harian.");
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Buletin_Epidemiologi_M${data.meta.weekNumber}_${data.meta.year}_BKK_Balikpapan.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Template JSON berhasil diunduh.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BulletinData;
        if (parsed && parsed.meta && parsed.rubricA && parsed.rubricE) {
          setData({
            ...parsed,
            rubricD: normalizeRubricD(parsed.rubricD),
          });
          showToast(`Data Minggu ${parsed.meta.weekNumber} berhasil dimuat.`);
        } else {
          showToast("Format file JSON tidak sesuai struktur Buletin.");
        }
      } catch {
        showToast("Gagal membaca file JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetDefault = () => {
    setData(DEFAULT_BULLETIN_DATA);
    showToast("Data dikembalikan ke template bawaan Minggu 43.");
  };

  const handlePrintPdf = () => {
    if (mode !== "preview") {
      setMode("preview");
      setTimeout(() => window.print(), 350);
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {mapsQuotaExceeded && (
        <div className="no-print bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navigation Bar (3-zone contract, hidden on print) */}
      <header className="no-print sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark */}
        <div className="font-display font-bold text-lg tracking-tight text-[#0B2D48] whitespace-nowrap shrink-0">
          EpiBulletin BKK Balikpapan
        </div>

        {/* Zone 2: Clean text mode links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => setMode("editor")}
            className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "editor"
                ? "border-[#008080] text-[#008080] font-semibold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Edit3 className="w-4 h-4" />
            Editor Rubrik
          </button>

          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "preview"
                ? "border-[#008080] text-[#008080] font-semibold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Eye className="w-4 h-4" />
            Live Preview Buletin Utuh
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="hidden md:inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Simpan JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hidden md:inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Muat JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
        </div>
      </header>

      {/* Subtle Toast */}
      {statusMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-[#0B2D48] text-white px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium">
          {statusMessage}
        </div>
      )}

      {/* Main Content */}
      {mode === "editor" ? (
        <div className="no-print flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row gap-6 p-4 sm:p-6">
          {/* Sidebar */}
          <aside className="lg:w-[265px] shrink-0 space-y-4">
            {/* Animated Visual Trio Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#0B2D48] tracking-wide">
                SURVEILANS PINTU MASUK
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="rounded-lg overflow-hidden border border-slate-100 bg-teal-50/40 p-0.5 flex flex-col items-center">
                  <MaritimeShipBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Kapal</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-slate-100 bg-sky-50/40 p-0.5 flex flex-col items-center">
                  <AviationPlaneBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Pesawat</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-slate-100 bg-emerald-50/40 p-0.5 flex flex-col items-center">
                  <LabExaminationBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Lab</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs font-semibold text-slate-500 px-2 pb-2">
                Edisi: Minggu {data.meta.weekNumber} · {data.meta.dateRange}
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 transition-colors cursor-pointer ${
                      active
                        ? "bg-teal-50 text-[#008080] font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? "text-[#008080]" : "text-slate-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div className="text-[11px] text-slate-500 truncate">{item.sublabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-semibold text-[#0B2D48]">
                Template & Cadangan Data
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#008080]" />
                  Simpan Data JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#008080]" />
                  Muat Template JSON
                </button>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Data Minggu 43
                </button>
              </div>
            </div>
          </aside>

          {/* Active Editor Canvas */}
          <main className="flex-1 min-w-0">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {activeSection === "cover" && (
                <CoverEditor
                  meta={data.meta}
                  onChange={(meta) => setData({ ...data, meta })}
                  onSyncDaysToCharts={handleSyncDaysToCharts}
                />
              )}
              {activeSection === "rubricA" && (
                <RubricAEditor data={data} onChange={setData} />
              )}
              {activeSection === "rubricB" && (
                <RubricBEditor data={data} onChange={setData} />
              )}
              {activeSection === "rubricCD" && (
                <RubricCDEditor data={data} onChange={setData} />
              )}
              {activeSection === "rubricE" && (
                <RubricEEditor data={data} onChange={setData} />
              )}
              {activeSection === "rubricF" && (
                <RubricFEditor data={data} onChange={setData} />
              )}
            </motion.div>
          </main>
        </div>
      ) : (
        <main className="flex-1 max-w-[1100px] w-full mx-auto p-4 sm:p-6">
          <motion.div
            key="preview-mode"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            <BulletinPreview data={data} onChange={setData} />
          </motion.div>
        </main>
      )}
    </div>
  );
}
