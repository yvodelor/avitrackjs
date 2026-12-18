import { createCrudApi  } from "../api/crud.api";


export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  niveau_id: number;
  phone: string,
  actif: boolean
};
export const userApi = createCrudApi<User>('/user');