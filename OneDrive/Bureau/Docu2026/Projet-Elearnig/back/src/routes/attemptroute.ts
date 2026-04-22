import { Router } from "express";
import * as attemptController from "../controllers/attemptcontroller";
import { verifyToken } from "../middleware/auth";

const router = Router({ mergeParams: true });

// ✅ Créer une tentative pour un quiz (soumission du quiz)
router.post("/:quizId/attempt", verifyToken, attemptController.createAttempt);

// ✅ Récupérer toutes les tentatives d’un utilisateur
router.get("/user/:userId/attempts", verifyToken, attemptController.getAttemptsByUser);

// ✅ Récupérer toutes les tentatives (Admin)
router.get("/attempts/all", verifyToken, attemptController.getAllAttempts);

// ✅ Récupérer une tentative par ID (pour correction)
router.get("/attempts/:id", verifyToken, attemptController.getAttemptById);

// ✅ Noter une tentative (pour les dissertations)
router.post("/attempts/:id/grade", verifyToken, attemptController.gradeAttempt);

export default router;
