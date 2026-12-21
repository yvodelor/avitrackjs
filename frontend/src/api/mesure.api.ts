import { createCrudApi } from "../api/crud.api";
import axiosClient from "../api/axiosClient";

export type Mesure = {
  id: string;
  type_mesure_id: string;
  val: string;
  date: string;
  device_code: string;
};

export const mesureApi = {
  ...createCrudApi<Mesure>('/mesure'),

  // Dernière mesure par device et par type
  getLatestByDevice: async (
    deviceCode: string,
  ): Promise<Mesure | null> => {

    const response = await axiosClient.get(
      `/mesure/latest/${encodeURIComponent(deviceCode)}`
    );

    return response.data;
  },

  // Historique récent par device et par type (facultatif)
  getRecentByDevice: async (
    deviceCode: string,
    limit: number = 100,
    typeMesureId?: number
  ): Promise<Mesure[]> => {

    const response = await axiosClient.get(
      `/mesure/recent/${encodeURIComponent(deviceCode)}`,
      {
        params: {
          limit,
          type_mesure_id: typeMesureId
        }
      }
    );

    return response.data;
  },
};