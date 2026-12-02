import { redirect } from "next/navigation";
import { requireMe } from "@/lib/guards";
import { listSemua } from "@/lib/insentif";
import {
  bolehRekap,
  formatRupiah,
  ringkasPeriode,
  TAHUN_AJARAN,
} from "@/lib/insentif-core";
import RekapTable from "@/components/RekapTable";
import { ADMIN_TAMBAHAN } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rekap insentif" };

export default async function RekapPage() {
  const me = await requireMe();
  if (!bolehRekap(me, ADMIN_TAMBAHAN)) redirect("/");

  const rows = await listSemua();
  const ringkas = ringkasPeriode(rows);
  const totalInsentif = ringkas.reduce((a, r) => a + r.insentif, 0);
  const terverifikasi = rows.filter((r) => r.status === "diverifikasi").length;
  const unit = new Set(rows.map((r) => r.unit ?? "-")).size;
  const guru = new Set(rows.map((r) => r.guru_id)).size;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Admin · {TAHUN_AJARAN} semester 1</span>
          <h1>Rekap klaim insentif</h1>
          <p className="lead">
            Isi nominal lalu tekan Verifikasi. Baris yang sudah diverifikasi akan terkunci di
            halaman guru.
          </p>
        </div>
        <a className="btn" href="/rekap/export">
          Unduh CSV
        </a>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__label">Guru</div>
          <div className="stat__value">{guru}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Unit</div>
          <div className="stat__value">{unit}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Baris klaim</div>
          <div className="stat__value">{rows.length}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Terverifikasi</div>
          <div className="stat__value">
            {terverifikasi}/{rows.length}
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">Total insentif</div>
          <div className="stat__value">{formatRupiah(totalInsentif)}</div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty">Belum ada klaim yang masuk.</div>
      ) : (
        <RekapTable rows={rows} />
      )}
    </>
  );
}