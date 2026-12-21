
import { createBaseController } from "./baseController";

export const deviceController = createBaseController({

    table: "device",

    fields: [
        "id",  
        "building_id", 
        "code",
        "status", 
        "module_id",
        "last_seen"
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
                delete: false
            },

            veterinaire: {
                create: true,
                read: true,
                update: true,
                delete: true
            }
        }
    }
});
