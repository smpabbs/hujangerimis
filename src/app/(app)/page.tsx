import { redirect } from "next/navigation";
import { requireMe } from "@/lib/guards";
import { listMine } from "@/lib/insentif";
import { bolehIsi, bolehRekap } from "@/lib/insentif-core";
import { ADMIN_TAMBAHAN, SEKOLAH_ID } from "@/lib/env";
import DuaKartu from "@/components/DuaKartu";

export const dynamic = "force-dynamic";

export default async function Beranda({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string }>;
}) {
  const me = await requireMe();

  if (!bolehIsi(me, SEKOLAH_ID)) {
    if (bolehRekap(me, ADMIN_TAMBAHAN)) redirect("/rekap");
    return (
      <div className="card">
        <h1 style={{ fontSize: 22 }}>Akun belum terdaftar</h1>
        <p className="lead">
          Akun {me.nama} bukan guru SMP ABBS Surakarta. Hubungi admin sekolah.
        </p>
      </div>
    );
  }

  const rows = await listMine(me.id);
  const { baru } = await searchParams;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Semester 1 · 2026/2027</span>
          <h1>Klaim insentif</h1>
          <p className="lead">
            Pilih <b>PTS</b> atau <b>ASAS</b>. Masing-masing form punya halaman sendiri,
            urutan bebas.
          </p>
        </div>
      </div>

      <DuaKartu rows={rows} baru={baru} />
    </>
  );
}