import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Proveedor {
  id: number;
  nombre: string;
  documento: string | null;
  telefono: string | null;
  direccion: string | null;
}

export default function Proveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);

  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");

  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [busqueda, setBusqueda] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // =========================
  // CARGAR PROVEEDORES
  // =========================

  const cargarProveedores = async () => {
    try {
      const resultado =
        await invoke<
          [number, string, string | null, string | null, string | null][]
        >("listar_proveedores");

      const proveedoresFormateados = resultado.map(
        ([id, nombre, documento, telefono, direccion]) => ({
          id,
          nombre,
          documento,
          telefono,
          direccion,
        }),
      );

      setProveedores(proveedoresFormateados);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar los proveedores.");
    }
  };

  // =========================
  // CARGAR DATOS INICIALES
  // =========================

  useEffect(() => {
    cargarProveedores();
  }, []);

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {
    setNombre("");
    setDocumento("");
    setTelefono("");
    setDireccion("");
    setEditandoId(null);
  };

  // =========================
  // GUARDAR PROVEEDOR
  // =========================

  const guardarProveedor = async (event: React.FormEvent) => {
    event.preventDefault();

    setMensaje("");
    setError("");

    if (!nombre.trim()) {
      setError("El nombre del proveedor es obligatorio.");
      return;
    }

    try {
      const datosProveedor = {
        nombre: nombre.trim(),
        documento: documento.trim() || null,
        telefono: telefono.trim() || null,
        direccion: direccion.trim() || null,
      };

      if (editandoId === null) {
        await invoke("crear_proveedor", datosProveedor);

        setMensaje("Proveedor creado correctamente.");
      } else {
        await invoke("actualizar_proveedor", {
          id: editandoId,
          ...datosProveedor,
        });

        setMensaje("Proveedor actualizado correctamente.");
      }

      limpiarFormulario();
      await cargarProveedores();
    } catch (error) {
      console.error(error);

      setError(
        editandoId === null
          ? "No fue posible crear el proveedor."
          : "No fue posible actualizar el proveedor.",
      );
    }
  };

  // =========================
  // EDITAR PROVEEDOR
  // =========================

  const editarProveedor = (proveedor: Proveedor) => {
    setNombre(proveedor.nombre);
    setDocumento(proveedor.documento || "");
    setTelefono(proveedor.telefono || "");
    setDireccion(proveedor.direccion || "");

    setEditandoId(proveedor.id);

    setMensaje("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // CANCELAR EDICIÓN
  // =========================

  const cancelarEdicion = () => {
    limpiarFormulario();
    setMensaje("");
    setError("");
  };

  // =========================
  // ELIMINAR PROVEEDOR
  // =========================

  const eliminarProveedor = async (id: number) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar este proveedor?",
    );

    if (!confirmar) return;

    try {
      await invoke("eliminar_proveedor", { id });

      setMensaje("Proveedor eliminado correctamente.");
      setError("");

      await cargarProveedores();

      if (editandoId === id) {
        limpiarFormulario();
      }
    } catch (error) {
      console.error(error);
      setError("No fue posible eliminar el proveedor.");
    }
  };

  // =========================
  // FILTRAR PROVEEDORES
  // =========================

  const proveedoresFiltrados = proveedores.filter((proveedor) => {
    const texto = busqueda.toLowerCase();

    return (
      proveedor.nombre.toLowerCase().includes(texto) ||
      proveedor.documento?.toLowerCase().includes(texto) ||
      proveedor.telefono?.toLowerCase().includes(texto)
    );
  });

  return (
    <div>
      {/* ENCABEZADO */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">Proveedores</h1>

        <p className="mt-2 text-slate-500">
          Gestiona los proveedores del supermercado.
        </p>
      </div>

      {/* MENSAJES */}

      {mensaje && (
        <div className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* FORMULARIO */}

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            {editandoId === null ? "Nuevo proveedor" : "Editar proveedor"}
          </h2>

          {editandoId !== null && (
            <button
              type="button"
              onClick={cancelarEdicion}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <form
          onSubmit={guardarProveedor}
          className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          {/* NOMBRE */}

          <div className="lg:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nombre *
            </label>

            <input
              type="text"
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              placeholder="Ej. Distribuciones La Economía"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* DOCUMENTO */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Documento
            </label>

            <input
              type="text"
              value={documento}
              onChange={(event) => setDocumento(event.target.value)}
              placeholder="NIT o documento"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* TELÉFONO */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Teléfono
            </label>

            <input
              type="text"
              value={telefono}
              onChange={(event) => setTelefono(event.target.value)}
              placeholder="Ej. 3001234567"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* DIRECCIÓN */}

          <div className="lg:col-span-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Dirección
            </label>

            <input
              type="text"
              value={direccion}
              onChange={(event) => setDireccion(event.target.value)}
              placeholder="Dirección del proveedor"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* BOTÓN */}

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
            >
              {editandoId === null
                ? "Guardar proveedor"
                : "Actualizar proveedor"}
            </button>
          </div>
        </form>
      </div>

      {/* LISTA */}

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Proveedores registrados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {proveedoresFiltrados.length} proveedor(es) encontrado(s)
            </p>
          </div>

          {/* BUSCADOR */}

          <input
            type="text"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar proveedor..."
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-80"
          />
        </div>

        {/* TABLA */}

        <div className="mt-6 overflow-x-auto">
          {proveedoresFiltrados.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-slate-500">No hay proveedores registrados.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Nombre</th>

                  <th className="px-4 py-3 font-medium">Documento</th>

                  <th className="px-4 py-3 font-medium">Teléfono</th>

                  <th className="px-4 py-3 font-medium">Dirección</th>

                  <th className="px-4 py-3 text-center font-medium">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>
                {proveedoresFiltrados.map((proveedor) => (
                  <tr
                    key={proveedor.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {proveedor.nombre}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {proveedor.documento || "-"}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {proveedor.telefono || "-"}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {proveedor.direccion || "-"}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => editarProveedor(proveedor)}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => eliminarProveedor(proveedor.id)}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
