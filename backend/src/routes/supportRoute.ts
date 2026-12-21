


import { Router } from "express";
import { supportController } from "../controllers/supportContoller";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get( "/", 
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    supportController.getAll 
);

router.get(  "/:id", 
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    supportController.getById
);

// ADMIN ET FERMIER : création
router.post(
    "/",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    supportController.create
);

// ADMIN ET FERMIER : modification
router.put(
    "/:id",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    supportController.update
);

// ADMIN uniquement : suppression
router.delete(
    "/:id",
    roleMiddleware(["admin", "fermier", "veterinaire"]),
    supportController.delete
);

export default router;