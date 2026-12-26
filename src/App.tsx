import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Archive,
  Save,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { BulletinData } from "./types/bulletin";
import { DEFAULT_BULLETIN_DATA, normalizeRubricD } from "./data/defaultBulletin";
import { auth, googleProvider } from "./firebase";
import {
  ArchivedBulletinRecord,
  deleteCloudBulletin,
  deleteLocalArchive,
  loadCloudBulletins,
  loadLocalArchives,
  saveCloudBulletin,
  saveLocalArchive,
  syncLocalArchivesToCloud,
} from "./utils/bulletinArchive";
import { CoverEditor } from "./components/editors/CoverEditor";
import { EditorialEditor } from "./components/editors/EditorialEditor";
import { RubricAEditor } from "./components/editors/RubricAEditor";
import { RubricBEditor } from "./components/editors/RubricBEditor";
import { RubricCDEditor } from "./components/editors/RubricCDEditor";
import { RubricEEditor } from "./components/editors/RubricEEditor";
import { RubricFEditor } from "./components/editors/RubricFEditor";
import { BulletinPreview } from "./components/BulletinPreview";
import { ArchiveAndRecapView } from "./components/ArchiveAndRecapView";
import {
  MaritimeShipBannerSvg,
  AviationPlaneBannerSvg,
  LabExaminationBannerSvg,
} from "./components/QuarantineIllustrations";

const STORAGE_KEY = "epibulletin_bkk_balikpapan_v1";

