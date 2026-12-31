import path from "node:path";
import fs from "node:fs";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { httpLogger } from "./lib/logger";
import { API_PREFIX, apiRouter } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

export interface CreateAppOptions {
  /** Pasta com o build do frontend (dist/web). Se não existir, o SPA não é servido. */
  webDistPath?: string;
}

const DEFAULT_WEB_DIST = path.resolve(__dirname, "web");

function isApiPath(requestPath: string): boolean {
  return requestPath === API_PREFIX || requestPath.startsWith(`${API_PREFIX}/`);
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  const webDistPath = options.webDistPath ?? DEFAULT_WEB_DIST;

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
    app.use(express.static(webDistPath, { index: false }));

    // Fallback do SPA: rotas do frontend devolvem index.html, exceto /api.
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== "GET" || isApiPath(req.path)) {
        next();
        return;
      }

      res.sendFile(indexHtml);
    });
  }

  app.use(errorHandler);

  return app;
}

export const app = createApp();
