import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Design from "./pages/Design";
import { AuthProvider } from "./auth/AuthProvider";
import VerifyEmail from "./pages/VerifyEmail";
import Login from "./pages/Login";
import { GuestOnly, RequireAuth } from "./components/RouteGuards";
import Register from "./pages/Register";
import { PanelLayout } from "./components/PanelLayout";
import BusinessGate from "./pages/panel/BusinessGate";
import Today from "./pages/panel/Today";
import Services from "./pages/panel/Services";
import Schedule from "./pages/panel/Schedule";
import Booking from "./pages/booking/Booking";
import Manage from "./pages/manage/Manage";
import PaymentResult from "./pages/payment/PaymentResult";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/design" element={<Design />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/b/:slug" element={<Booking />} />
          <Route path="/manage" element={<Manage />} />
          <Route path="/payment/result" element={<PaymentResult />} />

          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<PanelLayout />}>
              <Route element={<BusinessGate />}>
                <Route path="/app" element={<Today />} />
                <Route path="/app/services" element={<Services />} />
                <Route path="/app/schedule" element={<Schedule />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
