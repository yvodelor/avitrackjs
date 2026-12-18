import { createCrudApi  } from "./crud.api";

export type Intervention = {
  id: string;
  
  date_intervention: string;
  symptomes: string;
  diagnostic: string;
  traitement: string;
  observation: string;
  prescription: string;
  farm_id?: string;
  building_id?: string


};


export const interventionApi = createCrudApi<Intervention>('/intervention');