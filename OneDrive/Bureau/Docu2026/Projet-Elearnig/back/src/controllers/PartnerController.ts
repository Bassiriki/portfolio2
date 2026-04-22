import { Request, Response } from "express";
import { PartnerService } from "../service/PartnerService";
import { MinioService } from "../service/minioService";

export class PartnerController {
    static async getAll(req: Request, res: Response) {
        try {
            const partners = await PartnerService.getAll();
            const partnersWithUrls = await Promise.all(
                partners.map(async (partner: any) => {
                    if (partner.logo && !partner.logo.startsWith('http') && !partner.logo.startsWith('/uploads')) {
                        partner.logo = await MinioService.getFileUrl(partner.logo);
                    }
                    return partner;
                })
            );
            res.json(partnersWithUrls);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async create(req: Request, res: Response) {
        try {
            console.log('📸 [CREATE PARTNER] Request received');
            console.log('📦 req.body:', req.body);
            console.log('📁 req.file:', req.file);

            const data = { ...req.body };
            if (req.file) {
                console.log('🖼️ Processing logo file:', req.file.originalname);
                const fileName = await MinioService.uploadFile(req.file, "partners");
                console.log('✅ Logo uploaded to MinIO:', fileName);
                data.logo = fileName;
            } else {
                console.log('⚠️ No file received in request');
            }

            console.log('💾 Creating partner with data:', data);
            const partner = await PartnerService.create(data);
            console.log('✅ Partner created successfully:', partner.id);

            res.status(201).json({ message: "Partenaire créé avec succès", partner });
        } catch (error: any) {
            console.error('❌ Error creating partner:', error);
            res.status(500).json({ error: error.message });
        }
    }

    static async update(req: Request, res: Response) {
        try {
            console.log('📝 [UPDATE PARTNER] Request received for ID:', req.params.id);
            console.log('📦 req.body:', req.body);
            console.log('📁 req.file:', req.file);

            const data = { ...req.body };
            if (req.file) {
                console.log('🖼️ Processing new logo file:', req.file.originalname);
                const fileName = await MinioService.uploadFile(req.file, "partners");
                console.log('✅ Logo uploaded to MinIO:', fileName);
                data.logo = fileName;
            } else {
                console.log('ℹ️ No new file - keeping existing logo');
            }

            console.log('💾 Updating partner with data:', data);
            const partner = await PartnerService.update(req.params.id, data);
            console.log('✅ Partner updated successfully');

            res.json({ message: "Partenaire mis à jour", partner });
        } catch (error: any) {
            console.error('❌ Error updating partner:', error);
            res.status(500).json({ error: error.message });
        }
    }

    static async delete(req: Request, res: Response) {
        try {
            await PartnerService.delete(req.params.id);
            res.json({ message: "Partenaire supprimé" });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}
