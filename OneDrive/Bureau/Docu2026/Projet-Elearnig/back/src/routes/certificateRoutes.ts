import { Router } from "express";
import certificateController from "../controllers/certificateController";
// import certificatePDFController from "../controllers/certificatePDFController";
import { verifyToken } from "../middleware/auth";

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(verifyToken);

/**
 * @route   POST /api/certificates/generate
 * @desc    Générer un certificat PDF
 * @access  Authenticated users
 */
// router.post("/generate", certificatePDFController.generateCertificate);

/**
 * @route   GET /api/certificates/organization/all
 * @desc    Récupérer tous les certificats d'une organisation (Admin)
 * @access  Authenticated users (Admin)
 */
router.get("/organization/all", certificateController.getOrganizationCertificates);

/**
 * @route   GET /api/certificates/user/:userId
 * @desc    Récupérer tous les certificats d'un utilisateur
 * @access  Authenticated users
 */
router.get("/user/:userId", certificateController.getUserCertificates);

/**
 * @route   GET /api/certificates/:id
 * @desc    Récupérer un certificat spécifique
 * @access  Authenticated users
 */
router.get("/:id", certificateController.getCertificateById);

export default router;
