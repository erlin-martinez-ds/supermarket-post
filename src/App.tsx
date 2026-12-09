import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Proveedores from "./pages/Proveedores";
import Productos from "./pages/Productos";
import Categorias from "./pages/Categorias";
import Compras from "./pages/Compras";
import Ventas from "./pages/Ventas";
import Inventario from "./pages/Inventario";
import Clientes from "./pages/Clientes";
import Caja from "./pages/Caja";
import Reportes from "./pages/Reportes";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública */}
        <Route path="/login" element={<Login />} />

        {/* Rutas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />

            <Route path="/proveedores" element={<Proveedores />} />

            <Route path="/productos" element={<Productos />} />

            <Route path="/categorias" element={<Categorias />} />

            <Route path="/compras" element={<Compras />} />

            <Route path="/ventas" element={<Ventas />} />

            <Route path="/inventario" element={<Inventario />} />

            <Route path="/clientes" element={<Clientes />} />

            <Route path="/caja" element={<Caja />} />

            <Route path="/reportes" element={<Reportes />} />
          </Route>
        </Route>

        {/* Ruta desconocida */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
