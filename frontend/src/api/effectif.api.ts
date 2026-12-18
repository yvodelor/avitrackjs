import { createCrudApi  } from "../api/crud.api";

export type Effectif = {
  id: string;
  building_id: string;
  type_mouvement: string;
  date_mouvement: string;
  motif: string;
  description: string;
  quantite: string;
 

};


export const effectifApi = createCrudApi<Effectif>('/effectif');