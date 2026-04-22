import { Router } from "express";
import organizationController from "../controllers/organizationController";
import { verifyToken } from "../middleware/auth";
import { requireSuperAdmin } from "../middleware/roleMiddleware";

const router = Router();

// Toutes les routes nécessitent une authentification et le rôle SUPERADMIN
router.use(verifyToken);
router.use(requireSuperAdmin);

/**
 * @route   POST /api/organizations
 * @desc    Créer une nouvelle organisation
 * @access  SUPERADMIN only
 */
router.post("/", organizationController.createOrganization);

/**
 * @route   GET /api/organizations
 * @desc    Récupérer toutes les organisations
 * @access  SUPERADMIN only
 */
router.get("/", organizationController.getAllOrganizations);

/**
 * @route   GET /api/organizations/with-users
 * @desc    Récupérer toutes les organisations avec leurs utilisateurs
 * @access  SUPERADMIN only
 */
router.get("/with-users", organizationController.getAllOrganizationsWithUsers);

/**
 * @route   GET /api/organizations/:id
 * @desc    Récupérer une organisation par ID
 * @access  SUPERADMIN only
 */
router.get("/:id", organizationController.getOrganizationById);

/**
 * @route   PUT /api/organizations/:id
 * @desc    Mettre à jour une organisation
 * @access  SUPERADMIN only
 */
router.put("/:id", organizationController.updateOrganization);

/**
 * @route   PATCH /api/organizations/:id/deactivate
 * @desc    Désactiver une organisation
 * @access  SUPERADMIN only
 */
router.patch("/:id/deactivate", organizationController.deactivateOrganization);

/**
 * @route   PATCH /api/organizations/:id/activate
 * @desc    Activer une organisation
 * @access  SUPERADMIN only
 */
router.patch("/:id/activate", organizationController.activateOrganization);

/**
 * @route   DELETE /api/organizations/:id
 * @desc    Supprimer une organisation
 * @access  SUPERADMIN only
 */
router.delete("/:id", organizationController.deleteOrganization);

/**
 * @route   POST /api/organizations/:id/users
 * @desc    Ajouter un utilisateur à une organisation
 * @access  SUPERADMIN only
 */
router.post("/:id/users", organizationController.addUserToOrganization);

/**
 * @route   GET /api/organizations/:id/stats
 * @desc    Obtenir les statistiques d'une organisation
 * @access  SUPERADMIN only
 */
router.get("/:id/stats", organizationController.getOrganizationStats);

export default router;
