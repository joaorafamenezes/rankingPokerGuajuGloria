import { APP_VERSION } from "../lib/version";

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ranking Poker Guaju Glória API",
    version: APP_VERSION,
    description:
      "Documentação OpenAPI 3.0 da API do Ranking Poker Guaju Glória. Estrutura base do monolito; as rotas do ranking serão adicionadas conforme o domínio for definido.",
  },
  servers: [
    {
      url: "/api",
      description: "API do monolito (mesma origem do frontend)",
    },
  ],
  tags: [{ name: "Health", description: "Verificação de saúde da aplicação" }],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verifica a saúde da aplicação e a conexão com o banco",
        description: "Executa SELECT 1 no PostgreSQL e responde o status e a versão da aplicação.",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Aplicação e banco funcionando.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthStatus" },
              },
            },
          },
          "503": {
            description: "Banco de dados indisponível.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthStatus" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthStatus: {
        type: "object",
        required: ["status", "version", "database", "timestamp"],
        properties: {
          status: { type: "string", enum: ["ok", "degraded"], example: "ok" },
          version: { type: "string", example: APP_VERSION },
          database: { type: "string", enum: ["up", "down"], example: "up" },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              code: { type: "string", example: "NOT_FOUND" },
              message: { type: "string" },
            },
          },
          requestId: { type: "string" },
        },
      },
    },
  },
};
