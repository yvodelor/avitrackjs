import {pool} from "../config/db";
import { createBaseService } from "./baseService";


type Support = {
  id: number,
  subject: string,
  description: string
  building_id:string
  type: string

}

export const supportService = {
  ...createBaseService<Support>(
  pool,
  "support",
  ["id"],
  {
    joins:[
      ` JOIN building  ON support.building_id = building.id  `,
      ` JOIN farms  ON building.farm_id = farms.id  `,
      ` JOIN users  ON farms.user_id = users.id  `,    
    ],

    field: "user_id"
  },

 
 
)}