import { Bell, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      {/* Buscador */}
      <div className="relative w-80">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          placeholder="Buscar..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Usuario */}
      <div className="flex items-center gap-5">
        <button
          className="relative text-slate-500 transition hover:text-slate-800"
          title="Notificaciones"
        >
          <Bell size={21} />

          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
            0
          </span>
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
            {user?.username.charAt(0).toUpperCase() ?? "U"}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700">
              {user?.username ?? "Usuario"}
            </p>

            <p className="text-xs text-slate-400">
              {user?.role === "admin" ? "Administrador" : "Empleado"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="ml-2 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
            title="Cerrar sesión"
          >
            <LogOut size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
