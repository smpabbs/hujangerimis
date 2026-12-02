"use server";

import { redirect } from "next/navigation";
import { anon, lms } from "@/lib/supabase/lms";
import { createAuthClient } from "@/lib/supabase/auth";
import { SEKOLAH_ID } from "@/lib/env";

export type LoginState = { error?: string };

const STAF = ["guru", "admin", "admin_keuangan"];

// Login memakai akun LMS: username guru -> email (RPC) -> signInWithPassword.
export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!identifier || !password) return { error: "Isi username dan kata sandi." };
  if (!/^[A-Za-z0-9._@-]+$/.test(identifier)) {
    return { error: "Username mengandung karakter yang tidak dikenal." };
  }

  let email: string | null = null;
  // Boleh isi username LMS atau alamat email akun.
  if (identifier.includes("@")) {
    email = identifier;
  } else {
    const { data } = await anon.rpc("get_email_by_username", { p_username: identifier });
    email = (data as string | null) ?? null;

    if (!email) {
      const { data: profil } = await lms
        .from("profiles")
        .select("email")
        .in("role", STAF)
        .ilike("username", identifier)
        .limit(1)
        .maybeSingle();
      email = (profil as { email: string } | null)?.email ?? null;
    }
  }
  if (!email) return { error: "Username tidak ditemukan di LMS." };

  const auth = await createAuthClient();
  const { error: salah } = await auth.auth.signInWithPassword({ email, password });
  if (salah) return { error: "Username atau kata sandi salah." };

  // Password benar bukan berarti boleh masuk: cek status & peran di LMS.
  const {
    data: { user },
  } = await auth.auth.getUser();
  const { data: profil } = user
    ? await lms.from("profiles").select("role,status,sekolah_id").eq("id", user.id).maybeSingle()
    : { data: null };

  const p = profil as { role: string; status: string; sekolah_id: string | null } | null;
  if (!p || p.status !== "aktif" || !STAF.includes(p.role)) {
    await auth.auth.signOut();
    return { error: "Akun ini tidak aktif atau bukan akun guru/staf." };
  }

  // Hanya unit SMP ABBS Surakarta (admin tanpa unit / yayasan tetap boleh).
  if (p.sekolah_id && p.sekolah_id !== SEKOLAH_ID) {
    await auth.auth.signOut();
    return { error: "Akun ini bukan akun SMP ABBS Surakarta." };
  }

  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const auth = await createAuthClient();
  await auth.auth.signOut();
  redirect("/login");
}