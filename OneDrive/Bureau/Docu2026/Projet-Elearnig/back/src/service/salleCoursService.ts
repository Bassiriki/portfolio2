import prisma from "../config/client";

export class SalleCoursService {

    /**
     * Assigner un cours à une salle
     */
    static async assignCoursToSalle(salleId: string, coursId: string, assignedBy?: string) {
        // Vérifier si la salle existe
        const salle = await prisma.salle.findUnique({
            where: { id: salleId }
        });

        if (!salle) {
            throw new Error("Salle non trouvée");
        }

        // Vérification du statut de la salle
        // @ts-ignore - Ignorer l'erreur TS si le client n'est pas encore régénéré
        if (salle.status && salle.status !== 'DISPONIBLE') {
            // @ts-ignore
            throw new Error(`Impossible d'ajouter des cours : la salle est ${salle.status}`);
        }

        // Vérifier si le cours existe
        const cours = await prisma.cours.findUnique({
            where: { id: coursId }
        });

        if (!cours) {
            throw new Error("Cours non trouvé");
        }

        // Créer la relation
        const assignment = await prisma.salleCours.create({
            data: {
                salleId,
                coursId,
                assignedBy
            }
        });

        // Notifier les participants de la salle
        const participants = await prisma.salleParticipant.findMany({
            where: { salleId },
            select: { userId: true }
        });

        if (participants.length > 0) {
            await prisma.notification.createMany({
                data: participants.map(p => ({
                    titre: "Nouveau cours disponible 📚",
                    message: `Le cours "${cours.titre}" a été ajouté à votre salle "${salle.nom}".`,
                    type: "COURSE_ASSIGNMENT",
                    userId: p.userId,
                    salleId: salleId,
                    isActive: true,
                    unread: true,
                    publishedBy: "Système" // Ou assignedBy si disponible
                }))
            });
        }

        return assignment;
    }

    /**
     * Assigner plusieurs cours à une salle
     */
    static async assignMultipleCours(salleId: string, coursIds: string[], assignedBy?: string) {
        const salle = await prisma.salle.findUnique({
            where: { id: salleId }
        });

        if (!salle) {
            throw new Error("Salle non trouvée");
        }

        // Vérification du statut de la salle
        // @ts-ignore
        if (salle.status && salle.status !== 'DISPONIBLE') {
            // @ts-ignore
            throw new Error(`Impossible d'ajouter des cours : la salle est ${salle.status}`);
        }

        // Créer les relations en transaction
        const result = await prisma.$transaction(
            coursIds.map(coursId =>
                prisma.salleCours.create({
                    data: {
                        salleId,
                        coursId,
                        assignedBy
                    }
                })
            )
        );

        // Notifier les participants
        const participants = await prisma.salleParticipant.findMany({
            where: { salleId },
            select: { userId: true }
        });

        if (participants.length > 0) {
            await prisma.notification.createMany({
                data: participants.map(p => ({
                    titre: "Nouveaux cours disponibles 📚",
                    message: `${coursIds.length} nouveaux cours ont été ajoutés à votre salle "${salle.nom}".`,
                    type: "COURSE_ASSIGNMENT",
                    userId: p.userId,
                    salleId: salleId,
                    isActive: true,
                    unread: true,
                    publishedBy: "Système"
                }))
            });
        }

        return result;
    }

    /**
     * Retirer un cours d'une salle
     */
    static async removeCoursFromSalle(salleId: string, coursId: string) {
        return prisma.salleCours.delete({
            where: {
                salleId_coursId: {
                    salleId,
                    coursId
                }
            }
        });
    }

    /**
     * Obtenir tous les cours d'une salle
     */
    static async getCoursBySalle(salleId: string) {
        return prisma.salleCours.findMany({
            where: {
                salleId,
                cours: { isArchived: false }
            },
            include: {
                cours: {
                    include: {
                        categorie: true,
                        _count: {
                            select: { contents: true }
                        }
                    }
                }
            }
        });
    }

    /**
     * Obtenir toutes les salles assignées à un cours
     */
    static async getSallesByCours(coursId: string) {
        return prisma.salleCours.findMany({
            where: { coursId },
            include: {
                salle: true
            }
        });
    }
}
