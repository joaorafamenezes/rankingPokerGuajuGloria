import { NextFunction, Request, Response } from "express";
import createHttpError, { isHttpError } from "http-errors";
import { StatusCodes } from "http-status-codes";

const DEFAULT_CODES_BY_STATUS: Record<number, string> = {
  [StatusCodes.BAD_REQUEST]: "BAD_REQUEST",
  [StatusCodes.UNAUTHORIZED]: "UNAUTHORIZED",
  [StatusCodes.FORBIDDEN]: "FORBIDDEN",
  [StatusCodes.NOT_FOUND]: "NOT_FOUND",
  [StatusCodes.CONFLICT]: "CONFLICT",
  [StatusCodes.UNPROCESSABLE_ENTITY]: "VALIDATION_ERROR",
  [StatusCodes.TOO_MANY_REQUESTS]: "TOO_MANY_REQUESTS",
  [StatusCodes.SERVICE_UNAVAILABLE]: "SERVICE_UNAVAILABLE",
  [StatusCodes.INTERNAL_SERVER_ERROR]: "INTERNAL_SERVER_ERROR",
};

function resolveErrorCode(err: unknown, statusCode: number): string {
  if (isHttpError(err) && "code" in err && typeof err.code === "string") {
    return err.code;
  }

  return DEFAULT_CODES_BY_STATUS[statusCode] ?? "REQUEST_ERROR";
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(createHttpError(StatusCodes.NOT_FOUND, `Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const statusCode = isHttpError(err) ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
  const requestId = req.id;
  const errorCode = resolveErrorCode(err, statusCode);

  if (statusCode >= StatusCodes.INTERNAL_SERVER_ERROR) {
    req.log?.error({ err, requestId, method: req.method, path: req.originalUrl, statusCode }, "Erro na requisição");

    res.status(statusCode).json({
      error: { code: "INTERNAL_SERVER_ERROR", message: "Erro interno no servidor." },
      requestId,
    });
    return;
  }

  const errorBody: Record<string, unknown> = {
    code: errorCode,
    message: err instanceof Error ? err.message : "Erro na requisição.",
  };

  if (isHttpError(err) && "details" in err) {
    errorBody.details = err.details;
  }

  res.status(statusCode).json({ error: errorBody, requestId });
}
