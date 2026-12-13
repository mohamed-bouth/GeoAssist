import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";

export default function GuestLayout() {

  const { isAuthenticated, user } = useAuth()

  if(isAuthenticated){
    if(user.role === "client"){
      return <Navigate to="/profiles/client"/>
    }else{
      return <Navigate to="/profiles/technician"/>
    }
    
  }
  return (
    <>
        <Outlet/>
    </>
  );
}
