import { Request } from "express";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: "ADMIN" | "PARTICIPANT";
    firstname: string;
    lastname: string;
    email: string;
  };
}
