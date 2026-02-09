import { RootState } from "@/types";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const userApi = createApi({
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
  reducerPath: "userApi",
  tagTypes: ["user", "Notifications", "Earnings"],
  endpoints: (build) => ({
    updateProfile: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/user/update",
        method: "PUT",
        body,
      }),
    }),

    getProfile: build.query({
      query: () => `/api/user/profile`,
    }),

    getUserProfile: build.query({
      query: () => `/api/user/user-profile`,
    }),

    getMessages: build.query({
      query: () => `/api/chat/my-messages`,
    }),

    getAllUser: build.query<any, any>({
      query: () => `/api/user`,
    }),

    getUserById: build.query<any, string>({
      query: (Id) => `/api/user/${Id}`,
    }),

    getUserChatById: build.query<any, string>({
      query: (Id) => `/api/chat/history/${Id}`,
    }),

    getMessagesCount: build.query({
      query: () => `/api/chat/unread-count`,
    }),

    makeInquireyOnGig: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/user/inquiry",
        method: "POST",
        body,
      }),
    }),

    addToContact: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/user/addContact",
        method: "POST",
        body,
      }),
    }),

    createTask: build.mutation({
      query: (body) => ({
        url: "/api/user/task",
        method: "POST",
        body,
      }),
    }),

    getUserTask: build.query<any, any>({
      query: () => `/api/user/tasks`,
    }),

    getTaskById: build.query<any, string>({
      query: (Id) => `/api/user/task/${Id}`,
    }),

    updateTask: build.mutation({
      query: ({ id, body }) => ({
        url: `/api/user/task/${id}`,
        method: "PUT",
        body,
      }),
    }),

    getNotifications: build.query({
      query: (params) => ({
        url: "/api/notifications",
        params: {
          unread: params?.unread,
          page: params?.page,
          limit: params?.limit,
        },
      }),
      providesTags: ["Notifications"],
    }),

    markNotificationAsRead: build.mutation({
      query: ({ id }) => ({
        url: `/api/notifications/${id}/read`,
        method: "PUT",
      }),
      invalidatesTags: ["Notifications"],
    }),

    deleteNotification: build.mutation({
      query: ({ id }) => ({
        url: `/api/notifications/${id}/delete`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notifications"],
    }),

    getMyRetainUser: build.query({
      query: () => ({
        url: "/api/retainme",
      }),
    }),

    retainMe: build.mutation({
      query: (body) => ({
        url: "/api/retainme",
        method: "POST",
        body,
      }),
    }),

    getUserErning: build.query({
      query: () => ({
        url: "/api/user/earnings",
      }),
      providesTags: ["Earnings"],
    }),

    subscriptionsPlan: build.mutation({
      query: ({ id, body }) => ({
        url: `/api/subscriptions/${id}`,
        method: "POST",
        body,
      }),
    }),

    subscriptionsCapturePlan: build.mutation({
      query: (body) => ({
        url: `/api/subscriptions/capture`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useUpdateProfileMutation,
  useLazyGetUserByIdQuery,
  useLazyGetUserProfileQuery,
  useLazyGetAllUserQuery,
  useAddToContactMutation,
  useMakeInquireyOnGigMutation,
  useLazyGetProfileQuery,
  useLazyGetUserChatByIdQuery,
  useLazyGetMessagesQuery,
  useLazyGetMessagesCountQuery,
  useGetNotificationsQuery,
  useDeleteNotificationMutation,
  useMarkNotificationAsReadMutation,
  useRetainMeMutation,
  useLazyGetNotificationsQuery,
  useLazyGetUserErningQuery,
  useLazyGetMyRetainUserQuery,
  useSubscriptionsPlanMutation,
  useSubscriptionsCapturePlanMutation,
  useCreateTaskMutation,
  useLazyGetUserTaskQuery,
  useLazyGetTaskByIdQuery,
  useUpdateTaskMutation,
} = userApi;
