import "server-only";
import { createClient } from "@supabase/supabase-js";
import { LMS_URL, LMS_ANON, LMS_SERVICE } from "@/lib/env";

// Project LMS menaruh schema "undangan" di urutan pertama, jadi tabel & RPC
// schema public hanya ketemu kalau header ini dipasang eksplisit.
const OPSI = {
  auth: { persistSession: false, autoRefreshToken: false },
  db: { schema: "public" as const },
  global: { headers: { "Accept-Profile": "public", "Content-Profile": "public" } },
};

// Service key: hanya server (membaca profil; RLS menutup anon).
export const lms = createClient(LMS_URL, LMS_SERVICE, OPSI);

// Anon key: hanya untuk RPC username -> email sebelum login.
export const anon = createClient(LMS_URL, LMS_ANON, OPSI);