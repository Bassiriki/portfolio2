import { ContentType } from "@prisma/client";
import { Request, Response } from "express";
import { ContentService } from "../service/contentService";

export class ContentController {
    /**
     * Create a new content item in a course
     * POST /api/cours/:coursId/contents
     */
    static async createContent(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const { titre, description, type, content, videoUrl, articleUrl, order, parentId } = req.body;

            console.log(`[ContentController] Creating content for course ${coursId}:`, { titre, type, parentId });

            const newContent = await ContentService.createContent(coursId, {
                titre,
                description,
                type: type as ContentType,
                content,
                videoUrl,
                articleUrl,
                order: order ? Number(order) : 0,
                parentId: parentId || null,
            });

            res.status(201).json(newContent);
        } catch (error: any) {
            console.error("Erreur de creation de contenu:", error);
            res.status(500).json({
                message: "erreur de creation de contenu",
                error: error.message,
                name: error.name,
                code: error.code,
                meta: error.meta,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
    }

    /**
     * Get all contents for a course (hierarchical)
     * GET /api/cours/:coursId/contents
     */
    static async getContentsByCourse(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const contents = await ContentService.getContentsByCourse(coursId);
            res.json(contents);
        } catch (error: any) {
            console.error("Error fetching contents:", error);
            res.status(500).json({ message: "Error fetching contents", error: error.message });
        }
    }

    /**
     * Get a single content by ID
     * GET /api/contents/:contentId
     */
    static async getContentById(req: Request, res: Response) {
        try {
            const { contentId } = req.params;
            const content = await ContentService.getContentById(contentId);

            if (!content) {
                return res.status(404).json({ message: "Content not found" });
            }

            res.json(content);
        } catch (error: any) {
            console.error("Error fetching content:", error);
            res.status(500).json({ message: "Error fetching content", error: error.message });
        }
    }

    /**
     * Update a content item
     * PUT /api/contents/:contentId
     */
    static async updateContent(req: Request, res: Response) {
        try {
            const { contentId } = req.params;
            const { titre, description, type, content, videoUrl, articleUrl, order, parentId } = req.body;

            const updatedContent = await ContentService.updateContent(contentId, {
                titre,
                description,
                type: type as ContentType,
                content,
                videoUrl,
                articleUrl,
                order: order !== undefined ? Number(order) : undefined,
                parentId: parentId !== undefined ? (parentId || null) : undefined,
            });

            res.json(updatedContent);
        } catch (error: any) {
            console.error("Error updating content:", error);
            res.status(500).json({ message: "Error updating content", error: error.message });
        }
    }

    /**
     * Delete a content item
     * DELETE /api/contents/:contentId
     */
    static async deleteContent(req: Request, res: Response) {
        try {
            const { contentId } = req.params;
            await ContentService.deleteContent(contentId);
            res.json({ message: "Content deleted successfully" });
        } catch (error: any) {
            console.error("Error deleting content:", error);
            res.status(500).json({ message: "Error deleting content", error: error.message });
        }
    }

    /**
     * Reorder contents within a course
     * PUT /api/cours/:coursId/contents/reorder
     */
    static async reorderContents(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const { contentIds, parentId } = req.body; // Array of content IDs in new order

            if (!Array.isArray(contentIds)) {
                return res.status(400).json({ message: "contentIds must be an array" });
            }

            const contents = await ContentService.reorderContents(coursId, contentIds, parentId);
            res.json(contents);
        } catch (error: any) {
            console.error("Error reordering contents:", error);
            res.status(500).json({ message: "Error reordering contents", error: error.message });
        }
    }
}
