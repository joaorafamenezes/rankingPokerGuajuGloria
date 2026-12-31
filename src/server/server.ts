import dotenv from "dotenv";

dotenv.config();
import { createApp } from "./app";
import { logger } from "./lib/logger";
import { disconnectPrisma } from "./lib/prisma";

const DEFAULT_PORT = 3000;
const port = Number(process.env.PORT) || DEFAULT_PORT;

const server = createApp().listen(port, () => {
  logger.info({ port }, "Servidor do Ranking Poker Guaju Glória rodando");
});

function shutdown(signal: string): void {
  logger.info({ signal }, "Encerrando servidor");
  server.close(() => {
    void disconnectPrisma().finally(() => process.exit(0));
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
