import React, { useMemo, useState } from "react";
import {
  Archive,
  BarChart3,
  CheckSquare,
  Cloud,
  CloudUpload,
  Download,
  Edit3,
  FileSpreadsheet,
  FolderOpen,
  HardDrive,
  LogIn,
  LogOut,
  Printer,
  RefreshCw,
  Save,
  Search,
  Square,
  Trash2,
} from "lucide-react";
import { User } from "firebase/auth";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { BulletinData } from "../types/bulletin";
import { BULLETIN_THEMES, resolveTheme } from "./BulletinTheme";
import { KemenkesBkkLogo } from "./BrandAssets";
import { formatIdNumber } from "../utils/csvPaste";
import {
  ArchivedBulletinRecord,
  computeRecapTotals,
  downloadRecapCsv,
} from "../utils/bulletinArchive";

interface ArchiveAndRecapViewProps {
  currentData: BulletinData;
  archives: ArchivedBulletinRecord[];
  localUnsyncedCount: number;
  loading: boolean;
  saving: boolean;
  user: User | null;
  authReady: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
  onSaveCurrent: (asNewCopy?: boolean) => void;
  onSyncLocalToCloud: () => void;
  onDeleteArchive: (record: ArchivedBulletinRecord) => void;
  onLoadToEditor: (record: ArchivedBulletinRecord) => void;
  onDownloadArchivePdf: (record: ArchivedBulletinRecord) => void;
}

