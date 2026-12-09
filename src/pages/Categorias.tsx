import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export default function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");

  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargarCategorias = async () => {
    try {
      const resultado = await invoke<[number, string, string | null][]>(
        "listar_categorias"
      );

      const categoriasFormateadas = resultado.map(
        ([id, nombre, descripcion]) => ({
          id,
          nombre,
          descripcion,
        })
      );

      setCategorias(categoriasFormateadas);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar las categorías.");
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const limpiarFormulario = () => {
    setNombre("");
    setDescripcion("");
    setEditandoId(null);
  };

  const guardarCategoria = async (event: React.FormEvent) => {
    event.preventDefault();

    setError("");
    setMensaje("");

    if (!nombre.trim()) {
      setError("El nombre de la categoría es obligatorio.");
      return;
    }

    try {
      if (editandoId === null) {
        await invoke("crear_categoria", {
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
        });

        setMensaje("Categoría creada correctamente.");
      } else {
        await invoke("actualizar_categoria", {
          id: editandoId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
        });

        setMensaje("Categoría actualizada correctamente.");
      }

      limpiarFormulario();
      await cargarCategorias();
    } catch (error) {
      console.error(error);

      setError(
        editandoId === null
          ? "No fue posible crear la categoría. Puede que ya exista."
          : "No fue posible actualizar la categoría."
      );
    }
  };

  const editarCategoria = (categoria: Categoria) => {
    setNombre(categoria.nombre);
    setDescripcion(categoria.descripcion || "");
    setEditandoId(categoria.id);

    setMensaje("");
    setError("");
  };

  const cancelarEdicion = () => {
    limpiarFormulario();
    setMensaje("");
    setError("");
  };

  const eliminarCategoria = async (id: number) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar esta categoría?"
    );

    if (!confirmar) return;

    try {
      await invoke("eliminar_categoria", { id });

      setMensaje("Categoría eliminada correctamente.");
      setError("");

      await cargarCategorias();

      if (editandoId === id) {
        limpiarFormulario();
      }
    } catch (error) {
      console.error(error);
      setError("No fue posible eliminar la categoría.");
    }
  };

  return (
    <div>
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Categorías
        </h1>

        <p className="mt-2 text-slate-500">
          Gestiona las categorías de los productos.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Formulario */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            {editandoId === null
              ? "Nueva categoría"
              : "Editar categoría"}
          </h2>

          <form onSubmit={guardarCategoria} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nombre
              </label>

              <input
                type="text"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                placeholder="Ej. Bebidas"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Descripción
              </label>

              <textarea
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                placeholder="Descripción de la categoría"
                rows={4}
                className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {mensaje && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {mensaje}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
            >
              {editandoId === null
                ? "Guardar categoría"
                : "Actualizar categoría"}
            </button>

            {editandoId !== null && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
            )}
          </form>
        </div>

        {/* Lista */}
        <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">
              Categorías registradas
            </h2>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
              {categorias.length} registradas
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            {categorias.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-slate-500">
                  No hay categorías registradas.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      Nombre
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Descripción
                    </th>

                    <th className="px-4 py-3 text-center font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {categorias.map((categoria) => (
                    <tr
                      key={categoria.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {categoria.nombre}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {categoria.descripcion || "Sin descripción"}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => editarCategoria(categoria)}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                          >
                            Editar
                          </button>

                          <button
                            onClick={() => eliminarCategoria(categoria.id)}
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
    </div>
  );
}