import { Request, Response } from "express";
import { CompletionService } from "../service/completionService";

export class CompletionController {
    /**
     * Mark a content as completed
     * POST /api/contents/:contentId/complete
     */
    static async markContentComplete(req: Request, res: Response) {
        try {
            const { contentId } = req.params;
            const userId = req.body.userId || (req as any).user?.id;

            if (!userId) {
                return res.status(401).json({ message: "User not authenticated" });
            }

            const completion = await CompletionService.markContentComplete(userId, contentId);

            // Also update the overall course progress
            const content = await prisma.courseContent.findUnique({
                where: { id: contentId },
                include: { cours: true },
            });

            if (content) {
                const progress = await CompletionService.updateUserCoursProgress(
                    userId,
                    content.coursId
                );

                res.json({ completion, progress });
            } else {
                res.json({ completion });
            }
        } catch (error: any) {
            console.error("Error marking content complete:", error);
            res.status(500).json({ message: "Error marking content complete", error: error.message });
        }
    }

    /**
     * Mark a content as incomplete
     * POST /api/contents/:contentId/incomplete
     */
    static async markContentIncomplete(req: Request, res: Response) {
        try {
            const { contentId } = req.params;
            const userId = req.body.userId || (req as any).user?.id;

            if (!userId) {
                return res.status(401).json({ message: "User not authenticated" });
            }

            const completion = await CompletionService.markContentIncomplete(userId, contentId);

            // Update the overall course progress
            const content = await prisma.courseContent.findUnique({
                where: { id: contentId },
                include: { cours: true },
            });

            if (content) {
                const progress = await CompletionService.updateUserCoursProgress(
                    userId,
                    content.coursId
                );

                res.json({ completion, progress });
            } else {
                res.json({ completion });
            }
        } catch (error: any) {
            console.error("Error marking content incomplete:", error);
            res.status(500).json({ message: "Error marking content incomplete", error: error.message });
        }
    }

    /**
     * Get user's progress for a course
     * GET /api/courses/:coursId/progress
     */
    static async getUserProgress(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const userId = req.query.userId as string || (req as any).user?.id;

            if (!userId) {
                return res.status(401).json({ message: "User not authenticated" });
            }

            const progress = await CompletionService.getDetailedProgress(userId, coursId);
            res.json(progress);
        } catch (error: any) {
            console.error("Error fetching progress:", error);
            res.status(500).json({ message: "Error fetching progress", error: error.message });
        }
    }

    /**
     * Check if quiz is unlocked for a user
     * GET /api/courses/:coursId/quiz-status
     */
    static async getQuizStatus(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const userId = req.query.userId as string || (req as any).user?.id;

            if (!userId) {
                return res.status(401).json({ message: "User not authenticated" });
            }

            const isUnlocked = await CompletionService.isQuizUnlocked(userId, coursId);
            const percentage = await CompletionService.getCompletionPercentage(userId, coursId);

            res.json({
                quizUnlocked: isUnlocked,
                completionPercentage: percentage,
            });
        } catch (error: any) {
            console.error("Error checking quiz status:", error);
            res.status(500).json({ message: "Error checking quiz status", error: error.message });
        }
    }

    /**
     * Mark quiz as completed
     * POST /api/courses/:coursId/quiz-complete
     */
    static async markQuizCompleted(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const userId = req.body.userId || (req as any).user?.id;

            if (!userId) {
                return res.status(401).json({ message: "User not authenticated" });
            }

            await CompletionService.markQuizCompleted(userId, coursId);
            res.json({ message: "Quiz marked as completed, course completed!" });
        } catch (error: any) {
            console.error("Error marking quiz complete:", error);
            res.status(500).json({ message: "Error marking quiz complete", error: error.message });
        }
    }
}

// Import prisma for the controller
import prisma from "../config/client";

