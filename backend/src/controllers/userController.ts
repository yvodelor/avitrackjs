
import { createBaseController } from "./baseController";

export const userController = createBaseController({

    table: "users",

    fields: [ "id", "name", "email", "role", "niveau_id", "phone", "actif", "created_at", "updated_ad" ],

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

