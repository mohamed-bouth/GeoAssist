import { Routes, Route } from "react-router";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import GuestLayout from "./components/layouts/GuestLayout";
import AuthGuard from "./components/guards/AuthGuard";
import ClientLayout from "./components/layouts/ClientLayout";
import TechnicianLayout from "./components/layouts/TechnicianLayout";

function App() {
  return (
    <>
      <Routes>

        <Route element={<GuestLayout/>}>

              <Route path="/login" element={<LoginPage/>} />
              <Route path="/register" element={<RegisterPage/>} />
              
        </Route>
        <Route element={<AuthGuard/>}>

          <Route element={<ClientLayout/>}>

          </Route>

          <Route element={<TechnicianLayout/>}>
              <Route path="/profiles" element={<h1>profile</h1>}/>
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
