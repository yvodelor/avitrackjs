
import { createBaseController } from "./baseController";

export const effectifController = createBaseController({

    table: "suivi_effectifs",

    fields: [
        "id",
        "building_id", 
        "type_mouvement",
        "date_mouvement",
        "motif",
        "description",
        "quantite",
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
