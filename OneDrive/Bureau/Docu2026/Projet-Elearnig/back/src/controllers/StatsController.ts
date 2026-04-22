import { Request, Response } from "express";
import prisma from "../config/client";

export class StatsController {
    // Global stats for SuperAdmin (no organization filter)
    static async getSuperAdminStats(req: Request, res: Response) {
        try {
            // 1. Total organizations
            const totalOrganizations = await prisma.organization.count();

            // 2. Total users across all organizations
            const totalUsers = await prisma.user.count();

            // 3. Total courses across all organizations
            const totalCourses = await prisma.cours.count();

            // 4. Total quizzes across all organizations
            const totalQuizzes = await prisma.quiz.count();

            // 5. Total certificates (passed quiz attempts)
            const totalCertificates = await prisma.attempt.count({
                where: { passed: true }
            });

            // 6. Total partners
            const totalPartners = await prisma.partner.count();

            // 7. Total salles
            const totalSalles = await prisma.salle.count();

            // 8. Recent activities (last 10 course assignments)
            const recentActivities = await prisma.userCours.findMany({
                take: 10,
                orderBy: { assignedAt: "desc" },
                include: {
                    user: {
                        select: { firstname: true, lastname: true }
                    },
                    cours: {
                        select: { titre: true }
                    }
                }
            });

            // 9. Users by role
            const usersByRole = await prisma.user.groupBy({
                by: ['role'],
                _count: { role: true }
            });

            // 10. Organizations with user count
            const organizationsWithStats = await prisma.organization.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    name: true,
                    isActive: true,
                    _count: {
                        select: { users: true, cours: true }
                    }
                }
            });

            res.json({
                totalOrganizations,
                totalUsers,
                totalCourses,
                totalQuizzes,
                totalCertificates,
                totalPartners,
                totalSalles,
                usersByRole,
                organizationsWithStats,
                recentActivities
            });

        } catch (error) {
            console.error("Erreur stats superadmin :", error);
            res.status(500).json({ message: "Erreur lors de la récupération des statistiques SuperAdmin" });
        }
    }

    static async getDashboardStats(req: Request, res: Response) {
        try {
            const user = (req as any).user;
            const organizationId = user.organizationId;

            if (!organizationId) {
                return res.status(400).json({ message: "Organisation non trouvée" });
            }

            // 1. Nombre total d'utilisateurs de l'organisation
            const totalUsers = await prisma.user.count({
                where: { organizationId }
            });

            // 2. Nombre total de cours de l'organisation
            const totalCourses = await prisma.cours.count({
                where: { organizationId }
            });

            // 3. Nombre total de quiz de l'organisation
            const totalQuizzes = await prisma.quiz.count({
                where: { organizationId }
            });

            // 4. Nombre de cours assignés (UserCours) pour les utilisateurs de l'organisation
            const totalAssignedCourses = await prisma.userCours.count({
                where: {
                    user: {
                        organizationId
                    }
                }
            });

            // 5. Nombre de cours terminés pour les utilisateurs de l'organisation
            const completedCourses = await prisma.userCours.count({
                where: {
                    status: "COMPLETE",
                    user: {
                        organizationId
                    }
                }
            });

            // 6. Taux de réussite aux quiz (basé sur les Attempts)
            const quizAttempts = await prisma.attempt.findMany({
                where: {
                    user: {
                        organizationId
                    }
                },
                select: {
                    passed: true,
                    score: true,
                    total: true
                }
            });

            const passedQuizzes = quizAttempts.filter(attempt => attempt.passed).length;
            const totalQuizAttempts = quizAttempts.length;
            const quizSuccessRate = totalQuizAttempts > 0
                ? Math.round((passedQuizzes / totalQuizAttempts) * 100)
                : 0;

            // 7. Nombre total de tentatives de quiz
            const totalAttempts = totalQuizAttempts;

            // 8. Utilisateurs actifs (ayant une activité dans les 7 derniers jours)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const activeUsers = await prisma.user.count({
                where: {
                    organizationId,
                    OR: [
                        {
                            userCours: {
                                some: {
                                    assignedAt: {
                                        gte: sevenDaysAgo
                                    }
                                }
                            }
                        },
                        {
                            attempts: {
                                some: {
                                    createdAt: {
                                        gte: sevenDaysAgo
                                    }
                                }
                            }
                        }
                    ]
                }
            });

            // 9. Progression par cours (top 5 cours les plus assignés)
            const courseProgress = await prisma.cours.findMany({
                where: { organizationId },
                select: {
                    id: true,
                    titre: true,
                    _count: {
                        select: {
                            userCours: true
                        }
                    },
                    userCours: {
                        where: {
                            status: "COMPLETE"
                        },
                        select: {
                            id: true
                        }
                    }
                },
                orderBy: {
                    userCours: {
                        _count: 'desc'
                    }
                },
                take: 5
            });

            const topCourses = courseProgress.map(course => ({
                titre: course.titre,
                totalAssigned: course._count.userCours,
                completed: course.userCours.length,
                completionRate: course._count.userCours > 0
                    ? Math.round((course.userCours.length / course._count.userCours) * 100)
                    : 0
            }));

            // 10. Nombre de salles de l'organisation
            const totalSalles = await prisma.salle.count({
                where: { organizationId }
            });

            // 11. Nombre total de certificats délivrés (Quiz réussis)
            const totalCertificates = await prisma.attempt.count({
                where: {
                    passed: true,
                    user: {
                        organizationId
                    }
                }
            });

            // 12. Activités récentes (10 dernières assignations de cours) de l'organisation
            const recentActivities = await prisma.userCours.findMany({
                where: {
                    user: {
                        organizationId
                    }
                },
                take: 10,
                orderBy: { assignedAt: "desc" },
                include: {
                    user: {
                        select: { firstname: true, lastname: true }
                    },
                    cours: {
                        select: { titre: true }
                    }
                }
            });

            res.json({
                totalUsers,
                totalCourses,
                totalQuizzes,
                totalAssignedCourses,
                completedCourses,
                totalAttempts,
                quizSuccessRate,
                activeUsers,
                totalSalles,
                totalCertificates,
                topCourses,
                recentActivities
            });

        } catch (error) {
            console.error("Erreur stats dashboard :", error);
            res.status(500).json({ message: "Erreur lors de la récupération des statistiques" });
        }
    }
}
