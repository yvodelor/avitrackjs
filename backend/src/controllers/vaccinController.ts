
import { createBaseController } from "./baseController";

export const vaccinController = createBaseController({

    table: "vaccin",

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

            fermier: { },

            veterinaire: { }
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
