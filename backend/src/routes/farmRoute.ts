
import { Router } from "express";
import { farmController } from "../controllers/farmController";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get(
    "/",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    farmController.getAll
);

router.get(
    "/:id",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    farmController.getById
);

// ADMIN ET FERMIER : création
router.post(
    "/",
    roleMiddleware(["admin", "fermier"]),
    farmController.create
);

// ADMIN ET FERMIER : modification
router.put(
    "/:id",
    roleMiddleware(["admin", "fermier"]),
    farmController.update
);

// ADMIN uniquement : suppression
router.delete(
    "/:id",
    roleMiddleware(["admin"]),
    farmController.delete
);

export default router;