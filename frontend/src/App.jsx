import { Routes, Route } from "react-router";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import GuestLayout from "./components/layouts/GuestLayout";
import AuthGuard from "./components/guards/AuthGuard";
import RoleGuard from "./components/guards/RoleGuard";
import ClientLayout from "./components/layouts/ClientLayout";
import TechnicianLayout from "./components/layouts/TechnicianLayout";
import ProfilesPage from "./features/profiles/pages/ProfilePage";
import SitesPage from "./features/sites/pages/SitesPage";
import CreateSitePage from "./features/sites/pages/CreateSitePage";
import EditSitePage from "./features/sites/pages/EditSitePage";
import NotFoundPage from "./features/notFound/pages/NotFoundPage";

function App() {
  return (
    <>
      <Routes>

        <Route element={<GuestLayout />}>

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

        </Route>
        <Route element={<AuthGuard />}>

          <Route element={<RoleGuard allowedRoles={["client"]} />}>
            <Route element={<ClientLayout />}>
              <Route path="/profiles/client" element={<ProfilesPage />} />
              <Route path="/sites" element={<SitesPage />} />
              <Route path="/sites/new" element={<CreateSitePage />} />
              <Route path="/sites/:id/edit" element={<EditSitePage />} />
            </Route>
          </Route>

          <Route element={<RoleGuard allowedRoles={["technician"]} />}>
            <Route element={<TechnicianLayout />}>
              <Route path="/profiles/technician" element={<ProfilesPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
