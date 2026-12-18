
import { createBaseController } from "./baseController";

export const buildingController = createBaseController({

    table: "building",

    fields: [
        "id",
        "farm_id",
        "name",
        "capacity",
        "souche_id",
        "date_initial",
        "effectif_initial"
    ],

    access: {

        byRole: {

            admin: {},

            fermier: {
                joins: [
                    "JOIN farms ON building.farm_id = farms.id"
                ],
                where: "farms.user_id = $USER",
                values: context => [context.userId]
            },

            veterinaire: {
                joins: [
                    "JOIN farms ON building.farm_id = farms.id",
                    `JOIN veterinaire_ferme vf ON vf.farm_id = farms.id`
                ],
                where: `
                    vf.user_id = $USER
                    
                `,
              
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
                create: false,
                read: true,
                update: false,
                delete: false
            }
        }
    }
});
