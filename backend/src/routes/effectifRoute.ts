
import { Router } from "express";

import { effectifController } from "../controllers/effectifController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    effectifController.getAll
);

router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    effectifController.getByField
); 

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    effectifController.getById
);




// Création : admin et fermier uniquement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier"]),
    effectifController.create
);

// Modification : admin et fermier uniquement
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier"]),
    effectifController.update
);

// Suppression : admin uniquement
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier"]),
    effectifController.delete
);

export default router;