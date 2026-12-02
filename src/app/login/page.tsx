import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import { ringkasPartisipasi } from "@/lib/partisipasi";
import { SEKOLAH_NAMA } from "@/lib/env";
import LoginForm from "./LoginForm";

export const metadata = { title: "Masuk — Insentif PTS & ASAS" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const me = await getMe();
  if (me) redirect("/");
  const { e } = await searchParams;
  const p = await ringkasPartisipasi();

  const kolom = [
    { nama: "PTS" as const, data: p.pts },
    { nama: "ASAS" as const, data: p.asas },
  ];

  return (
    <div className="auth__form" style={{ minHeight: "100vh" }}>
      <div className="auth__box">
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Insentif PTS &amp; ASAS</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 18px" }}>
          {SEKOLAH_NAMA} · masukan akun LMS sekolah.
        </p>
        <LoginForm pesan={e} />

        <section className="progres" aria-label="Progress pengisian">
          <div className="progres__kepala">
            <span>Progress pengisian</span>
            <span className="mono">
              {p.lengkap}/{p.total} lengkap
            </span>
          </div>

          <div className="progres__dua">
            {kolom.map((k) => (
              <div className="progres__kolom" key={k.nama}>
                <div className="progres__judul">
                  <span>{k.nama}</span>
                  <span className="mono">
                    {k.data.sudah.length}/{p.total}
                  </span>
                </div>
                <div className="progres__bar" aria-hidden="true">
                  <span
                    style={{
                      width: `${p.total ? (k.data.sudah.length / p.total) * 100 : 0}%`,
                    }}
                  />
                </div>

                <p className="progres__sub">
                  Sudah <b>{k.data.sudah.length}</b>
                </p>
                {k.data.sudah.length === 0 ? (
                  <p className="progres__kosong">Belum ada.</p>
                ) : (
                  <ul className="progres__list progres__list--sudah">
                    {k.data.sudah.map((n) => (
                      <li key={n} title={n}>{n}</li>
                    ))}
                  </ul>
                )}

                <p className="progres__sub">
                  Belum <b>{k.data.belum.length}</b>
                </p>
                {k.data.belum.length === 0 ? (
                  <p className="progres__kosong">Semua sudah mengisi.</p>
                ) : (
                  <ul className="progres__list progres__list--belum">
                    {k.data.belum.map((n) => (
                      <li key={n} title={n}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}