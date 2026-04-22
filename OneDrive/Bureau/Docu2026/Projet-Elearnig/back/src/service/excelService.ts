import * as XLSX from 'xlsx';
import prisma from "../config/client";

export interface ParticipantExcelRow {
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
    adresse?: string;
}

export interface ImportResult {
    success: number;
    failed: number;
    errors: Array<{ row: number; email: string; error: string }>;
    createdUsers: Array<{ id: string; email: string; firstname: string; lastname: string }>;
}

/**
 * Génère un fichier Excel avec la liste des participants d'une salle
 */
export async function generateParticipantsExcel(salleId: string): Promise<Buffer> {
    // Récupérer les participants de la salle
    const participants = await prisma.salleParticipant.findMany({
        where: { salleId },
        include: {
            user: {
                select: {
                    firstname: true,
                    lastname: true,
                    email: true,
                    telephone: true,
                    adresse: true,

                }
            }
        }
    });

    // Préparer les données pour Excel
    const data = participants.map(p => ({
        'Prénom': p.user.firstname,
        'Nom': p.user.lastname,
        'Email': p.user.email,
        'Téléphone': p.user.telephone || '',
        'Adresse': p.user.adresse || '',
    }));

    // Créer le workbook
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');

    // Ajuster la largeur des colonnes
    const maxWidth = 30;
    worksheet['!cols'] = [
        { wch: maxWidth },
        { wch: maxWidth },
        { wch: maxWidth },
        { wch: 20 },
        { wch: 40 },
    ];

    // Générer le buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    return buffer;
}

/**
 * Génère un template Excel vide pour l'import
 */
export function generateTemplateExcel(): Buffer {
    const data = [
        { 'Prénom': 'Jean', 'Nom': 'Dupont', 'Email': 'jean.dupont@example.com', 'Téléphone': '0123456789', 'Adresse': '123 Rue de Paris' },
        { 'Prénom': 'Marie', 'Nom': 'Martin', 'Email': 'marie.martin@example.com', 'Téléphone': '0987654321', 'Adresse': '456 Avenue de Lyon' },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');

    // Ajuster la largeur des colonnes
    worksheet['!cols'] = [
        { wch: 20 },
        { wch: 20 },
        { wch: 35 },
        { wch: 20 },
        { wch: 40 },
    ];

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    return buffer;
}

/**
 * Valide un email
 */
function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Importe des participants depuis un fichier Excel
 */
export async function importParticipantsFromExcel(
    fileBuffer: Buffer,
    organizationId: string,
    salleId?: string
): Promise<ImportResult> {
    const result: ImportResult = {
        success: 0,
        failed: 0,
        errors: [],
        createdUsers: []
    };

    try {
        // Lire le fichier Excel
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (data.length === 0) {
            throw new Error('Le fichier Excel est vide');
        }

        // Traiter chaque ligne
        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            const rowNumber = i + 2; // +2 car Excel commence à 1 et il y a l'en-tête

            try {
                // Extraire et valider les données
                const prenom = row['Prénom'] || row['prenom'] || row['Prenom'] || '';
                const nom = row['Nom'] || row['nom'] || '';
                const email = (row['Email'] || row['email'] || '').toLowerCase().trim();
                const telephone = row['Téléphone'] || row['telephone'] || row['Telephone'] || '';
                const adresse = row['Adresse'] || row['adresse'] || '';

                // Validations
                if (!prenom || !nom || !email) {
                    result.errors.push({
                        row: rowNumber,
                        email: email || 'N/A',
                        error: 'Prénom, nom ou email manquant'
                    });
                    result.failed++;
                    continue;
                }

                if (!isValidEmail(email)) {
                    result.errors.push({
                        row: rowNumber,
                        email,
                        error: 'Email invalide'
                    });
                    result.failed++;
                    continue;
                }

                // Vérifier si l'utilisateur existe déjà
                let user = await prisma.user.findUnique({
                    where: { email }
                });

                if (user) {
                    // Vérifier si l'utilisateur appartient à la même organisation
                    if (user.organizationId !== organizationId) {
                        result.errors.push({
                            row: rowNumber,
                            email,
                            error: 'Cet email appartient à une autre organisation'
                        });
                        result.failed++;
                        continue;
                    }

                    // Mettre à jour les coordonnées si fournies
                    if (telephone || adresse) {
                        await prisma.user.update({
                            where: { id: user.id },
                            data: {
                                telephone: telephone ? telephone.toString().trim() : user.telephone,
                                adresse: adresse ? adresse.trim() : user.adresse
                            }
                        });
                    }

                    // Si une salle est spécifiée, ajouter l'utilisateur à la salle
                    if (salleId) {
                        const existingAssignment = await prisma.salleParticipant.findUnique({
                            where: {
                                salleId_userId: {
                                    salleId,
                                    userId: user.id
                                }
                            }
                        });

                        if (!existingAssignment) {
                            await prisma.salleParticipant.create({
                                data: {
                                    salleId,
                                    userId: user.id
                                }
                            });
                        }
                    }

                    result.success++;
                    result.createdUsers.push({
                        id: user.id,
                        email: user.email,
                        firstname: user.firstname,
                        lastname: user.lastname
                    });
                } else {
                    // Créer un nouveau participant (sans mot de passe pour l'instant)
                    user = await prisma.user.create({
                        data: {
                            email,
                            firstname: prenom.trim(),
                            lastname: nom.trim(),
                            username: email.split('@')[0], // Utiliser la partie avant @ de l'email
                            telephone: telephone.toString().trim(),
                            adresse: adresse.trim(),
                            password: '', // Sera défini par l'utilisateur via le lien email
                            role: 'PARTICIPANT',
                            organizationId,
                            isActive: true
                        }
                    });

                    // Si une salle est spécifiée, ajouter l'utilisateur à la salle
                    if (salleId) {
                        await prisma.salleParticipant.create({
                            data: {
                                salleId,
                                userId: user.id
                            }
                        });
                    }

                    result.success++;
                    result.createdUsers.push({
                        id: user.id,
                        email: user.email,
                        firstname: user.firstname,
                        lastname: user.lastname
                    });
                }
            } catch (error: any) {
                result.errors.push({
                    row: rowNumber,
                    email: row['Email'] || row['email'] || 'N/A',
                    error: error.message || 'Erreur inconnue'
                });
                result.failed++;
            }
        }

        return result;
    } catch (error: any) {
        throw new Error(`Erreur lors de la lecture du fichier Excel: ${error.message}`);
    }
}
