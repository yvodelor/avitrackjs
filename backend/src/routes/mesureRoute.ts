import { Router } from "express";

import { mesureController } from "../controllers/mesureController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.getAll
);

// Dernière mesure de chaque type
router.get(
    "/latest/:deviceCode",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.getLatestByDevice
);

// Historique récent avec filtre par type
router.get(
    "/recent/:deviceCode",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.getRecentByDevice
);

// Recherche
router.get(
    "/search",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.search
);

// Recherche par champ
router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.getByField
);

// Recherche par ID
router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    mesureController.getById
);

// Création
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin"]),
    mesureController.create
);

// Modification
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    mesureController.update
);

// Suppression
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    mesureController.delete
);

export default router;
