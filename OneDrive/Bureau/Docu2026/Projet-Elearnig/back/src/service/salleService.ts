import prisma from "../config/client";

export class SalleService {

    /**
     * Créer une nouvelle salle
     */
    static async createSalle(data: { nom: string; capacite: number; organizationId?: string }) {
        return prisma.salle.create({
            data
        });
    }

    /**
     * Mettre à jour une salle
     */
    static async updateSalle(id: string, data: { nom?: string; capacite?: number }) {
        return prisma.salle.update({
            where: { id },
            data
        });
    }

    /**
     * Supprimer une salle
     */
    static async deleteSalle(id: string) {
        return prisma.salle.delete({
            where: { id }
        });
    }

    /**
     * Obtenir une salle par ID avec ses détails (nombre de participants, cours)
     */
    static async getSalleById(id: string) {
        return prisma.salle.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        participants: true,
                        cours: true
                    }
                }
            }
        });
    }

    /**
     * Obtenir toutes les salles d'une organisation
     */
    static async getSallesByOrganization(organizationId: string) {
        return prisma.salle.findMany({
            where: { organizationId },
            include: {
                _count: {
                    select: {
                        participants: true,
                        cours: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    /**
     * Obtenir toutes les salles (pour superadmin)
     */
    static async getAllSalles() {
        return prisma.salle.findMany({
            include: {
                organization: {
                    select: { name: true }
                },
                _count: {
                    select: {
                        participants: true,
                        cours: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}
