"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Link from "next/link";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useResetPasswordMutation } from "@/api/auth";

// Schema: just password
const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include at least one uppercase letter")
    .regex(/[a-z]/, "Must include at least one lowercase letter")
    .regex(/[0-9]/, "Must include at least one number"),
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPassword({
        token: token as string,
        password: data.password,
      }).unwrap();
      toast.success("Password reset successfully!");
      router.push("/auth/login");
    } catch (error: any) {
      toast.error(error?.data?.message || "Password reset failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-4">
      <div className="w-full max-w-5xl bg-neutral-900 rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row h-auto md:h-[600px]">
        {/* Left Side - Branding */}
        <div className="hidden md:flex w-full md:w-1/2 bg-neutral-800 items-center justify-center p-8">
          <div className="text-center">
            <Link href="/" className="inline-block">
              <div className="bg-white rounded-full p-6 w-40 h-40 flex items-center justify-center mx-auto shadow-md">
                <img
                  src="/Logos/FINALS/Quewd-dark.png"
                  alt="Quewd"
                  className="h-20 w-auto"
                />
              </div>
            </Link>
            <h1 className="mt-6 text-2xl md:text-3xl font-bold text-white">
              Set Your New Password
            </h1>
            <p className="mt-2 text-gray-400 text-sm md:text-base">
              Enter a secure password to regain access to your account.
            </p>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 md:p-12">
          <div className="w-full max-w-md">
            {/* Mobile Branding */}
            <div className="block md:hidden text-center mb-10">
              <Link href="/" className="inline-block">
                <div className="bg-white rounded-full p-6 w-32 h-32 flex items-center justify-center mx-auto shadow-md">
                  <img
                    src="/Logos/FINALS/Quewd-dark.png"
                    alt="Quewd"
                    className="h-16 w-auto"
                  />
                </div>
              </Link>
              <h2 className="text-2xl font-bold text-white mt-4">
                Reset Password
              </h2>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300 mb-1"
                >
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <Lock size={18} />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    className={`w-full pl-10 pr-10 py-3 rounded-lg border bg-neutral-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.password
                        ? "border-red-500"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                    placeholder="Enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-blue-600 text-white py-3 px-4 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all ${
                  isLoading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? "Resetting..." : "Reset Password"}
              </button>
            </form>

            {/* Back to login */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Remembered your password?{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-blue-500 hover:text-blue-400"
                >
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
