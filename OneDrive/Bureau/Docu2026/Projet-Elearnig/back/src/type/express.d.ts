import { User } from "@prisma/client";

declare global {
  namespace Express {
    interface UserPayload {
      id: string;
      email: string;
      role: string;
    }

    interface Request {
      user?: UserPayload; // 👈 ici on ajoute req.user
    }
  }
}

export {};
