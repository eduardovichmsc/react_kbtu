import { lazy } from "react";
import { Route, Routes } from "react-router";
import { MainLayout } from "@/layouts/main-layout";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { GuestOnlyRoute } from "@/components/auth/guest-only-route";
import HomePage from "@/pages/home";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";
import NotFoundPage from "@/pages/not-found";
import OfflinePage from "@/pages/offline";

const AboutPage = lazy(() => import("@/pages/about"));
const EquipmentListPage = lazy(() => import("@/pages/equipment-list"));
const EquipmentDetailsPage = lazy(() => import("@/pages/equipment-details"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const KitsPage = lazy(() => import("@/pages/kits"));
const KitNewPage = lazy(() => import("@/pages/kit-new"));
const KitEditPage = lazy(() => import("@/pages/kit-edit"));
const RentalsPage = lazy(() => import("@/pages/rentals"));
const ProfilePage = lazy(() => import("@/pages/profile"));

export function RouterContext() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="equipment" element={<EquipmentListPage />} />
        <Route path="equipment/:id" element={<EquipmentDetailsPage />} />
        <Route path="offline" element={<OfflinePage />} />

        <Route element={<GuestOnlyRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="rentals" element={<RentalsPage />} />

          <Route path="kits">
            <Route index element={<KitsPage />} />
            <Route path="new" element={<KitNewPage />} />
            <Route path=":id/edit" element={<KitEditPage />} />
          </Route>

          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
