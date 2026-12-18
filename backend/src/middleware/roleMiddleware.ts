
import { Request, Response, NextFunction } from "express";
import { UserRole } from "../types/access";

export const roleMiddleware = (
  allowedRoles: UserRole[],
  minLevel?: number
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    // Vérifier l'authentification
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Non authentifié",
      });
    }

    // Vérifier si le compte est actif
    if (user.actif !== true) {
      return res.status(403).json({
        success: false,
        message: "Compte désactivé",
      });
    }

    // Vérifier le rôle
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Rôle non autorisé",
      });
    }

    // Vérifier le niveau d'accès si nécessaire
    if (minLevel !== undefined) {
      const niveau = Number(user.niveau_id);

      if (
        user.niveau_id == null ||
        !Number.isInteger(niveau) ||
        niveau < minLevel
      ) {
        return res.status(403).json({
          success: false,
          message: "Niveau d'accès insuffisant",
        });
      }
    }

    return next();
  };
};
