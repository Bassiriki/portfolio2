import { Request, Response } from "express";
import prisma from "../config/client";

export class CertificateController {
    /**
     * Récupérer tous les certificats d'un participant
     * GET /api/certificates/user/:userId
     */
    async getUserCertificates(req: Request, res: Response) {
        try {
            const { userId } = req.params;

            // Récupérer tous les quiz réussis par l'utilisateur
            const quizResults = await prisma.attempt.findMany({
                where: {
                    userId: userId,
                    passed: true, // Seulement les quiz réussis
                },
                include: {
                    quiz: {
                        include: {
                            organization: {
                                select: {
                                    name: true,
                                },
                            },
                            cours: {
                                select: {
                                    id: true,
                                    titre: true,
                                    description: true,
                                    image: true,
                                },
                            },
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            firstname: true,
                            lastname: true,
                            email: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            });

            // Formater les données pour le frontend
            const certificates = quizResults.map((result) => ({
                id: result.id,
                quizId: result.quizId,
                quizTitle: result.quiz.title,
                organizationName: result.quiz.organization?.name || "Holicorp",
                coursId: result.quiz.cours?.id,
                coursTitle: result.quiz.cours?.titre,
                coursImage: result.quiz.cours?.image,
                score: result.score,
                totalQuestions: result.total,
                percentage: Math.round((result.score / result.total) * 100),
                completedAt: result.createdAt,
                user: {
                    firstname: result.user?.firstname,
                    lastname: result.user?.lastname,
                    email: result.user?.email,
                },
            }));

            res.status(200).json({
                certificates,
                count: certificates.length,
            });
        } catch (error: any) {
            console.error("Erreur lors de la récupération des certificats:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la récupération des certificats",
            });
        }
    }

    /**
     * Récupérer tous les certificats d'une organisation (pour Admin)
     * GET /api/certificates/organization/all
     */
    async getOrganizationCertificates(req: Request, res: Response) {
        try {
            const user = (req as any).user;
            const organizationId = user.organizationId;

            if (!organizationId) {
                return res.status(400).json({ error: "Organisation non trouvée" });
            }

            // Récupérer tous les quiz réussis de l'organisation
            const certificates = await prisma.attempt.findMany({
                where: {
                    passed: true,
                    user: {
                        organizationId: organizationId
                    }
                },
                include: {
                    quiz: {
                        select: {
                            id: true,
                            title: true,
                            cours: {
                                select: {
                                    id: true,
                                    titre: true,
                                    image: true,
                                }
                            }
                        }
                    },
                    user: {
                        select: {
                            id: true,
                            firstname: true,
                            lastname: true,
                            email: true,
                        }
                    }
                },
                orderBy: {
                    createdAt: "desc"
                }
            });

            // Formater les données (filtrer ceux sans utilisateur)
            const formattedCertificates = certificates
                .filter(cert => cert.user !== null)
                .map(cert => ({
                    id: cert.id,
                    quizId: cert.quizId,
                    quizTitle: cert.quiz.title,
                    coursId: cert.quiz.cours?.id,
                    coursTitle: cert.quiz.cours?.titre,
                    coursImage: cert.quiz.cours?.image,
                    score: cert.score,
                    totalQuestions: cert.total,
                    percentage: Math.round((cert.score / cert.total) * 100),
                    completedAt: cert.createdAt,
                    user: cert.user!
                }));

            // Calculer les statistiques
            const totalCertificates = formattedCertificates.length;
            const averageScore = totalCertificates > 0
                ? Math.round(formattedCertificates.reduce((acc, cert) => acc + cert.percentage, 0) / totalCertificates)
                : 0;

            // Certificats par utilisateur
            const certificatesByUser = formattedCertificates.reduce((acc: any, cert) => {
                const userId = cert.user.id;
                if (!acc[userId]) {
                    acc[userId] = {
                        user: cert.user,
                        count: 0
                    };
                }
                acc[userId].count++;
                return acc;
            }, {});

            const topUsers = Object.values(certificatesByUser)
                .sort((a: any, b: any) => b.count - a.count)
                .slice(0, 5);

            res.status(200).json({
                certificates: formattedCertificates,
                stats: {
                    totalCertificates,
                    averageScore,
                    topUsers
                }
            });

        } catch (error: any) {
            console.error("Erreur lors de la récupération des certificats:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la récupération des certificats"
            });
        }
    }

    /**
     * Récupérer un certificat spécifique
     * GET /api/certificates/:id
     */
    async getCertificateById(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const quizResult = await prisma.attempt.findUnique({
                where: { id },
                include: {
                    quiz: {
                        include: {
                            cours: true,
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            firstname: true,
                            lastname: true,
                            email: true,
                        },
                    },
                },
            });

            if (!quizResult) {
                return res.status(404).json({
                    error: "Certificat non trouvé",
                });
            }

            if (!quizResult.passed) {
                return res.status(403).json({
                    error: "Ce quiz n'a pas été réussi, aucun certificat disponible",
                });
            }

            res.status(200).json({
                certificate: {
                    id: quizResult.id,
                    quizTitle: quizResult.quiz.title,
                    coursTitle: quizResult.quiz.cours?.titre,
                    score: quizResult.score,
                    totalQuestions: quizResult.total,
                    percentage: Math.round((quizResult.score / quizResult.total) * 100),
                    completedAt: quizResult.createdAt,
                    user: quizResult.user,
                },
            });
        } catch (error: any) {
            console.error("Erreur lors de la récupération du certificat:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la récupération du certificat",
            });
        }
    }
}

export default new CertificateController();
