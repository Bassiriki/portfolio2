import express from 'express';
import multer from 'multer';
import {
    downloadTemplate,
    exportParticipants,
    importParticipants,
    importParticipantsGlobal
} from '../controllers/participantImportController';

const router = express.Router();

// Configuration de multer pour gérer l'upload de fichiers
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
            file.mimetype === 'application/vnd.ms-excel') {
            cb(null, true);
        } else {
            cb(new Error('Seuls les fichiers Excel (.xlsx, .xls) sont acceptés'));
        }
    }
});

// Télécharger le template Excel
router.get('/template', downloadTemplate);

// Exporter les participants d'une salle
router.get('/export/:salleId', exportParticipants);

// Importer des participants pour une salle spécifique
router.post('/import/:salleId', upload.single('file'), importParticipants);

// Importer des participants sans salle (global)
router.post('/import', upload.single('file'), importParticipantsGlobal);

export default router;
