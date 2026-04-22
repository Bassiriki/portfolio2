import prisma from "../config/client";

export class ModuleService {
    /**
     * Create a new module for a course
     */
    static async createModule(coursId: string, data: {
        titre: string;
        description?: string;
        order?: number;
    }) {
        return prisma.courseModule.create({
            data: {
                titre: data.titre,
                description: data.description,
                order: data.order ?? 0,
                coursId,
            },
            include: {
                contents: true,
            },
        });
    }

    /**
     * Get all modules for a course (ordered)
     */
    static async getModulesByCourse(coursId: string) {
        return prisma.courseModule.findMany({
            where: { coursId },
            include: {
                contents: {
                    where: { parentId: null }, // Only top-level contents
                    orderBy: { order: 'asc' },
                    include: {
                        children: {
                            orderBy: { order: 'asc' },
                            include: {
                                children: true, // Nested children
                            },
                        },
                        completions: true,
                    },
                },
            },
            orderBy: { order: 'asc' },
        });
    }

    /**
     * Get a single module by ID with all contents
     */
    static async getModuleById(moduleId: string) {
        return prisma.courseModule.findUnique({
            where: { id: moduleId },
            include: {
                contents: {
                    where: { parentId: null },
                    orderBy: { order: 'asc' },
                    include: {
                        children: {
                            orderBy: { order: 'asc' },
                            include: {
                                children: true,
                            },
                        },
                        completions: true,
                    },
                },
                cours: true,
            },
        });
    }

    /**
     * Update a module
     */
    static async updateModule(moduleId: string, data: {
        titre?: string;
        description?: string;
        order?: number;
    }) {
        return prisma.courseModule.update({
            where: { id: moduleId },
            data: {
                titre: data.titre,
                description: data.description,
                order: data.order,
            },
            include: {
                contents: true,
            },
        });
    }

    /**
     * Delete a module (cascades to contents)
     */
    static async deleteModule(moduleId: string) {
        return prisma.courseModule.delete({
            where: { id: moduleId },
        });
    }

    /**
     * Reorder modules for a course
     */
    static async reorderModules(coursId: string, moduleIds: string[]) {
        const updates = moduleIds.map((id, index) =>
            prisma.courseModule.update({
                where: { id },
                data: { order: index },
            })
        );

        await prisma.$transaction(updates);

        return this.getModulesByCourse(coursId);
    }

    /**
     * Get module count for a course
     */
    static async getModuleCount(coursId: string) {
        return prisma.courseModule.count({
            where: { coursId },
        });
    }
}
