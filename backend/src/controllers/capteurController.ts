
import { createBaseController } from "./baseController";

export const capteurController = createBaseController({

    table: "users",

    fields: [ "id", "name", "code", "description" ],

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
              read: false,
              update: false,
              delete: false
            },

            veterinaire: {
                create: false,
                read: false,
                update: false,
                delete: false
            }
        }
    }
});

