import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const auth = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header) throw new AppError(401, "Unauthorized: token missing");

  const token = header.startsWith("Bearer ") ? header.slice(7) : header;
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id: number; role: string };
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    throw new AppError(401, "Unauthorized: invalid or expired token");
  }
};

export const authorize =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: insufficient permissions");
    }
    next();
  };