"use client";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { RootState } from "../redux/store";
import { canAccessAdminReports } from "../utils/adminAccess";

interface AuthorProtectedRouteProps {
  children: any;
}

const AuthorProtectedRoute = ({ children }: AuthorProtectedRouteProps) => {
  const router = useRouter();

  const user = useSelector((state: RootState) => state.user);
  // Wait for the saved session to load, or every refresh bounces to /signin.
  const rehydrated = useSelector((state: RootState) => Boolean((state as any)._persist?.rehydrated));

  useEffect(() => {
    if (!rehydrated) return;
    // Not logged in → redirect to signin
    if (!user.userId || user.userId === "") {
      router.push("/signin");
      return;
    }

    // Logged in but not author → redirect home
    if (!user.isAuthor && !canAccessAdminReports(user.userEmail)) {
      router.push("/");
      return;
    }
  }, [rehydrated, user, router]);

  // Pass user to child (if your structure needs it)
  if (!rehydrated || !user.userId) return null;

  return children({ user });
};

export default AuthorProtectedRoute;
