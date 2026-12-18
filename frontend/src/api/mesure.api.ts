import { createCrudApi  } from "../api/crud.api";

export type Mesure = {
  id: string;
  type_mesure_id: string;
  val: string;
  date: string;
  device_code: string;

};


export const mesureApi = createCrudApi<Mesure>('/mesure');