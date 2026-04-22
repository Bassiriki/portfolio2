import { Request, Response } from "express";
import { CoursService } from "../service/coursServices";
import { sendContactEmail } from "../service/emailService";
import { getPublicJOIs } from "../service/joiService";
import { MinioService } from "../service/minioService";
import { PartnerService } from "../service/PartnerService";

export class PublicController {
    static async getLandingData(req: Request, res: Response) {
        try {
            const courses = await CoursService.getPublicCours();
            const partners = await PartnerService.getAll();
            const jois = await getPublicJOIs();

            const partnersWithUrls = await Promise.all(
                partners.map(async (partner: any) => {
                    if (partner.logo && !partner.logo.startsWith('http') && !partner.logo.startsWith('/uploads')) {
                        partner.logo = await MinioService.getFileUrl(partner.logo);
                    }
                    return partner;
                })
            );

            res.json({
                courses,
                partners: partnersWithUrls,
                jois
            });
        } catch (error: any) {
            console.error("Error getting landing data:", error);
            res.status(500).json({ error: error.message });
        }
    }

    static async getPublicCourses(req: Request, res: Response) {
        try {
            const courses = await CoursService.getPublicCours();
            res.json(courses);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPublicPartners(req: Request, res: Response) {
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

    static async getPublicJOIs(req: Request, res: Response) {
        try {
            const jois = await getPublicJOIs();
            res.json(jois);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async submitContactForm(req: Request, res: Response) {
        console.log("📩 Received contact form submission");
        console.log("Body:", req.body);
        try {
            const { name, email, subject, message } = req.body;

            if (!name || !email || !subject || !message) {
                console.log("❌ Missing fields in contact form");
                res.status(400).json({ error: "Tous les champs sont requis" });
                return;
            }

            console.log(`🚀 Attempting to send email from ${email}...`);
            await sendContactEmail(name, email, subject, message);
            console.log("✅ Email sent successfully");

            res.status(200).json({ message: "Email envoyé avec succès" });
        } catch (error: any) {
            console.error("❌ Error sending contact email:", error);
            res.status(500).json({ error: "Erreur lors de l'envoi du message", details: error.message });
        }
    }
}
