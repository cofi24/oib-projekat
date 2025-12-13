// src/controllers/authController.ts
import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/authServices";

export async function register(req: Request, res: Response) {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const result = await loginUser(req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}
