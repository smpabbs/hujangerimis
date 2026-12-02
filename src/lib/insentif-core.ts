// Logika murni klaim insentif (bisa diuji tanpa Supabase).
// Komponen & satuan mengikuti form lama "Checklist PSAS 1 2526".
export const TAHUN_AJARAN = "2026/2027";
export const SEMESTER = 1;

export const PERIODE = ["PTS", "ASAS"] as const;
export type Periode = (typeof PERIODE)[number];

export const LABEL_PERIODE: Record<Periode, { judul: string }> = {
  PTS: { judul: "PTS" },
  ASAS: { judul: "ASAS" },
};

export const KOMPONEN = [
  { kode: "soal", label: "Membuat soal", satuan: "paket soal" },
  { kode: "lms", label: "Memasukkan soal ke LMS", satuan: "paket soal" },
  { kode: "gform", label: "Memindahkan soal ke Google Form", satuan: "paket soal" },
  { kode: "koreksi", label: "Koreksi siswa", satuan: "siswa" },
  { kode: "praktik", label: "Menguji praktik (Sport/ICT/Qur'an)", satuan: "siswa" },
  { kode: "to", label: "Mengawasi try out", satuan: "kali" },
  { kode: "ujian", label: "Mengawasi ujian", satuan: "kali" },
  { kode: "raport", label: "Membuat raport", satuan: "siswa" },
  { kode: "leger", label: "Input nilai ke leger", satuan: "siswa" },
] as const;

export type KomponenKode = (typeof KOMPONEN)[number]["kode"];

export const LABEL_KOMPONEN = Object.fromEntries(
  KOMPONEN.map((k) => [k.kode, { label: k.label, satuan: k.satuan }]),
) as Record<KomponenKode, { label: string; satuan: string }>;

// Ceklist mapel: gabungan mapel yang benar-benar dipakai di "Checklist PSAS 1 2526"
// dan daftar form lama ProgressUjian (termasuk kelas Cambridge).
export const MAPEL = [
  "Indonesian",
  "English",
  "English Cambridge",
  "Math",
  "Math Cambridge",
  "Science",
  "Science Cambridge",
  "Social",
  "Civic",
  "ICT",
  "IFE",
  "Qur'an",
  "Javanese",
  "Sport",
] as const;

export const BUKAN_PANITIA = "Bukan panitia";

// Nilai kepanitiaan yang muncul di form lama + opsi "bukan panitia".
export const KEPANITIAAN = [
  BUKAN_PANITIA,
  "Ketua Panitia",
  "Sekretaris",
  "Bendahara",
  "Tim Teknis",
  "SC",
  "Admin",
  "PPS",
] as const;

export const MAKS_JUMLAH = 5000;

export interface Me {
  id: string;
  nama: string;
  role: string;
  sekolah_id: string | null;
  status: string | null;
  is_penulis_soal: boolean | null;
  is_soal_validator: boolean | null;
  username?: string | null;
}

/** Semua guru aktif unit ini boleh mengisi (bukan hanya penulis soal). */
export function bolehIsi(me: Me, sekolahId: string): boolean {
  return me.status === "aktif" && me.role === "guru" && me.sekolah_id === sekolahId;
}

/** Hanya admin yang boleh melihat rekap & nominal (guru tidak). */
export function bolehRekap(me: Me, tambahan: readonly string[] = []): boolean {
  if (me.status !== "aktif") return false;
  if (me.role === "admin" || me.role === "admin_keuangan") return true;
  const u = me.username?.toLowerCase();
  return !!u && tambahan.some((t) => t.trim().toLowerCase() === u);
}

export interface KlaimRow {
  id: string;
  guru_id: string;
  nama: string;
  unit: string | null;
  periode: Periode;
  komponen: KomponenKode;
  jumlah: number;
  mapel: string;
  kepanitiaan: string | null;
  insentif: number | null;
  status: "terkirim" | "diverifikasi";
  catatan: string | null;
}

export interface PeriodeInput {
  periode: Periode;
  mapel: string[];
  kepanitiaan: string;
  jumlah: Record<KomponenKode, string>;
}

