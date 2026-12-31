import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { healthController } from "../controllers/healthController";
import { openApiSpec } from "../docs/openapi";
import { notFoundHandler } from "../middlewares/errorHandler";

export const API_PREFIX = "/api";

export const apiRouter = Router();

apiRouter.get("/health", healthController);
apiRouter.get("/docs/openapi.json", (_req, res) => {
  res.json(openApiSpec);
});
apiRouter.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Qualquer outra rota sob /api responde 404 em JSON, sem cair no fallback do SPA.
apiRouter.use(notFoundHandler);
