import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import { ObjectSchema } from "joi";

type RequestPart = "body" | "query" | "params";

/**
 * Valida uma parte da requisição com um schema Joi.
 * Em caso de erro, encaminha um 400 com os detalhes da validação.
 */
export function validate(schema: ObjectSchema, part: RequestPart = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[part], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((detail) => detail.message);
      next(createHttpError(400, "Dados inválidos.", { details }));
      return;
    }

    if (part === "body") {
      req.body = value;
    }

    next();
  };
}
