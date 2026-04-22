import prisma from "./categorieServices";

export class UserCoursService {
  static async getAssignedCourses(userId: string) {
    try {
      // Exemple avec Prisma
      const userCourses = await prisma.userCours.findMany({
        where: {
          userId: userId
        },
        include: {
          cours: {
            include: {
              // Inclure toutes les relations nécessaires
              categorie: true
            }
          }
        },
        
      });
      
      console.log(`🎯 ${userCourses.length} cours trouvés pour l'utilisateur ${userId}`);
      return userCourses;
      
    } catch (error) {
      console.error("❌ Erreur dans getAssignedCourses:", error);
      throw new Error("Impossible de récupérer les cours assignés");
    }
  }

  static async completeCourse(userCoursId: string) {
    try {
      const updatedUserCours = await prisma.userCours.update({
        where: {
          id: userCoursId
        },
        data: {
          status: "COMPLETE",
          completedAt: new Date()
        }
      });
      
      console.log("✅ Cours marqué comme complet:", userCoursId);
      return updatedUserCours;
      
    } catch (error) {
      console.error("❌ Erreur dans completeCourse:", error);
      throw new Error("Impossible de marquer le cours comme complet");
    }
  }
}