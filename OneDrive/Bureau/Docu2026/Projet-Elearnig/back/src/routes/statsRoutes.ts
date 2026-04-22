import { Router } from "express";
import { StatsController } from "../controllers/StatsController";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// Route protégée pour les admins (stats par organisation)
router.get("/dashboard", authMiddleware("ADMIN"), StatsController.getDashboardStats);

// Route protégée pour les superadmins (stats globales)
router.get("/superadmin", authMiddleware("SUPERADMIN"), StatsController.getSuperAdminStats);

export default router;

