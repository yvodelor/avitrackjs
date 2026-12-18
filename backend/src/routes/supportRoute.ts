


import { Router } from "express";
import { supportController } from "../controllers/supportContoller";

import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";

const router = Router();

router.use(authMiddleware);

// ADMIN, FERMIER ET VETERINAIRE : consultation
router.get( "/", supportController.getAll );

router.get(  "/:id", supportController.getById
);

// ADMIN ET FERMIER : création
router.post(
    "/",

    supportController.create
);

// ADMIN ET FERMIER : modification
router.put(
    "/:id",
   
    supportController.update
);

// ADMIN uniquement : suppression
router.delete(
    "/:id",
    roleMiddleware(["admin"]),
    supportController.delete
);

export default router;