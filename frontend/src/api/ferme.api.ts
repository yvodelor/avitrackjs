// src/api/farm.api.ts

import { createCrudApi } from "./createCrudApi";
import axiosClient from "./axiosClient";

export type Farm = {
  id: number;
  name: string;
  location: string;
  user_id: number;
};

type FarmStats = {
  totalBuildings: number;
  totalDevices: number;
};

export const farmApi = createCrudApi<
  Farm,
  {
    getMyFarms: () => Promise<Farm[]>;
    getFarmStats: (id: number) => Promise<FarmStats>;
    getFarmBuildings: (id: number) => Promise<any[]>;
  }
>(
  "/farms",
  axiosClient,
  (baseUrl, client) => ({

    getMyFarms: async () => {
      const res = await client.get(`${baseUrl}/my-farms`);
      return res.data.data;
    },

    getFarmStats: async (id) => {
      const res = await client.get(
        `${baseUrl}/${id}/stats`
      );
      return res.data.data;
    },

    getFarmBuildings: async (id) => {
      const res = await client.get(
        `${baseUrl}/${id}/buildings`
      );
      return res.data.data;
    },

  })
);