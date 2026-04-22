import prisma from "../config/client";

// Helper function to check JOI status based on dates
export enum JOIStatus {
    NOT_STARTED = "NOT_STARTED",
    ACTIVE = "ACTIVE",
    EXPIRED = "EXPIRED"
}

export const getJOIStatus = (startDate: Date | null, endDate: Date | null): JOIStatus => {
    const now = new Date();

    if (!startDate || !endDate) {
        return JOIStatus.ACTIVE; // If no dates, consider it always active
    }

    if (now < startDate) {
        return JOIStatus.NOT_STARTED;
    }

    if (now > endDate) {
        return JOIStatus.EXPIRED;
    }

    return JOIStatus.ACTIVE;
};

export const isJOIAccessible = (startDate: Date | null, endDate: Date | null): boolean => {
    return getJOIStatus(startDate, endDate) === JOIStatus.ACTIVE;
};

export const createJOI = async (data: any, organizationId?: string) => {
    try {
        console.log(" Creating JOI with data:", JSON.stringify(data, null, 2));

        // Create JOI and the associated Quiz
        const result = await prisma.joi.create({
            data: {
                titre: data.titre,
                description: data.description || null,
                image: data.image || null,
                startDate: data.startDate ? new Date(data.startDate) : null,
                endDate: data.endDate ? new Date(data.endDate) : null,
                isPublic: data.isPublic ?? false,
                organizationId: organizationId || null,
                quiz: {
                    create: {
                        title: data.quiz.title,
                        description: data.quiz.description || null,
                        duration: data.quiz.duration || 0,
                        organizationId: organizationId || null,
                        questions: {
                            create: data.quiz.questions.map((q: any) => ({
                                text: q.text,
                                type: q.type || "QCM",
                                duration: q.duration || 60,
                                choices: {
                                    create: q.choices?.map((c: any) => ({
                                        text: c.text,
                                        isCorrect: c.isCorrect
                                    })) || []
                                }
                            }))
                        }
                    }
                }
            },
            include: {
                quiz: {
                    include: {
                        questions: {
                            include: { choices: true }
                        }
                    }
                }
            }
        });

        console.log("✅ JOI created successfully:", result.id);

        // Notify organization participants
        if (organizationId) {
            await prisma.notification.create({
                data: {
                    titre: "Nouveau JOI Disponible 🏆",
                    message: `Un nouveau jeu a été publié : "${data.titre}". Participez dès maintenant !`,
                    type: "JOI",
                    publishedBy: "Organisation",
                    isActive: true,
                    unread: true,
                    organizationId: organizationId,
                    userId: null, // Target all users in organization
                    salleId: null
                }
            });
            console.log("🔔 Notification dispatched to organization members.");
        }

        return result;
    } catch (error: any) {
        console.error("❌ Error creating JOI:", error);
        if (error.code) console.error("Prisma Error Code:", error.code);
        if (error.meta) console.error("Prisma Error Meta:", error.meta);
        throw error;
    }
};

export const updateJOI = async (id: string, data: any) => {
    try {
        console.log(" Updating JOI with data:", JSON.stringify(data, null, 2));

        // 1. Mise à jour des infos de base du JOI
        const updatedJOI = await prisma.joi.update({
            where: { id },
            data: {
                titre: data.titre,
                description: data.description || null,
                image: data.image || undefined, // On garde l'ancienne si non fournie
                startDate: data.startDate ? new Date(data.startDate) : null,
                endDate: data.endDate ? new Date(data.endDate) : null,
                isPublic: data.isPublic,
            },
            include: { quiz: true }
        });

        // 2. Mise à jour du Quiz associé si fourni
        const joiWithQuiz = updatedJOI as any;
        if (data.quiz && joiWithQuiz.quiz) {
            // Pour simplifier, on supprime les anciennes questions et on recrée
            // Ou on fait une mise à jour plus fine. Ici on va supprimer/recréer pour le MVP

            // Delete old questions
            await prisma.question.deleteMany({
                where: { quizId: joiWithQuiz.quiz.id }
            });

            // Update quiz title and recreate questions
            await prisma.quiz.update({
                where: { id: joiWithQuiz.quiz.id },
                data: {
                    title: data.quiz.title,
                    duration: data.quiz.duration || 0,
                    questions: {
                        create: data.quiz.questions.map((q: any) => ({
                            text: q.text,
                            type: q.type || "QCM",
                            duration: q.duration || 60,
                            choices: {
                                create: q.choices?.map((c: any) => ({
                                    text: c.text,
                                    isCorrect: c.isCorrect
                                })) || []
                            }
                        }))
                    }
                }
            });
        }

        return getJOIById(id);
    } catch (error) {
        console.error("❌ Error updating JOI:", error);
        throw error;
    }
};

