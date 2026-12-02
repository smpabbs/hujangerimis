import "server-only";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import type { Me } from "@/lib/insentif-core";

export async function requireMe(): Promise<Me> {
  const me = await getMe();
  if (!me) redirect("/login");
  return me;
}