// Semua nilai dari .env.local. Kunci service hanya dibaca modul server.
export const LMS_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const LMS_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
export const LMS_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Project data aplikasi ini (terpisah dari LMS).
export const DATA_URL = process.env.DATA_SUPABASE_URL!;
export const DATA_SERVICE = process.env.DATA_SUPABASE_SERVICE_KEY!;

// Aplikasi ini hanya untuk unit SMP ABBS Surakarta.
export const SEKOLAH_ID = process.env.NEXT_PUBLIC_SEKOLAH_ID!;
export const SEKOLAH_NAMA = process.env.NEXT_PUBLIC_SEKOLAH_NAMA ?? "SMP ABBS Surakarta";

// Username tambahan (dipisah koma) yang boleh membuka rekap tanpa mengubah role LMS.
export const ADMIN_TAMBAHAN = (process.env.ADMIN_TAMBAHAN ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);