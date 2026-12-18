
import { createBaseController } from "./baseController";

export const alertController = createBaseController({

    table: "alert",

    fields: [
        "id",
        "categorie_id",
        "souche_id",
        "type_mesure_id",
        "age_min",
        "age_max",
        "val_min",
        "val_max",
        "val_limit",
        "message",
        "message_warning",
        "message_danger",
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
