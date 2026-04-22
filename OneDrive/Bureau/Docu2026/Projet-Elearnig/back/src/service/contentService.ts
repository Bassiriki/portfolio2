import { ContentType } from "@prisma/client";
import prisma from "../config/client";

export class ContentService {
    /**
     * Create a new content item in a course
     */
    static async createContent(coursId: string, data: {
        titre: string;
        description?: string;
        type: ContentType;
        content?: string;
        videoUrl?: string;
        articleUrl?: string;
        order?: number;
        parentId?: string; // For nested content
    }) {
        const createData = {
            titre: data.titre,
            description: data.description,
            type: data.type,
            content: data.content,
            videoUrl: data.videoUrl,
            articleUrl: data.articleUrl,
            order: data.order ?? 0,
            coursId,
            parentId: data.parentId || null,
        };

        console.log("[ContentService] Creating with data:");
        console.dir(createData);

        return prisma.courseContent.create({
            data: createData,
            include: {
                children: true,
                completions: true,
            },
        });
    }

    /**
     * Get all contents for a course (hierarchical structure)
     */
    static async getContentsByCourse(coursId: string) {
        // Get only top-level contents (no parent)
        const topLevelContents = await prisma.courseContent.findMany({
            where: {
                coursId,
                parentId: null,
            },
            orderBy: { order: 'asc' },
            include: {
                children: {
                    orderBy: { order: 'asc' },
                    include: {
                        children: {
                            orderBy: { order: 'asc' },
                            include: {
                                children: true, // Support deep nesting
                            },
                        },
                        completions: true,
                    },
                },
                completions: true,
            },
        });

        return topLevelContents;
    }

    /**
     * Get a single content by ID with all nested children
     */
    static async getContentById(contentId: string) {
        return prisma.courseContent.findUnique({
            where: { id: contentId },
            include: {
                children: {
                    orderBy: { order: 'asc' },
                    include: {
                        children: true,
                    },
                },
                parent: true,
                cours: true,
                completions: true,
            },
        });
    }

    /**
     * Update a content item
     */
    static async updateContent(contentId: string, data: {
        titre?: string;
        description?: string;
        type?: ContentType;
        content?: string;
        videoUrl?: string;
        articleUrl?: string;
        order?: number;
        parentId?: string | null;
    }) {
        return prisma.courseContent.update({
            where: { id: contentId },
            data: {
                titre: data.titre,
                description: data.description,
                type: data.type,
                content: data.content,
                videoUrl: data.videoUrl,
                articleUrl: data.articleUrl,
                order: data.order !== undefined ? Number(data.order) : undefined,
                parentId: data.parentId === undefined ? undefined : (data.parentId || null),
            },
            include: {
                children: true,
                completions: true,
            },
        });
    }

    /**
     * Delete a content item (cascades to children)
     */
    static async deleteContent(contentId: string) {
        // Use deleteMany to avoid error if record not found (idempotent)
        return prisma.courseContent.deleteMany({
            where: { id: contentId },
        });
    }

    /**
     * Reorder contents within a course or parent
     */
    static async reorderContents(coursId: string, contentIds: string[], parentId?: string) {
        const updates = contentIds.map((id, index) =>
            prisma.courseContent.update({
                where: { id },
                data: { order: index },
            })
        );

        await prisma.$transaction(updates);

        return this.getContentsByCourse(coursId);
    }

    /**
     * Get all content IDs for a course (including nested)
     */
    static async getAllContentIds(coursId: string): Promise<string[]> {
        const contents = await prisma.courseContent.findMany({
            where: { coursId },
            select: { id: true },
        });

        return contents.map(c => c.id);
    }

    /**
     * Count total contents in a course (including nested)
     */
    static async getContentCount(coursId: string) {
        return prisma.courseContent.count({
            where: { coursId },
        });
    }
}
