import { RootState } from "@/types";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { CreateadminPayload } from "@/types";
import { Gig } from "@/types/gig";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const adminApi = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders(headers, { getState }) {
      const state = getState() as RootState;
      if (state?.user?.token) {
        headers.set("authorization", `Bearer ${state?.user?.token}`);
      }
      return headers;
    },
  }),
  reducerPath: "adminApi",
  tagTypes: ["user", "properties", "Gig"],
  endpoints: (build) => ({
    getAllUser: build.query<any, any>({
      query: () => ({
        url: "/api/admin/users",
      }),
    }),

    activateUser: build.mutation<any, any>({
      query: (id) => ({
        url: `/api/admin/users/${id}/activate`,
        method: "PUT",
      }),
    }),

    deactivateUser: build.mutation<any, any>({
      query: (id) => ({
        url: `/api/admin/users/${id}/deactivate`,
        method: "PUT",
      }),
    }),

    createadmin: build.mutation<any, CreateadminPayload>({
      query: (body) => ({
        url: "/api/admin/admins",
        method: "POST",
        body,
      }),
    }),

    getAllOrders: build.query<any, any>({
      query: (params) => ({
        url: "/api/admin/orders",
        params,
      }),
    }),

    // Fetch all gigs
    getGigs: build.query<Gig[], any>({
      query: (params) => ({
        url: "/api/gigs",
        params,
      }),
      providesTags: ["Gig"],
    }),
  }),
});

export const {
  useLazyGetAllUserQuery,
  useActivateUserMutation,
  useDeactivateUserMutation,
  useCreateadminMutation,
  useLazyGetAllOrdersQuery,
  useLazyGetGigsQuery,
} = adminApi;
