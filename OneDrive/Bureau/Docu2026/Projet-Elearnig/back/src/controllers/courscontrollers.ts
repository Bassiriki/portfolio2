import { Request, Response } from "express";
import { CoursService } from "../service/coursServices";
import { MinioService } from "../service/minioService";

export class CoursController {

  // 🔥 CREATE
  static async create(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const organizationId = user?.organizationId;

      console.log("📥 [CREATE COURS] Request received");
      console.log("📦 req.body:", req.body);
      console.log("📁 req.files:", req.files);

      let courseData;
      if (req.body.data) {
        console.log("🔄 Parsing data from req.body.data");
        courseData = JSON.parse(req.body.data);
      } else {
        console.log("✅ Using req.body directly");
        courseData = req.body;
      }

      console.log("📋 Course data after parsing:", courseData);

      // Handle file uploads
      if (req.files) {
        const files = req.files as Express.Multer.File[];

        // Handle video file
        const videoFile = files.find(f => f.fieldname === "video");
        if (videoFile) {
          const fileName = await MinioService.uploadFile(videoFile, "course-videos");
          courseData.videoUrl = await MinioService.getFileUrl(fileName);
          console.log("🎥 Video file uploaded to Minio:", courseData.videoUrl);
        }

        // Handle image file
        const imageFile = files.find(f => f.fieldname === "image");
        if (imageFile) {
          const fileName = await MinioService.uploadFile(imageFile, "course-images");
          courseData.image = await MinioService.getFileUrl(fileName);
          console.log("🖼️ Image file uploaded to Minio:", courseData.image);
        }
      }

      // Handle isPublic from FormData
      if (courseData.isPublic !== undefined) {
        courseData.isPublic = courseData.isPublic === 'true' || courseData.isPublic === true;
        console.log("🔓 isPublic set to:", courseData.isPublic);
      }

      // Parse quiz if it's sent as a JSON string (common with FormData)
      if (courseData.quiz && typeof courseData.quiz === 'string') {
        try {
          console.log("🧩 Parsing quiz JSON string");
          courseData.quiz = JSON.parse(courseData.quiz);
          console.log("✅ Quiz parsed successfully:", courseData.quiz);
        } catch (e) {
          console.error("❌ Failed to parse quiz JSON", e);
        }
      }

      console.log("💾 Creating course with data:", JSON.stringify(courseData, null, 2));
      const cours = await CoursService.createCours(courseData, organizationId);
      console.log("✅ Course created successfully:", cours.id);

      res.status(201).json({
        message: "Cours créé avec succès",
        cours,
      });
    } catch (error: any) {
      console.error("❌ Erreur create cours :", error);
      console.error("📍 Error stack:", error.stack);
      res.status(500).json({
        error: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // 📌 GET ALL
  static async getAll(req: Request, res: Response) {
    try {
      console.log("🔍 [GET ALL COURS] Request received");
      console.log("📋 Request headers:", JSON.stringify(req.headers, null, 2));

      const user = (req as any).user;
      console.log("👤 User object:", JSON.stringify(user, null, 2));
      console.log("👤 User exists:", !!user);
      console.log("👤 User organizationId:", user?.organizationId);
      console.log("👤 User role:", user?.role);

      if (!user) {
        console.log("❌ User object is null/undefined");
        return res.status(401).json({ message: "Utilisateur non authentifié - user object missing" });
      }

      // SUPERADMIN can see all courses (no organizationId required)
      // Other users need an organizationId
      if (user.role !== "SUPERADMIN" && !user.organizationId) {
        console.log("❌ User missing organizationId and is not SUPERADMIN");
        return res.status(401).json({ message: "Utilisateur non authentifié - organizationId missing" });
      }

      // SUPERADMIN sees all courses, others see only their organization's courses
      const organizationId = user.role === "SUPERADMIN" ? undefined : user.organizationId;
      const onlyActive = user.role === "PARTICIPANT";
      console.log(`📊 Fetching courses for org: ${organizationId || 'ALL (SUPERADMIN)'}, onlyActive: ${onlyActive}`);

      const cours = await CoursService.getAllCours(organizationId, onlyActive);
      console.log(`✅ Found ${cours.length} courses`);

      res.status(200).json({ data: cours });
    } catch (error: any) {
      console.error("❌ getAllCours error:", error);
      console.error("❌ Error name:", error.name);
      console.error("❌ Error message:", error.message);
      console.error("📍 Error stack:", error.stack);
      res.status(500).json({
        message: "Erreur serveur",
        detail: error.message,
        errorName: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }


  // 📌 GET BY ID
  static async getById(req: Request, res: Response) {
    try {
      const cours = await CoursService.getCoursById(req.params.id);

      if (!cours) {
        return res.status(404).json({ message: "Cours introuvable" });
      }

      res.json(cours);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const data = { ...req.body };

      // Handle file uploads
      if (req.files) {
        const files = req.files as Express.Multer.File[];

        // Handle image file
        const imageFile = files.find(f => f.fieldname === "image");
        if (imageFile) {
          const fileName = await MinioService.uploadFile(imageFile, "course-images");
          data.image = await MinioService.getFileUrl(fileName);
          console.log("🖼️ Image file uploaded to Minio:", data.image);
        }
      }

      // Parse quiz if it's sent as a JSON string (common with FormData)
      if (data.quiz && typeof data.quiz === 'string') {
        try {
          data.quiz = JSON.parse(data.quiz);
        } catch (e) {
          console.error("Failed to parse quiz JSON", e);
        }
      }

      // Handle isPublic from FormData
      if (data.isPublic !== undefined) {
        data.isPublic = data.isPublic === 'true' || data.isPublic === true;
      }

      const cours = await CoursService.updateCours(req.params.id, data);
      res.json({
        message: "Cours mis à jour",
        cours,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // 📌 DELETE
  static async delete(req: Request, res: Response) {
    try {
      await CoursService.deleteCours(req.params.id);
      res.json({ message: "Cours supprimé" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // 📌 ARCHIVE
  static async archive(req: Request, res: Response) {
    try {
      const cours = await CoursService.archiveCours(req.params.id);
      res.json({ message: "Cours archivé", cours });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // 📌 UNARCHIVE
  static async unarchive(req: Request, res: Response) {
    try {
      const cours = await CoursService.unarchiveCours(req.params.id);
      res.json({ message: "Cours désarchivé", cours });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
