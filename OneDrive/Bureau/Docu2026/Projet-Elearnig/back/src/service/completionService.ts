import prisma from "../config/client";

export class CompletionService {
    /**
     * Mark a content as completed for a user
     */
    static async markContentComplete(userId: string, contentId: string) {
        // 1. Mark the specific content as complete
        await this.upsertCompletion(userId, contentId, true);

        // 2. Find children and mark them complete recursively
        const children = await prisma.courseContent.findMany({
            where: { parentId: contentId },
            select: { id: true }
        });

        for (const child of children) {
            await this.markContentComplete(userId, child.id);
        }

        return { completed: true };
    }

    private static async upsertCompletion(userId: string, contentId: string, status: boolean) {
        const existing = await prisma.contentCompletion.findUnique({
            where: {
                userId_contentId: { userId, contentId }
            }
        });

        if (existing) {
            return prisma.contentCompletion.update({
                where: { id: existing.id },
                data: { completed: status, completedAt: status ? new Date() : null }
            });
        } else {
            return prisma.contentCompletion.create({
                data: {
                    userId,
                    contentId,
                    completed: status,
                    completedAt: status ? new Date() : null
                }
            });
        }
    }

    /**
     * Mark a content as incomplete
     */
    static async markContentIncomplete(userId: string, contentId: string) {
        const existing = await prisma.contentCompletion.findUnique({
            where: {
                userId_contentId: {
                    userId,
                    contentId,
                },
            },
        });

        if (existing) {
            return prisma.contentCompletion.update({
                where: { id: existing.id },
                data: {
                    completed: false,
                    completedAt: null,
                },
            });
        }

        return null;
    }

    /**
     * Get user's completion status for a specific content
     */
    static async getContentCompletion(userId: string, contentId: string) {
        return prisma.contentCompletion.findUnique({
            where: {
                userId_contentId: {
                    userId,
                    contentId,
                },
            },
        });
    }

    /**
     * Get all completions for a user in a course
     */
    static async getUserCourseCompletions(userId: string, coursId: string) {
        const contents = await prisma.courseContent.findMany({
            where: { coursId },
            include: {
                completions: {
                    where: { userId },
                },
                children: {
                    include: {
                        completions: {
                            where: { userId },
                        },
                    },
                },
            },
        });

        return contents;
    }

    /**
     * Calculate completion percentage for a user in a course
     */
    static async getCompletionPercentage(userId: string, coursId: string): Promise<number> {
        // Get all content IDs for this course
        const allContentIds = await this.getAllCourseContentIds(coursId);

        if (allContentIds.length === 0) {
            return 0;
        }

        // Get completed content count
        const completedCount = await prisma.contentCompletion.count({
            where: {
                userId,
                contentId: { in: allContentIds },
                completed: true,
            },
        });

        const percentage = Math.round((completedCount / allContentIds.length) * 100);
        return percentage;
    }

    /**
     * Check if all contents are completed for a course
     */
    static async checkAllContentsCompleted(userId: string, coursId: string): Promise<boolean> {
        const percentage = await this.getCompletionPercentage(userId, coursId);
        return percentage === 100;
    }

    /**
     * Update UserCours completion tracking
     */
    static async updateUserCoursProgress(userId: string, coursId: string) {
        const percentage = await this.getCompletionPercentage(userId, coursId);
        const allCompleted = percentage === 100;

        await prisma.userCours.updateMany({
            where: {
                userId,
                coursId,
            },
            data: {
                completionPercentage: percentage,
                allContentsCompleted: allCompleted,
            },
        });

        return { percentage, allCompleted };
    }

    /**
     * Check if quiz is unlocked for a user (all contents completed)
     */
    static async isQuizUnlocked(userId: string, coursId: string): Promise<boolean> {
        return this.checkAllContentsCompleted(userId, coursId);
    }

    /**
     * Mark quiz as completed
     */
    static async markQuizCompleted(userId: string, coursId: string) {
        await prisma.userCours.updateMany({
            where: {
                userId,
                coursId,
            },
            data: {
                quizCompleted: true,
                status: 'COMPLETE',
                completedAt: new Date(),
            },
        });
    }

    /**
     * Get detailed progress for a user in a course
     */
    static async getDetailedProgress(userId: string, coursId: string) {
        const contents = await prisma.courseContent.findMany({
            where: { coursId, parentId: null }, // Only top-level contents
            include: {
                completions: {
                    where: { userId },
                },
                children: {
                    include: {
                        completions: {
                            where: { userId },
                        },
                        children: {
                            include: {
                                completions: {
                                    where: { userId },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { order: 'asc' },
        });

        const percentage = await this.getCompletionPercentage(userId, coursId);
        const quizUnlocked = await this.isQuizUnlocked(userId, coursId);

        const userCours = await prisma.userCours.findFirst({
            where: { userId, coursId },
        });

        return {
            contents,
            completionPercentage: percentage,
            quizUnlocked,
            quizCompleted: userCours?.quizCompleted ?? false,
            courseCompleted: userCours?.status === 'COMPLETE',
        };
    }

    /**
     * Helper: Get all content IDs for a course (including nested)
     */
    private static async getAllCourseContentIds(coursId: string): Promise<string[]> {
        const contents = await prisma.courseContent.findMany({
            where: { coursId },
            select: { id: true },
        });

        return contents.map(c => c.id);
    }
}
