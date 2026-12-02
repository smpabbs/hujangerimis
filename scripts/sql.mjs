// Jalankan satu file SQL ke project data lewat Management API.
// Pakai: node scripts/sql.mjs supabase/0002_hapus_matrikulasi.sql
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const akarProyek = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function env(file) {
  const hasil = {};
  for (const l of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = l.match(/^([A-Za-z_]+)=(.*)$/);
    if (m) hasil[m[1]] = m[2].trim();
  }
  return hasil;
}

const app = env(path.join(akarProyek, ".env.local"));

// PAT full hanya untuk operasi skema; tidak pernah dipakai aplikasi.
const mrSam = env("X:/mr sam/.env.local");
const pat = mrSam.SUPABASE_PAT_FULL || mrSam.SUPABASE_PAT;
const ref = new URL(app.DATA_SUPABASE_URL).host.split(".")[0];

const file = process.argv[2];
if (!file) {
  console.error("Sebutkan file SQL.");
  process.exit(1);
}
const sql = fs.readFileSync(path.resolve(akarProyek, file), "utf8");

const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: { Authorization: `Bearer ${pat}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query: sql }),
});
console.log("status", res.status, (await res.text()).slice(0, 300));