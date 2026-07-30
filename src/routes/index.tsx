import { Navigate, Routes, Route } from "react-router-dom";
import { CustomerLayout, OwnerLayout, AuthLayout } from "@/shared/layout";
import { RequireAuth } from "./RequireAuth";
import {
  HomePage,
  OrderPage,
  OrderHistoryPage,
  OnboardingPage,
  LoginPage,
  CustomerSignUpPage,
  OwnerSignUpPage,
  ResetRequestPage,
  StoreManagementPage,
  MenuManagementPage,
  ReviewManagementPage,
} from "@/pages";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/signup/customer" element={<CustomerSignUpPage />} />
        <Route path="/signup/owner" element={<OwnerSignUpPage />} />
        <Route path="/reset-password" element={<ResetRequestPage />} />
      </Route>

      <Route element={<RequireAuth role="CUSTOMER" />}>
        <Route element={<CustomerLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/order/:storeId" element={<OrderPage />} />
          <Route path="/order-history" element={<OrderHistoryPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth role="OWNER" />}>
        <Route element={<OwnerLayout />}>
          <Route path="stores" element={<StoreManagementPage />} />
          <Route path="menu" element={<MenuManagementPage />} />
          <Route path="reviews" element={<ReviewManagementPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
