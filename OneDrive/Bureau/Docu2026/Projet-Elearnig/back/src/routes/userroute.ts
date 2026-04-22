import express, { Response } from "express";
import prisma from "../config/client";
import { getAllUsers, getAvailableUsersForSalle, updatePassword, updateUser } from "../controllers/userController";
import { authMiddleware } from "../middleware/auth";

const router = express.Router();


// ------------------- 🔹 GET ALL USERS -------------------
router.get("/users", ...authMiddleware("ADMIN", "SUPERADMIN"), getAllUsers);

// ------------------- 🔹 GET AVAILABLE USERS FOR SALLE -------------------
router.get("/users/available/:salleId", ...authMiddleware("ADMIN", "SUPERADMIN"), getAvailableUsersForSalle);

// ------------------- 🔹 GET USER BY ID -------------------
router.get(
  "/:id",
  authMiddleware("ADMIN", "PARTICIPANT", "SUPERADMIN", "GESTIONNAIRE"), // Allow roles to reach the handler
  async (req: any, res: Response) => {
    const id = req.params.id;

    // Check if user is admin or requesting their own data
    // Also allow SUPERADMIN
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN" && req.user.id !== id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id },

        select: {
          id: true,
          username: true,
          lastname: true,
          firstname: true,
          email: true,
          telephone: true,
          adresse: true,
          role: true,
          cours: true, // facultatif
        },
      });

      if (!user) {
        return res.status(404).json({ message: "Utilisateur introuvable" });
      }

      res.json(user);
    } catch (error) {
      console.error("Erreur dans GET /user/:id :", error);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

// ------------------- 🔹 UPDATE PASSWORD -------------------
router.put(
  "/update-password",
  ...authMiddleware("ADMIN", "PARTICIPANT", "SUPERADMIN", "GESTIONNAIRE"),
  updatePassword
);

// ------------------- 🔹 UPDATE USER -------------------
router.put(
  "/:id",
  authMiddleware("ADMIN", "PARTICIPANT", "SUPERADMIN", "GESTIONNAIRE"),
  updateUser
);



export default router;
