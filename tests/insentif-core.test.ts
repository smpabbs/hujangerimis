import { describe, expect, it } from "vitest";
import {
  BUKAN_PANITIA,
  bolehIsi,
  bolehRekap,
  formatRupiah,
  KOMPONEN,
  parsePeriode,
  ringkasPeriode,
  validatePeriode,
  type KlaimRow,
  type KomponenKode,
  type Me,
  type PeriodeInput,
} from "../src/lib/insentif-core";

const guru: Me = {
  id: "g1",
  nama: "Guru Contoh",
  role: "guru",
  sekolah_id: "s1",
  status: "aktif",
  is_penulis_soal: true,
  is_soal_validator: false,
};

const admin: Me = { ...guru, role: "admin", is_penulis_soal: false };
const validator: Me = { ...guru, is_penulis_soal: false, is_soal_validator: true };

const nol = () =>
  Object.fromEntries(KOMPONEN.map((k) => [k.kode, ""])) as Record<KomponenKode, string>;

const isi = (over: Partial<Record<KomponenKode, string>>) => ({ ...nol(), ...over });

const pts: PeriodeInput = {
  periode: "PTS",
  mapel: ["English", "Javanese"],
  kepanitiaan: "Sekretaris",
  jumlah: isi({ soal: "2", koreksi: "120", ujian: "3" }),
};

function baris(over: Partial<KlaimRow>): KlaimRow {
  return {
    id: "r1",
    guru_id: "g1",
    nama: "Guru",
    unit: "SMP ABBS Surakarta",
    periode: "PTS",
    komponen: "soal",
    jumlah: 2,
    mapel: "English",
    kepanitiaan: null,
    insentif: null,
    status: "terkirim",
    catatan: null,
    ...over,
  };
}

describe("validatePeriode", () => {
  it("menerima satu form periode", () => {
    const hasil = validatePeriode(pts);
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.data.mapel).toBe("English, Javanese");
    expect(hasil.data.kepanitiaan).toBe("Sekretaris");
    expect(hasil.data.baris.map((b) => `${b.komponen}:${b.jumlah}`)).toEqual([
      "soal:2",
      "koreksi:120",
      "ujian:3",
    ]);
  });

  it("melewati komponen kosong / nol", () => {
    const hasil = validatePeriode({ ...pts, jumlah: isi({ soal: "0", raport: "" }) });
    expect(hasil.ok).toBe(false); // tidak ada komponen terisi
  });

  it("menolak komponen di luar batas dan bukan angka", () => {
    const dgn = (nilai: string) => validatePeriode({ ...pts, jumlah: isi({ ujian: nilai }) });
    expect(dgn("5001").ok).toBe(false);
    expect(dgn("1.5").ok).toBe(false);
    expect(dgn("-2").ok).toBe(false);
    expect(dgn("4").ok).toBe(true);
  });

  it("mewajibkan mapel kalau ada komponen terisi", () => {
    expect(validatePeriode({ ...pts, mapel: [] }).ok).toBe(false);
  });

  it("menolak mapel / kepanitiaan yang tidak dikenal", () => {
    expect(validatePeriode({ ...pts, mapel: ["Bahasa"] }).ok).toBe(false);
    expect(validatePeriode({ ...pts, kepanitiaan: "Seksi Apa" }).ok).toBe(false);
  });

  it('menyimpan "Bukan panitia" sebagai null', () => {
    const hasil = validatePeriode({ ...pts, kepanitiaan: BUKAN_PANITIA });
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.data.baris.every((b) => b.kepanitiaan === null)).toBe(true);
  });

  it("menolak periode asing", () => {
    expect(validatePeriode({ ...pts, periode: "PAS" as never }).ok).toBe(false);
  });
});

describe("parsePeriode", () => {
  it("membaca mapel ceklist, kepanitiaan, dan jumlah", () => {
    const fd = new FormData();
    fd.append("periode", "ASAS");
    fd.append("mapel", "Math");
    fd.append("mapel", "Science");
    fd.append("kepanitiaan", "Tim Teknis");
    fd.append("ujian", "4");
    fd.append("raport", "28");

    const hasil = parsePeriode(fd);
    expect(hasil.periode).toBe("ASAS");
    expect(hasil.mapel).toEqual(["Math", "Science"]);
    expect(hasil.kepanitiaan).toBe("Tim Teknis");
    expect(hasil.jumlah.ujian).toBe("4");
    expect(hasil.jumlah.raport).toBe("28");
    expect(hasil.jumlah.soal).toBe("");
  });
});

describe("ringkasPeriode", () => {
  it("menghitung baris, nominal, dan kunci per periode", () => {
    const rows = [
      baris({ id: "a", komponen: "soal", jumlah: 2, insentif: 200000 }),
      baris({ id: "b", komponen: "koreksi", jumlah: 120, insentif: 180000 }),
      baris({ id: "c", periode: "ASAS", komponen: "ujian", jumlah: 4 }),
    ];
    const [ptsR, asasR] = ringkasPeriode(rows);
    expect(ptsR).toMatchObject({ periode: "PTS", baris: 2, insentif: 380000, terisi: true });
    expect(asasR).toMatchObject({ periode: "ASAS", baris: 1, insentif: 0, terkunci: false });
  });

  it("mengunci periode kalau salah satu barisnya diverifikasi", () => {
    const rows = [
      baris({ id: "a", status: "diverifikasi" }),
      baris({ id: "b", komponen: "koreksi", status: "terkirim" }),
    ];
    expect(ringkasPeriode(rows)[0].terkunci).toBe(true);
  });
});

describe("hak akses", () => {
  it("semua guru aktif unit ini boleh mengisi", () => {
    expect(bolehIsi(guru, "s1")).toBe(true);
    expect(bolehIsi({ ...guru, is_penulis_soal: false }, "s1")).toBe(true);
    expect(bolehIsi(admin, "s1")).toBe(false);
    expect(bolehIsi({ ...guru, sekolah_id: "s2" }, "s1")).toBe(false);
    expect(bolehIsi({ ...guru, status: "nonaktif" }, "s1")).toBe(false);
  });

  it("hanya admin yang boleh rekap, guru & validator tidak", () => {
    expect(bolehRekap(admin)).toBe(true);
    expect(bolehRekap(validator)).toBe(false);
    expect(bolehRekap(guru)).toBe(false);
  });

  it("username tambahan dari env boleh rekap", () => {
    const g = { ...guru, username: "muamar.fariq" };
    expect(bolehRekap(g, ["muamar.fariq"])).toBe(true);
    expect(bolehRekap(g, ["Muamar.Fariq"])).toBe(true);
    expect(bolehRekap(g, [])).toBe(false);
    expect(bolehRekap({ ...g, username: "orang.lain" }, ["muamar.fariq"])).toBe(false);
  });
});

describe("format", () => {
  it("merapikan rupiah", () => {
    expect(formatRupiah(200000)).toBe("Rp200.000");
    expect(formatRupiah(null)).toBe("—");
  });
});