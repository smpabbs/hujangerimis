import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireMe } from "@/lib/guards";
import { listSemua } from "@/lib/insentif";
import RekapTable from "@/components/RekapTable";
import { ADMIN_TAMBAHAN } from "@/lib/env";
import {
  PERIODE,
  SEMESTER,
  TAHUN_AJARAN,
  bolehRekap,
  formatRupiah,
  type Periode,
} from "@/lib/insentif-core";

export const dynamic = "force-dynamic";

export default async function RekapDetailPage({
  params,
}: {
  params: Promise<{ periode: string }>;
}) {
  const me = await requireMe();
  if (!bolehRekap(me, ADMIN_TAMBAHAN)) redirect("/rekap");

  const { periode } = await params;
  if (!PERIODE.includes(periode as Periode)) notFound();
  const p = periode as Periode;

  const rows = (await listSemua()).filter((r) => r.periode === p);
  const verified = rows.filter((r) => r.status === "diverifikasi").length;
  const total = rows.reduce((a, r) => a + (r.insentif ?? 0), 0);
  const guru = new Set(rows.map((r) => r.guru_id)).size;

  return (
    <>
      <div className="page-head">
        <div>
          <Link className="kembali" href="/rekap">
            ← Rekap insentif
          </Link>
          <span className="eyebrow">
            {TAHUN_AJARAN} semester {SEMESTER}
          </span>
          <h1>Form {p}</h1>
          <p className="lead">
            Isi nominal lalu tekan Verifikasi. Baris yang sudah diverifikasi terkunci di halaman
            guru.
          </p>
        </div>
        <a className="btn btn--primary" href={`/rekap/${p}/export`}>
          Export Excel
        </a>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__label">Guru</div>
          <div className="stat__value">{guru}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Baris klaim</div>
          <div className="stat__value">{rows.length}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Terverifikasi</div>
          <div className="stat__value">
            {verified}
            <span className="stat__sub">/{rows.length}</span>
          </div>
        </div>
        <div className="stat stat--lebar">
          <div className="stat__label">Total nominal</div>
          <div className="stat__value">{formatRupiah(total)}</div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty">Belum ada klaim {p} yang masuk.</div>
      ) : (
        <RekapTable rows={rows} tampilPeriode={false} />
      )}
    </>
  );
}
