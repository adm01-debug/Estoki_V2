import { Suspense, lazy } from "react";
import { Route } from "react-router-dom";
import { LoadingFallback } from "@/components/common/LoadingFallback";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";

const Auth = lazy(() => import("@/pages/Auth"));
const Login = lazy(() => import("@/pages/auth/Login"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));
const VerifyEmail = lazy(() => import("@/pages/auth/VerifyEmail"));
const TwoFactorAuth = lazy(() => import("@/pages/TwoFactorAuth"));
const Unauthorized = lazy(() => import("@/pages/Unauthorized"));

export const publicRoutes = (
  <>
    <Route
      path="/auth"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <Auth />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/auth/login"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <Login />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/auth/forgot-password"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <ForgotPassword />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/auth/reset-password"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <ResetPassword />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/auth/verify-email"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <VerifyEmail />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/2fa"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <TwoFactorAuth />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="/unauthorized"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <Unauthorized />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
  </>
);
