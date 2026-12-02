import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { LMS_URL, LMS_ANON } from "@/lib/env";

// Klien ber-sesi (cookie LMS): login, logout, baca user.
export async function createAuthClient() {
  const cookieStore = await cookies();

  return createServerClient(LMS_URL, LMS_ANON, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Dipanggil dari Server Component: aman diabaikan.
        }
      },
    },
  });
}