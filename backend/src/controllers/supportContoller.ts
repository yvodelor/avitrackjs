
import { createBaseController } from "./baseController";

export const supportController = createBaseController({

  table: "support",
  fields: [ "id", "type", "user_id", "priority", "subject", "description", "status" ],
  access: {
    byRole: {
        admin: {},
        fermier: {
            where: "support.user_id = $USER",
            values: context => [context.userId]
        },
        veterinaire: {
            where: "support.user_id = $USER",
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
              delete: true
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
