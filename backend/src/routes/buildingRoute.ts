/*import { createCrudRoutes } from "./baseRoute";
import { buildingController } from "../controllers/buildingController";

export default createCrudRoutes( buildingController, {
    protectedRoutes: [ 'delete']
})
    */



import { Router } from "express";

import { buildingController } from "../controllers/buildingController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

// Lecture : tous les rôles authentifiés
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    buildingController.getAll
);

router.get(
    "/by",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    buildingController.getByField
); 

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    buildingController.getById
);




// Création : admin et fermier uniquement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "fermier"]),
    buildingController.create
);

// Modification : admin et fermier uniquement
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin", "fermier"]),
    buildingController.update
);

// Suppression : admin uniquement
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    buildingController.delete
);

export default router;