export function ArchiveAndRecapView({
  currentData,
  archives,
  localUnsyncedCount,
  loading,
  saving,
  user,
  authReady,
  onSignInGoogle,
  onSignOut,
  onRefresh,
  onSaveCurrent,
  onSyncLocalToCloud,
  onDeleteArchive,
  onLoadToEditor,
  onDownloadArchivePdf,
}: ArchiveAndRecapViewProps) {
  const [subTab, setSubTab] = useState<"archive" | "recap">("archive");
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(archives.map((a) => a.year))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return years;
  }, [archives]);

  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return archives.filter((item) => {
      if (yearFilter !== "all" && item.year !== yearFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.dateRange.toLowerCase().includes(q) ||
        `m${item.weekNumber}`.includes(q) ||
        `minggu ${item.weekNumber}`.includes(q)
      );
    });
  }, [archives, searchQuery, yearFilter]);

  const recapRecords = useMemo(() => {
    const selected = filteredArchives.filter((item) => !excludedIds.has(item.id));
    return [...selected].sort((a, b) => {
      const yearDiff = Number(a.year || 0) - Number(b.year || 0);
      if (yearDiff !== 0) return yearDiff;
      return a.weekNumber - b.weekNumber;
    });
  }, [filteredArchives, excludedIds]);

  const recapTotals = useMemo(
    () => computeRecapTotals(recapRecords),
    [recapRecords]
  );

  const chartData = useMemo(
    () =>
      recapRecords.map((rec) => ({
        label: `M-${rec.weekNumber} (${rec.year})`,
        kapalIntl: rec.summary.kapalIntlDatang,
        kapalBerangkat:
          rec.summary.kapalDomestikBerangkat + rec.summary.kapalIntlBerangkat,
        pesawatTotal: rec.summary.pesawatIntl + rec.summary.pesawatDomestik,
        malariaDiperiksa: rec.summary.malariaDiperiksa ?? 0,
        malariaPositif: rec.summary.malariaPositif ?? 0,
        malariaNegatif: rec.summary.malariaNegatif ?? 0,
        jenazah: rec.summary.jenazah,
        spesimen: rec.summary.spesimen,
      })),
    [recapRecords]
  );

  const toggleIncludeRecap = (id: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setExcludedIds(new Set());
  };

  const selectLastFourWeeks = () => {
    const topFour = new Set(filteredArchives.slice(0, 4).map((r) => r.id));
    setExcludedIds(
      new Set(
        filteredArchives.filter((r) => !topFour.has(r.id)).map((r) => r.id)
      )
    );
  };

  const handlePrintRecapPdf = () => {
    const prevTitle = document.title;
    document.title = `Rekapitulasi_Buletin_Epidemiologi_${yearFilter === "all" ? "Semua_Tahun" : yearFilter}_BKK_Balikpapan`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  const themeName = (themeId?: string) => {
    const resolved = resolveTheme(themeId as BulletinData["meta"]["theme"]);
    return (
      BULLETIN_THEMES.find((t) => t.id === resolved)?.name ?? "Pesisir Mahakam"
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Cloud Sync Panel (hidden when printing recap) */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl text-[#0B2D48]">
              Arsip & Rekapitulasi Buletin — SI-BEKANTAN
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Simpan setiap edisi buletin mingguan yang sudah disusun pada Sistem Informasi Buletin Epidemiologi Kekarantinaan Kesehatan, tarik rekapitulasi angka lintas minggu ke Excel/PDF, atau unduh kembali PDF edisi arsip kapan saja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => onSaveCurrent(false)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? "Menyimpan..."
                  : `Simpan Edisi M-${currentData.meta.weekNumber} (${currentData.meta.year})`}
              </span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => onSaveCurrent(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B2D48] hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
              title="Simpan sebagai salinan arsip terpisah tanpa menimpa versi sebelumnya"
            >
              <span>Simpan Salinan Baru</span>
            </button>
          </div>
        </div>

        {/* Cloud / Google Account Bar */}
        <div className="border-t border-slate-100 pt-3.5 flex flex-wrap items-center justify-between gap-3">
          {!authReady ? (
            <div className="text-xs text-slate-500">
              Memeriksa status akun arsip cloud...
            </div>
          ) : user ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-xs text-[#006652] font-semibold">
                <Cloud className="w-4 h-4 text-[#008080]" />
                <span>
                  Tersinkronisasi ke Cloud ({user.displayName || user.email})
                </span>
              </div>
              {localUnsyncedCount > 0 && (
                <button
                  type="button"
                  onClick={onSyncLocalToCloud}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  Sinkronkan {localUnsyncedCount} Arsip Lokal ke Cloud
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-xs text-slate-600">
                <HardDrive className="w-4 h-4 text-slate-500" />
                <span>
                  Mode Arsip Lokal Browser. Masuk dengan Google untuk menyimpan arsip permanen di Cloud lintas perangkat.
                </span>
              </div>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2D48] text-white text-xs font-semibold hover:bg-[#143d5e] cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk dengan Google
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Muat Ulang</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Tabs + Search/Year Filters */}
        <div className="border-t border-slate-100 pt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setSubTab("archive")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                subTab === "archive"
                  ? "bg-white text-[#0B2D48] shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900 font-medium"
              }`}
            >
              <Archive className="w-3.5 h-3.5 text-[#008080]" />
              <span>Daftar Arsip ({archives.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("recap")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                subTab === "recap"
                  ? "bg-white text-[#0B2D48] shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900 font-medium"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#008080]" />
              <span>Tarik Rekapitulasi ({recapRecords.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari minggu / tanggal..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:border-[#008080]"
              />
            </div>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="all">Semua Tahun</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  Tahun {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* SUB-TAB 1: ARCHIVE LIST */}
      {subTab === "archive" && (
        <section className="no-print space-y-3">
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Memuat arsip buletin epidemiologi...
            </div>
          ) : filteredArchives.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center space-y-3">
              <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="font-display font-bold text-base text-[#0B2D48]">
                Belum Ada Buletin Tersimpan di Arsip
              </div>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Klik tombol <strong>Simpan Edisi M-{currentData.meta.weekNumber} ({currentData.meta.year})</strong> di atas untuk mengarsipkan buletin yang sedang disusun agar dapat ditarik rekapitulasinya maupun diunduh ulang ke PDF.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredArchives.map((rec) => {
                const updatedLabel = new Date(rec.updatedAtMs).toLocaleDateString(
                  "id-ID",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                );
                return (
                  <div
                    key={rec.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display font-bold text-base text-[#0B2D48]">
                          {rec.title}
                        </h3>
                        <span className="text-xs text-slate-500">
                          {rec.dateRange} · Template {themeName(rec.theme)} ·{" "}
                          {rec.source === "cloud" ? "Arsip Cloud" : "Arsip Lokal"} · Diperbarui {updatedLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 pt-1">
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Kapal Intl Datang</div>
                          <div className="font-mono-num font-bold text-sm text-[#006652]">
                            {formatIdNumber(rec.summary.kapalIntlDatang)}
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Pelaku Perjalanan</div>
                          <div className="font-mono-num font-bold text-sm text-[#0B2D48]">
                            {formatIdNumber(rec.summary.totalOrang)}
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Jenazah / Spesimen</div>
                          <div className="font-mono-num font-bold text-sm text-[#0B2D48]">
                            {formatIdNumber(rec.summary.jenazah)} / {formatIdNumber(rec.summary.spesimen)}
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Vektor Lingkungan</div>
                          <div className="font-mono-num font-bold text-sm text-[#008080]">
                            {rec.summary.vektorAktifCount} kegiatan
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Malaria Diperiksa</div>
                          <div className="font-mono-num font-bold text-sm text-[#006652]">
                            {formatIdNumber(rec.summary.malariaDiperiksa ?? 0)}
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] text-slate-500">Malaria Pos / Neg</div>
                          <div className="font-mono-num font-bold text-sm">
                            <span className="text-rose-700">
                              {formatIdNumber(rec.summary.malariaPositif ?? 0)}
                            </span>
                            <span className="text-slate-400"> / </span>
                            <span className="text-emerald-700">
                              {formatIdNumber(rec.summary.malariaNegatif ?? 0)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDownloadArchivePdf(rec)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadToEditor(rec)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B2D48] hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#008080]" />
                        <span>Buka di Editor</span>
                      </button>

                      {confirmDeleteId === rec.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteArchive(rec);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          title="Hapus dari arsip"
                          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: REKAPITULASI LINTAS MINGGU */}
      {subTab === "recap" && (
        <div className="space-y-5">
          {/* Recap Selector & Export Controls (hidden on print) */}
          <section className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#0B2D48]">
                  Pilih Edisi Buletin untuk Rekapitulasi ({recapRecords.length}/{filteredArchives.length} Edisi)
                </h3>
                <p className="text-xs text-slate-600">
                  Centang edisi mingguan yang ingin ditarik rekapitulasi kumulatifnya, lalu ekspor ke CSV (Excel) atau Cetak PDF.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllFiltered}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0B2D48] hover:bg-slate-50 cursor-pointer"
                >
                  Pilih Semua
                </button>
                <button
                  type="button"
                  onClick={selectLastFourWeeks}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#008080] hover:bg-teal-50 cursor-pointer"
                >
                  4 Edisi Terbaru
                </button>
                <button
                  type="button"
                  disabled={recapRecords.length === 0}
                  onClick={() =>
                    downloadRecapCsv(
                      recapRecords,
                      yearFilter === "all" ? "Semua" : yearFilter
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B2D48] text-white text-xs font-semibold hover:bg-[#143d5e] disabled:opacity-50 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Download Rekap CSV</span>
                </button>
                <button
                  type="button"
                  disabled={recapRecords.length === 0}
                  onClick={handlePrintRecapPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Download PDF Rekapitulasi</span>
                </button>
              </div>
            </div>

            {filteredArchives.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {filteredArchives.map((rec) => {
                  const selected = !excludedIds.has(rec.id);
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => toggleIncludeRecap(rec.id)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? "border-[#008080] bg-teal-50 text-[#006652] font-semibold"
                          : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-white"
                      }`}
                    >
                      {selected ? (
                        <CheckSquare className="w-3.5 h-3.5 text-[#008080]" />
                      ) : (
                        <Square className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>
                        M-{rec.weekNumber} ({rec.year})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Printable Recapitulation Sheet */}
          {recapRecords.length === 0 ? (
            <div className="no-print bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
              Pilih minimal 1 edisi buletin dari arsip untuk menampilkan rekapitulasi lintas minggu.
            </div>
          ) : (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 print:border-none print:p-4">
              {/* Official Print Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#008080] pb-4">
                <KemenkesBkkLogo />
                <div className="text-right">
                  <div className="font-display font-extrabold text-lg text-[#0B2D48]">
                    REKAPITULASI BULETIN EPIDEMIOLOGI · SI-BEKANTAN
                  </div>
                  <div className="text-xs text-slate-600">
                    Cakupan {recapTotals.editionsCount} Edisi Terpilih · Balai Kekarantinaan Kesehatan Kelas I Balikpapan
                  </div>
                </div>
              </div>

              {/* Cumulative KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl bg-[#006652] text-white p-3.5">
                  <div className="text-[10px] font-semibold text-teal-100">TOTAL EDISI</div>
                  <div className="font-mono-num font-extrabold text-2xl mt-1">
                    {recapTotals.editionsCount}
                  </div>
                  <div className="text-[10px] text-teal-100">Minggu terarsip</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[10px] font-bold text-[#008080]">KAPAL INTL DATANG</div>
                  <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48] mt-1">
                    {formatIdNumber(recapTotals.kapalIntlDatang)}
                  </div>
                  <div className="text-[10px] text-slate-500">Karantina pelabuhan</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[10px] font-bold text-[#008080]">KAPAL BERANGKAT</div>
                  <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48] mt-1">
                    {formatIdNumber(
                      recapTotals.kapalDomestikBerangkat +
                        recapTotals.kapalIntlBerangkat
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Dom {formatIdNumber(recapTotals.kapalDomestikBerangkat)} · Intl{" "}
                    {formatIdNumber(recapTotals.kapalIntlBerangkat)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[10px] font-bold text-[#008080]">PELAKU PERJALANAN</div>
                  <div className="font-mono-num font-extrabold text-2xl text-[#0B2D48] mt-1">
                    {formatIdNumber(recapTotals.totalOrang)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    SSHP Merah: {formatIdNumber(recapTotals.sshpMerah)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[10px] font-bold text-[#008080]">BARANG & VEKTOR</div>
                  <div className="font-mono-num font-extrabold text-xl text-[#0B2D48] mt-1">
                    {formatIdNumber(recapTotals.jenazah)} /{" "}
                    {formatIdNumber(recapTotals.spesimen)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Jenazah / Spesimen · {recapTotals.vektorAktifCount} survei vektor
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                  <div className="text-[10px] font-bold text-emerald-800">MIGRASI MALARIA</div>
                  <div className="font-mono-num font-extrabold text-lg text-[#0B2D48] mt-1">
                    {formatIdNumber(recapTotals.malariaDiperiksa)} diperiksa
                  </div>
                  <div className="text-[10px] text-emerald-900">
                    Pos: {formatIdNumber(recapTotals.malariaPositif)} · Neg:{" "}
                    {formatIdNumber(recapTotals.malariaNegatif)} · MBG:{" "}
                    {recapTotals.mbgKeracunan}
                  </div>
                </div>
              </div>

              {/* Trend Charts across Archived Weeks */}
              {chartData.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-xl p-4 bg-white">
                    <div className="font-display font-bold text-xs text-[#0B2D48] mb-2">
                      Tren Pengawasan Kapal & Pesawat Lintas Minggu
                    </div>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          <Bar
                            dataKey="kapalIntl"
                            name="Kapal Intl Datang"
                            fill="#008080"
                            isAnimationActive={false}
                          />
                          <Bar
                            dataKey="pesawatTotal"
                            name="Total Pergerakan Pesawat"
                            fill="#0B2D48"
                            isAnimationActive={false}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-white">
                    <div className="font-display font-bold text-xs text-[#0B2D48] mb-2">
                      Tren Surveilans Aktif Migrasi Malaria Lintas Minggu
                    </div>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          <Line
                            type="monotone"
                            dataKey="malariaDiperiksa"
                            name="Jumlah Diperiksa"
                            stroke="#008080"
                            strokeWidth={2.5}
                            isAnimationActive={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="malariaPositif"
                            name="Positif"
                            stroke="#DC2626"
                            strokeWidth={2.5}
                            isAnimationActive={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* Multi-Week Recapitulation Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-[11px] border-collapse">
                  <thead className="bg-[#0B2D48] text-white">
                    <tr>
                      <th className="px-2.5 py-2 text-left">Minggu</th>
                      <th className="px-2.5 py-2 text-left">Periode</th>
                      <th className="px-2.5 py-2 text-right">Kapal Intl</th>
                      <th className="px-2.5 py-2 text-right">Kpl Berangkat</th>
                      <th className="px-2.5 py-2 text-right">Pesawat</th>
                      <th className="px-2.5 py-2 text-right">Pelaku Perjalanan</th>
                      <th className="px-2.5 py-2 text-right">SSHP Merah</th>
                      <th className="px-2.5 py-2 text-right">Jenazah</th>
                      <th className="px-2.5 py-2 text-right">Spesimen</th>
                      <th className="px-2.5 py-2 text-right">Vektor</th>
                      <th className="px-2.5 py-2 text-right">Malaria (Periksa)</th>
                      <th className="px-2.5 py-2 text-right">Pos / Neg</th>
                      <th className="px-2.5 py-2 text-right">MBG</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {recapRecords.map((rec, idx) => (
                      <tr
                        key={rec.id}
                        className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"}
                      >
                        <td className="px-2.5 py-2 font-mono-num font-bold text-[#006652] whitespace-nowrap">
                          M-{rec.weekNumber} ({rec.year})
                        </td>
                        <td className="px-2.5 py-2 text-slate-700 whitespace-nowrap">
                          {rec.dateRange}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.kapalIntlDatang)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(
                            rec.summary.kapalDomestikBerangkat +
                              rec.summary.kapalIntlBerangkat
                          )}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(
                            rec.summary.pesawatIntl + rec.summary.pesawatDomestik
                          )}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num font-semibold">
                          {formatIdNumber(rec.summary.totalOrang)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.sshpMerah)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.jenazah)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.spesimen)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {rec.summary.vektorAktifCount}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.malariaDiperiksa ?? 0)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num whitespace-nowrap">
                          <span className="text-rose-700 font-semibold">
                            {formatIdNumber(rec.summary.malariaPositif ?? 0)}
                          </span>
                          <span className="text-slate-400"> / </span>
                          <span className="text-emerald-700 font-semibold">
                            {formatIdNumber(rec.summary.malariaNegatif ?? 0)}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono-num">
                          {formatIdNumber(rec.summary.mbgKeracunan)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-teal-50 font-bold text-[#0B2D48] border-t-2 border-[#008080]">
                      <td className="px-2.5 py-2.5 font-display" colSpan={2}>
                        TOTAL KUMULATIF ({recapTotals.editionsCount} Edisi)
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.kapalIntlDatang)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(
                          recapTotals.kapalDomestikBerangkat +
                            recapTotals.kapalIntlBerangkat
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(
                          recapTotals.pesawatIntl + recapTotals.pesawatDomestik
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.totalOrang)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.sshpMerah)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.jenazah)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.spesimen)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.vektorAktifCount)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.malariaDiperiksa)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num whitespace-nowrap">
                        <span className="text-rose-700">
                          {formatIdNumber(recapTotals.malariaPositif)}
                        </span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-emerald-700">
                          {formatIdNumber(recapTotals.malariaNegatif)}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono-num">
                        {formatIdNumber(recapTotals.mbgKeracunan)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
