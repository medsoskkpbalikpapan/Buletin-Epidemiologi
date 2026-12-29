import React, { useState } from "react";
import { Sparkles, ClipboardPaste, Loader2, Check, X } from "lucide-react";
import { generateEpidemiologyNarration } from "../utils/aiClient";
import { parseTabularPaste } from "../utils/csvPaste";

export function NarrationBox({
  label = "Narasi Analisis Epidemiologi",
  value,
  onChange,
  sectionTitle,
  weekLabel,
  dateRange,
  dataSummary,
  rows = 3,
}: {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  sectionTitle: string;
  weekLabel: string;
  dateRange: string;
  dataSummary: unknown;
  rows?: number;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setUpdated(false);
    try {
      const narration = await generateEpidemiologyNarration({
        sectionTitle,
        weekLabel,
        dateRange,
        dataSummary,
        existingNote: value,
      });
      onChange(narration);
      setUpdated(true);
      setTimeout(() => setUpdated(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghasilkan narasi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#0B2D48]">{label}</label>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          {loading ? "Menyusun Narasi..." : "Bantu Buat Narasi Epidemiologi"}
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
        placeholder="Tulis narasi analisis atau klik tombol AI di kanan atas..."
      />
      {updated && !error && (
        <p className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
          <Check className="w-3.5 h-3.5" />
          Narasi berhasil diperbarui dari data terbaru.
        </p>
      )}
      {error && (
        <p className="text-xs text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
}

export function ExcelPasteModalButton({
  title,
  hint,
  onApplyRows,
}: {
  title: string;
  hint: string;
  onApplyRows: (grid: string[][]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState("");
  const [applied, setApplied] = useState(false);

  const handleApply = () => {
    const grid = parseTabularPaste(raw);
    if (grid.length > 0) {
      onApplyRows(grid);
      setApplied(true);
      setTimeout(() => {
        setApplied(false);
        setOpen(false);
        setRaw("");
      }, 600);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-[#008080] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ClipboardPaste className="w-3.5 h-3.5 text-[#008080]" />
        Tempel Excel / CSV
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-base text-[#0B2D48]">{title}</h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{hint}</p>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={7}
              className="w-full font-mono-num text-xs rounded-lg border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#008080]/30 focus:border-[#008080]"
              placeholder="Tempelkan sel langsung dari Microsoft Excel, Google Sheets, atau CSV di sini (Ctrl+V)..."
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3.5 py-2 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={!raw.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#008080] text-white text-xs font-semibold hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
              >
                {applied ? <Check className="w-3.5 h-3.5" /> : null}
                {applied ? "Diterapkan" : "Terapkan ke Tabel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
