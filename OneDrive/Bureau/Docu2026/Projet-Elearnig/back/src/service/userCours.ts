import { Status } from "@prisma/client";
import prisma from "../config/client";

export const UserCoursService = {
  //  Affecter un cours à un participant
  async assignCours(data: { userId: string; coursId: string; adminId?: string }) {
    return prisma.userCours.create({
      data: {
        userId: data.userId,
        coursId: data.coursId,
        assignedBy: data.adminId || null,
      },
    });
  },

  //   Marquer comme complété
  async completeCours(id: string) {
    return prisma.userCours.update({
      where: { id },
      data: {
        status: Status.COMPLETE,
        completedAt: new Date(),
      },
    });
  },

  //   Voir les cours assignés à un participant
  async getAssignedCours(userId: string) {
    return prisma.userCours.findMany({
      where: { userId },
      include: {
        cours: true,
      },
    });
  },

  //progression 
  updateProgress: async (sessionId: string, progress: number) => {
    const updated = await prisma.userCours.update({
      where: { id: sessionId },
      data: { progress }
    });

    // Si progression atteint 100% → terminer auto
    if (progress >= 100) {
      await prisma.userCours.update({
        where: { id: sessionId },
        data: {
          status: "COMPLETE",
          completedAt: new Date(),
        },
      });
    }

    return updated;
  },

  autoUpdateProgressForVideo: async (userId: string, coursId: string, watchedPercent: number) => {
    const record = await prisma.userCours.findFirst({
      where: { userId, coursId },
    });

    if (!record) return;

    let newProgress = record.progress + watchedPercent;
    if (newProgress > 100) newProgress = 100;

    await UserCoursService.updateProgress(record.id, newProgress);
  },
};


