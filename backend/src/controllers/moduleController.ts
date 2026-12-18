import { createBaseController } from "./baseController";

export const moduleController = createBaseController({

    table: "module",

    fields: [
      "id",
      "name",          
           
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
});

