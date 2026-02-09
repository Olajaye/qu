import React from "react";

const CheckEmail = () => {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 text-gray-100">
      <div className="bg-gray-900 shadow-2xl rounded-2xl p-8 max-w-md w-full">
        <div className="text-center">
          {/* Icon inside white circle */}
          <div className="mb-8 flex items-center justify-center">
            <div className="bg-white rounded-full p-4 shadow-lg">
              <img
                src="/icons/email-icon.svg"
                alt="Email Icon"
                className="h-12 w-12"
              />
            </div>
          </div>

          <h1 className="text-3xl font-semibold text-white mb-4">
            Check Your Email
          </h1>
          <p className="text-gray-400 mb-6">
            We’ve sent a verification email to the address you provided. Please
            check your inbox (and your spam folder) to verify your account.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center">
        <p className="text-white text-sm mb-4 md:mb-0">
          © {new Date().getFullYear()} Quewd. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default CheckEmail;
