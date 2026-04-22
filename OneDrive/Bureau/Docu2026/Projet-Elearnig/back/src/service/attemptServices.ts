import prisma from "../config/client";
import { AttemptInput } from "../type/quiz";

export const createAttempt = async (data: AttemptInput) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: data.quizId },
    include: { questions: { include: { choices: true } } },
  });

  if (!quiz) throw new Error("Quiz not found");

  // Si c'est une tentative abandonnée (quiz démarré mais pas terminé)
  if (data.abandoned) {
    const attempt = await prisma.attempt.create({
      data: {
        quizId: data.quizId,
        userId: data.userId!,
        score: 0,
        total: quiz.questions.length,
        passed: false,
        status: "COMPLETED", // Marqué comme complété mais avec score 0
        answers: {
          create: [] // Aucune réponse
        },
      },
      include: { answers: true },
    });

    return attempt;
  }

  // Logique normale pour une tentative complète
  let score = 0;
  const total = quiz.questions.length;
  let hasDissertation = false;

  data.answers.forEach((a) => {
    const question = quiz.questions.find((q) => q.id === a.questionId);
    if (question?.type === "DISSERTATION") {
      hasDissertation = true;
      return;
    }
    const choice = question?.choices.find((c) => c.id === a.choiceId);
    if (choice?.isCorrect) score++;
  });

  // Si QCM uniquement, on calcule le 'passed' normalement
  // Si Dissertation, on attend la validation manuelle pour marquer 'passed'
  const status = hasDissertation ? "PENDING" : "COMPLETED";
  const passed = !hasDissertation && score >= total * 0.8;

  const attempt = await prisma.attempt.create({
    data: {
      quizId: data.quizId,
      userId: data.userId!,
      score,
      total,
      passed,
      status,
      answers: {
        create: data.answers.map((a) => ({
          questionId: a.questionId,
          choiceId: a.choiceId || null,
          textResponse: a.textResponse || null,
        })),
      },
    },
    include: { answers: true },
  });

  return attempt;
};

export const getAttemptsByUser = async (userId: string) => {
  return prisma.attempt.findMany({
    where: { userId },
    include: { quiz: true },
    orderBy: { createdAt: 'desc' } // Important: Latest first
  });
};

export const getAttemptById = async (id: string) => {
  return prisma.attempt.findUnique({
    where: { id },
    include: {
      quiz: { include: { questions: { include: { choices: true } } } },
      user: true,
      answers: true
    }
  });
};

export const getAllAttempts = async () => {
  return prisma.attempt.findMany({
    include: {
      quiz: true,
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          firstname: true,
          lastname: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
};

export const gradeAttempt = async (attemptId: string, grades: { questionId: string, score: number }[]) => {
  const attempt = await prisma.attempt.findUnique({
    where: { id: attemptId },
    include: {
      answers: true,
      quiz: {
        include: {
          questions: {
            include: { choices: true } // Need choices to verify QCM correctness
          }
        }
      },
      user: true
    }
  });

  if (!attempt) throw new Error("Attempt not found");

  // Mettre à jour les scores manuels des réponses
  for (const grade of grades) {
    const answer = attempt.answers.find(a => a.questionId === grade.questionId);
    if (answer) {
      await prisma.attemptAnswer.update({
        where: { id: answer.id },
        data: { manualScore: grade.score }
      });
    }
  }

  // Recalculer le score total
  const updatedAnswers = await prisma.attemptAnswer.findMany({
    where: { attemptId }
  });

  let autoScore = 0;
  let manualScoreTotal = 0;

  for (const q of attempt.quiz.questions) {
    const ans = updatedAnswers.find(a => a.questionId === q.id);
    if (q.type === "QCM") {
      const choice = (q as any).choices?.find((c: any) => c.id === ans?.choiceId);
      if (choice?.isCorrect) autoScore++;
    } else {
      manualScoreTotal += (ans?.manualScore || 0);
    }
  }

  // Le score final est la somme des points (ici on considère 1 pt par question pour simplifier, 
  // ou on peut adapter si manualScore est sur une autre échelle)
  // Pour l'instant, on va juste ajouter manualScoreTotal (si manualScore est 0 ou 1)
  const finalScore = autoScore + manualScoreTotal;
  const passed = finalScore >= attempt.total * 0.8;

  // Mettre à jour la tentative
  const updatedAttempt = await prisma.attempt.update({
    where: { id: attemptId },
    data: {
      score: finalScore,
      passed: passed,
      status: "COMPLETED"
    }
  });

  // Créer une notification pour le participant
  if (attempt.userId) {
    await prisma.notification.create({
      data: {
        userId: attempt.userId,
        titre: passed ? "🎉 Quiz Validé !" : "Quiz Corrigé",
        message: passed
          ? `Félicitations ! Votre quiz "${attempt.quiz.title}" a été corrigé et validé. Score final : ${finalScore}/${attempt.total}. Votre certificat est disponible.`
          : `Votre quiz "${attempt.quiz.title}" a été corrigé. Score final : ${finalScore}/${attempt.total}. Vous n'avez pas atteint le seuil de 80% requis.`,
        type: passed ? "SUCCESS" : "INFO",
        publishedBy: "SYSTEM",
        unread: true
      }
    });
  }

  return updatedAttempt;
};
