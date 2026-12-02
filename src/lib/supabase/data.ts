import "server-only";
import { createClient } from "@supabase/supabase-js";
import { DATA_URL, DATA_SERVICE } from "@/lib/env";

// Project data: RLS aktif tanpa policy. Satu-satunya jalan masuk adalah
// service key ini di server.
export const data = createClient(DATA_URL, DATA_SERVICE, {
  auth: { persistSession: false, autoRefreshToken: false },
  db: { schema: "public" },
});