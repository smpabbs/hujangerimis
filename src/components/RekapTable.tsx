"use client";

import { useActionState } from "react";
import { formatRupiah, LABEL_KOMPONEN, type KlaimRow } from "@/lib/insentif-core";
import { simpanPenilaian, type FormState } from "@/lib/insentif-actions";

function Baris({ row, tampilPeriode }: { row: KlaimRow; tampilPeriode: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(simpanPenilaian, {});
  const terverifikasi = row.status === "diverifikasi";
  const komp = LABEL_KOMPONEN[row.komponen];

  return (
    <tr>
      <td>
        <span className="nama-sel">{row.nama}</span>
      </td>
      {tampilPeriode && (
        <td className="nowrap">
          <span className={`badge ${row.periode === "PTS" ? "badge--gold" : "badge--muted"}`}>
            {row.periode}
          </span>
        </td>
      )}
      <td>
        {komp.label}
        <br />
        <span className="muted" style={{ fontSize: 11.5 }}>{row.mapel}</span>
      </td>
      <td className="mono nowrap">
        {row.jumlah} {komp.satuan}
      </td>
      <td className="nowrap">{row.kepanitiaan ?? "Bukan panitia"}</td>
      <td>
        <form className="nilai" action={action}>
          <input type="hidden" name="id" value={row.id} />
          <input
            name="insentif"
            type="number"
            min={0}
            step={1000}
            defaultValue={row.insentif ?? ""}
            placeholder="nominal"
            aria-label={`Insentif ${row.nama} ${komp.label} ${row.periode}`}
          />
          <input
            name="catatan"
            type="text"
            defaultValue={row.catatan ?? ""}
            placeholder="catatan"
            aria-label="Catatan"
          />
          <button className={`btn btn--sm ${terverifikasi ? "btn--ghost" : "btn--primary"}`} type="submit" disabled={pending}>
            {pending ? "…" : terverifikasi ? "Ubah" : "Verifikasi"}
          </button>
          {state.error && <span className="nilai__pesan nilai__pesan--error">{state.error}</span>}
          {state.ok && <span className="nilai__pesan nilai__pesan--ok">Tersimpan</span>}
        </form>
      </td>
      <td className="nowrap mono">{formatRupiah(row.insentif)}</td>
    </tr>
  );
}

export default function RekapTable({
  rows,
  tampilPeriode = true,
}: {
  rows: KlaimRow[];
  tampilPeriode?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Guru</th>
            {tampilPeriode && <th>Form</th>}
            <th>Komponen / Mapel</th>
            <th>Jumlah</th>
            <th>Kepanitiaan</th>
            <th>Insentif &amp; verifikasi</th>
            <th>Nominal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Baris key={row.id} row={row} tampilPeriode={tampilPeriode} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
