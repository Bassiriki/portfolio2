import { Request, Response } from 'express';
import prisma from '../config/client';
import { sendBulkPasswordSetupEmails } from '../service/emailService';
import {
    generateParticipantsExcel,
    generateTemplateExcel,
    importParticipantsFromExcel
} from '../service/excelService';

/**
 * Exporte la liste des participants d'une salle en Excel
 */
export async function exportParticipants(req: Request, res: Response) {
    try {
        const { salleId } = req.params;

        if (!salleId) {
            return res.status(400).json({ error: 'ID de salle requis' });
        }

        // Vérifier que la salle existe
        const salle = await prisma.salle.findUnique({
            where: { id: salleId }
        });

        if (!salle) {
            return res.status(404).json({ error: 'Salle non trouvée' });
        }

        // Générer le fichier Excel
        const buffer = await generateParticipantsExcel(salleId);

        // Envoyer le fichier
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="participants_${salle.nom}_${Date.now()}.xlsx"`);
        res.send(buffer);
    } catch (error: any) {
        console.error('Erreur export participants:', error);
        res.status(500).json({ error: error.message || 'Erreur lors de l\'export' });
    }
}

/**
 * Télécharge un template Excel vide pour l'import
 */
export async function downloadTemplate(req: Request, res: Response) {
    try {
        const buffer = generateTemplateExcel();

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="template_participants.xlsx"`);
        res.send(buffer);
    } catch (error: any) {
        console.error('Erreur téléchargement template:', error);
        res.status(500).json({ error: error.message || 'Erreur lors du téléchargement' });
    }
}

/**
 * Importe des participants depuis un fichier Excel
 */
export async function importParticipants(req: Request, res: Response) {
    try {
        const { salleId } = req.params;
        const { organizationId, sendEmails } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Fichier Excel requis' });
        }

        if (!organizationId) {
            return res.status(400).json({ error: 'ID d\'organisation requis' });
        }

        // Vérifier que la salle existe si spécifiée
        if (salleId) {
            const salle = await prisma.salle.findUnique({
                where: { id: salleId },
                include: { organization: true }
            });

            if (!salle) {
                return res.status(404).json({ error: 'Salle non trouvée' });
            }

            if (salle.organizationId !== organizationId) {
                return res.status(403).json({ error: 'Salle non autorisée pour cette organisation' });
            }
        }

        // Importer les participants
        const importResult = await importParticipantsFromExcel(
            req.file.buffer,
            organizationId,
            salleId
        );

        // Envoyer les emails si demandé et s'il y a de nouveaux utilisateurs
        let emailResults = null;
        if (sendEmails === 'true' && importResult.createdUsers.length > 0) {
            const organization = await prisma.organization.findUnique({
                where: { id: organizationId }
            });

            emailResults = await sendBulkPasswordSetupEmails(
                importResult.createdUsers.map(u => ({
                    email: u.email,
                    firstname: u.firstname,
                    lastname: u.lastname,
                    userId: u.id
                })),
                organization?.name
            );
        }

        res.json({
            success: true,
            message: `Import terminé: ${importResult.success} réussis, ${importResult.failed} échoués`,
            data: {
                ...importResult,
                emailResults
            }
        });
    } catch (error: any) {
        console.error('Erreur import participants:', error);
        res.status(500).json({ error: error.message || 'Erreur lors de l\'import' });
    }
}

/**
 * Importe des participants sans les assigner à une salle spécifique
 */
export async function importParticipantsGlobal(req: Request, res: Response) {
    try {
        const { organizationId, sendEmails } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Fichier Excel requis' });
        }

        if (!organizationId) {
            return res.status(400).json({ error: 'ID d\'organisation requis' });
        }

        // Importer les participants (sans salle)
        const importResult = await importParticipantsFromExcel(
            req.file.buffer,
            organizationId
        );

        // Envoyer les emails si demandé
        let emailResults = null;
        if (sendEmails === 'true' && importResult.createdUsers.length > 0) {
            const organization = await prisma.organization.findUnique({
                where: { id: organizationId }
            });

            emailResults = await sendBulkPasswordSetupEmails(
                importResult.createdUsers.map(u => ({
                    email: u.email,
                    firstname: u.firstname,
                    lastname: u.lastname,
                    userId: u.id
                })),
                organization?.name
            );
        }

        res.json({
            success: true,
            message: `Import terminé: ${importResult.success} réussis, ${importResult.failed} échoués`,
            data: {
                ...importResult,
                emailResults
            }
        });
    } catch (error: any) {
        console.error('Erreur import participants global:', error);
        res.status(500).json({ error: error.message || 'Erreur lors de l\'import' });
    }
}
