import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

import { NavLink } from "react-router-dom";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const menuItems = [
    {
      label: "Inicio",
      icon: LayoutDashboard,
      path: "/",
    },
    {
      label: "Proveedores",
      icon: Truck,
      path: "/proveedores",
    },
    {
      label: "Productos",
      icon: Package,
      path: "/productos",
    },
    {
      label: "Categorías",
      icon: Boxes,
      path: "/categorias",
    },
    {
      label: "Compras",
      icon: Truck,
      path: "/compras",
    },
    {
      label: "Ventas",
      icon: ShoppingCart,
      path: "/ventas",
    },
    {
      label: "Inventario",
      icon: ClipboardList,
      path: "/inventario",
    },
    {
      label: "Clientes",
      icon: Users,
      path: "/clientes",
    },
    {
      label: "Caja",
      icon: Wallet,
      path: "/caja",
    },
    {
      label: "Reportes",
      icon: BarChart3,
      path: "/reportes",
    },
  ];

  return (
    <aside
      className={`flex h-screen flex-col bg-slate-900 text-white transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-slate-700 px-4">
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold">Supermarket POS</h1>

            <p className="text-xs text-slate-400">Punto de venta</p>
          </div>
        )}

        {collapsed && (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold">
            SP
          </div>
        )}
      </div>

      {/* Menú */}
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.label}>
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `flex w-full items-center rounded-lg px-3 py-3 text-sm transition ${
                      collapsed ? "justify-center" : "gap-3"
                    } ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={20} />

                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Botón contraer */}
      <div className="border-t border-slate-700 p-3">
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center rounded-lg px-3 py-3 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          title={collapsed ? "Expandir menú" : "Contraer menú"}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
    </aside>
  );
}
