
import { Router } from "express";

import { soucheController } from "../controllers/soucheController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    soucheController.getAll
);

router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    soucheController.getByField
); 

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    soucheController.getById
);




// Création : admin et fermier uniquement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin"]),
    soucheController.create
);

// Modification : admin et fermier uniquement
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    soucheController.update
);

// Suppression : admin uniquement
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    soucheController.delete
);

export default router;