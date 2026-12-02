-- Klaim insentif PTS & ASAS - SMP unit Al Abidin
-- Project data: fsrfvkaqbhfuptsooxiv (TERPISAH dari LMS).
-- Akses hanya dari server (service key): RLS aktif tanpa policy.
--
-- Satu baris = satu komponen pekerjaan guru dalam satu periode.
-- Komponen mengikuti form lama "Checklist PSAS 1 2526".
-- PTS dan ASAS adalah dua form terpisah (submit sendiri-sendiri).

drop table if exists public.insentif_klaim;

create table public.insentif_klaim (
  id uuid primary key default gen_random_uuid(),
  guru_id uuid not null,
  nama text not null,
  unit text,
  tahun_ajaran text not null default '2026/2027',
  semester smallint not null default 1,
  periode text not null check (periode in ('PTS', 'ASAS')),
  komponen text not null check (
    komponen in (
      'soal', 'lms', 'gform', 'koreksi', 'praktik',
      'to', 'ujian', 'raport', 'matrikulasi', 'leger'
    )
  ),
  jumlah integer not null check (jumlah between 1 and 5000),
  mapel text not null,
  kepanitiaan text,
  insentif integer check (insentif is null or insentif >= 0),
  status text not null default 'terkirim' check (status in ('terkirim', 'diverifikasi')),
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint insentif_klaim_unik unique (guru_id, tahun_ajaran, semester, periode, komponen)
);

create index if not exists insentif_klaim_guru_idx
  on public.insentif_klaim (guru_id, periode);

create index if not exists insentif_klaim_periode_idx
  on public.insentif_klaim (tahun_ajaran, semester, periode, unit);

comment on table public.insentif_klaim is
  'Klaim insentif PTS/ASAS 2026-2027 sem 1 per komponen pekerjaan. RLS tanpa policy: akses hanya dari server (service key).';

alter table public.insentif_klaim enable row level security;
revoke all on public.insentif_klaim from anon, authenticated;