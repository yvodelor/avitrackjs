
import { createBaseController } from "./baseController";

export const typeMesureController = createBaseController({

    table: "type_mesure",

    fields: [ "id", "name", "symbole", "code", "capteur_id"],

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

