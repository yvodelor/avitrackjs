
import { Router } from "express";
import { vaccinController } from "../controllers/vaccinController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get(
    "/",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinController.getAll
);

router.get(
    "/by",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinController.getByField
);
router.get(
    "/:id",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    vaccinController.getById
);

// ADMIN ET FERMIER : création
router.post(
    "/",
    roleMiddleware(["admin"]),
    vaccinController.create
);

// ADMIN ET FERMIER : modification
router.put(
    "/:id",
    roleMiddleware(["admin"]),
    vaccinController.update
);

// ADMIN uniquement : suppression
router.delete(
    "/:id",
    roleMiddleware(["admin"]),
    vaccinController.delete
);

export default router;