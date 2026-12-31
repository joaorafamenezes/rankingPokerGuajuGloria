import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

interface PackageJson {
  name?: string;
  version?: string;
}

const PACKAGE_NAME = "ranking-poker-guaju-gloria";

/**
 * Lê a versão do package.json da raiz do projeto, subindo a partir deste arquivo.
 * Funciona tanto no código compilado (dist/lib) quanto em desenvolvimento (src/server/lib).
 */
function readVersion(): string {
  let dir = __dirname;

  for (let depth = 0; depth < 5; depth += 1) {
    const candidate = path.join(dir, "package.json");

    if (existsSync(candidate)) {
      try {
        const pkg = JSON.parse(readFileSync(candidate, "utf8")) as PackageJson;
        if (pkg.name === PACKAGE_NAME) {
          return pkg.version ?? "0.0.0";
        }
      } catch {
        // Ignora package.json inválido e continua subindo.
      }
    }

    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }

  return "0.0.0";
}

export const APP_VERSION = readVersion();
