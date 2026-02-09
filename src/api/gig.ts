import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { RootState } from "@/types";
import { Gig } from "@/types/gig";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const gigApi = createApi({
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
  reducerPath: "gigApi",
  tagTypes: ["Gig", "Offer"],

  endpoints: (build) => ({
    // Fetch all gigs
    getGigs: build.query<Gig[], any>({
      query: (params) => ({
        url: "/api/gigs",
        params,
      }),
      providesTags: ["Gig"],
    }),

    getMyGigs: build.query<any, any>({
      query: (params) => ({
        url: "/api/gigs/my-gigs",
        params,
      }),
    }),

    getUserGigs: build.query<any, any>({
      query: (params) => ({
        url: "/api/gigs/user-gigs",
        params,
      }),
      providesTags: ["Gig"],
    }),

    // Fetch single gig by ID
    getGigById: build.query<Gig, string>({
      query: (gigId) => `/api/gigs/${gigId}`,
      providesTags: ["Gig"],
    }),

    // Create new gig
    createGig: build.mutation<Gig, any>({
      query: (body) => ({
        url: "/api/gigs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Gig"],
    }),

    // Update gig
    updateGig: build.mutation<Gig, any>({
      query: ({ gigId, body }) => ({
        url: `/api/gigs/${gigId}`,
        method: "PUT",
        body,
      }),
    }),

    // Delete gig
    deleteGig: build.mutation<{ message: string }, string>({
      query: (gigId) => ({
        url: `/api/gigs/${gigId}`,
        method: "DELETE",
      }),
    }),

    createGigReview: build.mutation<any, any>({
      query: ({ body, gigId }) => ({
        url: `/api/gigs/review/${gigId}`,
        method: "POST",
        body,
      }),
    }),

    rateGig: build.mutation<any, any>({
      query: ({ body, gigId }) => ({
        url: `/api/ratings/gigs/${gigId}`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useLazyGetGigsQuery,
  useLazyGetGigByIdQuery,
  useCreateGigMutation,
  useLazyGetMyGigsQuery,
  useUpdateGigMutation,
  useDeleteGigMutation,
  useCreateGigReviewMutation,
  useRateGigMutation,
  useLazyGetUserGigsQuery,
} = gigApi;
