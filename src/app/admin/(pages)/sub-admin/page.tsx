"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { boolean, z } from "zod";
import { useCreateadminMutation } from "@/api/admin";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { toast } from "react-toastify";

const formSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  phoneNumber: z
    .string()
    .min(4, "Phone number is required")
    .regex(/^\+\d{7,15}$/, "Enter a valid phone number with country code"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  userType: z.string().min(1, "User type is required"),
});

type CreateadminForm = z.infer<typeof formSchema>;

export default function Page() {
  const [createadmin, { isLoading }] = useCreateadminMutation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateadminForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { phoneNumber: "" },
  });

  const onSubmit = async (data: CreateadminForm) => {
    try {
      await createadmin({ ...data, isSubAdmin: true }).unwrap(); // ✅ Added isSubAdmin: true
      // toast.success ("Subadmin created successfully!");
      // Toast.success("Subadmin created successfully!");
      reset();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create subadmin");
      // Toast.error(error?.data?.message || "Failed to create subadmin");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-lg bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Create Sub-admin
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* First Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <input
              {...register("firstName")}
              placeholder="Enter first name"
              className="w-full p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-1">
                {errors.firstName.message}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <input
              {...register("lastName")}
              placeholder="Enter last name"
              className="w-full p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-1">
                {errors.lastName.message}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <Controller
              name="phoneNumber"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  country={"us"}
                  value={field.value?.replace("+", "")}
                  onChange={(value) => field.onChange("+" + value)}
                  specialLabel=""
                  enableSearch
                  inputProps={{
                    name: "phone",
                    required: true,
                    className: `!w-full !py-3 !pl-14 !pr-4 !rounded-lg !border !text-gray-800 placeholder-gray-500 ${
                      errors.phoneNumber
                        ? "!border-red-500"
                        : "!border-gray-400 hover:!border-gray-400"
                    }`,
                    placeholder: "e.g. +1 555 123 4567",
                  }}
                  containerClass="!w-full"
                  dropdownClass="!z-[100] text-gray-800 !bg-white"
                />
              )}
            />
            {errors.phoneNumber && (
              <p className="text-sm text-red-600 mt-1">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email")}
              placeholder="Enter email address"
              className="w-full p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password with Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                {...register("password")}
                placeholder="Enter password"
                className="w-full p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* User Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User Type
            </label>
            <select
              {...register("userType")}
              className="w-full p-3 border rounded-lg border-gray-400 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
            >
              <option value="">Select User Type</option>
              <option value="SUBADMIN">Subadmin</option>
            </select>
            {errors.userType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.userType.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Subadmin"}
          </button>
        </form>
      </div>
    </div>
  );
}
