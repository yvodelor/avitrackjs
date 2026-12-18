
import { Router } from "express";

import { interventionController } from "../controllers/interventionController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    interventionController.getAll
);

router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    interventionController.getByField
); 

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    interventionController.getById
);




// Création : admin et fermier uniquement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "veterinaire"]),
    interventionController.create
);

// Modification : admin et fermier uniquement
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "veterinaire"]),
    interventionController.update
);

// Suppression : admin uniquement
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "veterinaire"]),
    interventionController.delete
);

export default router;