
import { createBaseController } from "./baseController";

export const vaccinationController = createBaseController({

    table: "vaccination",

    fields: [
      "id",
      "vaccin_id",
      "building_id",
      "date",
      "vaccins",
      "remarque",
    ],

    access: {

        byRole: {

            admin: {},

            fermier: { 
                joins: [
                    
                    "JOIN building ON vaccination.building_id = building.id",
                    "JOIN farms ON building.farm_id = farms.id",
                ],
                where: "farms.user_id = $USER",
                values: context => [context.userId]
            },

            veterinaire: {
                joins: [
                    "JOIN building ON vaccination.building_id = building.id",
                    "JOIN farms ON building.farm_id = farms.id",
                    `JOIN veterinaire_ferme vf ON vf.farm_id = farms.id`
                ],
                where: `
                    vf.user_id = $USER  
                `,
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
                delete: true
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
