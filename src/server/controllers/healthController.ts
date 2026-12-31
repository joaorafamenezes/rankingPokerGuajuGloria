import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { getHealthStatus } from "../services/healthService";

export async function healthController(_req: Request, res: Response): Promise<void> {
  const health = await getHealthStatus();
  const statusCode = health.status === "ok" ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE;

  res.status(statusCode).json(health);
}
