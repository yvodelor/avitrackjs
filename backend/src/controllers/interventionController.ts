
import { createBaseController } from "./baseController";

export const interventionController = createBaseController({

    table: "intervention",

    fields: [
        "id",
        "date_intervention",
        "symptomes",
        "diagnostic",
        "traitement",
        "observation",
        "farm_id",
        "building_id",
        "prescription",
    ],

    access: {
        byRole: {

            admin: {},

            // Le fermier voit les interventions de ses fermes
            fermier: {
                joins: [
                    "JOIN farms ON intervention.farm_id = farms.id"
                ],
                where: "farms.user_id = $USER",
                values: context => [context.userId]
            },

            // Le vétérinaire voit les interventions
            // des fermes auxquelles il est associé
            veterinaire: {
                joins: [
                    "JOIN veterinaire_ferme vf ON vf.farm_id = intervention.farm_id"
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
                create: false,
                read: true,
                update: false,
                delete: false
            },

            veterinaire: {
                create: true,
                read: true,
                update: true,
                delete: true
            }
        }
    }
});
