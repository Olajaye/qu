import {
  LoginFormProps,
  SignupFormProps,
  AuthResponse,
  ResetPasswordArgs,
  RootState,
} from "@/types";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const authApi = createApi({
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
  reducerPath: "auth",
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginFormProps>({
      query: (body) => ({
        url: "/api/auth/login",
        method: "POST",
        body,
      }),
    }),
    signup: build.mutation<AuthResponse, SignupFormProps>({
      query: (body) => ({
        url: "/api/auth/signup",
        method: "POST",
        body,
      }),
    }),
    verifyEmail: build.mutation<any, any>({
      query: (body) => ({
        url: "/api/auth/verify-email",
        method: "POST",
        body,
      }),
    }),
    forgotPassword: build.mutation<any, { email: string }>({
      query: (body) => ({
        url: "/api/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),

    resetPassword: build.mutation<any, { token: string; password: string }>({
      query: ({ token, password }) => ({
        url: `/api/auth/reset-password/${token}`,
        method: "POST",
        body: { password },
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useVerifyEmailMutation,
  useResetPasswordMutation,
  useForgotPasswordMutation,
} = authApi;
