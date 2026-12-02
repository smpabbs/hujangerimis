import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireMe } from "@/lib/guards";
import { listMine } from "@/lib/insentif";
import {
  LABEL_PERIODE,
  LABEL_KOMPONEN,
  PERIODE,
  bolehIsi,
  bolehRekap,
  type Periode,
} from "@/lib/insentif-core";
import { ADMIN_TAMBAHAN, SEKOLAH_ID } from "@/lib/env";
import FormPeriode from "@/components/FormPeriode";

export const dynamic = "force-dynamic";

export default async function IsiFormPage({
  params,
}: {
  params: Promise<{ periode: string }>;
}) {
  const { periode } = await params;
  const p = periode.toUpperCase() as Periode;
  if (!PERIODE.includes(p)) notFound();

  const me = await requireMe();
  if (!bolehIsi(me, SEKOLAH_ID)) {
    if (bolehRekap(me, ADMIN_TAMBAHAN)) redirect("/rekap");
    return (
      <div className="card">
        <h1 style={{ fontSize: 22 }}>Akun belum terdaftar</h1>
        <p className="lead">
          Akun {me.nama} bukan guru SMP ABBS Surakarta. Hubungi admin sekolah.
        </p>
        <Link className="btn" href="/" style={{ marginTop: 14 }}>
          Kembali
        </Link>
      </div>
    );
  }

  const rows = (await listMine(me.id)).filter((r) => r.periode === p);
  const terkunci = rows.some((r) => r.status === "diverifikasi");

  return (
    <>
      <div className="page-head">
        <div>
          <Link className="btn btn--sm" href="/">
            ← Pilih form
          </Link>
          <span className="eyebrow" style={{ marginTop: 14 }}>
            Form insentif · 2026/2027
          </span>
          <h1>{LABEL_PERIODE[p].judul}</h1>
          <p className="lead">
            Isi komponen yang Anda kerjakan. Kosongkan yang tidak dikerjakan, lalu simpan.
            Setelah tersimpan Anda kembali ke halaman pilihan form.
          </p>
        </div>
      </div>

      {terkunci ? (
        <div className="card">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: 20 }}>Sudah diverifikasi admin</h2>
          </div>
          <div className="locked">
            <ul>
              {rows.map((r) => (
                <li key={r.id}>
                  {LABEL_KOMPONEN[r.komponen].label} — {r.jumlah}{" "}
                  {LABEL_KOMPONEN[r.komponen].satuan}
                </li>
              ))}
            </ul>
            <span className="muted">Mapel: {rows[0]?.mapel}</span>
            <span className="muted">Kepanitiaan: {rows[0]?.kepanitiaan ?? "Bukan panitia"}</span>
          </div>
        </div>
      ) : (
        <FormPeriode periode={p} rows={rows} />
      )}
    </>
  );
}