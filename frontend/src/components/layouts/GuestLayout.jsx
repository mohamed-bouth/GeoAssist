import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";

export default function GuestLayout() {

  const { isAuthenticated } = useAuth()

  if(isAuthenticated){
      return <Navigate to="/profiles"/>    
  }
  return (
    <>
        <Outlet/>
    </>
  );
}
