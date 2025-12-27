import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import  SalesAnalytics  from "./pages/SalesAnalytics";
import  PerformanceAnalytics from "./pages/PerformanceAnalytics";




function AdminPage() {
  return <h2>Admin panel</h2>;
}

function Unauthorized() {
  return <h2>Nemate prava pristupa</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics/sales"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <SalesAnalytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics/performance"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <PerformanceAnalytics />
            </ProtectedRoute>
          }
        />


        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}
