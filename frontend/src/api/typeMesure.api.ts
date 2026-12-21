import { createCrudApi  } from "../api/crud.api";

export type TypeMesure = {
  id: string;
  name:string;
  code: string;
  symbole: string;
  capteur_id: string

};

export const typeMesureApi = createCrudApi<TypeMesure>('/type_mesure');