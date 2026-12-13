import { Routes, Route } from "react-router";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import GuestLayout from "./components/layouts/GuestLayout";
import AuthGuard from "./components/guards/AuthGuard";
import RoleGuard from "./components/guards/RoleGuard";
import AuthLayout from "./components/layouts/AuthLayout";
import ProfilesPage from "./features/profiles/pages/ProfilePage";
import SitesPage from "./features/sites/pages/SitesPage";
import CreateSitePage from "./features/sites/pages/CreateSitePage";
import EditSitePage from "./features/sites/pages/EditSitePage";
import NotFoundPage from "./features/notFound/pages/NotFoundPage";
import MyInterventions from "./features/intervention/pages/MyInterventions";
import InterventionDetailsPage from "./features/intervention/pages/InterventionDetailsPage";
import CreateInterventionPage from "./features/intervention/pages/CreateInterventionPage";
import NearbyInterventionsPage from "./features/intervention/pages/NearbyInterventionsPage";
import StatisticsPage from "./features/statistics/pages/StatisticsPage";

function App() {
  return (
    <>
      <Routes>

        <Route element={<GuestLayout />}>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

        </Route>
        <Route element={<AuthGuard />}>
          <Route element={<AuthLayout />}>

            <Route element={<RoleGuard allowedRoles={["client", "technician"]} />}>
              <Route path="/statistics" element={<StatisticsPage />} />              
              <Route path="/profiles" element={<ProfilesPage />} />
              <Route path="/interventions/my" element={<MyInterventions/>}/>
              <Route path="/interventions/:id" element={<InterventionDetailsPage />} />
            </Route>

            <Route element={<RoleGuard allowedRoles={["client"]} />}>

              <Route path="/interventions/new" element={<CreateInterventionPage />} />
              <Route path="/sites" element={<SitesPage />} />
              <Route path="/sites/new" element={<CreateSitePage />} />
              <Route path="/sites/:id/edit" element={<EditSitePage />} />
            </Route>

            <Route element={<RoleGuard allowedRoles={["technician"]} />}>
              <Route path="/interventions/nearby" element={<NearbyInterventionsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
