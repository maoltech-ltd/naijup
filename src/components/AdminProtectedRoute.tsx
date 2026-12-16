"use client";

import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { RootState } from "../redux/store";
import { canAccessAdminReports } from "../utils/adminAccess";

interface AdminProtectedRouteProps {
  children: any;
}

const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  // Wait for the saved session to load, or every refresh bounces to /signin.
  const rehydrated = useSelector((state: RootState) => Boolean((state as any)._persist?.rehydrated));

  useEffect(() => {
    if (!rehydrated) return;
    if (!user.userId || user.userId === "") {
      router.push("/signin");
      return;
    }

    if (!canAccessAdminReports(user.userEmail)) {
      router.push("/");
    }
  }, [rehydrated, router, user]);

  if (!rehydrated || !user.userId) return null;

  return children({ user });
};

export default AdminProtectedRoute;
