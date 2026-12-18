"use client";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { RootState } from "../redux/store";

const ProtectedRoute = ({ children }: any) => {
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  // The saved session loads just after first render. Until then the user looks
  // logged out, and redirecting would bounce a signed-in reader on every refresh.
  const rehydrated = useSelector((state: RootState) => Boolean((state as any)._persist?.rehydrated));

  useEffect(() => {
    if (rehydrated && !user.userId) router.push("/signin");
  }, [rehydrated, user.userId, router]);

  if (!rehydrated || !user.userId) return null;

  return children({ user });
};

export default ProtectedRoute;
