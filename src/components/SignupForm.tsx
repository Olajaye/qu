"use client";

import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import Link from "next/link";
import { Mail, Eye, EyeOff } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import TermsAndConditions from "@/components/TermsandCondition";
import { useSignupMutation } from "@/api/auth";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const signupSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  phoneNumber: z.string().min(8, { message: "Enter a valid phone number" }),
  email: z.string().email({ message: "Enter a valid email" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

type FormData = z.infer<typeof signupSchema>;

export default function SignupForm() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  const [signup] = useSignupMutation();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await signup({ ...data, agrredToTerms: agreedToTerms }).unwrap();
      toast.success("Account created successfully! Please verify your email.");
      router.push("/auth/checkEmailNotification");
    } catch (err: any) {
      toast.error("Signup failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center p-2 w-full h-screen mx-auto bg-black text-gray-100">
      <div className="w-full max-w-5xl bg-gray-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] max-h-[800px]">
        {/* Left */}
        <div className="hidden md:flex w-1/2 bg-gray-950 items-center justify-center p-8">
          <div className="text-center flex justify-center items-center flex-col">
            <Link href={"/"} className="flex items-center">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                alt="Quewd"
                className="h-10 md:h-14 w-auto"
              />
            </Link>
            <h1 className="mt-6 text-3xl font-bold text-white">
              Join Quewd Today!
            </h1>
            <p className="mt-2 text-gray-400">Start your journey with us</p>
          </div>
        </div>

        {/* Right */}
        <div className="w-full md:w-1/2 flex flex-col p-6 sm:p-8 md:p-12 overflow-y-auto">
          <div className="w-full max-w-md mx-auto">
            <div className="block md:hidden text-center mb-10">
              <Link href="/" className="inline-block">
                <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                alt="Quewd"
                className="h-10 md:h-14 w-auto"
              />
              </Link>
              <h1 className="mt-6 text-3xl font-bold text-white">
                Join Quewd Today!
              </h1>
              <p className="mt-2 text-gray-400">Start your journey with us</p>
            </div>
            <p className="text-gray-400 mb-8 font-bold text-center sm:text-left">
              Create an account to get started
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 text-gray-100"
            >
              {/* First Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  First Name
                </label>
                <input
                  {...register("firstName")}
                  placeholder="John"
                  className={`w-full px-4 py-3 rounded-xl border bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.firstName
                      ? "border-red-500"
                      : "border-gray-700 hover:border-gray-500"
                  }`}
                />
                {errors.firstName && (
                  <p className="text-sm text-red-400 mt-1">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Last Name
                </label>
                <input
                  {...register("lastName")}
                  placeholder="Doe"
                  className={`w-full px-4 py-3 rounded-xl border bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.lastName
                      ? "border-red-500"
                      : "border-gray-700 hover:border-gray-500"
                  }`}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-400 mt-1">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Phone Number
                </label>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      country={"us"}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange("+" + value);
                      }}
                      specialLabel=""
                      enableSearch
                      inputProps={{
                        name: "phone",
                        required: true,
                        className: `!w-full !py-3 !pl-14 !pr-4 !rounded-xl !border !bg-gray-900 !text-gray-100 placeholder-gray-400 focus:!outline-none focus:!ring-2 focus:!ring-blue-500 ${
                          errors.phoneNumber
                            ? "!border-red-500"
                            : "!border-gray-700 hover:!border-gray-500"
                        }`,
                        placeholder: "e.g. +1 555 123 4567",
                      }}
                      containerClass="!w-full"
                      dropdownClass="!z-[100] !bg-gray-900 !text-gray-500 !border !border-gray-700"
                      searchClass="!bg-gray-900 !text-gray-100 placeholder-gray-400"
                    />
                  )}
                />
                {errors.phoneNumber && (
                  <p className="text-sm text-red-400 mt-1">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="you@example.com"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.email
                        ? "border-red-500"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-400 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="••••••••"
                    className={`w-full px-4 pr-10 py-3 rounded-xl border bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.password
                        ? "border-red-500"
                        : "border-gray-700 hover:border-gray-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200 focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-400 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreedToTerms}
                  onChange={() => setAgreedToTerms(!agreedToTerms)}
                  className="mt-1 h-4 w-4 text-purple-600 border-gray-600 rounded bg-gray-800"
                />
                <label htmlFor="terms" className="text-sm text-gray-300">
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => setShowTerms(true)}
                    className="text-purple-500 underline hover:text-purple-400"
                  >
                    Terms and Conditions
                  </button>
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !isValid || !agreedToTerms}
                className={`w-full bg-purple-600 text-white py-3 px-4 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-black ${
                  loading || !isValid || !agreedToTerms
                    ? "opacity-60 cursor-not-allowed"
                    : "hover:bg-purple-700"
                }`}
              >
                {loading ? "Creating account..." : "Sign Up"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-purple-500 hover:text-purple-400"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showTerms && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300">
          <div className="bg-gray-900 max-w-3xl w-[90%] max-h-[90vh] overflow-y-auto p-6 rounded-xl shadow-2xl relative animate-slideIn text-gray-100">
            <button
              onClick={() => setShowTerms(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 font-bold text-xl"
            >
              ×
            </button>
            <TermsAndConditions />
          </div>
        </div>
      )}
    </div>
  );
}