export const getAllJOI = async (organizationId?: string) => {
    const where = organizationId
        ? { OR: [{ organizationId }, { organizationId: null }] }
        : {};

    const jois = await prisma.joi.findMany({
        where,
        include: { quiz: true },
        orderBy: { createdAt: 'desc' }
    });

    // Add status to each JOI
    return jois.map(joi => ({
        ...joi,
        status: getJOIStatus(joi.startDate, joi.endDate)
    }));
};

export const getJOIById = async (id: string) => {
    return prisma.joi.findUnique({
        where: { id },
        include: {
            quiz: {
                include: {
                    questions: {
                        include: { choices: true }
                    }
                }
            }
        }
    });
};

// Check if a JOI is accessible by its quiz ID
export const checkJOIAccessByQuizId = async (quizId: string) => {
    const joi = await prisma.joi.findFirst({
        where: {
            quiz: {
                id: quizId
            }
        },
        select: {
            id: true,
            titre: true,
            startDate: true,
            endDate: true
        }
    });

    if (!joi) {
        return { accessible: true, status: JOIStatus.ACTIVE }; // Not a JOI quiz, allow access
    }

    const status = getJOIStatus(joi.startDate, joi.endDate);
    const accessible = status === JOIStatus.ACTIVE;

    return {
        accessible,
        status,
        joiTitle: joi.titre,
        startDate: joi.startDate,
        endDate: joi.endDate
    };
};

export const deleteJOI = async (id: string) => {
    // 1. Find the JOI and its associated quiz
    const joi = await prisma.joi.findUnique({
        where: { id },
        include: { quiz: true }
    });

    if (!joi) {
        throw new Error("JOI non trouvé");
    }

    // 2. If a quiz is linked, we must clean it up first
    if (joi.quiz) {
        const quizId = joi.quiz.id;

        // A. Delete all attempts associated with this quiz
        // Note: Attempts might have answers (AttemptAnswer), so we might need to delete them too if not cascaded.
        // Prisma usually handles cascading deletion of AttemptAnswer if Attempt is deleted, but let's be safe.
        // Looking at schema: AttemptAnswer has relation to Attempt. 
        // If Attempt doesn't cascade answers (it usually does by default or if configured), we might need to be explicit.
        // Assuming standard prisma behavior or that AttemptAnswer cascades on Attempt delete.

        // However, we MUST delete attempts because Quiz -> Attempt is likely restricted.
        // A. Delete all answers (AttemptAnswer) associated with attempts of this quiz
        const attemptsToDelete = await prisma.attempt.findMany({
            where: { quizId: quizId },
            select: { id: true }
        });

        const attemptIds = attemptsToDelete.map(a => a.id);

        if (attemptIds.length > 0) {
            await prisma.attemptAnswer.deleteMany({
                where: { attemptId: { in: attemptIds } }
            });

            // Now delete the attempts
            await prisma.attempt.deleteMany({
                where: { id: { in: attemptIds } }
            });
        }

        // B. Delete the quiz itself (this should cascade questions/choices if configured, or we do it manually)
        // Questions and Choices usually cascade from Quiz deletion in standard setups or if we do it here.
        // The previous code relied on quiz delete cascading questions. Let's keep that assumption but ensure attempts are gone.

        // Also manually clean questions if needed (just to be robust)
        await prisma.choice.deleteMany({
            where: { question: { quizId: quizId } }
        });
        await prisma.question.deleteMany({
            where: { quizId: quizId }
        });

        await prisma.quiz.delete({
            where: { id: quizId }
        });
    }

    // 3. Finally delete the JOI
    return prisma.joi.delete({
        where: { id }
    });
};

export const getPublicJOIs = async () => {
    const jois = await prisma.joi.findMany({
        where: {
            isPublic: true
        },
        include: {
            quiz: true,
            organization: {
                select: {
                    name: true,
                    logo: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    return jois.map(joi => ({
        ...joi,
        status: getJOIStatus(joi.startDate, joi.endDate)
    }));
};
