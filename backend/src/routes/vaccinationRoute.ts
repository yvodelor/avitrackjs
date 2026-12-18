import { Router } from "express";
import { vaccinationController } from "../controllers/vaccinationController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get(
    "/",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinationController.getAll
);

// Recherche par champ
router.get(
    "/by",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinationController.getByField
);

// Consultation par ID
router.get(
    "/:id",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinationController.getById
);

// Création
router.post(
    "/",
    roleMiddleware(["admin", "fermier"]),
    vaccinationController.create
);

// Modification
router.put(
    "/:id",
    roleMiddleware(["admin", "fermier"]),
    vaccinationController.update
);

// Suppression
router.delete(
    "/:id",
    roleMiddleware(["admin"]),
    vaccinationController.delete
);

export default router;