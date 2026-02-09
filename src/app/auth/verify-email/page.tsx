"use client";
import React, { FC, JSX, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useVerifyEmailMutation } from "@/api/auth";
import { BsCheckCircleFill } from "react-icons/bs";
import { FaSadTear } from "react-icons/fa";
import { toast } from "react-toastify";

interface VerificationStatusProps {
  icon: JSX.Element;
  title: string;
  message?: string;
}

const VerificationStatus: FC<VerificationStatusProps> = ({
  icon,
  title,
  message,
}) => (
  <div className="flex flex-col items-center justify-center text-center">
    <div className="mb-6">{icon}</div>
    <h3 className="text-xl font-semibold text-white">{title}</h3>
    {message && <p className="mt-2 text-gray-400">{message}</p>}

    {title === "Account Verified Successfully" && (
      <button
        className="mt-6 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
        onClick={() => (window.location.href = "/auth/login")}
      >
        Proceed To Login
      </button>
    )}
  </div>
);

const EmailVerification = () => {
  const searchParams = useSearchParams();
  const [verifyEmail, { isLoading, isSuccess, isError, isUninitialized }] =
    useVerifyEmailMutation();

  useEffect(() => {
    if (
      typeof searchParams.get("token") === "string" &&
      typeof searchParams.get("email") === "string"
    ) {
      const payload = {
        token: searchParams?.get("token") ?? "",
        email: searchParams?.get("email") ?? "",
      };
      verifyEmail(payload)
        .unwrap()
        .catch(() => {
          toast.error("Account verification failed");
        });
    }
  }, [searchParams]);

  // Loading state
  if (isLoading || isUninitialized) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center py-20 bg-black text-gray-100">
        <div className="w-full max-w-md rounded-2xl bg-gray-900 p-8 shadow-xl">
          <VerificationStatus
            icon={<FaSadTear className="w-10 h-10 text-purple-500" />}
            title="Verifying your account"
            message="Please wait a moment..."
          />
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center py-20 bg-black text-gray-100">
      <div className="w-full max-w-md rounded-2xl bg-gray-900 p-8 shadow-xl">
        {isSuccess && (
          <VerificationStatus
            icon={<BsCheckCircleFill className="w-10 h-10 text-green-500" />}
            title="Account Verified Successfully"
            message="You can now close this window."
          />
        )}
        {isError && (
          <VerificationStatus
            icon={<FaSadTear className="w-10 h-10 text-red-500" />}
            title="Account Verification Failed"
            message="Please try again or contact support."
          />
        )}
      </div>
    </main>
  );
};

export default EmailVerification;
