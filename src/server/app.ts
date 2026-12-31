import path from "node:path";
import fs from "node:fs";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { httpLogger } from "./lib/logger";
import { API_PREFIX, apiRouter } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import { criarCabecalhosEstaticos, criarMiddlewareIndexDireto, enviarIndexHtml } from "./lib/frontendCache";

export interface CreateAppOptions {
  /** Pasta com o build do frontend (dist/web). Se não existir, o SPA não é servido. */
  webDistPath?: string;
}

const NOME_PACOTE = "ranking-poker-guaju-gloria";
const MAX_NIVEIS_ACIMA = 6;

function ehRaizDoProjeto(dir: string): boolean {
  const arquivo = path.join(dir, "package.json");
  if (!fs.existsSync(arquivo)) {
    return false;
  }
  try {
    return (JSON.parse(fs.readFileSync(arquivo, "utf8")) as { name?: string }).name === NOME_PACOTE;
  } catch {
    return false;
  }
}

/** Raiz do projeto a partir do diretório atual, sem depender da pasta do arquivo compilado. */
function encontrarRaizDoProjeto(): string | undefined {
  let dir = process.cwd();
  for (let nivel = 0; nivel < MAX_NIVEIS_ACIMA; nivel += 1) {
    if (ehRaizDoProjeto(dir)) {
      return dir;
    }
    const pai = path.dirname(dir);
    if (pai === dir) {
      break;
    }
    dir = pai;
  }
  return undefined;
}

/**
 * Localiza o build do frontend: ao lado do arquivo compilado (dist/server.js -> dist/web),
 * depois dist/web e public/ a partir da raiz do projeto (caso da função da Vercel).
 */
function resolverWebDistPadrao(): string {
  const candidatos = [path.resolve(__dirname, "web")];
  const raiz = encontrarRaizDoProjeto();
  if (raiz) {
    candidatos.push(path.join(raiz, "dist", "web"), path.join(raiz, "public"));
  }
  return candidatos.find((candidato) => fs.existsSync(path.join(candidato, "index.html"))) ?? candidatos[0];
}

function pareceArquivoEstatico(requestPath: string): boolean {
  const ultimoSegmento = requestPath.slice(requestPath.lastIndexOf("/") + 1);
  return /\.[a-z0-9]+$/i.test(ultimoSegmento);
}

function isApiPath(requestPath: string): boolean {
  return requestPath === API_PREFIX || requestPath.startsWith(`${API_PREFIX}/`);
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  const webDistPath = options.webDistPath ?? resolverWebDistPadrao();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(httpLogger);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          // O Swagger UI usa estilos e scripts inline.
          "script-src": ["'self'", "'unsafe-inline'"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "img-src": ["'self'", "data:"],
        },
      },
    }),
  );

  const corsOrigin = process.env.CORS_ORIGIN?.split(",").map((origin) => origin.trim()).filter(Boolean);
  app.use(cors({ origin: corsOrigin && corsOrigin.length > 0 ? corsOrigin : false }));

  app.use(express.json());

  app.use(API_PREFIX, apiRouter);

  const indexHtml = path.join(webDistPath, "index.html");
  if (fs.existsSync(indexHtml)) {
    const enviarIndex = enviarIndexHtml(indexHtml);
    app.use(criarMiddlewareIndexDireto(indexHtml));
    app.use(express.static(webDistPath, { index: false, setHeaders: criarCabecalhosEstaticos(webDistPath) }));

    // Fallback do SPA: rotas do frontend devolvem index.html, exceto /api.
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== "GET" || isApiPath(req.path)) {
        next();
        return;
      }

      // Na Vercel, a CDN já serviu os arquivos existentes; um caminho com extensão que chegou
      // aqui é um arquivo inexistente e deve responder 404, não o index.html.
      if (process.env.VERCEL && pareceArquivoEstatico(req.path)) {
        next();
        return;
      }

      void enviarIndex(req, res, next);
    });
  }

  app.use(errorHandler);

  return app;
}

export const app = createApp();
