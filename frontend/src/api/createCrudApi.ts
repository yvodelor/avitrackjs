
// src/api/createCrudApi.ts

import type { AxiosInstance } from "axios";
import axiosClient from "./axiosClient";

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type CrudApi<T extends { id: string | number }> = {
  getAll: () => Promise<T[]>;

  getById: (id: T["id"]) => Promise<T | null>;

  getByField: (
    field: string,
    value: string | number
  ) => Promise<T[]>;

  create: (data: Omit<T, "id"> | FormData) => Promise<T>;

  update: (
    id: T["id"],
    data: Partial<Omit<T, "id">> | FormData
  ) => Promise<T>;

  delete: (id: T["id"]) => Promise<boolean>;
};

// CRUD générique extensible
export const createCrudApi = <
  T extends { id: string | number },
  E extends object = {}
>(
  baseUrl: string,
  client: AxiosInstance = axiosClient,
  extensions?: (
    baseUrl: string,
    client: AxiosInstance
  ) => E
): CrudApi<T> & E => {

  const crud: CrudApi<T> = {
    getAll: async () => {
      const res = await client.get<ApiResponse<T[]>>(baseUrl);
      return res.data.data;
    },

    getById: async (id) => {
      const res = await client.get<ApiResponse<T>>(
        `${baseUrl}/${id}`
      );
      return res.data.data;
    },

    getByField: async (field, value) => {
      const res = await client.get<ApiResponse<T[]>>(
        `${baseUrl}/by`,
        { params: { field, value } }
      );
      return res.data.data;
    },

    create: async (data) => {
      const res = await client.post<ApiResponse<T>>(
        baseUrl,
        data,
        data instanceof FormData
          ? { headers: { "Content-Type": "multipart/form-data" } }
          : undefined
      );

      return res.data.data;
    },

    update: async (id, data) => {
      const res = await client.put<ApiResponse<T>>(
        `${baseUrl}/${id}`,
        data,
        data instanceof FormData
          ? { headers: { "Content-Type": "multipart/form-data" } }
          : undefined
      );

      return res.data.data;
    },

    delete: async (id) => {
      const res = await client.delete<ApiResponse<unknown>>(
        `${baseUrl}/${id}`
      );

      return res.data.success;
    },
  };

  const extra = extensions
    ? extensions(baseUrl, client)
    : ({} as E);

  return Object.assign(crud, extra);
};