export interface BarisKlaim {
  periode: Periode;
  komponen: KomponenKode;
  jumlah: number;
  mapel: string;
  kepanitiaan: string | null;
}

export type Hasil<T> = { ok: true; data: T } | { ok: false; error: string };

function bulat(nilai: unknown): number | null {
  const t = String(nilai ?? "").trim();
  if (!t) return 0;
  const n = Number(t.replace(",", "."));
  return Number.isInteger(n) ? n : null;
}

/** Validasi satu form periode (PTS atau ASAS). */
export function validatePeriode(input: PeriodeInput): Hasil<{
  periode: Periode;
  mapel: string;
  kepanitiaan: string | null;
  baris: BarisKlaim[];
}> {
  if (!PERIODE.includes(input.periode)) {
    return { ok: false, error: "Periode tidak dikenal." };
  }

  const mapel = Array.from(new Set(input.mapel.map((m) => m.trim()).filter(Boolean)));
  const takDikenal = mapel.filter((m) => !(MAPEL as readonly string[]).includes(m));
  if (takDikenal.length) {
    return { ok: false, error: "Mata pelajaran tidak dikenal: " + takDikenal.join(", ") };
  }

  const kepanitiaan = input.kepanitiaan.trim();
  if (kepanitiaan && !(KEPANITIAAN as readonly string[]).includes(kepanitiaan)) {
    return { ok: false, error: "Pilihan kepanitiaan tidak dikenal." };
  }

  const baris: BarisKlaim[] = [];
  for (const k of KOMPONEN) {
    const n = bulat(input.jumlah[k.kode]);
    if (n === null || n < 0 || n > MAKS_JUMLAH) {
      return { ok: false, error: `${k.label} harus angka 0–${MAKS_JUMLAH}.` };
    }
    if (n === 0) continue;
    baris.push({
      periode: input.periode,
      komponen: k.kode,
      jumlah: n,
      mapel: mapel.join(", "),
      kepanitiaan: kepanitiaan && kepanitiaan !== BUKAN_PANITIA ? kepanitiaan : null,
    });
  }

  if (baris.length === 0) {
    return { ok: false, error: "Isi minimal satu komponen pekerjaan." };
  }
  if (mapel.length === 0) {
    return { ok: false, error: "Pilih minimal satu mata pelajaran." };
  }

  return { ok: true, data: { periode: input.periode, mapel: mapel.join(", "), kepanitiaan, baris } };
}

/** Baca satu form periode dari FormData. */
export function parsePeriode(formData: FormData): PeriodeInput {
  const ambil = (nama: string) => String(formData.get(nama) ?? "");
  return {
    periode: ambil("periode") as Periode,
    mapel: formData.getAll("mapel").map(String),
    kepanitiaan: ambil("kepanitiaan"),
    jumlah: Object.fromEntries(
      KOMPONEN.map((k) => [k.kode, ambil(k.kode)]),
    ) as Record<KomponenKode, string>,
  };
}

export interface RingkasPeriode {
  periode: Periode;
  baris: number;
  insentif: number;
  terverifikasi: number;
  terkunci: boolean;
  terisi: boolean;
}

/** Ringkasan per periode untuk kartu di beranda. */
export function ringkasPeriode(rows: KlaimRow[]): RingkasPeriode[] {
  return PERIODE.map((periode) => {
    const isi = rows.filter((r) => r.periode === periode);
    const terverifikasi = isi.filter((r) => r.status === "diverifikasi").length;
    return {
      periode,
      baris: isi.length,
      insentif: isi.reduce((a, r) => a + (r.insentif ?? 0), 0),
      terverifikasi,
      // Kunci per periode, bukan per baris: begitu satu baris diverifikasi,
      // guru tidak bisa lagi menimpa periode itu (admin masih bisa di /rekap).
      // shortcut: koreksi baris lain di periode terkunci harus lewat admin,
      // baru perlu dipecah per baris kalau guru sering salah isi.
      terkunci: terverifikasi > 0,
      terisi: isi.length > 0,
    };
  });
}

export function formatRupiah(nilai: number | null | undefined): string {
  if (nilai === null || nilai === undefined) return "—";
  return "Rp" + nilai.toLocaleString("id-ID");
}