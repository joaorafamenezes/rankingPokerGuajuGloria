// Copia o build do frontend (dist/web) para public/, que a Vercel serve pela CDN.
// Uso: node scripts/copiar-web-para-public.mjs [raiz-do-projeto]
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(process.argv[2] ?? process.cwd());
const origem = path.join(raiz, "dist", "web");
const destino = path.join(raiz, "public");
const indexHtml = path.join(origem, "index.html");

if (!fs.existsSync(indexHtml) || !fs.statSync(indexHtml).isFile()) {
  console.error("dist/web/index.html não foi encontrado. Execute o build do frontend antes de copiar.");
  process.exit(1);
}

// Remove a cópia anterior para que arquivos que deixaram de existir não permaneçam em public/.
fs.rmSync(destino, { recursive: true, force: true });
fs.cpSync(origem, destino, { recursive: true });

console.log("Frontend copiado de dist/web para public/.");
