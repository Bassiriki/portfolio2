import prisma from "../config/client"; 

export class SalleParticipantService {

    /**
     * Ajouter un participant à une salle
     */
    static async addParticipantToSalle(salleId: string, userId: string, assignedBy?: string) {
        // Vérifier si la salle existe et a de la place
        const salle = await prisma.salle.findUnique({
            where: { id: salleId },
            include: { participants: true }
        });

        if (!salle) {
            throw new Error("Salle non trouvée");
        }

        if (salle.participants.length >= salle.capacite) {
            throw new Error("La salle est pleine");
        }

        // Vérifier si le participant existe
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            throw new Error("Utilisateur non trouvé");
        }

        // Créer la relation
        return prisma.salleParticipant.create({
            data: {
                salleId,
                userId,
                assignedBy
            }
        });
    }

    /**
     * Ajouter plusieurs participants à une salle
     */
    static async addMultipleParticipants(salleId: string, userIds: string[], assignedBy?: string) {
        const salle = await prisma.salle.findUnique({
            where: { id: salleId },
            include: { participants: true }
        });

        if (!salle) {
            throw new Error("Salle non trouvée");
        }

        const currentCount = salle.participants.length;
        if (currentCount + userIds.length > salle.capacite) {
            throw new Error(`La salle ne peut pas accueillir ${userIds.length} nouveaux participants. Places restantes : ${salle.capacite - currentCount}`);
        }

        // Créer les relations en transaction
        return prisma.$transaction(
            userIds.map(userId =>
                prisma.salleParticipant.create({
                    data: {
                        salleId,
                        userId,
                        assignedBy
                    }
                })
            )
        );
    }

    /**
     * Retirer un participant d'une salle
     */
    static async removeParticipantFromSalle(salleId: string, userId: string) {
        return prisma.salleParticipant.delete({
            where: {
                salleId_userId: {
                    salleId,
                    userId
                }
            }
        });
    }

    /**
     * Obtenir tous les participants d'une salle
     */
    static async getParticipantsBySalle(salleId: string) {
        return prisma.salleParticipant.findMany({
            where: { salleId },
            include: {
                user: {
                    select: {
                        id: true,
                        firstname: true,
                        lastname: true,
                        email: true,
                        username: true
                    }
                }
            }
        });
    }

    /**
     * Obtenir toutes les salles d'un participant
     */
    static async getSallesByParticipant(userId: string) {
        return prisma.salleParticipant.findMany({
            where: { userId },
            include: {
                salle: true
            }
        });
    }
}
