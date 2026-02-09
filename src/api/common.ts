import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { RootState } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const commonApi = createApi({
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
  reducerPath: "commmon",
  endpoints: (build) => ({
    // Fetch all category
    getCategory: build.query<any, any>({
      query: () => "/categories",
    }),
  }),
});
export const { useLazyGetCategoryQuery } = commonApi;
