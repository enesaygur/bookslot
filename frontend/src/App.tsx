import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Design from "./pages/Design";
import { AuthProvider } from "./auth/AuthProvider";
import VerifyEmail from "./pages/VerifyEmail";
import Login from "./pages/Login";
import { GuestOnly, RequireAuth } from "./components/RouteGuards";
import Register from "./pages/Register";
import Home from "./pages/Home";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/design" element={<Design />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/app" element={<Home />} />
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
