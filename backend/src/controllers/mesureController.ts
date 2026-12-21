import { createBaseController } from "./baseController";
import { pool } from "../config/db";

export const mesureController = {
  ...createBaseController({

    table: "mesure",

    fields: [
      "id",
      "type_mesure_id",
      "val",
      "date",
      "device_code"
    ],

    access: {
      byRole: {
        admin: {},
        fermier: {},
        veterinaire: {}
      },

      permissions: {
        admin: {
          create: true,
          read: true,
          update: true,
          delete: true
        },

        fermier: {
          create: false,
          read: true,
          update: false,
          delete: false
        },

        veterinaire: {
          create: false,
          read: true,
          update: false,
          delete: false
        }
      }
    }
  }),

  // Dernière mesure de chaque type
  getLatestByDevice: async (req: any, res: any) => {
    try {
      const { deviceCode } = req.params;

      const result = await pool.query(
        `
        SELECT DISTINCT ON (type_mesure_id)
          id,
          type_mesure_id,
          val,
          date,
          device_code
        FROM mesure
        WHERE device_code = $1
        ORDER BY type_mesure_id, date DESC, id DESC
        `,
        [deviceCode]
      );

      return res.json(result.rows);

    } catch (error) {
      console.error("Erreur dernières mesures :", error);
      return res.status(500).json({
        message: "Erreur lors de la récupération des dernières mesures"
      });
    }
  },

  // Historique récent avec filtre facultatif
  getRecentByDevice: async (req: any, res: any) => {
    try {
      const { deviceCode } = req.params;

      const limit = Math.min(
        Math.max(Number(req.query.limit) || 100, 1),
        500
      );

      const typeMesureId = req.query.type_mesure_id
        ? Number(req.query.type_mesure_id)
        : null;

      if (
        typeMesureId !== null &&
        ![1, 2, 3, 4].includes(typeMesureId)
      ) {
        return res.status(400).json({
          message: "Type de mesure invalide"
        });
      }

      const result = await pool.query(
        `
        SELECT
          id,
          type_mesure_id,
          val,
          date,
          device_code
        FROM mesure
        WHERE device_code = $1
          AND ($3::integer IS NULL OR type_mesure_id = $3)
        ORDER BY date DESC, id DESC
        LIMIT $2
        `,
        [deviceCode, limit, typeMesureId]
      );

      return res.json(result.rows);

    } catch (error) {
      console.error("Erreur historique mesures :", error);
      return res.status(500).json({
        message: "Erreur lors de la récupération de l'historique"
      });
    }
  }
};