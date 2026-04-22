import prisma from "../config/client";

export class CoursService {

  /* ============================================================
     🔥 CREATE COURS (Container only, content added via modules)
  ============================================================ */
  static async createCours(data: any, organizationId?: string) {
    const { titre, description, categorieId, quiz, isPublic, image } = data;

    return prisma.cours.create({
      data: {
        titre,
        description,
        isPublic: isPublic ?? false,
        organizationId: organizationId ?? null,
        categorieId,
        image: image || null,
        quiz: quiz ? {
          create: {
            title: quiz.title,
            description: quiz.description,
            duration: quiz.duration || 0,
            organizationId: organizationId ?? null,
            questions: {
              create: quiz.questions?.map((q: any) => ({
                text: q.text,
                type: q.type || "QCM",
                duration: q.duration || 60,
                choices: {
                  create: q.choices?.map((c: any) => ({
                    text: c.text,
                    isCorrect: c.isCorrect
                  })) || []
                }
              }))
            }
          }
        } : undefined
      },
      include: {
        categorie: true,
        modules: {
          orderBy: { order: 'asc' },
          include: {
            contents: {
              orderBy: { order: 'asc' }
            }
          }
        },
        contents: {
          where: { parentId: null },
          orderBy: { order: 'asc' },
          include: {
            children: {
              orderBy: { order: 'asc' },
              include: {
                children: {
                  orderBy: { order: 'asc' },
                  include: {
                    children: true
                  }
                }
              }
            }
          }
        },
        quiz: {
          include: {
            questions: {
              include: {
                choices: true
              }
            }
          }
        }
      }
    });
  }

  /*      📌 GET ALL COURS
  ============================================================ */
  static async getAllCours(organizationId?: string, onlyActive: boolean = false) {
    try {
      const where: any = organizationId ? { organizationId } : {};

      if (onlyActive) {
        where.isArchived = false;
      }

      console.log("🔍 [CoursService.getAllCours] Fetching with where:", JSON.stringify(where));

      const cours = await prisma.cours.findMany({
        where,
        include: {
          categorie: true,
          quiz: {
            select: {
              id: true,
              title: true,
              description: true,
              duration: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
      });

      console.log(`✅ [CoursService.getAllCours] Found ${cours.length} courses`);
      return cours;
    } catch (error: any) {
      console.error("❌ [CoursService.getAllCours] Error:", error);
      console.error("📍 Stack:", error.stack);
      throw error;
    }
  }

  /* ============================================================
     📌 GET COURS BY ID (with full hierarchy)
  ============================================================ */
  static async getCoursById(id: string) {
    return prisma.cours.findUnique({
      where: { id },
      include: {
        categorie: true,
        modules: {
          orderBy: { order: 'asc' },
          include: {
            contents: {
              orderBy: { order: 'asc' }
            }
          }
        },
        contents: {
          where: { parentId: null },
          orderBy: { order: 'asc' },
          include: {
            children: {
              orderBy: { order: 'asc' },
              include: {
                children: {
                  orderBy: { order: 'asc' },
                  include: {
                    children: true
                  }
                }
              }
            }
          }
        },
        quiz: {
          include: {
            questions: {
              include: {
                choices: true
              }
            }
          }
        }
      },
    });
  }

  /* ============================================================
     🔄 UPDATE COURS (basic info only, modules/contents updated separately)
  ============================================================ */
  static async updateCours(id: string, data: any) {
    // 1. Update basic info first
    const updatedCours = await prisma.cours.update({
      where: { id },
      data: {
        titre: data.titre,
        description: data.description,
        categorieId: data.categorieId,
        isPublic: data.isPublic,
        ...(data.image && { image: data.image }),
      },
    });

    // 2. Handle Quiz Update/Creation if quiz data is provided
    if (data.quiz) {
      const existingQuiz = await prisma.quiz.findFirst({
        where: { coursId: id } // Assuming relation is defined
      });

      if (existingQuiz) {
        // Delete old questions/choices to replace them (simple approach) or update strictly
        // For simplicity: delete questions and recreate (avoids complex diffing)
        // MUST delete choices first due to FK constraints
        await prisma.choice.deleteMany({
          where: { question: { quizId: existingQuiz.id } }
        });

        await prisma.question.deleteMany({ where: { quizId: existingQuiz.id } });

        await prisma.quiz.update({
          where: { id: existingQuiz.id },
          data: {
            title: data.quiz.title,
            description: data.quiz.description,
            duration: data.quiz.duration || 0,
            questions: {
              create: data.quiz.questions?.map((q: any) => ({
                text: q.text,
                type: "QCM", // Force QCM for courses as requested
                duration: q.duration || 60,
                choices: {
                  create: q.choices?.map((c: any) => ({
                    text: c.text,
                    isCorrect: c.isCorrect
                  })) || []
                }
              }))
            }
          }
        });
      } else {
        // Create new quiz for this course
        await prisma.quiz.create({
          data: {
            title: data.quiz.title,
            description: data.quiz.description,
            duration: data.quiz.duration || 0,
            coursId: id,
            organizationId: updatedCours.organizationId || null,
            questions: {
              create: data.quiz.questions?.map((q: any) => ({
                text: q.text,
                type: "QCM", // Force QCM
                duration: q.duration || 60,
                choices: {
                  create: q.choices?.map((c: any) => ({
                    text: c.text,
                    isCorrect: c.isCorrect
                  })) || []
                }
              }))
            }
          }
        });
      }
    }

    return prisma.cours.findUnique({
      where: { id },
      include: {
        categorie: true,
        modules: {
          orderBy: { order: 'asc' },
          include: {
            contents: {
              orderBy: { order: 'asc' }
            }
          }
        },
        contents: {
          where: { parentId: null },
          orderBy: { order: 'asc' },
          include: {
            children: {
              orderBy: { order: 'asc' },
              include: {
                children: {
                  orderBy: { order: 'asc' },
                  include: {
                    children: true
                  }
                }
              }
            }
          }
        },
        quiz: {
          include: { questions: { include: { choices: true } } }
        }
      },
    });
  }

  static async deleteCours(id: string) {
    return prisma.cours.delete({
      where: { id },
    });
  }

  static async archiveCours(id: string) {
    return prisma.cours.update({
      where: { id },
      data: {
        isArchived: true,
        archivedAt: new Date(),
      },
    });
  }

  static async unarchiveCours(id: string) {
    return prisma.cours.update({
      where: { id },
      data: {
        isArchived: false,
        archivedAt: null,
      },
    });
  }

  static async getPublicCours() {
    return prisma.cours.findMany({
      where: {
        isPublic: true,
        isArchived: false
      },
      include: {
        categorie: true,
        organization: {
          select: {
            name: true,
            logo: true
          }
        },
        quiz: true
      },
      orderBy: { createdAt: "desc" }
    });
  }
}
