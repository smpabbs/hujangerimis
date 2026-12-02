import "server-only";
import { cache } from "react";
import { createAuthClient } from "@/lib/supabase/auth";
import { lms } from "@/lib/supabase/lms";
import type { Me } from "@/lib/insentif-core";

// Identitas dari sesi LMS + profilnya. cache(): layout & halaman satu render,
// cukup satu query.
export const getMe = cache(async (): Promise<Me | null> => {
  const auth = await createAuthClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) return null;

  const { data: profil } = await lms
    .from("profiles")
    .select("id,nama,role,sekolah_id,status,is_penulis_soal,is_soal_validator,username")
    .eq("id", user.id)
    .maybeSingle();

  return (profil as Me | null) ?? null;
});