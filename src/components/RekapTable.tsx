"use client";

import { useActionState } from "react";
import { formatRupiah, LABEL_KOMPONEN, type KlaimRow } from "@/lib/insentif-core";
import { simpanPenilaian, type FormState } from "@/lib/insentif-actions";

function Baris({ row }: { row: KlaimRow }) {
  const [state, action, pending] = useActionState<FormState, FormData>(simpanPenilaian, {});
  const terverifikasi = row.status === "diverifikasi";
  const komp = LABEL_KOMPONEN[row.komponen];

  return (
    <tr>
      <td>
        <b>{row.nama}</b>
        <br />
        <span className="muted" style={{ fontSize: 11.5 }}>{row.unit ?? "-"}</span>
      </td>
      <td className="nowrap">
        <span className={`badge ${row.periode === "PTS" ? "badge--gold" : "badge--muted"}`}>
          {row.periode}
        </span>
      </td>
      <td>
        {komp.label}
        <br />
        <span className="muted" style={{ fontSize: 11.5 }}>{row.mapel}</span>
      </td>
      <td className="mono nowrap">
        {row.jumlah} {komp.satuan}
      </td>
      <td className="nowrap">{row.kepanitiaan ?? "Bukan panitia"}</td>
      <td colSpan={2}>
        <form action={action} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <input type="hidden" name="id" value={row.id} />
          <input
            name="insentif"
            type="number"
            min={0}
            step={1000}
            defaultValue={row.insentif ?? ""}
            placeholder="nominal"
            style={{ width: 110 }}
            aria-label={`Insentif ${row.nama} ${komp.label} ${row.periode}`}
          />
          <input
            name="catatan"
            type="text"
            defaultValue={row.catatan ?? ""}
            placeholder="catatan (opsional)"
            style={{ width: 130 }}
            aria-label="Catatan"
          />
          <button className="btn btn--sm btn--primary" type="submit" disabled={pending}>
            {pending ? "…" : terverifikasi ? "Ubah" : "Verifikasi"}
          </button>
        </form>
        {state.error && (
          <div style={{ color: "var(--danger)", fontSize: 11.5, marginTop: 3 }}>{state.error}</div>
        )}
        {state.ok && <div style={{ color: "var(--ok)", fontSize: 11.5, marginTop: 3 }}>Tersimpan</div>}
      </td>
      <td className="nowrap mono">{formatRupiah(row.insentif)}</td>
    </tr>
  );
}

export default function RekapTable({ rows }: { rows: KlaimRow[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Guru / Unit</th>
            <th>Periode</th>
            <th>Komponen / Mapel</th>
            <th>Jumlah</th>
            <th>Kepanitiaan</th>
            <th colSpan={2}>Insentif &amp; verifikasi</th>
            <th>Nominal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Baris key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}