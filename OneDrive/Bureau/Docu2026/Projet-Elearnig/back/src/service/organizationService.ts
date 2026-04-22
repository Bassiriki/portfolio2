import { Organization, Role } from "@prisma/client";
import prisma from "../config/client";

export class OrganizationService {

    async createOrganization(data: {
        name: string;
        description?: string;
        email: string;
        telephone?: string;
        adresse?: string;
        logo?: string;
    }): Promise<Organization> {

        const existingOrg = await prisma.organization.findUnique({
            where: { email: data.email },
        });

        if (existingOrg) {
            throw new Error("Une organisation avec cet email existe déjà");
        }

        return await prisma.organization.create({
            data: {
                name: data.name,
                description: data.description,
                email: data.email,
                telephone: data.telephone,
                adresse: data.adresse,
                logo: data.logo,
            },
        });
    }

    async getAllOrganizations(includeInactive: boolean = false) {
        return await prisma.organization.findMany({
            where: includeInactive ? {} : { isActive: true },
            include: {
                users: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        firstname: true,
                        lastname: true,
                        role: true,
                        isActive: true,
                    },
                },
                _count: {
                    select: {
                        users: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }

    /**
     * Récupérer toutes les organisations avec leurs utilisateurs (détails complets)
     * Pour le SUPERADMIN
     */
    async getAllOrganizationsWithUsers() {
        return await prisma.organization.findMany({
            include: {
                users: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        firstname: true,
                        lastname: true,
                        telephone: true,
                        adresse: true,
                        role: true,
                        isActive: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                },
                _count: {
                    select: {
                        users: true,
                        cours: true,
                        categories: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }


    async getOrganizationById(id: string) {
        const organization = await prisma.organization.findUnique({
            where: { id },
            include: {
                users: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        firstname: true,
                        lastname: true,
                        telephone: true,
                        adresse: true,
                        role: true,
                        isActive: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                },
                _count: {
                    select: {
                        users: true,
                    },
                },
            },
        });

        if (!organization) {
            throw new Error("Organisation non trouvée");
        }

        return organization;
    }


    async updateOrganization(
        id: string,
        data: {
            name?: string;
            description?: string;
            email?: string;
            telephone?: string;
            adresse?: string;
            logo?: string;
            isActive?: boolean;
        }
    ) {
        // Vérifier si l'organisation existe
        const organization = await prisma.organization.findUnique({
            where: { id },
        });

        if (!organization) {
            throw new Error("Organisation non trouvée");
        }

        // Si l'email est modifié, vérifier qu'il n'existe pas déjà
        if (data.email && data.email !== organization.email) {
            const existingOrg = await prisma.organization.findUnique({
                where: { email: data.email },
            });

            if (existingOrg) {
                throw new Error("Une organisation avec cet email existe déjà");
            }
        }

        return await prisma.organization.update({
            where: { id },
            data,
        });
    }


    async deactivateOrganization(id: string) {
        return await prisma.organization.update({
            where: { id },
            data: { isActive: false },
        });
    }


    async activateOrganization(id: string) {
        return await prisma.organization.update({
            where: { id },
            data: { isActive: true },
        });
    }

    /**
     * Supprimer définitivement une organisation
     * ATTENTION: Cela supprimera aussi tous les utilisateurs associés
     */
    async deleteOrganization(id: string) {
        // Vérifier si l'organisation a des utilisateurs
        const organization = await prisma.organization.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { users: true },
                },
            },
        });

        if (!organization) {
            throw new Error("Organisation non trouvée");
        }

        if (organization._count.users > 0) {
            throw new Error(
                "Impossible de supprimer une organisation avec des utilisateurs. Veuillez d'abord les supprimer ou les réassigner."
            );
        }

        return await prisma.organization.delete({
            where: { id },
        });
    }

    /**
     * Ajouter un utilisateur à une organisation
     */
    async addUserToOrganization(
        organizationId: string,
        userData: {
            username: string;
            lastname: string;
            firstname: string;
            telephone: string;
            adresse: string;
            email: string;
            password: string;
            role: Role;
        }
    ) {
        // Vérifier que l'organisation existe
        const organization = await prisma.organization.findUnique({
            where: { id: organizationId },
        });

        if (!organization) {
            throw new Error("Organisation non trouvée");
        }

        // Vérifier que le rôle n'est pas SUPERADMIN
        if (userData.role === Role.SUPERADMIN) {
            throw new Error(
                "Impossible d'ajouter un SUPERADMIN à une organisation"
            );
        }

        // Vérifier si un ADMIN existe déjà pour cette organisation
        if (userData.role === Role.ADMIN) {
            const existingAdmin = await prisma.user.findFirst({
                where: {
                    organizationId,
                    role: Role.ADMIN
                }
            });

            if (existingAdmin) {
                throw new Error("Cette organisation possède déjà un administrateur.");
            }
        }

        // Créer l'utilisateur avec l'organisation
        return await prisma.user.create({
            data: {
                ...userData,
                organizationId,
            },
        });
    }

    /**
     * Obtenir les statistiques d'une organisation
     */
    async getOrganizationStats(id: string) {
        const organization = await prisma.organization.findUnique({
            where: { id },
            include: {
                users: {
                    select: {
                        role: true,
                        isActive: true,
                    },
                },
            },
        });

        if (!organization) {
            throw new Error("Organisation non trouvée");
        }

        const stats = {
            totalUsers: organization.users.length,
            activeUsers: organization.users.filter((u) => u.isActive).length,
            inactiveUsers: organization.users.filter((u) => !u.isActive).length,
            admins: organization.users.filter((u) => u.role === Role.ADMIN).length,
            gestionnaires: organization.users.filter(
                (u) => u.role === Role.GESTIONNAIRE
            ).length,
            participants: organization.users.filter(
                (u) => u.role === Role.PARTICIPANT
            ).length,
        };

        return stats;
    }
}

export default new OrganizationService();