type EditorSection =
  | "cover"
  | "editorial"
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
  { id: "editorial", label: "Selayang Pandang & Redaksi", sublabel: "Kepala Balai, Redaksi, Kontributor", icon: BookOpen },
  { id: "rubricA", label: "A. Alat Angkut", sublabel: "Kapal & Pesawat", icon: Ship },
  { id: "rubricB", label: "B. Pelaku Perjalanan", sublabel: "Orang & SSHP PPLN", icon: Users },
  { id: "rubricCD", label: "C & D. Barang & Lingkungan", sublabel: "Jenazah, Spesimen, Vektor", icon: Bug },
  { id: "rubricE", label: "E. Penyakit & SKDR", sublabel: "Emerging, Malaria, EBS, MBG", icon: Activity },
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

  const [mode, setMode] = useState<"editor" | "preview" | "archive">("editor");
  const [activeSection, setActiveSection] = useState<EditorSection>("cover");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [archives, setArchives] = useState<ArchivedBulletinRecord[]>(() =>
    loadLocalArchives()
  );
  const [localUnsyncedCount, setLocalUnsyncedCount] = useState<number>(
    () => loadLocalArchives().length
  );
  const [archivesLoading, setArchivesLoading] = useState(false);
  const [archiveSaving, setArchiveSaving] = useState(false);
  const [localSaveError, setLocalSaveError] = useState(false);
  const [lastManualSaveText, setLastManualSaveText] = useState<string | null>(null);
  const [previewArchiveRecord, setPreviewArchiveRecord] =
    useState<ArchivedBulletinRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const showToast = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  }, []);

  const refreshArchives = useCallback(async () => {
    setArchivesLoading(true);
    try {
      const localItems = loadLocalArchives();
      setLocalUnsyncedCount(localItems.length);
      if (user) {
        const cloudItems = await loadCloudBulletins(user.uid);
        setArchives(cloudItems);
      } else {
        setArchives(localItems);
      }
    } catch {
      showToast("Gagal memuat daftar arsip cloud. Menampilkan arsip lokal sementara.");
      setArchives(loadLocalArchives());
    } finally {
      setArchivesLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!authReady) return;
    void refreshArchives();
  }, [authReady, user, refreshArchives]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setLocalSaveError(false);
    } catch {
      setLocalSaveError(true);
    }
  }, [data]);

  const handleSignInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast("Berhasil masuk dengan akun Google.");
    } catch {
      showToast("Masuk dengan Google dibatalkan atau gagal.");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Keluar dari akun Google.");
    } catch {
      showToast("Gagal keluar dari akun Google.");
    }
  };

  const handleSaveToArchive = async (asNewCopy = false) => {
    setArchiveSaving(true);
    try {
      if (user) {
        const res = await saveCloudBulletin(user.uid, data, { asNewCopy });
        await refreshArchives();
        if (res.photosTrimmed) {
          showToast(
            `Edisi Minggu ${data.meta.weekNumber} tersimpan ke Arsip Cloud (lampiran foto besar dilepas agar sesuai batas dokumen).`
          );
        } else {
          showToast(
            `Edisi Minggu ${data.meta.weekNumber} (${data.meta.year}) berhasil disimpan ke Arsip Cloud.`
          );
        }
      } else {
        const nextLocal = saveLocalArchive(data, { asNewCopy });
        setArchives(nextLocal);
        setLocalUnsyncedCount(nextLocal.length);
        showToast(
          `Edisi Minggu ${data.meta.weekNumber} (${data.meta.year}) tersimpan ke Arsip Lokal.`
        );
      }
    } catch {
      showToast("Gagal menyimpan edisi buletin ke Arsip Cloud. Silakan coba lagi.");
    } finally {
      setArchiveSaving(false);
    }
  };

  const handleSaveInputData = async (nextSection?: EditorSection) => {
    const currentNav = NAV_ITEMS.find((n) => n.id === activeSection);
    const sectionName = currentNav?.label ?? "Menu ini";

    // Always try saving local draft explicitly
    let localOk = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setLocalSaveError(false);
    } catch {
      localOk = false;
      setLocalSaveError(true);
    }

    setArchiveSaving(true);
    try {
      if (user) {
        const res = await saveCloudBulletin(user.uid, data, { asNewCopy: false });
        await refreshArchives();
        setLastManualSaveText(`Tersimpan (${sectionName})`);
        if (res.photosTrimmed) {
          showToast(
            `Data ${sectionName} tersimpan ke Arsip Cloud (foto besar dilepas agar sesuai batas dokumen).`
          );
        } else {
          showToast(
            `Data ${sectionName} berhasil disimpan ke draf & Arsip Cloud.`
          );
        }
      } else {
        const nextLocal = saveLocalArchive(data, { asNewCopy: false });
        setArchives(nextLocal);
        setLocalUnsyncedCount(nextLocal.length);
        setLastManualSaveText(`Tersimpan (${sectionName})`);
        showToast(
          localOk
            ? `Data ${sectionName} berhasil disimpan ke draf & Arsip Lokal.`
            : `Data ${sectionName} tersimpan di memori sesi (ukuran foto melebihi batas penyimpanan browser).`
        );
      }
      if (nextSection) {
        setActiveSection(nextSection);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      showToast(`Gagal menyimpan data ${sectionName} ke Arsip. Silakan coba lagi.`);
    } finally {
      setArchiveSaving(false);
    }
  };

  const handleSyncLocalToCloud = async () => {
    if (!user) return;
    setArchiveSaving(true);
    try {
      const res = await syncLocalArchivesToCloud(user.uid);
      await refreshArchives();
      showToast(
        `${res.syncedCount} edisi arsip lokal berhasil disinkronkan ke Cloud.`
      );
    } catch {
      showToast("Sebagian atau seluruh arsip lokal gagal disinkronkan ke Cloud.");
    } finally {
      setArchiveSaving(false);
    }
  };

  const handleDeleteArchive = async (record: ArchivedBulletinRecord) => {
    try {
      if (record.source === "cloud" && user) {
        await deleteCloudBulletin(record.id);
        await refreshArchives();
      } else {
        const nextLocal = deleteLocalArchive(record.id);
        setArchives(nextLocal);
        setLocalUnsyncedCount(nextLocal.length);
      }
      showToast(`${record.title} dihapus dari arsip.`);
    } catch {
      showToast(`Gagal menghapus ${record.title} dari arsip.`);
    }
  };

  const handleLoadArchiveToEditor = (record: ArchivedBulletinRecord) => {
    setData({
      ...record.data,
      rubricD: normalizeRubricD(record.data.rubricD),
    });
    setPreviewArchiveRecord(null);
    setMode("editor");
    showToast(`${record.title} dimuat ke Editor Rubrik.`);
  };

  const triggerPdfPrintWithTitle = (weekNumber: number, year: string, delayMs: number) => {
    const prevTitle = document.title;
    document.title = `Buletin_Epidemiologi_M${weekNumber}_${year}_BKK_Balikpapan`;
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
      }, 500);
    }, delayMs);
  };

  const handleDownloadArchivePdf = (record: ArchivedBulletinRecord) => {
    setPreviewArchiveRecord(record);
    setMode("preview");
    triggerPdfPrintWithTitle(record.weekNumber, record.year, 650);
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
    const activeDoc = previewArchiveRecord ? previewArchiveRecord.data : data;
    if (mode !== "preview") {
      setMode("preview");
      triggerPdfPrintWithTitle(activeDoc.meta.weekNumber, activeDoc.meta.year, 450);
    } else {
      triggerPdfPrintWithTitle(activeDoc.meta.weekNumber, activeDoc.meta.year, 50);
    }
  };

  return (
    <div className="min-h-screen flex flex-col dashboard-bg">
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
      <header className="no-print sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-teal-100/90 shadow-xs">
        <div className="h-1 w-full bg-gradient-to-r from-[#008080] via-[#22C55E] to-[#F59E0B]" />
        <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Zone 1: Official Logos & SI-BEKANTAN Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/assets/aistudio/image_0ca854de.png"
            alt="Logo Karantina Kesehatan"
            className="h-9 w-auto object-contain shrink-0"
          />
          <img
            src="/assets/aistudio/image_b05a8f74.png"
            alt="Logo Kemenkes BKK Balikpapan"
            className="hidden sm:block h-7 w-auto object-contain shrink-0 border-r border-slate-200 pr-2.5"
          />
          <div className="leading-tight">
            <div className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#0B2D48] whitespace-nowrap">
              SI-BEKANTAN
            </div>
            <div className="hidden md:block text-[10px] font-semibold text-[#006652] whitespace-nowrap">
              Sistem Informasi Buletin Epidemiologi Kekarantinaan Kesehatan
            </div>
          </div>
        </div>

        {/* Zone 2: Clean text mode links */}
        <nav className="flex items-center gap-5 text-sm font-medium overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setPreviewArchiveRecord(null);
              setMode("editor");
            }}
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
            onClick={() => {
              setPreviewArchiveRecord(null);
              setMode("preview");
            }}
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
            onClick={() => {
              setPreviewArchiveRecord(null);
              setMode("archive");
            }}
            className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "archive"
                ? "border-[#008080] text-[#008080] font-semibold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Archive className="w-4 h-4" />
            Arsip & Rekap ({archives.length})
          </button>

          <button
            type="button"
            onClick={() => void handleSaveToArchive(false)}
            disabled={archiveSaving}
            className="hidden lg:inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-[#006652] hover:text-[#008080] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Simpan ke Arsip
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="hidden xl:inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Simpan JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hidden xl:inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            <div className="bg-white/95 backdrop-blur-xs border border-teal-100/90 shadow-xs rounded-xl p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#0B2D48] tracking-wide">
                SURVEILANS PINTU MASUK
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="rounded-lg overflow-hidden border border-teal-100 bg-teal-50/60 p-0.5 flex flex-col items-center">
                  <MaritimeShipBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Kapal</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-sky-100 bg-sky-50/60 p-0.5 flex flex-col items-center">
                  <AviationPlaneBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Pesawat</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-emerald-100 bg-emerald-50/60 p-0.5 flex flex-col items-center">
                  <LabExaminationBannerSvg theme={data.meta.theme} className="w-full h-11" />
                  <span className="text-[9.5px] font-semibold text-[#0B2D48] pb-0.5">Lab</span>
                </div>
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-xs border border-teal-100/90 shadow-xs rounded-xl p-4 space-y-1">
              <div className="text-xs font-semibold text-[#006652] px-2 pb-2">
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
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 transition-all cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#008080] to-[#0D9488] text-white shadow-xs font-semibold"
                        : "text-slate-700 hover:bg-teal-50/70"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? "text-white" : "text-[#008080]/75"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div
                        className={`text-[11px] truncate ${
                          active ? "text-teal-50" : "text-slate-500"
                        }`}
                      >
                        {item.sublabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-white/95 backdrop-blur-xs border border-teal-100/90 shadow-xs rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-semibold text-[#0B2D48]">
                Arsip & Cadangan Data
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={archiveSaving}
                  onClick={() => void handleSaveToArchive(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Edisi ke Arsip
                </button>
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
              {activeSection === "editorial" && (
                <EditorialEditor data={data} onChange={setData} />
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

            {/* Consistent Save Action Bar across every input menu */}
            {(() => {
              const currentIdx = NAV_ITEMS.findIndex((n) => n.id === activeSection);
              const currentItem = NAV_ITEMS[currentIdx];
              const nextItem =
                currentIdx >= 0 && currentIdx < NAV_ITEMS.length - 1
                  ? NAV_ITEMS[currentIdx + 1]
                  : null;
              return (
                <div className="mt-6 bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B2D48]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#008080] shrink-0" />
                      <span>
                        Draf tersimpan otomatis di perangkat ini
                        {lastManualSaveText ? ` · ${lastManualSaveText}` : ""}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {localSaveError
                        ? "Peringatan: ukuran foto terlalu besar untuk penyimpanan otomatis browser. Kurangi foto atau gunakan ekspor JSON."
                        : user
                        ? `Klik Simpan Input Data untuk menyimpan ${currentItem?.label ?? "perubahan"} ke Arsip Cloud (Minggu ${data.meta.weekNumber}).`
                        : `Klik Simpan Input Data untuk menyimpan ${currentItem?.label ?? "perubahan"} ke Arsip Lokal (Minggu ${data.meta.weekNumber}). Masuk Google untuk simpan ke Cloud.`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={archiveSaving}
                      onClick={() => void handleSaveInputData()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {archiveSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>{archiveSaving ? "Menyimpan..." : "Simpan Input Data"}</span>
                    </button>

                    {nextItem ? (
                      <button
                        type="button"
                        disabled={archiveSaving}
                        onClick={() => void handleSaveInputData(nextItem.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0B2D48] text-[#0B2D48] bg-white text-xs font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <span>Simpan & Lanjut</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={archiveSaving}
                        onClick={async () => {
                          await handleSaveInputData();
                          setMode("preview");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0B2D48] text-[#0B2D48] bg-white text-xs font-semibold hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Simpan & Pratinjau</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </main>
        </div>
      ) : mode === "archive" ? (
        <main className="flex-1 max-w-[1280px] w-full mx-auto p-4 sm:p-6">
          <motion.div
            key="archive-mode"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <ArchiveAndRecapView
              currentData={data}
              archives={archives}
              localUnsyncedCount={localUnsyncedCount}
              loading={archivesLoading}
              saving={archiveSaving}
              user={user}
              authReady={authReady}
              onSignInGoogle={() => void handleSignInGoogle()}
              onSignOut={() => void handleSignOut()}
              onRefresh={() => void refreshArchives()}
              onSaveCurrent={(asNewCopy) => void handleSaveToArchive(asNewCopy)}
              onSyncLocalToCloud={() => void handleSyncLocalToCloud()}
              onDeleteArchive={(rec) => void handleDeleteArchive(rec)}
              onLoadToEditor={handleLoadArchiveToEditor}
              onDownloadArchivePdf={handleDownloadArchivePdf}
            />
          </motion.div>
        </main>
      ) : (
        <main className="flex-1 max-w-[1100px] w-full mx-auto p-4 sm:p-6 space-y-4">
          {previewArchiveRecord && (
            <div className="no-print bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-amber-950">
                <span className="font-bold">Pratinjau Arsip:</span>{" "}
                {previewArchiveRecord.title} ({previewArchiveRecord.dateRange})
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewArchiveRecord(null);
                    setMode("archive");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-[#0B2D48] hover:bg-amber-100 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali ke Arsip
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadArchiveToEditor(previewArchiveRecord)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2D48] text-white text-xs font-semibold hover:bg-[#143d5e] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Buka di Editor
                </button>
              </div>
            </div>
          )}

          <motion.div
            key={previewArchiveRecord ? `archive-${previewArchiveRecord.id}` : "preview-mode"}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            <BulletinPreview
              data={previewArchiveRecord ? previewArchiveRecord.data : data}
              onChange={(nextData) => {
                if (!previewArchiveRecord) {
                  setData(nextData);
                }
              }}
            />
          </motion.div>
        </main>
      )}
    </div>
  );
}
