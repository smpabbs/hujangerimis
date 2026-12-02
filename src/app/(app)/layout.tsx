import Link from "next/link";
import { requireMe } from "@/lib/guards";
import { bolehRekap, TAHUN_AJARAN } from "@/lib/insentif-core";
import { ADMIN_TAMBAHAN } from "@/lib/env";
import { lms } from "@/lib/supabase/lms";
import { logoutAction } from "@/app/login/actions";
import { SEKOLAH_NAMA } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireMe();
  const admin = bolehRekap(me, ADMIN_TAMBAHAN);

  const { data: sekolah } = me.sekolah_id
    ? await lms.from("sekolah").select("nama").eq("id", me.sekolah_id).maybeSingle()
    : { data: null };
  const unit = (sekolah as { nama: string } | null)?.nama ?? "-";

  const inisial = me.nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <>
      <header className="bar">
        <div className="bar__in">
          <Link href="/" className="brand">
            <span className="brand__seal" aria-hidden="true">IA</span>
            <span>
              <span className="brand__name">Insentif PTS &amp; ASAS</span>
              <span className="brand__meta">Semester 1 · {TAHUN_AJARAN}</span>
            </span>
          </Link>

          <nav className="nav">
            <Link href="/">Klaim</Link>
            {admin && <Link href="/rekap">Rekap</Link>}
          </nav>

          <div className="bar__right">
            <div className="userchip">
              <span className="avatar" aria-hidden="true">{inisial || "?"}</span>
              <span>
                <b>{me.nama}</b>
                <br />
                {unit}
              </span>
            </div>
            <form action={logoutAction}>
              <button className="btn btn--ghost btn--sm" type="submit">
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="wrap">{children}</main>

      <footer className="wrap foot">
        Insentif PTS &amp; ASAS {TAHUN_AJARAN} · {SEKOLAH_NAMA}
      </footer>
    </>
  );
}