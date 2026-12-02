import { getMe } from "@/lib/me";
import { listSemua } from "@/lib/insentif";
import { ADMIN_TAMBAHAN } from "@/lib/env";
import {
  LABEL_KOMPONEN,
  bolehRekap,
  SEMESTER,
  TAHUN_AJARAN,
} from "@/lib/insentif-core";

export const dynamic = "force-dynamic";

// Sel Excel bisa mengeksekusi teks berawalan = + - @; netralkan.
function sel(nilai: unknown): string {
  const s = String(nilai ?? "");
  const aman = /^[=+\-@]/.test(s) ? "'" + s : s;
  return `"${aman.replace(/"/g, '""')}"`;
}

export async function GET() {
  const me = await getMe();
  if (!me || !bolehRekap(me, ADMIN_TAMBAHAN)) {
    return new Response("Tidak berhak.", { status: 403 });
  }

  const rows = await listSemua();
  const kepala = [
    "No",
    "Unit",
    "Nama",
    "Periode",
    "Mata pelajaran",
    "Kepanitiaan",
    "Komponen",
    "Jumlah",
    "Satuan",
    "Insentif",
    "Status",
    "Catatan",
  ];

  const isi = rows.map((r, i) =>
    [
      i + 1,
      r.unit,
      r.nama,
      r.periode,
      r.mapel,
      r.kepanitiaan ?? "Bukan panitia",
      LABEL_KOMPONEN[r.komponen].label,
      r.jumlah,
      LABEL_KOMPONEN[r.komponen].satuan,
      r.insentif,
      r.status,
      r.catatan,
    ]
      .map(sel)
      .join(";"),
  );

  const csv = "\uFEFF" + [kepala.map(sel).join(";"), ...isi].join("\r\n") + "\r\n";

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="insentif-${TAHUN_AJARAN.replace("/", "-")}-sem${SEMESTER}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}