import * as XLSX from "xlsx-js-style";
import { getMe } from "@/lib/me";
import { listSemua } from "@/lib/insentif";
import { ADMIN_TAMBAHAN } from "@/lib/env";
import {
  LABEL_KOMPONEN,
  PERIODE,
  SEMESTER,
  TAHUN_AJARAN,
  bolehRekap,
  type Periode,
} from "@/lib/insentif-core";

export const dynamic = "force-dynamic";

const HIJAU = "0D9488";
const HIJAU_MUDA = "F0FDFA";
const GARIS = "D9E8E5";
const EMAS_MUDA = "FEF3C7";
const EMAS_TUA = "92400E";
const HIJAU_TUA = "065F46";

const garis = {
  top: { style: "thin", color: { rgb: GARIS } },
  bottom: { style: "thin", color: { rgb: GARIS } },
  left: { style: "thin", color: { rgb: GARIS } },
  right: { style: "thin", color: { rgb: GARIS } },
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ periode: string }> },
) {
  const me = await getMe();
  if (!me || !bolehRekap(me, ADMIN_TAMBAHAN)) {
    return new Response("Tidak berhak.", { status: 403 });
  }

  const { periode } = await params;
  if (!PERIODE.includes(periode as Periode)) {
    return new Response("Periode tidak dikenal.", { status: 404 });
  }
  const p = periode as Periode;

  const rows = (await listSemua()).filter((r) => r.periode === p);

  const kepala = [
    "No",
    "Nama Guru",
    "Mata Pelajaran",
    "Kepanitiaan",
    "Komponen",
    "Jumlah",
    "Satuan",
    "Insentif (Rp)",
    "Status",
    "Catatan",
  ];

  const isi = rows.map((r, i) => {
    const komp = LABEL_KOMPONEN[r.komponen];
    return [
      i + 1,
      r.nama,
      r.mapel,
      r.kepanitiaan ?? "Bukan panitia",
      komp.label,
      r.jumlah,
      komp.satuan,
      r.insentif ?? null,
      r.status === "diverifikasi" ? "Terverifikasi" : "Terkirim",
      r.catatan ?? "",
    ];
  });

  const total = rows.reduce((a, r) => a + (r.insentif ?? 0), 0);
  const aoa = [
    [`REKAP INSENTIF ${p} — SMP ABBS SURAKARTA`],
    [`Tahun ajaran ${TAHUN_AJARAN} · Semester ${SEMESTER}`],
    [],
    kepala,
    ...isi,
    ["", "TOTAL", "", "", "", "", "", total, "", ""],
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [
    { wch: 6 },
    { wch: 32 },
    { wch: 20 },
    { wch: 18 },
    { wch: 30 },
    { wch: 9 },
    { wch: 13 },
    { wch: 15 },
    { wch: 13 },
    { wch: 26 },
  ];
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 9 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 9 } },
    { s: { r: aoa.length - 1, c: 0 }, e: { r: aoa.length - 1, c: 6 } },
  ];
  ws["!autofilter"] = { ref: `A4:J4` };
  ws["!rows"] = [{ hpt: 26 }, { hpt: 16 }, {}, { hpt: 22 }];

  const alamat = (r: number, c: number) => XLSX.utils.encode_cell({ r, c });
  const ambil = (r: number, c: number) => ws[alamat(r, c)];

  // Judul
  const judul = ambil(0, 0);
  if (judul) {
    judul.s = {
      font: { bold: true, sz: 14, color: { rgb: "FFFFFF" } },
      fill: { patternType: "solid", fgColor: { rgb: HIJAU } },
      alignment: { vertical: "center", horizontal: "left", indent: 1 },
    };
  }
  const sub = ambil(1, 0);
  if (sub) {
    sub.s = {
      font: { italic: true, sz: 10, color: { rgb: "54736F" } },
      alignment: { vertical: "center", indent: 1 },
    };
  }

  // Kepala tabel (baris ke-4 / index 3)
  kepala.forEach((_, c) => {
    const sel = ambil(3, c);
    if (!sel) return;
    sel.s = {
      font: { bold: true, sz: 10, color: { rgb: "FFFFFF" } },
      fill: { patternType: "solid", fgColor: { rgb: HIJAU } },
      alignment: { vertical: "center", horizontal: "center", wrapText: true },
      border: {
        top: { style: "thin", color: { rgb: HIJAU } },
        bottom: { style: "thin", color: { rgb: HIJAU } },
        left: { style: "thin", color: { rgb: HIJAU } },
        right: { style: "thin", color: { rgb: HIJAU } },
      },
    };
  });

  // Isi
  isi.forEach((_, i) => {
    const r = 4 + i;
    const zebra = i % 2 === 1 ? { patternType: "solid", fgColor: { rgb: HIJAU_MUDA } } : undefined;
    for (let c = 0; c < kepala.length; c++) {
      const sel = ambil(r, c);
      if (!sel) continue;
      sel.s = {
        font: { sz: 10 },
        alignment: {
          vertical: "center",
          wrapText: true,
          horizontal: c === 0 || c === 5 ? "center" : c === 7 ? "right" : "left",
        },
        border: garis,
        ...(zebra ? { fill: zebra } : {}),
      };
      if (c === 5) sel.z = "#,##0";
      if (c === 7) sel.z = '"Rp" #,##0';
    }

    const status = ambil(r, 8);
    const terverifikasi = rows[i].status === "diverifikasi";
    if (status) {
      status.s = {
        font: { bold: true, sz: 9, color: { rgb: terverifikasi ? HIJAU_TUA : EMAS_TUA } },
        fill: {
          patternType: "solid",
          fgColor: { rgb: terverifikasi ? "D1FAE5" : EMAS_MUDA },
        },
        alignment: { vertical: "center", horizontal: "center" },
        border: garis,
      };
    }
  });

  // Baris total
  const rTotal = aoa.length - 1;
  for (let c = 0; c < kepala.length; c++) {
    const sel = ambil(rTotal, c);
    if (!sel) continue;
    sel.s = {
      font: { bold: true, sz: 11, color: { rgb: HIJAU_TUA } },
      fill: { patternType: "solid", fgColor: { rgb: EMAS_MUDA } },
      alignment: { vertical: "center", horizontal: c === 1 ? "right" : c === 7 ? "right" : "left" },
      border: {
        top: { style: "medium", color: { rgb: HIJAU } },
        bottom: { style: "medium", color: { rgb: HIJAU } },
      },
    };
    if (c === 7) sel.z = '"Rp" #,##0';
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `Insentif ${p}`);

  const isiXlsx = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new Response(new Uint8Array(isiXlsx), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="insentif-${p}-${TAHUN_AJARAN.replace("/", "-")}-sem${SEMESTER}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
