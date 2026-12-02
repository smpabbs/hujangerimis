"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { animate, stagger } from "animejs";
import {
  BUKAN_PANITIA,
  KEPANITIAAN,
  KOMPONEN,
  LABEL_PERIODE,
  MAPEL,
  type KlaimRow,
  type KomponenKode,
  type Periode,
} from "@/lib/insentif-core";
import { simpanPeriode, type FormState } from "@/lib/insentif-actions";

export default function FormPeriode({
  periode,
  rows,
}: {
  periode: Periode;
  rows: KlaimRow[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(simpanPeriode, {});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const terpilih = rows[0]?.mapel ? rows[0].mapel.split(", ") : [];
  const panitia = rows[0]?.kepanitiaan ?? BUKAN_PANITIA;
  const [jumlah, setJumlah] = useState<Record<KomponenKode, string>>(
    Object.fromEntries(
      KOMPONEN.map((k) => [k.kode, String(rows.find((r) => r.komponen === k.kode)?.jumlah ?? "")]),
    ) as Record<KomponenKode, string>,
  );

  useEffect(() => {
    if (!formRef.current) return;
    animate(formRef.current.querySelectorAll(".field, .ceklist, .aksi"), {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 380,
      delay: stagger(20),
      ease: "outQuad",
    });
  }, []);

  // Sesudah tersimpan: kembali ke halaman pilihan form.
  useEffect(() => {
    if (!state.ok) return;
    router.replace(`/?baru=${periode}`);
  }, [state.ok, periode, router]);

  return (
    <form ref={formRef} action={action} className="form-periode card">
      <input type="hidden" name="periode" value={periode} />

      <fieldset className="ceklist">
        <legend>Mata pelajaran</legend>
        {MAPEL.map((m) => (
          <label className="cek" key={m}>
            <input type="checkbox" name="mapel" value={m} defaultChecked={terpilih.includes(m)} />
            <span>{m}</span>
          </label>
        ))}
      </fieldset>

      <div className="field">
        <label htmlFor={`kepanitiaan-${periode}`}>Kepanitiaan</label>
        <select id={`kepanitiaan-${periode}`} name="kepanitiaan" defaultValue={panitia}>
          {KEPANITIAAN.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <div className="komp">
        {KOMPONEN.map((k) => (
          <div className="field" key={k.kode}>
            <label htmlFor={`${k.kode}-${periode}`}>
              {k.label}
              <span className="muted"> · {k.satuan}</span>
            </label>
            <input
              id={`${k.kode}-${periode}`}
              name={k.kode}
              type="number"
              inputMode="numeric"
              min={0}
              max={5000}
              placeholder="0"
              value={jumlah[k.kode]}
              onChange={(e) => setJumlah((s) => ({ ...s, [k.kode]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      {state.error && <div className="form-error" role="alert">{state.error}</div>}

      <div className="aksi">
        <span className="muted" style={{ fontSize: 12 }}>
          Kosongkan pekerjaan yang tidak Anda lakukan.
        </span>
        <button className="btn btn--primary" type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : `Simpan ${LABEL_PERIODE[periode].judul}`}
        </button>
      </div>
    </form>
  );
}