import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "../features/auth/AuthProvider";
import { QueryProvider } from "../hooks/QueryProvider";
import { AppLayout, MemberLayout } from "./layouts/AppLayout";
import { NotFoundPage } from "../shared/pages/NotFoundPage";
import "../styles/app.css";

const LandingPage = lazy(() => import("../features/pages/PublicPages").then((module) => ({ default: module.LandingPage })));
const AuthPage = lazy(() => import("../features/pages/PublicPages").then((module) => ({ default: module.AuthPage })));
const ForgotPasswordPage = lazy(() => import("../features/pages/PublicPages").then((module) => ({ default: module.ForgotPasswordPage })));
const AdminPage = lazy(() => import("../features/pages/PlatformPages").then((module) => ({ default: module.AdminPage })));
const MemberPage = lazy(() => import("../features/pages/PlatformPages").then((module) => ({ default: module.MemberPage })));

const memberRoutes = [
  ["dashboard", "dashboard"],
  ["discover", "discover"],
  ["skills", "skills"],
  ["exchanges", "exchanges"],
  ["exchanges/:id", "exchange-details"],
  ["sessions", "sessions"],
  ["messages", "messages"],
  ["notifications", "notifications"],
  ["reviews", "reviews"],
  ["community", "community"],
  ["profile", "profile"],
  ["people/:id", "person"],
  ["settings", "settings"],
  ["help", "help"],
] as const;

const adminRoutes = [
  ["", "overview"],
  ["users", "users"],
  ["skills", "skills"],
  ["exchanges", "exchanges"],
  ["sessions", "sessions"],
  ["reviews", "reviews"],
  ["reports", "reports"],
  ["announcements", "announcements"],
  ["settings", "settings"],
] as const;

export function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="route-loading" role="status">Loading screen…</div>}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="login" element={<AuthPage mode="login" />} />
                <Route path="register" element={<AuthPage mode="register" />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="app" element={<RequireMember><MemberLayout /></RequireMember>}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  {memberRoutes.map(([path, page]) => (
                    <Route key={path} path={path} element={<MemberPage page={page} />} />
                  ))}
                </Route>
                <Route path="admin" element={<RequireMember admin><MemberLayout admin /></RequireMember>}>
                  {adminRoutes.map(([path, page]) => (
                    <Route key={path || "overview"} index={!path} path={path || undefined} element={<AdminPage page={page} />} />
                  ))}
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
}

function RequireMember({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, roleLoading, isAdmin, roleError } = useAuth();
  if (loading || (admin && user && roleLoading)) return <div className="route-loading" role="status">Checking your account…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && roleError) {
    return (
      <div className="route-loading" role="alert">
        <p>Unable to verify administrator access: {roleError}</p>
        <Link to="/app/dashboard">Return to dashboard</Link>
      </div>
    );
  }
  if (admin && !isAdmin) return <Navigate to="/app/dashboard" replace />;
  return children;
}
