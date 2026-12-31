import { createHash } from "node:crypto";
import type { ServerResponse } from "node:http";
import fs from "node:fs";
import path from "node:path";
import { NextFunction, Request, Response } from "express";

const CACHE_HTML = "no-cache";
const CACHE_ASSET_IMUTAVEL = "public, max-age=31536000, immutable";
const CONTEUDO_HTML = "text/html; charset=UTF-8";
const CAMINHO_INDEX = "/index.html";
const METODOS_LEITURA = ["GET", "HEAD"];
// O Vite gera arquivos no formato [name]-[hash].[ext], com hash base64 de URL de 8 caracteres.
const ARQUIVO_COM_HASH = /^.+-[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+(?:\.map)?$/;

export function enviarIndexHtml(indexHtml: string) {
  return async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const conteudo = await fs.promises.readFile(indexHtml);
      const etag = '"' + createHash("sha256").update(conteudo).digest("hex") + '"';
      res.set({
        "Cache-Control": CACHE_HTML,
        ETag: etag,
        "Content-Type": CONTEUDO_HTML,
      });
      res.removeHeader("Last-Modified");
      res.send(conteudo);
    } catch (erro) {
      next(erro);
    }
  };
}

function ehAcessoDiretoAoIndex(requestPath: string): boolean {
  try {
    return path.posix.join("/", decodeURIComponent(requestPath)) === CAMINHO_INDEX;
  } catch (erro) {
    if (erro instanceof URIError) return false;
    throw erro;
  }
}

export function criarMiddlewareIndexDireto(indexHtml: string) {
  const enviar = enviarIndexHtml(indexHtml);
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!METODOS_LEITURA.includes(req.method) || !ehAcessoDiretoAoIndex(req.path)) {
      next();
      return;
    }
    void enviar(req, res, next);
  };
}

export function criarCabecalhosEstaticos(webDistPath: string) {
  const pastaAssets = path.resolve(webDistPath, "assets") + path.sep;
  return (res: ServerResponse, arquivo: string): void => {
    if (!path.resolve(arquivo).startsWith(pastaAssets)) return;
    const nome = path.basename(arquivo);
    if (ARQUIVO_COM_HASH.test(nome) && path.extname(nome).toLowerCase() !== ".html") {
      res.setHeader("Cache-Control", CACHE_ASSET_IMUTAVEL);
    }
  };
}
