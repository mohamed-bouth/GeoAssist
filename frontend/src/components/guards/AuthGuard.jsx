import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";
import Loader from "../Loader";

export default function AuthGuard() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader />
        </div>
      );
  }

  if (!isAuthenticated) {
    console.log("isAuthenticated", isAuthenticated);
    console.log("redirect");
    return <Navigate to="/login" />;
  }

  return (
    <>
      <Outlet />
    </>
  );
}
