import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/guards";
import { listSemua } from "@/lib/insentif";
import { ringkasPartisipasi } from "@/lib/partisipasi";
import { ADMIN_TAMBAHAN } from "@/lib/env";
import {
  LABEL_PERIODE,
  PERIODE,
  SEMESTER,
  TAHUN_AJARAN,
  bolehRekap,
  formatRupiah,
} from "@/lib/insentif-core";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rekap insentif" };

const KETERANGAN: Record<(typeof PERIODE)[number], string> = {
  PTS: "Penilaian Tengah Semester",
  ASAS: "Asesmen Sumatif Akhir Semester",
};

export default async function RekapPage() {
  const me = await requireMe();
  if (!bolehRekap(me, ADMIN_TAMBAHAN)) redirect("/");

  const [rows, partisipasi] = await Promise.all([listSemua(), ringkasPartisipasi()]);

  const totalInsentif = rows.reduce((a, r) => a + (r.insentif ?? 0), 0);
  const terverifikasi = rows.filter((r) => r.status === "diverifikasi").length;
  const guruMengisi = new Set(rows.map((r) => r.guru_id)).size;

  const kartu = PERIODE.map((p) => {
    const isi = rows.filter((r) => r.periode === p);
    const sudah = p === "PTS" ? partisipasi.pts.sudah.length : partisipasi.asas.sudah.length;
    return {
      p,
      klaim: isi.length,
      sudah,
      persen: partisipasi.total ? Math.round((sudah / partisipasi.total) * 100) : 0,
      verified: isi.filter((r) => r.status === "diverifikasi").length,
      total: isi.reduce((a, r) => a + (r.insentif ?? 0), 0),
    };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Admin · {TAHUN_AJARAN} semester {SEMESTER}</span>
          <h1>Rekap insentif</h1>
          <p className="lead">
            Ringkasan pengisian guru SMP ABBS Surakarta. Pilih kartu form untuk melihat rincian
            dan mengisi nominal.
          </p>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__label">Guru mengisi</div>
          <div className="stat__value">
            {guruMengisi}
            <span className="stat__sub">/{partisipasi.total}</span>
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">Baris klaim</div>
          <div className="stat__value">{rows.length}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Terverifikasi</div>
          <div className="stat__value">
            {terverifikasi}
            <span className="stat__sub">/{rows.length}</span>
          </div>
        </div>
        <div className="stat stat--lebar">
          <div className="stat__label">Total insentif</div>
          <div className="stat__value">{formatRupiah(totalInsentif)}</div>
        </div>
      </div>

      <div className="rekap-grid">
        {kartu.map((k) => (
          <section className="rekap-kartu" key={k.p}>
            <div className="rekap-kartu__kepala">
              <div>
                <span className="rekap-kartu__label">Form</span>
                <h2>{LABEL_PERIODE[k.p].judul}</h2>
                <p className="rekap-kartu__sub">{KETERANGAN[k.p]}</p>
              </div>
              <span className={`badge ${k.p === "PTS" ? "badge--gold" : "badge--muted"}`}>{k.p}</span>
            </div>

            <div className="rekap-kartu__progres">
              <div className="rekap-kartu__progres-teks">
                <span>Guru sudah mengisi</span>
                <b>
                  {k.sudah}/{partisipasi.total}
                </b>
              </div>
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${k.persen}%` }} />
              </div>
            </div>

            <dl className="rekap-kartu__metrik">
              <div>
                <dt>Baris klaim</dt>
                <dd>{k.klaim}</dd>
              </div>
              <div>
                <dt>Terverifikasi</dt>
                <dd>
                  {k.verified}
                  <span className="muted">/{k.klaim}</span>
                </dd>
              </div>
              <div>
                <dt>Total nominal</dt>
                <dd data-uang>{formatRupiah(k.total)}</dd>
              </div>
            </dl>

            <Link className="btn btn--primary rekap-kartu__aksi" href={`/rekap/${k.p}`}>
              Lihat detail &amp; isi nominal
            </Link>
          </section>
        ))}
      </div>
    </>
  );
}
