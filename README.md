# Insentif PTS & ASAS — SMP unit Al Abidin

Form klaim insentif **PTS dan ASAS** semester 1 tahun ajaran 2026/2027 — **khusus
SMP ABBS Surakarta**. Guru unit lain tidak bisa masuk.
Guru masuk dengan akun LMS, mengisi kartu PTS dan kartu ASAS per komponen
pekerjaan, lalu admin menetapkan nominal dan memverifikasi.

## Komponen yang diklaim

Mengikuti form lama **"Checklist PSAS 1 2526"** (`X:\Downloads\Checklist PSAS 1 2526 (Responses).xlsx`):

| Komponen | Satuan |
|---|---|
| Membuat soal | paket soal |
| Memasukkan soal ke LMS | paket soal |
| Memindahkan soal ke Google Form | paket soal |
| Koreksi siswa | siswa |
| Menguji praktik (Sport/ICT/Qur'an) | siswa |
| Mengawasi try out | kali |
| Mengawasi ujian | kali |
| Membuat raport | siswa |
| Input nilai ke leger | siswa |

Per periode juga ada isian **mata pelajaran** (ceklist, boleh lebih dari satu; 14 mapel
gabungan dari "Checklist PSAS 1 2526" dan form lama `ProgressUjian`) dan **kepanitiaan**
(dropdown, ada opsi "Bukan panitia"; opsi lain: Ketua Panitia, Sekretaris, Bendahara,
Tim Teknis, Anggota Panitia — mengikuti nilai yang muncul di file referensi).

**PTS dan ASAS adalah dua form terpisah**: masing-masing kartu punya tombol simpan sendiri,
jadi guru bisa mengirim PTS tanpa menunggu ASAS.

Tidak ada input rekening maupun WhatsApp.

## Alur

1. `/login` — username + kata sandi **akun LMS** (tanpa akun baru). Hanya akun
   unit SMP ABBS Surakarta (guru dari unit lain ditolak; admin tanpa unit tetap boleh
   untuk verifikasi). Di bawah form ada **progress dua kolom** — kolom **PTS** dan kolom
   **ASAS**, masing-masing berisi daftar guru yang **sudah** (✓) dan **belum** (○) mengisi.
   Username dipetakan ke email lewat RPC LMS `get_email_by_username`, lalu
   `signInWithPassword`.
2. `/` — halaman **pilih form**: dua kartu **PTS** dan **ASAS** berjejer (dua kolom di
   layar lebar). Klik kartu → masuk ke halaman form sendiri (`/isi/PTS` atau `/isi/ASAS`)
   sehingga kartu lain tidak terlihat.
3. `/isi/[periode]` — form komponen satu periode. Setelah disimpan, kembali ke `/` dan
   notifikasi langsung menunjuk form yang belum diisi (tombol **Isi PTS/ASAS**).
4. `/rekap` — **hanya admin**: ringkasan progres + dua kartu form (PTS/ASAS). Klik kartu
   untuk membuka rincian, isi nominal, verifikasi, dan **Export Excel** (`.xlsx` berwarna).
4. Periode yang sudah diverifikasi terkunci di halaman guru.

## Hak akses (dibaca dari tabel `profiles` LMS)

| Siapa | Boleh |
|---|---|
| guru SMP ABBS Surakarta yang aktif | mengisi klaim |
| role `admin` / `admin_keuangan` (unit ABBS atau tanpa unit) | `/rekap`, isi nominal, verifikasi |
| username di `ADMIN_TAMBAHAN` (pisah koma, tanpa ubah role LMS) | `/rekap`, isi nominal, verifikasi |
| guru unit lain / staf ABBS yang bukan guru | ditolak saat login atau tidak melihat form |

Aplikasi hanya untuk unit **SMP ABBS Surakarta** (`NEXT_PUBLIC_SEKOLAH_ID`). Nominal &
tarif tidak pernah dikirim ke halaman guru.

## Data

- LMS **read-only**: `profiles`, `sekolah`.
- Data klaim disimpan di project Supabase terpisah (`fsrfvkaqbhfuptsooxiv`),
  tabel `public.insentif_klaim` — RLS aktif tanpa policy, akses hanya lewat
  service key di server. Skema: `supabase/0001_insentif_klaim.sql`.
- Satu baris = satu komponen dalam satu periode; unik per (guru, tahun ajaran,
  semester, periode, komponen).
- Nominal insentif **diisi admin**, tidak dihitung otomatis (tarif di form lama
  berbeda-beda: ujian Rp16.000 vs Rp15.000/sesi, koreksi Rp1.500 vs Rp1.400/siswa).

## Variabel lingkungan

Salin `.env.local.example` → `.env.local` lalu isi kunci (tidak masuk git):

```
NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY  (LMS)
DATA_SUPABASE_URL / DATA_SUPABASE_SERVICE_KEY                                          (project data)
```

## Perintah

```bash
npm run dev        # http://localhost:3000
npm run test       # 13 uji logika klaim
npm run typecheck
npm run build
```

## Deploy (Cloudflare Pages)

- URL produksi: **https://hujangerimis.pages.dev** (proyek Pages `hujangerimis`).
- Next.js dijalankan lewat **OpenNext** (`@opennextjs/cloudflare`), lalu dipak ke mode
  `_worker.js` Pages oleh `scripts/siapkan-pages.mjs` (memasang `require` Node dan
  melayani aset lewat binding `ASSETS`).
- Manual: `npm run deploy:cf` (build + pak + deploy).
- Otomatis: `.github/workflows/deploy-cloudflare.yml` deploy setiap push ke `main`.
  Butuh repo secret `CLOUDFLARE_API_TOKEN` (scope Cloudflare Pages: Edit) dan
  `CLOUDFLARE_ACCOUNT_ID`; tanpa token job dilewati.
- Kunci Supabase untuk runtime diatur di **Settings → Variables** proyek Pages,
  bukan di repo (`.env.local` tidak di-commit).

## Catatan teknis

- Next.js 16 App Router + TypeScript, CSS biasa (`src/app/globals.css`), tanpa framework UI.
- Desain: arah **Soft UI Evolution** dari skill `ui-ux-pro-max` — teal `#0D9488`, latar `#F0FDFA`,
  aksen amber, Fira Sans + Fira Code (`next/font`), kartu radius 18, bayangan lembut, focus ring teal.
  Mockup perbandingan ada di `mockup/` (A/B/C).
- Animasi: **anime.js v4** (`DuaKartu.tsx`, `FormPeriode.tsx`) — buka/tutup
  kartu, stagger isian, denyut kartu lain, notifikasi, toast, konfeti. Titik "belum diisi"
  berdenyut lewat CSS dan berhenti kalau `prefers-reduced-motion`.
- Kartu tertutup memakai `inert` + `aria-hidden` supaya isian tidak bisa di-tab saat tersembunyi.
- `src/proxy.ts` hanya menyegarkan cookie sesi dan mengalihkan yang belum masuk.
- Server action: `src/lib/insentif-actions.ts`, login: `src/app/login/actions.ts`.
- Logika murni (validasi, ringkasan, hak akses) ada di `src/lib/insentif-core.ts`.
- Kunci periode berlaku per periode, bukan per baris: begitu satu baris diverifikasi,
  guru tidak bisa menimpa periode itu; koreksi lewat admin.
- Belum ada: notifikasi, rekap per unit terpisah, buka kunci (un-verify), unggah bukti,
  tarif otomatis per komponen.