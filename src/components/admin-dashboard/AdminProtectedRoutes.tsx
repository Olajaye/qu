"use client";

import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useEffect, useState } from "react";
import ClipLoader from "react-spinners/ClipLoader";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace("/auth/login");
      return;
    }

    if (!user.isAdmin) {
      router.replace("/auth/login");
      return;
    }

    setIsChecking(false);
  }, [user, router]);

  if (isChecking || !user?.isAdmin) {
    return (
      <div className="flex items-center space-x-5 justify-center h-[50vh] bg-secondary">
        <h3 className="text-2xl text-primary">Redirecting to login...</h3>
        <div className="flex justify-center">
          <ClipLoader
            color={"#45f2ff"}
            loading={true}
            size={100}
            aria-label="Loading Spinner"
            data-testid="loader"
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
