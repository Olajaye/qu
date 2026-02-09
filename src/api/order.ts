import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { PayPalOrderResponse, RootState } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const orderApi = createApi({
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
  reducerPath: "order",
  endpoints: (build) => ({
    createOrder: build.mutation<PayPalOrderResponse, any>({
      query: (body) => ({
        url: "/api/order/create-order",
        method: "POST",
        body,
      }),
    }),

    captureOrder: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/order/capture-order",
        method: "POST",
        body,
      }),
    }),

    getOrders: build.query<any, any>({
      query: (params) => ({
        url: "/api/order/my-orders",
        params,
      }),
    }),

    getMyOrders: build.query<any, any>({
      query: (params) => ({
        url: "/api/order/my-orders-freelancer",
        params,
      }),
    }),

    getMyOrdersById: build.query<any, string>({
      query: (orderId) => `/api/order/${orderId}`,
    }),

    getOrdersStatusById: build.query<any, string>({
      query: (Id) => `/api/order/status/${Id}`,
    }),

    submitOrderRequirement: build.mutation<any, any>({
      query: ({ body, id }) => ({
        url: `/api/order/${id}/requirements`,
        method: "PUT",
        body,
      }),
    }),

    deliverOrder: build.mutation<any, any>({
      query: ({ body, id }) => ({
        url: `/api/order/${id}/deliver`,
        method: "PUT",
        body,
      }),
    }),

    updateOrder: build.mutation<any, any>({
      query: ({ body, id }) => ({
        url: `/api/order/${id}`,
        method: "PUT",
        body,
      }),
    }),

    acceptOrder: build.mutation<any, string>({
      query: (id) => ({
        url: `/api/order/${id}/accept-delivery`,
        method: "PUT",
      }),
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useLazyGetOrdersQuery,
  useLazyGetMyOrdersQuery,
  useCaptureOrderMutation,
  useLazyGetMyOrdersByIdQuery,
  useSubmitOrderRequirementMutation,
  useUpdateOrderMutation,
  useLazyGetOrdersStatusByIdQuery,
  useDeliverOrderMutation,
  useAcceptOrderMutation,
} = orderApi;
