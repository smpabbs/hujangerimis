// Susun folder upload Cloudflare Pages dari hasil `opennextjs-cloudflare build`.
//
// Pages (mode _worker.js) membundel modul dengan esbuild tanpa tambalan `require`
// yang biasa dipasang wrangler untuk Workers, sehingga Next 16 gagal dengan
// "require is not defined". Wrapper index.js memasang require Node sebelum Next dimuat.
import fs from "node:fs";
import path from "node:path";

const sumber = ".open-next";
const tujuan = ".pages-upload";
const workerDir = path.join(tujuan, "_worker.js");

fs.rmSync(tujuan, { recursive: true, force: true });
fs.mkdirSync(tujuan, { recursive: true });

// Aset statis dilayani Pages di root.
fs.cpSync(path.join(sumber, "assets"), tujuan, { recursive: true });

// Semua modul worker ke dalam folder _worker.js.
fs.mkdirSync(workerDir, { recursive: true });
for (const nama of fs.readdirSync(sumber)) {
  if (nama === "assets") continue;
  fs.cpSync(path.join(sumber, nama), path.join(workerDir, nama), { recursive: true });
}
fs.renameSync(path.join(workerDir, "worker.js"), path.join(workerDir, "entry.js"));

fs.writeFileSync(
  path.join(workerDir, "index.js"),
  `import { createRequire } from "node:module";
import worker, { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./entry.js";

globalThis.require ??= createRequire(import.meta.url);

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

// Di mode _worker.js, Pages mengirim semua permintaan ke worker; file statis
// harus diambil sendiri lewat binding ASSETS.
export default {
  async fetch(request, env, ctx) {
    if ((request.method === "GET" || request.method === "HEAD") && env.ASSETS) {
      const aset = await env.ASSETS.fetch(request);
      if (aset.status !== 404) return aset;
    }
    return worker.fetch(request, env, ctx);
  },
};
`,
);

console.log("siap:", tujuan);
