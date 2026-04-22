import { Router } from "express";
import { CompletionController } from "../controllers/completionController";

const router = Router();

// Completion tracking routes
router.post("/contents/:contentId/complete", CompletionController.markContentComplete);
router.post("/contents/:contentId/incomplete", CompletionController.markContentIncomplete);
router.get("/courses/:coursId/progress", CompletionController.getUserProgress);
router.get("/courses/:coursId/quiz-status", CompletionController.getQuizStatus);
router.post("/courses/:coursId/quiz-complete", CompletionController.markQuizCompleted);

export default router;
