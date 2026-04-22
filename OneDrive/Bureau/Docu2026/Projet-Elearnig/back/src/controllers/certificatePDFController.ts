import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import PDFDocument from "pdfkit";

const prisma = new PrismaClient();

export class CertificatePDFController {
    /**
     * Générer un certificat PDF
     * POST /api/certificates/generate
     */
    async generateCertificate(req: Request, res: Response) {
        try {
            const { prenom, nom, quizTitle, score, totalQuestions, organizationName } = req.body;

            if (!prenom || !nom || !quizTitle || score === undefined || !totalQuestions) {
                return res.status(400).json({
                    error: "Données manquantes pour générer le certificat",
                });
            }

            const percentage = Math.round((score / totalQuestions) * 100);
            const orgName = organizationName || "Holicorp";

            // Créer le document PDF
            const doc = new PDFDocument({
                size: "A4",
                layout: "landscape",
                margins: { top: 50, bottom: 50, left: 50, right: 50 },
            });

            // Headers pour le téléchargement
            const fileName = `Certificat_${prenom}_${nom}.pdf`.replace(/[^a-zA-Z0-9._-]/g, "_");
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

            // Pipe le PDF vers la réponse
            doc.pipe(res);

            // Dimensions
            const pageWidth = doc.page.width;
            const pageHeight = doc.page.height;

            // Fond blanc
            doc.rect(0, 0, pageWidth, pageHeight).fill("#FFFFFF");

            // Bordure dorée
            doc
                .rect(30, 30, pageWidth - 60, pageHeight - 60)
                .lineWidth(6)
                .stroke("#B8860B");

            // Bordure intérieure
            doc
                .rect(44, 44, pageWidth - 88, pageHeight - 88)
                .lineWidth(1)
                .stroke("#DCD2AA");

            // Logo/Titre Organisation (Top Right)
            doc
                .fontSize(20)
                .font("Helvetica-Bold")
                .fillColor("#282828")
                .text(orgName, pageWidth - 250, 110, { align: "right", width: 180 });

            // Sous-titre (Top Right)
            doc
                .fontSize(10)
                .font("Helvetica")
                .fillColor("#505050")
                .text(`${orgName} Formation — Excellence & Innovation`, pageWidth - 250, 140, { align: "right", width: 180 });

            // Ligne décorative
            doc
                .moveTo(70, 160)
                .lineTo(pageWidth - 70, 160)
                .lineWidth(8)
                .stroke("#CCE5FF");

            // Titre principal
            doc
                .fontSize(36)
                .font("Helvetica-Bold")
                .fillColor("#2C6C94")
                .text("Certificat de Réussite", 0, 200, {
                    align: "center",
                    width: pageWidth,
                });

            // Corps du certificat
            doc
                .fontSize(14)
                .font("Helvetica")
                .fillColor("#3C3C3C")
                .text("Ce certificat est décerné à", 0, 250, {
                    align: "center",
                    width: pageWidth,
                });

            // Nom du participant
            const fullName = `${prenom} ${nom}`;
            doc
                .fontSize(26)
                .font("Helvetica-Bold")
                .fillColor("#0C3882")
                .text(fullName, 0, 280, {
                    align: "center",
                    width: pageWidth,
                });

            // Détails
            doc
                .fontSize(14)
                .font("Helvetica")
                .fillColor("#3C3C3C")
                .text(
                    `pour avoir complété avec succès le quiz de formation "${quizTitle}".`,
                    100,
                    330,
                    {
                        align: "center",
                        width: pageWidth - 200,
                    }
                );

            doc.text(`Score obtenu : ${score}/${totalQuestions} (${percentage}%)`, 0, 360, {
                align: "center",
                width: pageWidth,
            });

            const dateText = `Délivré le : ${new Date().toLocaleDateString("fr-FR")}`;
            doc.text(dateText, 0, 385, {
                align: "center",
                width: pageWidth,
            });

            // Badge
            const badgeX = pageWidth - 150;
            const badgeY = 250;
            doc
                .circle(badgeX, badgeY, 48)
                .lineWidth(2)
                .stroke("#0C3882")
                .fill("#CCE5FF");

            doc
                .fontSize(12)
                .font("Helvetica-Bold")
                .fillColor("#0C3882")
                .text("CERTIFIÉ", badgeX - 30, badgeY - 5);

            // Signature
            doc
                .fontSize(12)
                .font("Helvetica-Oblique")
                .fillColor("#505050")
                .text("_________________________", 100, pageHeight - 140);

            doc.text("Directeur de la formation", 100, pageHeight - 120);
            // doc.text("Holicorp", 100, pageHeight - 100); // Removed as requested

            // Footer
            doc
                .fontSize(9)
                .font("Helvetica")
                .fillColor("#787878")
                .text(
                    `${orgName} Formation — Excellence & Innovation`,
                    0,
                    pageHeight - 40,
                    {
                        align: "center",
                        width: pageWidth,
                    }
                );

            // Finaliser le PDF
            doc.end();
        } catch (error: any) {
            console.error("Erreur génération certificat PDF:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la génération du certificat",
            });
        }
    }
}

export default new CertificatePDFController();
