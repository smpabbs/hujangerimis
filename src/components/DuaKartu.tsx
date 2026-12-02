"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, stagger } from "animejs";
import { LABEL_PERIODE, PERIODE, type KlaimRow, type Periode } from "@/lib/insentif-core";

type Toast = { jenis: "tersimpan"; periode: Periode } | { jenis: "selesai" };

export default function DuaKartu({ rows, baru }: { rows: KlaimRow[]; baru?: string }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const konfetiRef = useRef<HTMLDivElement>(null);

  const ada = (p: Periode) => rows.some((r) => r.periode === p);
  const terisi = PERIODE.filter(ada);
  const belum = PERIODE.filter((p) => !ada(p));
  const kunciNotif = belum.length === 2 ? "kosong" : belum.length === 1 ? belum[0] : "selesai";

  function konfeti() {
    const host = konfetiRef.current;
    if (!host) return;
    host.innerHTML = "";
    const warna = ["#0d9488", "#f59e0b", "#2dd4bf", "#fcd34d"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("span");
      s.className = "konfeti";
      s.style.left = `${5 + Math.random() * 90}%`;
      s.style.background = warna[i % warna.length];
      host.appendChild(s);
    }
    animate(host.querySelectorAll(".konfeti"), {
      translateY: [0, 70 + Math.random() * 50],
      translateX: () => (Math.random() - 0.5) * 120,
      rotate: () => Math.random() * 360,
      opacity: [1, 0],
      duration: 1100,
      delay: stagger(28),
      ease: "outQuad",
    });
  }

  // Kembali dari halaman isi: konfirmasi + sorot kartu yang belum diisi.
  useEffect(() => {
    if (!baru || !PERIODE.includes(baru as Periode)) return;
    const p = baru as Periode;
    const lain = PERIODE.find((x) => x !== p)!;
    if (ada(lain)) {
      setToast({ jenis: "selesai" });
      return;
    }
    setToast({ jenis: "tersimpan", periode: p });
    requestAnimationFrame(() => {
      const el = document.getElementById(`kartu-${lain}`);
      if (el) animate(el, { scale: [1, 1.015, 1], duration: 520, ease: "inOutQuad", loop: 2, delay: 220 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baru]);

  useEffect(() => {
    if (!notifRef.current) return;
    animate(notifRef.current, {
      opacity: [0, 1],
      translateY: [-8, 0],
      scale: [0.99, 1],
      duration: 420,
      ease: "outQuart",
    });
  }, [kunciNotif]);

  useEffect(() => {
    if (!toast || !toastRef.current) return;
    animate(toastRef.current, {
      opacity: [0, 1],
      translateY: [26, 0],
      scale: [0.98, 1],
      duration: 420,
      ease: "outQuart",
    });
    if (toast.jenis === "selesai") {
      konfeti();
      return;
    }
    const jam = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(jam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  return (
    <>
      <div
        className={`notif ${kunciNotif === "selesai" ? "notif--selesai" : ""}`}
        ref={notifRef}
        role="status"
        aria-live="polite"
      >
        {kunciNotif === "selesai" ? (
          <>
            <span aria-hidden="true">✓</span>
            <span className="notif__teks">
              Kedua form sudah dikirim. Insentif dihitung oleh admin.
            </span>
          </>
        ) : belum.length === 2 ? (
          <>
            <span className="notif__dot" aria-hidden="true" />
            <span className="notif__teks">
              Belum ada form yang dikirim. Pilih <b>PTS</b> atau <b>ASAS</b> untuk mulai.
            </span>
          </>
        ) : (
          <>
            <span className="notif__dot" aria-hidden="true" />
            <span className="notif__teks">
              <b>{terisi[0]}</b> sudah dikirim. <b>{belum[0]}</b> belum diisi.
            </span>
            <Link className="btn btn--primary btn--sm" href={`/isi/${belum[0]}`}>
              Isi {belum[0]}
            </Link>
          </>
        )}
      </div>

      <div className="kartu-grid" style={{ marginTop: 14 }}>
        {PERIODE.map((p) => {
          const isi = rows.filter((r) => r.periode === p);
          const terkunci = isi.some((r) => r.status === "diverifikasi");
          const kosong = isi.length === 0;
          return (
            <Link
              key={p}
              id={`kartu-${p}`}
              href={`/isi/${p}`}
              className="card kartu kartu--tautan"
              aria-label={`${kosong ? "Isi" : "Buka"} form ${p}`}
            >
              <span className="kartu__judul">
                <h2>{LABEL_PERIODE[p].judul}</h2>
                <span className="kartu__meta">
                  {kosong
                    ? "Klik untuk mengisi"
                    : `${isi.length} komponen · ${terkunci ? "terverifikasi" : "terkirim"}`}
                </span>
              </span>
              <span className={`badge ${terkunci ? "" : kosong ? "badge--kosong" : "badge--gold"}`}>
                {!terkunci && kosong && <span className="badge__dot" aria-hidden="true" />}
                {terkunci ? "Terverifikasi" : kosong ? "Belum diisi" : "Terkirim"}
              </span>
              <span className="kartu__chev" aria-hidden="true">
                {kosong ? "Isi" : "Buka"} →
              </span>
            </Link>
          );
        })}
      </div>

      {toast && (
        <div className="toast-wrap">
          <div className="toast" ref={toastRef} role="status">
            <span className="toast__ikon toast__ikon--ok" aria-hidden="true">
              ✓
            </span>
            <span className="toast__teks">
              {toast.jenis === "selesai" ? (
                <>Kedua form sudah dikirim. Terima kasih.</>
              ) : (
                <>{toast.periode} tersimpan.</>
              )}
            </span>
            <button className="toast__x" onClick={() => setToast(null)} aria-label="Tutup">
              ×
            </button>
          </div>
        </div>
      )}

      <div className="konfeti-layar" ref={konfetiRef} aria-hidden="true" />
    </>
  );
}