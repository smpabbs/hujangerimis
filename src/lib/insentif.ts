import "server-only";
import { data } from "@/lib/supabase/data";
import { TAHUN_AJARAN, SEMESTER, type KlaimRow } from "@/lib/insentif-core";

const KOLOM =
  "id,guru_id,nama,unit,periode,komponen,jumlah,mapel,kepanitiaan,insentif,status,catatan";

export async function listMine(guruId: string): Promise<KlaimRow[]> {
  const { data: rows, error } = await data
    .from("insentif_klaim")
    .select(KOLOM)
    .eq("guru_id", guruId)
    .eq("tahun_ajaran", TAHUN_AJARAN)
    .eq("semester", SEMESTER)
    .order("periode")
    .order("komponen");

  if (error) throw new Error(error.message);
  return (rows ?? []) as KlaimRow[];
}

export async function listSemua(): Promise<KlaimRow[]> {
  const { data: rows, error } = await data
    .from("insentif_klaim")
    .select(KOLOM)
    .eq("tahun_ajaran", TAHUN_AJARAN)
    .eq("semester", SEMESTER)
    .order("unit")
    .order("nama")
    .order("periode")
    .order("komponen")
    .limit(3000);

  if (error) throw new Error(error.message);
  return (rows ?? []) as KlaimRow[];
}