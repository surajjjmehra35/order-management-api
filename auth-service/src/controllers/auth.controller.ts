import { Request, Response } from "express";
import { registerUser } from "../services/user.service";
import { loginUser } from "../services/user.service";
export const register = async (req: Request, res: Response) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: "User registered successfully",
      user
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    return res.status(200).json({
      message: "Login successful",
      ...result
    });
  } catch (error: any) {
    return res.status(401).json({
      message: error.message
    });
  }
};