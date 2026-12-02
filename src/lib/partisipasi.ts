import "server-only";
import { lms } from "@/lib/supabase/lms";
import { data } from "@/lib/supabase/data";
import { SEKOLAH_ID } from "@/lib/env";
import { SEMESTER, TAHUN_AJARAN } from "@/lib/insentif-core";

export interface KolomPeriode {
  sudah: string[];
  belum: string[];
}

export interface Partisipasi {
  total: number;
  lengkap: number;
  pts: KolomPeriode;
  asas: KolomPeriode;
}

/**
 * Progress pengisian guru pembuat soal SMP ABBS Surakarta (dipajang di halaman login).
 * "sudah" = punya minimal satu komponen pada periode itu.
 */
export async function ringkasPartisipasi(): Promise<Partisipasi> {
  const [{ data: guru }, { data: klaim }] = await Promise.all([
    lms
      .from("profiles")
      .select("id,nama")
      .eq("role", "guru")
      .eq("status", "aktif")
      .eq("sekolah_id", SEKOLAH_ID),
    data
      .from("insentif_klaim")
      .select("guru_id,periode")
      .eq("tahun_ajaran", TAHUN_AJARAN)
      .eq("semester", SEMESTER)
      .limit(5000),
  ]);

  const daftar = ((guru ?? []) as { id: string; nama: string }[]).sort((a, b) =>
    a.nama.localeCompare(b.nama),
  );

  const periodeGuru = new Map<string, Set<string>>();
  for (const r of (klaim ?? []) as { guru_id: string; periode: string }[]) {
    const set = periodeGuru.get(r.guru_id) ?? new Set<string>();
    set.add(r.periode);
    periodeGuru.set(r.guru_id, set);
  }

  const kolom = (periode: "PTS" | "ASAS"): KolomPeriode => ({
    sudah: daftar.filter((g) => periodeGuru.get(g.id)?.has(periode)).map((g) => g.nama),
    belum: daftar.filter((g) => !periodeGuru.get(g.id)?.has(periode)).map((g) => g.nama),
  });

  return {
    total: daftar.length,
    lengkap: daftar.filter((g) => periodeGuru.get(g.id)?.size === 2).length,
    pts: kolom("PTS"),
    asas: kolom("ASAS"),
  };
}