
import { createCrudApi  } from "../api/crud.api";

export type Support = {
  id: string;
  type: string
  subject: string
  description: string
  status?: string;
  priority?: string;

};


export const supportApi = createCrudApi<Support>('/support');