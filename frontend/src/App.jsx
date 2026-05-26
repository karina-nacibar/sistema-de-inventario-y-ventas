import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Productos from "./pages/Productos";
import Ventas from "./pages/Ventas";
import HistorialVentas from "./pages/HistorialVentas";
import Graficos from "./pages/Graficos";
import Dashboard from "./pages/Dashboard";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// =========================
// LAYOUT
// =========================
function Layout() {
  const location = useLocation();

  return (
    <div>
      {/* 🔥 Navbar solo si NO estás en login o register */}
      {location.pathname !== "/" &&
        location.pathname !== "/register" && <Navbar />}

      <Routes>
        {/* =========================
            RUTAS PÚBLICAS
        ========================= */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* =========================
            RUTAS PROTEGIDAS
        ========================= */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <Productos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ventas"
          element={
            <ProtectedRoute>
              <Ventas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/historial"
          element={
            <ProtectedRoute>
              <HistorialVentas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/graficos"
          element={
            <ProtectedRoute>
              <Graficos />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

// =========================
// APP PRINCIPAL
// =========================
function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;