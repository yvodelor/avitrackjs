
import { Router } from "express";

import { categorieController } from "../controllers/categorieController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    categorieController.getAll
);

router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    categorieController.getByField
); 

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    categorieController.getById
);




// Création : admin et fermier uniquement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin"]),
    categorieController.create
);

// Modification : admin et fermier uniquement
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    categorieController.update
);

// Suppression : admin uniquement
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    categorieController.delete
);

export default router;