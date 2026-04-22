import express from "express";
import { deleteUserById, getAllUsers, login, register, updateUser } from "../controllers/auth.controller";
import { authMiddleware } from "../middleware/auth";

const router = express.Router();

router.post("/register", ...authMiddleware("SUPERADMIN", "ADMIN"), register);
router.post("/login", login);


// Get all users (protected route)
router.get("/", ...authMiddleware("SUPERADMIN", "ADMIN", "GESTIONNAIRE"), getAllUsers);

// Update user (protected route)
router.put("/:id", ...authMiddleware("SUPERADMIN", "ADMIN"), updateUser);

// Delete user (protected route)
router.delete("/:id", ...authMiddleware("SUPERADMIN", "ADMIN"), deleteUserById);

export default router;
