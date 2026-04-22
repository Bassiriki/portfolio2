import prisma from "../config/client";

export const CategorieService = {
  // ✅ Récupérer toutes les catégories
  getAll: async (organizationId?: string) => {
    const where = organizationId ? { organizationId } : {};
    return prisma.categorie.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  },

  // ✅ Récupérer une catégorie par ID
  getById: async (id: string) => {
    return prisma.categorie.findUnique({
      where: { id },
    });
  },

  // ✅ Créer une catégorie
  create: async (data: { nom: string; description?: string }, organizationId?: string) => {
    return prisma.categorie.create({
      data: {
        ...data,
        organizationId
      },
    });
  },

  // ✅ Mettre à jour une catégorie
  update: async (id: string, data: { nom: string; description?: string }) => {
    return prisma.categorie.update({
      where: { id },
      data,
    });
  },

  // ✅ Supprimer une catégorie
  delete: async (id: string) => {
    return prisma.categorie.delete({
      where: { id },
    });
  },
};

export default prisma;
