import type { Request, Response } from "express";
import { authService } from "./auth.service.js";




const signup = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, role } = req.body;
  const data = await authService.signup(name, email, password, role);
  res.status(201).json({ success: true, message: "User registered successfully", data });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const data = await authService.login(req.body.email, req.body.password);
  res.status(200).json({ success: true, message: "Login successful", data });
};

export const authController = { signup, login };