import { Request, Response } from "express";
import * as joiService from "../service/joiService";
import * as quizService from "../service/quizServices";

// ✅ Créer un quiz
export const createQuiz = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const organizationId = user?.organizationId;

    const quiz = await quizService.createQuiz(req.body, organizationId);
    return res.status(201).json(quiz);
  } catch (error) {
    console.error("Erreur lors de la création du quiz:", error);
    return res.status(500).json({ error: (error as Error).message });
  }
};

// ✅ Récupérer tous les quiz
export const getAllQuizzes = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const organizationId = user?.organizationId;

    const quizzes = await quizService.getAllQuizzes(organizationId);
    return res.status(200).json(quizzes);
  } catch (error) {
    console.error("Erreur lors de la récupération des quiz:", error);
    return res.status(500).json({ error: (error as Error).message });
  }
};

// ✅ Récupérer un quiz par ID
export const getQuizById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      return res.status(400).json({ error: "ID de quiz invalide" });
    }

    // Check if this quiz is part of a JOI and if it's accessible
    const accessCheck = await joiService.checkJOIAccessByQuizId(id);

    // Bypass check for admins
    const user = (req as any).user;
    const isAdmin = user && ["SUPERADMIN", "ADMIN", "GESTIONNAIRE"].includes(user.role);

    if (!accessCheck.accessible && !isAdmin) {
      let message = "";
      if (accessCheck.status === joiService.JOIStatus.NOT_STARTED) {
        message = `Ce JOI n'a pas encore commencé. Il sera accessible à partir du ${new Date(accessCheck.startDate!).toLocaleDateString('fr-FR')}.`;
      } else if (accessCheck.status === joiService.JOIStatus.EXPIRED) {
        message = `Ce JOI est terminé. Il s'est terminé le ${new Date(accessCheck.endDate!).toLocaleDateString('fr-FR')}.`;
      }
      return res.status(403).json({
        error: "Accès non autorisé",
        message,
        status: accessCheck.status
      });
    }

    const quiz = await quizService.getQuizById(id);

    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    // Si l'utilisateur n'est pas admin, on retire les bonnes réponses pour éviter la triche via l'API
    if (!isAdmin) {
      (quiz as any).questions = quiz.questions.map((q: any) => ({
        ...q,
        choices: q.choices.map((c: any) => {
          const { isCorrect, ...rest } = c;
          return rest;
        })
      }));
    }

    return res.status(200).json(quiz);
  } catch (error) {
    console.error("Erreur lors de la récupération du quiz:", error);
    return res.status(500).json({ error: (error as Error).message });
  }
};
// ✅ Mettre à jour un quiz
export const updateQuiz = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const quiz = await quizService.updateQuiz(id, req.body);
    return res.status(200).json(quiz);
  } catch (error) {
    console.error("Erreur lors de la mise à jour du quiz:", error);
    return res.status(500).json({ error: (error as Error).message });
  }
};
