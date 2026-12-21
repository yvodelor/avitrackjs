
import { Router } from "express";
import { typeMesureController } from "../controllers/typeMesureController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get( "/", 
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    typeMesureController.getAll );

router.get(  "/:id", 
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    typeMesureController.getById
);

// ADMIN ET FERMIER : création
router.post(
    "/",
    roleMiddleware(["admin"]),
    typeMesureController.create
);

// ADMIN ET FERMIER : modification
router.put(
    "/:id",
    roleMiddleware(["admin"]),
    typeMesureController.update
);

// ADMIN uniquement : suppression
router.delete(
    "/:id",
    roleMiddleware(["admin"]),
    typeMesureController.delete
);

export default router;