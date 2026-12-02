"use server";

import { revalidatePath } from "next/cache";
import { requireMe } from "@/lib/guards";
import { data } from "@/lib/supabase/data";
import { lms } from "@/lib/supabase/lms";
import { ADMIN_TAMBAHAN, SEKOLAH_ID } from "@/lib/env";
import {
  SEMESTER,
  TAHUN_AJARAN,
  bolehIsi,
  bolehRekap,
  parsePeriode,
  validatePeriode,
} from "@/lib/insentif-core";

export type FormState = { error?: string; ok?: boolean };

async function namaUnit(sekolahId: string | null): Promise<string | null> {
  if (!sekolahId) return null;
  const { data: sekolah } = await lms.from("sekolah").select("nama").eq("id", sekolahId).maybeSingle();
  return (sekolah as { nama: string } | null)?.nama ?? null;
}

/** Simpan satu periode (PTS atau ASAS) — dua form terpisah. */
export async function simpanPeriode(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireMe();
  if (!bolehIsi(me, SEKOLAH_ID)) {
    return { error: "Akun Anda belum terdaftar sebagai pembuat soal. Hubungi admin sekolah." };
  }

  const parsed = validatePeriode(parsePeriode(formData));
  if (!parsed.ok) return { error: parsed.error };

  const { periode, baris } = parsed.data;

  // Periode yang sudah diverifikasi admin dikunci.
  const { data: lama, error: errLama } = await data
    .from("insentif_klaim")
    .select("status")
    .eq("guru_id", me.id)
    .eq("tahun_ajaran", TAHUN_AJARAN)
    .eq("semester", SEMESTER)
    .eq("periode", periode);
  if (errLama) return { error: "Gagal membaca klaim lama: " + errLama.message };
  if ((lama ?? []).some((r) => r.status === "diverifikasi")) {
    return { error: `${periode} sudah diverifikasi admin dan tidak bisa diubah lagi.` };
  }

  const { error: errHapus } = await data
    .from("insentif_klaim")
    .delete()
    .eq("guru_id", me.id)
    .eq("tahun_ajaran", TAHUN_AJARAN)
    .eq("semester", SEMESTER)
    .eq("periode", periode)
    .eq("status", "terkirim");
  if (errHapus) return { error: `Gagal memperbarui ${periode}: ${errHapus.message}` };

  const unit = await namaUnit(me.sekolah_id);
  const sekarang = new Date().toISOString();

  const { error } = await data.from("insentif_klaim").upsert(
    baris.map((b) => ({
      guru_id: me.id,
      nama: me.nama,
      unit,
      tahun_ajaran: TAHUN_AJARAN,
      semester: SEMESTER,
      periode: b.periode,
      komponen: b.komponen,
      jumlah: b.jumlah,
      mapel: b.mapel,
      kepanitiaan: b.kepanitiaan,
      updated_at: sekarang,
    })),
    { onConflict: "guru_id,tahun_ajaran,semester,periode,komponen" },
  );
  if (error) return { error: "Gagal menyimpan klaim: " + error.message };

  revalidatePath("/");
  return { ok: true };
}

export async function simpanPenilaian(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireMe();
  if (!bolehRekap(me, ADMIN_TAMBAHAN)) return { error: "Hanya admin yang boleh menilai." };

  const id = String(formData.get("id") ?? "");
  const mentah = String(formData.get("insentif") ?? "").trim();
  const catatan = String(formData.get("catatan") ?? "").trim();

  if (!id) return { error: "Baris tidak dikenal." };
  if (!mentah) return { error: "Isi nominal insentif dulu." };

  const insentif = Number(mentah.replace(/[^\d]/g, ""));
  if (!Number.isInteger(insentif) || insentif < 0 || insentif > 100_000_000) {
    return { error: "Nominal insentif tidak valid." };
  }

  const { error } = await data
    .from("insentif_klaim")
    .update({
      insentif,
      catatan: catatan || null,
      status: "diverifikasi",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("tahun_ajaran", TAHUN_AJARAN)
    .eq("semester", SEMESTER);
  if (error) return { error: "Gagal menyimpan: " + error.message };

  revalidatePath("/rekap");
  return { ok: true };
}