-- Hapus komponen "Mengajar matrikulasi" dari daftar klaim.
delete from public.insentif_klaim where komponen = 'matrikulasi';

alter table public.insentif_klaim
  drop constraint if exists insentif_klaim_komponen_check;

alter table public.insentif_klaim
  add constraint insentif_klaim_komponen_check check (
    komponen in (
      'soal', 'lms', 'gform', 'koreksi', 'praktik',
      'to', 'ujian', 'raport', 'leger'
    )
  );