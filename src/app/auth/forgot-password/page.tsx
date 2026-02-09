"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { useForgotPasswordMutation } from "@/api/auth";
import { toast } from "react-toastify";

// Zod schema
const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Enter a valid email address" }),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const [forgotPassword] = useForgotPasswordMutation();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setLoading(true);
    setSubmitted(false);
    try {
      await forgotPassword({ email: data.email }).unwrap();
      reset();
      setSubmitted(true);
      toast.success("Reset link sent to your email");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-2xl shadow-2xl p-8 text-white">
        {submitted ? (
          <div className="text-center">
            {/* Success Icon */}
            <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-white mb-6">
              <svg
                className="h-10 w-10 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2 className="text-2xl font-bold">Email Sent!</h2>
            <p className="mt-2 text-gray-400 text-sm">
              We've sent a link to reset your password. Please check your inbox.
            </p>

            <Link
              href="/auth/login"
              className="mt-6 inline-flex items-center px-5 py-2.5 rounded-lg shadow-sm text-white bg-purple-600 hover:bg-purple-700 transition-colors"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            {/* Logo */}
            <div className="flex justify-center mb-8">
             <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                alt="Quewd"
                className="h-7 md:h-10 w-auto"
              />
            </div>

            <h2 className="text-2xl font-bold mb-2 text-center">
              Forgot Password?
            </h2>
            <p className="text-sm text-gray-400 mb-8 text-center">
              Enter your email and we'll send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Field with Icon */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-1 text-gray-300"
                >
                  Email address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center">
                      <Mail size={16} className="text-black" />
                    </div>
                  </span>
                  <input
                    id="email"
                    type="email"
                    {...register("email")}
                    className={`w-full pl-14 pr-4 py-3 rounded-xl bg-zinc-800 border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white ${
                      errors.email
                        ? "border-red-500"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-purple-600 text-white py-3 px-4 rounded-xl hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-black transition-all ${
                  loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Sending...
                  </span>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>

            {/* Back to Login Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Remember your password?{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-purple-400 hover:text-purple-300"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
