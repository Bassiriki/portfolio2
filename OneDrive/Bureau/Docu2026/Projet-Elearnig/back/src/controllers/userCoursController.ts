import { Request, Response } from "express";
import prisma from "../config/client";
import { UserCoursService } from "../service/userCours";

export const UserCoursController = {
  // Assigner un cours
  assign: async (req: Request, res: Response) => {
    try {
      const { userId, coursId, adminId } = req.body;

      const assignment = await UserCoursService.assignCours({
        userId,
        coursId,
        adminId,
      });

      return res.status(201).json({
        success: true,
        message: "Cours assigné avec succès",
        data: assignment,
      });
    } catch (error: any) {
      console.error("Erreur assign:", error);
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Récupère tous les cours assignés à un user (Directs + Via Salles)
  getAssigned: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      // 1. Cours assignés directement (UserCours)
      const directAssignments = await prisma.userCours.findMany({
        where: {
          userId,
          cours: { isArchived: false }
        },
        include: { cours: true },
        orderBy: { assignedAt: "desc" }
      });

      // 2. Cours assignés via les salles
      const salleAssignments = await prisma.salleParticipant.findMany({
        where: { userId },
        include: {
          salle: {
            include: {
              cours: {
                where: {
                  cours: { isArchived: false }
                },
                include: {
                  cours: true
                }
              }
            }
          }
        }
      });

      // Aplatir les cours des salles
      const indirectCourses = salleAssignments.flatMap(sp =>
        sp.salle.cours
          .filter(sc => sc.cours && !sc.cours.isArchived)
          .map(sc => ({
            // Structure simulée pour correspondre à UserCours
            id: `salle-ref-${sc.salleId}-${sc.coursId}`, // ID virtuel temporaire
            coursId: sc.coursId,
            userId: userId,
            cours: sc.cours,
            progress: 0, // Par défaut 0 si pas de UserCours
            status: "EN_COURS",
            assignedAt: sc.assignedAt,
            isSalleAssignment: true
          }))
      );

      // Fusionner : Priorité aux assignations directes (qui contiennent la vraie progression)
      const combined = [...directAssignments];
      const existingIds = new Set(directAssignments.map(a => a.coursId));

      for (const indirect of indirectCourses) {
        if (!existingIds.has(indirect.coursId)) {
          // @ts-ignore - On push un objet compatible structurellement
          combined.push(indirect);
          existingIds.add(indirect.coursId);
        }
      }

      // Trier par date d'assignation (récente en premier)
      combined.sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());

      const formatted = combined.map((r: any) => ({
        id: r.id,
        coursId: r.coursId,
        titre: r.cours.titre,
        description: r.cours.description,
        progress: r.completionPercentage || 0, // Use correct field
        completed: r.status === "COMPLETE",
        createdAt: r.assignedAt
      }));

      res.json(formatted);
    } catch (error) {
      console.error("Erreur getAssigned:", error);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Récupère TOUS les cours assignés (pour l'admin)
  getAllAssigned: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      let whereClause: any = {};

      if (user && (user.role === "ADMIN" || user.role === "GESTIONNAIRE")) {
        if (user.organizationId) {
          whereClause = {
            user: {
              organizationId: user.organizationId
            }
          };
        }
      }

      const rows = await prisma.userCours.findMany({
        where: whereClause,
        include: {
          cours: true,
          user: {
            select: {
              id: true,
              username: true,
              lastname: true,
              firstname: true,
              email: true
            }
          }
        },
        orderBy: { assignedAt: "desc" }
      });

      const formatted = rows.map((r) => ({
        id: r.id,
        coursId: r.coursId,
        userId: r.userId,
        user: r.user,
        titre: r.cours.titre,
        description: r.cours.description,
        progress: r.completionPercentage || 0, // Use correct field
        status: r.status,
        assignedAt: r.assignedAt
      }));

      res.json(formatted);
    } catch (error) {
      console.error("Erreur getAllAssigned:", error);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Récupère une seule session UserCours
  getSession: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const row = await prisma.userCours.findUnique({
        where: { id },
        include: { cours: true }
      });

      if (!row) return res.status(404).json({ message: "Session introuvable" });

      res.json({
        id: row.id,
        coursId: row.coursId,
        progress: row.completionPercentage || 0, // Use correct field
        status: row.status,
        titre: row.cours.titre
      });

    } catch (error) {
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Met à jour la progression
  updateProgress: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { progress } = req.body;

      const updated = await UserCoursService.updateProgress(id, progress);

      res.json({
        success: true,
        progress: updated.completionPercentage // Use correct field
      });

    } catch (error) {
      console.log(error);
      res.status(400).json({ success: false });
    }
  },


  // Marque comme terminé automatiquement
  complete: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const updated = await prisma.userCours.update({
        where: { id },
        data: {
          status: "COMPLETE",
          completionPercentage: 100, // Update correct field
          completedAt: new Date()
        }
      });

      res.json({
        success: true,
        message: "Cours complété automatiquement",
        data: updated
      });

    } catch (error) {
      res.status(400).json({ success: false });
    }
  },

  // Vérifier le statut d'assignation
  checkStatus: async (req: Request, res: Response) => {
    try {
      const { userId, coursId } = req.params;

      const record = await prisma.userCours.findFirst({
        where: {
          userId,
          coursId
        }
      });

      if (!record) {
        return res.status(404).json({ assigned: false, message: "Non assigné" });
      }

      return res.json({
        assigned: true,
        status: record.status,
        progress: record.completionPercentage, // Use correct field
        id: record.id
      });
    } catch (error) {
      console.error("Erreur checkStatus:", error);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
};
