import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { BulletinData } from "../types/bulletin";
import { normalizeMigrasiMalaria, normalizeRubricD } from "../data/defaultBulletin";
import { db, handleFirestoreError, OperationType } from "../firebase";

const LOCAL_ARCHIVE_KEY = "epibulletin_bkk_archive_v1";
const MAX_CLOUD_BYTES = 820_000;

export interface BulletinSummary {
  kapalIntlDatang: number;
  kapalDomestikBerangkat: number;
  kapalIntlBerangkat: number;
  pesawatIntl: number;
  pesawatDomestik: number;
  totalOrang: number;
  sshpMerah: number;
  jenazah: number;
  spesimen: number;
  vektorAktifCount: number;
  ispaKaltimMingguIni: number;
  ispaBalikpapanMingguIni: number;
  malariaKegiatan?: number;
  malariaDiperiksa?: number;
  malariaPositif?: number;
  malariaNegatif?: number;
  mbgKeracunan: number;
}

export interface ArchivedBulletinRecord {
  id: string;
  ownerId: string;
  title: string;
  weekNumber: number;
  year: string;
  dateRange: string;
  theme: string;
  summary: BulletinSummary;
  data: BulletinData;
  createdAtMs: number;
  updatedAtMs: number;
  source: "cloud" | "local";
}

function safeNum(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

export function computeBulletinSummary(data: BulletinData): BulletinSummary {
  const kapalDomestikBerangkat = data.rubricA.shipDeparture.compareWilker.reduce(
    (sum, r) => sum + safeNum(r.domestik),
    0
  );
  const kapalIntlBerangkat = data.rubricA.shipDeparture.compareWilker.reduce(
    (sum, r) => sum + safeNum(r.internasional),
    0
  );
  const pesawatIntl = data.rubricA.flights.dailyIntl.reduce(
    (sum, r) => sum + safeNum(r.kedatangan) + safeNum(r.keberangkatan),
    0
  );
  const pesawatDomestik = data.rubricA.flights.dailyDomestic.reduce(
    (sum, r) => sum + safeNum(r.kedatangan) + safeNum(r.keberangkatan),
    0
  );
  const totalOrang = data.rubricB.travelerMetrics.reduce(
    (sum, m) => sum + safeNum(m.datang) + safeNum(m.berangkat),
    0
  );
  const normD = normalizeRubricD(data.rubricD);
  const mm = normalizeMigrasiMalaria(data.rubricE);
  const malariaKegiatan = mm.rows.length;
  const malariaDiperiksa = mm.rows.reduce(
    (sum, r) => sum + safeNum(r.jumlahDiperiksa),
    0
  );
  const malariaPositif = mm.rows.reduce((sum, r) => sum + safeNum(r.positif), 0);
  const malariaNegatif = mm.rows.reduce((sum, r) => sum + safeNum(r.negatif), 0);

  return {
    kapalIntlDatang: safeNum(data.rubricA.shipArrival.totalInternational),
    kapalDomestikBerangkat,
    kapalIntlBerangkat,
    pesawatIntl,
    pesawatDomestik,
    totalOrang,
    sshpMerah: safeNum(data.rubricB.sshp.totalMerah),
    jenazah: safeNum(data.rubricC.corpsePermit.totalServices),
    spesimen: safeNum(data.rubricC.specimen.totalRequests),
    vektorAktifCount: normD.activeActivities.length,
    ispaKaltimMingguIni: safeNum(data.rubricE.ispa?.kaltimLastWeekCases),
    ispaBalikpapanMingguIni: safeNum(data.rubricE.ispa?.balikpapanLastWeekCases),
    malariaKegiatan,
    malariaDiperiksa,
    malariaPositif,
    malariaNegatif,
    mbgKeracunan: safeNum(data.rubricE.mbg.kasusKeracunan),
  };
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function prepareCloudBulletinPayload(data: BulletinData): {
  sanitizedData: BulletinData;
  photosTrimmed: boolean;
} {
  const cleaned = stripUndefinedDeep({
    ...data,
    rubricD: normalizeRubricD(data.rubricD),
  });

  const approxBytes = new Blob([JSON.stringify(cleaned)]).size;
  if (approxBytes < MAX_CLOUD_BYTES) {
    return { sanitizedData: cleaned, photosTrimmed: false };
  }

  const trimmed = stripUndefinedDeep({
    ...cleaned,
    meta: {
      ...cleaned.meta,
      coverPhotoDataUrl: undefined,
    },
    editorial: cleaned.editorial
      ? {
          ...cleaned.editorial,
          headPhotoDataUrl: undefined,
        }
      : undefined,
    pagePhotos: {},
    rubricB: {
      ...cleaned.rubricB,
      sshp: {
        ...cleaned.rubricB.sshp,
        photos: [],
      },
    },
  });
  return { sanitizedData: trimmed, photosTrimmed: true };
}

function clampBulletinMetadata(data: BulletinData) {
  const weekNumber = Math.min(
    53,
    Math.max(1, Math.round(Number(data.meta.weekNumber) || 1))
  );
  const yearRaw = String(data.meta.year || "2026").trim() || "2026";
  const year = (yearRaw.length >= 4 ? yearRaw : yearRaw.padStart(4, "2")).slice(
    0,
    10
  );
  const dateRange = (
    String(data.meta.dateRange || `Minggu ${weekNumber}`).trim() ||
    `Minggu ${weekNumber}`
  ).slice(0, 120);
  const theme = (String(data.meta.theme || "pesisir-mahakam").trim() ||
    "pesisir-mahakam"
  ).slice(0, 40);
  const title = `Buletin Epidemiologi Minggu ${weekNumber} (${year})`.slice(
    0,
    200
  );

  return { weekNumber, year, dateRange, theme, title };
}

export function buildBulletinDocId(
  uid: string,
  weekNumber: number,
  year: string,
  customSuffix?: string
): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 16) || "user";
  const cleanYear = year.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8) || "2026";
  const weekStr = String(weekNumber).padStart(2, "0");
  const suffix = customSuffix
    ? `_${customSuffix.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20)}`
    : "";
  return `${cleanUid}_${cleanYear}_M${weekStr}${suffix}`.slice(0, 128);
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (
    val &&
    typeof val === "object" &&
    "toMillis" in val &&
    typeof (val as { toMillis: () => number }).toMillis === "function"
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === "number") return val;
  return Date.now();
}

