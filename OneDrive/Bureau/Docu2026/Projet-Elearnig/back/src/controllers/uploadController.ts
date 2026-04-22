import { Request, Response } from "express";
import { MinioService } from "../service/minioService";

export class UploadController {
    static async uploadVideo(req: Request, res: Response) {
        try {
            if (!req.file) {
                return res.status(400).json({ message: "Aucun fichier n'a été téléchargé" });
            }

            // Upload to MinIO
            const fileName = await MinioService.uploadFile(req.file, "videos");
            const url = await MinioService.getFileUrl(fileName);

            res.json({
                message: "Vidéo téléchargée avec succès sur MinIO",
                fileName,
                url
            });
        } catch (error: any) {
            console.error("Upload error:", error);
            res.status(500).json({ message: "Échec du téléchargement", error: error.message });
        }
    }

    static async uploadFile(req: Request, res: Response) {
        try {
            if (!req.file) {
                return res.status(400).json({ message: "Aucun fichier n'a été téléchargé" });
            }

            const folder = req.body.folder || "others";
            const fileName = await MinioService.uploadFile(req.file, folder);
            const url = await MinioService.getFileUrl(fileName);

            res.json({
                message: "Fichier téléchargé avec succès sur MinIO",
                fileName,
                url
            });
        } catch (error: any) {
            console.error("Upload error:", error);
            res.status(500).json({ message: "Échec du téléchargement", error: error.message });
        }
    }
}
