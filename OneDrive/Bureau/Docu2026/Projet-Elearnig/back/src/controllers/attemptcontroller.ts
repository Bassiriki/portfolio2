import { Request, Response } from "express";
import * as attemptService from "../service/attemptServices";

export const createAttempt = async (req: Request, res: Response) => {
  try {
    const quizId = req.params.quizId;
    const user = (req as any).user;

    const attempt = await attemptService.createAttempt({
      ...req.body,
      quizId,
      userId: user.id
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error("❌ Erreur createAttempt:", error);
    res.status(500).json({ error: (error as Error).message });
  }
};
export const getAttemptsByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const requestingUser = (req as any).user;

    // Security check: only allow if admin, or if requesting own attempts
    if (requestingUser.role !== "SUPERADMIN" && requestingUser.role !== "ADMIN" && requestingUser.role !== "GESTIONNAIRE" && requestingUser.id !== userId) {
      return res.status(403).json({ error: "Accès refusé aux tentatives d'un autre utilisateur" });
    }

    const attempts = await attemptService.getAttemptsByUser(userId);
    res.json(attempts);
  } catch (error) {
    console.error("❌ Erreur getAttemptsByUser:", error);
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getAllAttempts = async (req: Request, res: Response) => {
  try {
    const attempts = await attemptService.getAllAttempts();
    res.json(attempts);
  } catch (error) {
    console.error("❌ Erreur getAllAttempts:", error);
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getAttemptById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const attempt = await attemptService.getAttemptById(id);
    if (!attempt) {
      return res.status(404).json({ error: "Attempt not found" });
    }

    const requestingUser = (req as any).user;
    const isAdmin = requestingUser && ["SUPERADMIN", "ADMIN", "GESTIONNAIRE"].includes(requestingUser.role);

    // Sécurité : Si ce n'est pas un admin et que le quiz n'est pas réussi,
    // on masque les bonnes réponses pour éviter la triche lors d'une future tentative
    if (!isAdmin && attempt.userId === requestingUser.id && !attempt.passed) {
      if (attempt.quiz && (attempt.quiz as any).questions) {
        (attempt.quiz as any).questions = (attempt.quiz as any).questions.map((q: any) => ({
          ...q,
          choices: q.choices.map((c: any) => {
            const { isCorrect, ...rest } = c;
            return rest;
          })
        }));
      }
    }

    res.json(attempt);
  } catch (error) {
    console.error("❌ Erreur getAttemptById:", error);
    res.status(500).json({ error: (error as Error).message });
  }
};

export const gradeAttempt = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { grades } = req.body;

    if (!grades || !Array.isArray(grades)) {
      return res.status(400).json({ error: "Grades array is required" });
    }

    const attempt = await attemptService.gradeAttempt(id, grades);
    res.json(attempt);
  } catch (error) {
    console.error("❌ Erreur gradeAttempt:", error);
    res.status(500).json({ error: (error as Error).message });
  }
};