export function sortArchivesDesc(
  items: ArchivedBulletinRecord[]
): ArchivedBulletinRecord[] {
  return [...items].sort((a, b) => {
    const yearDiff = Number(b.year || 0) - Number(a.year || 0);
    if (yearDiff !== 0) return yearDiff;
    const weekDiff = b.weekNumber - a.weekNumber;
    if (weekDiff !== 0) return weekDiff;
    return b.updatedAtMs - a.updatedAtMs;
  });
}

export async function loadCloudBulletins(
  uid: string
): Promise<ArchivedBulletinRecord[]> {
  const path = "bulletins";
  try {
    const q = query(
      collection(db, path),
      where("ownerId", "==", uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const rows: ArchivedBulletinRecord[] = snapshot.docs.map((docSnap) => {
      const raw = docSnap.data();
      const bulletinPayload = {
        ...(raw.data as BulletinData),
        rubricD: normalizeRubricD((raw.data as BulletinData).rubricD),
      };
      return {
        id: docSnap.id,
        ownerId: String(raw.ownerId || uid),
        title: String(raw.title || `Minggu ${raw.weekNumber}`),
        weekNumber: safeNum(raw.weekNumber),
        year: String(raw.year || "2026"),
        dateRange: String(raw.dateRange || "-"),
        theme: String(raw.theme || "pesisir-mahakam"),
        summary: raw.summary as BulletinSummary,
        data: bulletinPayload,
        createdAtMs: timestampToMs(raw.createdAt),
        updatedAtMs: timestampToMs(raw.updatedAt),
        source: "cloud",
      };
    });
    return sortArchivesDesc(rows);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudBulletin(
  uid: string,
  data: BulletinData,
  options?: { asNewCopy?: boolean }
): Promise<{ id: string; photosTrimmed: boolean; updatedExisting: boolean }> {
  const meta = clampBulletinMetadata(data);
  const { sanitizedData, photosTrimmed } = prepareCloudBulletinPayload(data);
  const summary = computeBulletinSummary(sanitizedData);
  const docId = buildBulletinDocId(
    uid,
    meta.weekNumber,
    meta.year,
    options?.asNewCopy ? String(Date.now()) : undefined
  );
  const docPath = `bulletins/${docId}`;
  const docRef = doc(db, "bulletins", docId);

  let existsAlready = false;
  try {
    const snap = await getDoc(docRef);
    existsAlready = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (existsAlready) {
    try {
      await updateDoc(docRef, {
        title: meta.title,
        weekNumber: meta.weekNumber,
        year: meta.year,
        dateRange: meta.dateRange,
        theme: meta.theme,
        summary,
        data: sanitizedData,
        updatedAt: serverTimestamp(),
      });
      return { id: docId, photosTrimmed, updatedExisting: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        ownerId: uid,
        title: meta.title,
        weekNumber: meta.weekNumber,
        year: meta.year,
        dateRange: meta.dateRange,
        theme: meta.theme,
        summary,
        data: sanitizedData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docId, photosTrimmed, updatedExisting: false };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }
}

export async function deleteCloudBulletin(docId: string): Promise<void> {
  const docPath = `bulletins/${docId}`;
  try {
    await deleteDoc(doc(db, "bulletins", docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

/* ---------- LOCAL STORAGE FALLBACK ARCHIVE ---------- */

export function loadLocalArchives(): ArchivedBulletinRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ArchivedBulletinRecord[];
    if (!Array.isArray(parsed)) return [];
    return sortArchivesDesc(
      parsed.map((item) => ({
        ...item,
        source: "local",
        data: {
          ...item.data,
          rubricD: normalizeRubricD(item.data.rubricD),
        },
      }))
    );
  } catch {
    return [];
  }
}

export function saveLocalArchive(
  data: BulletinData,
  options?: { asNewCopy?: boolean }
): ArchivedBulletinRecord[] {
  const meta = clampBulletinMetadata(data);
  const normalizedData: BulletinData = {
    ...data,
    rubricD: normalizeRubricD(data.rubricD),
  };
  const summary = computeBulletinSummary(normalizedData);
  const id = buildBulletinDocId(
    "local",
    meta.weekNumber,
    meta.year,
    options?.asNewCopy ? String(Date.now()) : undefined
  );
  const now = Date.now();
  const existing = loadLocalArchives();
  const prev = existing.find((item) => item.id === id);

  const record: ArchivedBulletinRecord = {
    id,
    ownerId: "local",
    title: meta.title,
    weekNumber: meta.weekNumber,
    year: meta.year,
    dateRange: meta.dateRange,
    theme: meta.theme,
    summary,
    data: normalizedData,
    createdAtMs: prev ? prev.createdAtMs : now,
    updatedAtMs: now,
    source: "local",
  };

  const next = sortArchivesDesc([
    record,
    ...existing.filter((item) => item.id !== id),
  ]);
  try {
    localStorage.setItem(LOCAL_ARCHIVE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota error
  }
  return next;
}

export function deleteLocalArchive(id: string): ArchivedBulletinRecord[] {
  const next = loadLocalArchives().filter((item) => item.id !== id);
  try {
    localStorage.setItem(LOCAL_ARCHIVE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearLocalArchives(): void {
  try {
    localStorage.removeItem(LOCAL_ARCHIVE_KEY);
  } catch {
    // ignore
  }
}

export async function syncLocalArchivesToCloud(
  uid: string
): Promise<{ syncedCount: number; photosTrimmedCount: number }> {
  const localItems = loadLocalArchives();
  let syncedCount = 0;
  let photosTrimmedCount = 0;

  for (const item of localItems) {
    const res = await saveCloudBulletin(uid, item.data);
    syncedCount += 1;
    if (res.photosTrimmed) photosTrimmedCount += 1;
  }

  if (syncedCount > 0) {
    clearLocalArchives();
  }
  return { syncedCount, photosTrimmedCount };
}

/* ---------- RECAPITULATION & CSV EXPORT ---------- */

export function computeRecapTotals(records: ArchivedBulletinRecord[]) {
  return records.reduce(
    (acc, rec) => ({
      editionsCount: acc.editionsCount + 1,
      kapalIntlDatang: acc.kapalIntlDatang + safeNum(rec.summary.kapalIntlDatang),
      kapalDomestikBerangkat:
        acc.kapalDomestikBerangkat + safeNum(rec.summary.kapalDomestikBerangkat),
      kapalIntlBerangkat:
        acc.kapalIntlBerangkat + safeNum(rec.summary.kapalIntlBerangkat),
      pesawatIntl: acc.pesawatIntl + safeNum(rec.summary.pesawatIntl),
      pesawatDomestik: acc.pesawatDomestik + safeNum(rec.summary.pesawatDomestik),
      totalOrang: acc.totalOrang + safeNum(rec.summary.totalOrang),
      sshpMerah: acc.sshpMerah + safeNum(rec.summary.sshpMerah),
      jenazah: acc.jenazah + safeNum(rec.summary.jenazah),
      spesimen: acc.spesimen + safeNum(rec.summary.spesimen),
      vektorAktifCount: acc.vektorAktifCount + safeNum(rec.summary.vektorAktifCount),
      ispaKaltimMingguIni:
        acc.ispaKaltimMingguIni + safeNum(rec.summary.ispaKaltimMingguIni),
      ispaBalikpapanMingguIni:
        acc.ispaBalikpapanMingguIni +
        safeNum(rec.summary.ispaBalikpapanMingguIni),
      malariaKegiatan:
        acc.malariaKegiatan + safeNum(rec.summary.malariaKegiatan),
      malariaDiperiksa:
        acc.malariaDiperiksa + safeNum(rec.summary.malariaDiperiksa),
      malariaPositif:
        acc.malariaPositif + safeNum(rec.summary.malariaPositif),
      malariaNegatif:
        acc.malariaNegatif + safeNum(rec.summary.malariaNegatif),
      mbgKeracunan: acc.mbgKeracunan + safeNum(rec.summary.mbgKeracunan),
    }),
    {
      editionsCount: 0,
      kapalIntlDatang: 0,
      kapalDomestikBerangkat: 0,
      kapalIntlBerangkat: 0,
      pesawatIntl: 0,
      pesawatDomestik: 0,
      totalOrang: 0,
      sshpMerah: 0,
      jenazah: 0,
      spesimen: 0,
      vektorAktifCount: 0,
      ispaKaltimMingguIni: 0,
      ispaBalikpapanMingguIni: 0,
      malariaKegiatan: 0,
      malariaDiperiksa: 0,
      malariaPositif: 0,
      malariaNegatif: 0,
      mbgKeracunan: 0,
    }
  );
}

function csvCell(v: unknown): string {
  const s = String(v ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export function downloadRecapCsv(
  records: ArchivedBulletinRecord[],
  label = "Rekapitulasi"
): void {
  const ordered = [...records].sort((a, b) => {
    const yDiff = Number(a.year || 0) - Number(b.year || 0);
    if (yDiff !== 0) return yDiff;
    return a.weekNumber - b.weekNumber;
  });
  const totals = computeRecapTotals(ordered);

  const headers = [
    "Minggu",
    "Tahun",
    "Rentang Tanggal",
    "Kapal Intl Datang",
    "Kapal Domestik Berangkat",
    "Kapal Intl Berangkat",
    "Pergerakan Pesawat Intl",
    "Pergerakan Pesawat Domestik",
    "Total Pelaku Perjalanan",
    "SSHP Merah",
    "Izin Angkut Jenazah",
    "Permohonan Spesimen",
    "Survei Vektor Aktif",
    "Malaria Diperiksa",
    "Malaria Positif",
    "Malaria Negatif",
    "Kasus Keracunan MBG",
  ];

  const rows = ordered.map((rec) => [
    `M-${rec.weekNumber}`,
    rec.year,
    rec.dateRange,
    rec.summary.kapalIntlDatang,
    rec.summary.kapalDomestikBerangkat,
    rec.summary.kapalIntlBerangkat,
    rec.summary.pesawatIntl,
    rec.summary.pesawatDomestik,
    rec.summary.totalOrang,
    rec.summary.sshpMerah,
    rec.summary.jenazah,
    rec.summary.spesimen,
    rec.summary.vektorAktifCount,
    safeNum(rec.summary.malariaDiperiksa),
    safeNum(rec.summary.malariaPositif),
    safeNum(rec.summary.malariaNegatif),
    rec.summary.mbgKeracunan,
  ]);

  rows.push([
    `TOTAL (${totals.editionsCount} Edisi)`,
    "-",
    "-",
    totals.kapalIntlDatang,
    totals.kapalDomestikBerangkat,
    totals.kapalIntlBerangkat,
    totals.pesawatIntl,
    totals.pesawatDomestik,
    totals.totalOrang,
    totals.sshpMerah,
    totals.jenazah,
    totals.spesimen,
    totals.vektorAktifCount,
    totals.malariaDiperiksa,
    totals.malariaPositif,
    totals.malariaNegatif,
    totals.mbgKeracunan,
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Rekapitulasi_Buletin_BKK_Balikpapan_${label.replace(/\s+/g, "_")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
