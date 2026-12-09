export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Inicio</h1>

        <p className="mt-1 text-gray-500">Resumen general del supermercado</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Productos</p>

          <p className="mt-2 text-3xl font-bold text-gray-800">0</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Ventas</p>

          <p className="mt-2 text-3xl font-bold text-gray-800">$0</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Clientes</p>

          <p className="mt-2 text-3xl font-bold text-gray-800">0</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Stock bajo</p>

          <p className="mt-2 text-3xl font-bold text-gray-800">0</p>
        </div>
      </div>
    </div>
  );
}
