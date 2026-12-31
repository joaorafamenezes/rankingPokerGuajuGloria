// Ponto de entrada da Vercel: exporta o app Express sem abrir porta.
// A execução local continua em src/server/server.ts (npm start -> dist/server.js).
// A Vercel só reconhece esta entrada quando o arquivo importa "express" diretamente.
import express from "express";
import { app } from "./server/app";

void express;

export default app;
