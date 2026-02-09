import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { RootState } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const customOfferApi = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      if (state?.user?.token) {
        headers.set("authorization", `Bearer ${state.user.token}`);
      }
      return headers;
    },
  }),
  reducerPath: "customOffer",
  endpoints: (build) => ({
    createCustomOffer: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/customOffers",
        method: "POST",
        body,
      }),
    }),

    acceptCustomOffer: build.mutation<any, string>({
      query: (id) => ({
        url: `/api/customOffers/${id}/accept`,
        method: "POST",
      }),
    }),

    rejectCustomOffer: build.mutation<any, string>({
      query: (id) => ({
        url: `/api/customOffers/${id}/reject`,
        method: "POST",
      }),
    }),

    getMyAcceptedOffers: build.query<any, any>({
      query: (params) => ({
        url: "/api/customOffers/my-accepted",
        params,
      }),
    }),
  }),
});

export const {
  useCreateCustomOfferMutation,
  useAcceptCustomOfferMutation,
  useRejectCustomOfferMutation,
  useLazyGetMyAcceptedOffersQuery,
} = customOfferApi;
