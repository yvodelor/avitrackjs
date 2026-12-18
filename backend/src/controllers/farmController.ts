import { createBaseController } from "./baseController";

export const farmController = createBaseController({

    table: "farms",

    fields: [
        "id",
        "name",
        "pays_id",
        "ville_id",
      
        "adresse"
    ],

    access: {
        byRole: {

            admin: {},

            fermier: {
                where: "farms.user_id = $USER",
                values: context => [context.userId]
            },

            veterinaire: {
                joins: [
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