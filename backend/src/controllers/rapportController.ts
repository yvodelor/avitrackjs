
import { createBaseController } from "./baseController";

export const rapportController = createBaseController({

    table: "rapport",

    fields: [
         
        "farm_id",
        "building_id",
        "activite",
        "constat",
        "nombre_affecte",
        "maladie_suspectee",
        "action_effectuee",
        "nombre_oeuf_recolte",
        "statut_suivi",
        "date_suivi",
    ],

    access: {

        byRole: {

            admin: {},

            fermier: {
                joins: ["JOIN farms ON rapport.farm_id = farms.id"],
                where: "farms.user_id = $USER",
                values: context => [context.userId]
            },

            veterinaire: {
                joins: [
                    "JOIN farms ON rapport.farm_id = farms.id",
                    `JOIN veterinaire_ferme vf ON vf.farm_id = farms.id`
                ],
                where: "vf.user_id = $USER",
                values: context => [context.userId]
            }
            
        },

        permissions: {

            admin: {
                create: true,
                read: true,
                update: true,
                delete: true
            },

            fermier: {
                create: true,
                read: true,
                update: true,
                delete: false
            },

            veterinaire: {
                create: true,
                read: true,
                update: true,
                delete: false
            }
        }
    }
});
