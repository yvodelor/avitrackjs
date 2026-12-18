import { createCrudApi  } from "../api/crud.api";

export type Rapport = {
  id: string;
  farm_id: string;
  building_id: string;
  activite: string;
  constat: string;
  nombre_affecte: string;
  nombre_oeuf_recolte: string;
  statut_suivi: string;
  date_suivi: string;
  action_effectuee: string;
  maladie_suspectee: string;
};


export const rapportApi = createCrudApi<Rapport>('/rapport');