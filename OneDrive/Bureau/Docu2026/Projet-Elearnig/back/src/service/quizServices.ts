import prisma from "../config/client";
import { QuizInput } from "../type/quiz";

// ✅ Créer un nouveau quiz (avec questions et choix)
export const createQuiz = async (data: QuizInput, organizationId?: string) => {
  try {
    const quiz = await (prisma.quiz as any).create({
      data: {
        title: data.title,
        description: data.description,
        duration: data.duration || 0,
        organizationId,
        ...(data.coursId && { coursId: data.coursId }),
        questions: {
          create: data.questions.map((q) => ({
            text: q.text,
            type: q.type || "QCM",
            duration: q.duration || 60,
            choices: {
              create: q.choices.map((c) => ({
                text: c.text,
                isCorrect: c.isCorrect,
              })),
            },
          })),
        },
      },
      include: {
        questions: {
          include: {
            choices: true,
          },
        },
      },
    });

    return quiz;
  } catch (error) {
    console.error("❌ Erreur lors de la création du quiz :", error);
    throw new Error("Impossible de créer le quiz.");
  }
};

// ✅ Récupérer tous les quiz (avec questions et choix)
export const getAllQuizzes = async (organizationId?: string) => {
  try {
    const where = organizationId ? { organizationId } : {};
    return await prisma.quiz.findMany({
      where,
      include: {
        questions: {
          include: {
            choices: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("❌ Erreur lors de la récupération des quiz :", error);
    throw new Error("Impossible de récupérer les quiz.");
  }
};

// ✅ Récupérer un quiz par ID
export const getQuizById = async (id: string) => {
  try {
    return await prisma.quiz.findUnique({
      where: { id },
      include: {
        organization: {
          select: {
            name: true,
          },
        },
        questions: {
          include: {
            choices: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("❌ Erreur lors de la récupération du quiz :", error);
    throw new Error("Impossible de récupérer ce quiz.");
  }
};
// ✅ Mettre à jour un quiz existant
export const updateQuiz = async (id: string, data: QuizInput) => {
  try {
    return await prisma.$transaction(async (tx) => {
      // 1. Récupérer les IDs des questions existantes pour ce quiz
      const existingQuestions = await tx.question.findMany({
        where: { quizId: id },
        select: { id: true },
      });

      const questionIds = existingQuestions.map((q) => q.id);

      // 2. Supprimer tous les choix liés à ces questions
      await tx.choice.deleteMany({
        where: { questionId: { in: questionIds } },
      });

      // 3. Supprimer les questions
      await tx.question.deleteMany({
        where: { quizId: id },
      });

      // 4. Mettre à jour le quiz et recréer les questions et choix
      const quiz = await (tx.quiz as any).update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          duration: data.duration || 0,
          questions: {
            create: data.questions.map((q) => ({
              text: q.text,
              type: q.type || "QCM",
              duration: q.duration || 60,
              choices: {
                create: q.choices.map((c) => ({
                  text: c.text,
                  isCorrect: c.isCorrect,
                })),
              },
            })),
          },
        },
        include: {
          questions: {
            include: {
              choices: true,
            },
          },
        },
      });

      return quiz;
    });
  } catch (error) {
    console.error("❌ Erreur lors de la mise à jour du quiz :", error);
    throw new Error("Impossible de mettre à jour le quiz.");
  }
};
