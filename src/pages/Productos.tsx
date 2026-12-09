import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Categoria {
  id: number;
  nombre: string;
}

interface Producto {
  id: number;
  nombre: string;
  codigo: string | null;
  categoriaId: number | null;
  categoriaNombre: string | null;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  unidad: string;
}

export default function Productos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [unidad, setUnidad] = useState("unidad");

  const [precioCompra, setPrecioCompra] = useState("");
  const [precioVenta, setPrecioVenta] = useState("");

  const [stock, setStock] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");

  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [busqueda, setBusqueda] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // =========================
  // CARGAR CATEGORÍAS
  // =========================

  const cargarCategorias = async () => {
    try {
      const resultado =
        await invoke<[number, string, string | null][]>("listar_categorias");

      const categoriasFormateadas = resultado.map(([id, nombre]) => ({
        id,
        nombre,
      }));

      setCategorias(categoriasFormateadas);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar las categorías.");
    }
  };

  // =========================
  // CARGAR PRODUCTOS
  // =========================

  const cargarProductos = async () => {
    try {
      const resultado =
        await invoke<
          [
            number,
            string,
            string | null,
            number | null,
            string | null,
            number,
            number,
            number,
            number,
            string,
          ][]
        >("listar_productos");

      const productosFormateados = resultado.map(
        ([
          id,
          nombre,
          codigo,
          categoriaId,
          categoriaNombre,
          precioCompra,
          precioVenta,
          stock,
          stockMinimo,
          unidad,
        ]) => ({
          id,
          nombre,
          codigo,
          categoriaId,
          categoriaNombre,
          precioCompra,
          precioVenta,
          stock,
          stockMinimo,
          unidad,
        }),
      );

      setProductos(productosFormateados);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar los productos.");
    }
  };

  // =========================
  // CARGAR DATOS INICIALES
  // =========================

  useEffect(() => {
    cargarCategorias();
    cargarProductos();
  }, []);

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {
    setNombre("");
    setCodigo("");
    setCategoriaId("");
    setUnidad("unidad");
    setPrecioCompra("");
    setPrecioVenta("");
    setStock("");
    setStockMinimo("");
    setEditandoId(null);
  };

  // =========================
  // GUARDAR PRODUCTO
  // =========================

  const guardarProducto = async (event: React.FormEvent) => {
    event.preventDefault();

    setMensaje("");
    setError("");

    if (!nombre.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    if (!precioVenta || Number(precioVenta) <= 0) {
      setError("El precio de venta debe ser mayor a cero.");
      return;
    }

    try {
      if (editandoId === null) {
        await invoke("crear_producto", {
          nombre: nombre.trim(),
          codigo: codigo.trim() || null,
          categoriaId: categoriaId ? Number(categoriaId) : null,
          precioCompra: Number(precioCompra) || 0,
          precioVenta: Number(precioVenta),
          stock: Number(stock) || 0,
          stockMinimo: Number(stockMinimo) || 0,
          unidad,
        });

        setMensaje("Producto creado correctamente.");
      } else {
        await invoke("actualizar_producto", {
          id: editandoId,
          nombre: nombre.trim(),
          codigo: codigo.trim() || null,
          categoriaId: categoriaId ? Number(categoriaId) : null,
          precioCompra: Number(precioCompra) || 0,
          precioVenta: Number(precioVenta),
          stockMinimo: Number(stockMinimo) || 0,
          unidad,
        });

        setMensaje("Producto actualizado correctamente.");
      }

      limpiarFormulario();
      await cargarProductos();
    } catch (error) {
      console.error(error);

      setError(
        editandoId === null
          ? "No fue posible crear el producto. El código podría estar repetido."
          : "No fue posible actualizar el producto.",
      );
    }
  };

  // =========================
  // EDITAR PRODUCTO
  // =========================

  const editarProducto = (producto: Producto) => {
    setNombre(producto.nombre);
    setCodigo(producto.codigo || "");
    setCategoriaId(producto.categoriaId ? String(producto.categoriaId) : "");
    setUnidad(producto.unidad || "unidad");
    setPrecioCompra(String(producto.precioCompra));
    setPrecioVenta(String(producto.precioVenta));
    setStock(String(producto.stock));
    setStockMinimo(String(producto.stockMinimo));

    setEditandoId(producto.id);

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
  // ELIMINAR PRODUCTO
  // =========================

  const eliminarProducto = async (id: number) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar este producto?",
    );

    if (!confirmar) return;

    try {
      await invoke("eliminar_producto", { id });

      setMensaje("Producto eliminado correctamente.");
      setError("");

      await cargarProductos();

      if (editandoId === id) {
        limpiarFormulario();
      }
    } catch (error) {
      console.error(error);
      setError("No fue posible eliminar el producto.");
    }
  };

  // =========================
  // FILTRAR PRODUCTOS
  // =========================

  const productosFiltrados = productos.filter((producto) => {
    const texto = busqueda.toLowerCase();

    return (
      producto.nombre.toLowerCase().includes(texto) ||
      producto.codigo?.toLowerCase().includes(texto) ||
      producto.categoriaNombre?.toLowerCase().includes(texto)
    );
  });

  return (
    <div>
      {/* ENCABEZADO */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">Productos</h1>

        <p className="mt-2 text-slate-500">
          Gestiona los productos y el inventario del supermercado.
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
            {editandoId === null ? "Nuevo producto" : "Editar producto"}
          </h2>

          {editandoId !== null && (
            <button
              onClick={cancelarEdicion}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <form
          onSubmit={guardarProducto}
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
              placeholder="Ej. Cacao"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* CÓDIGO */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Código
            </label>

            <input
              type="text"
              value={codigo}
              onChange={(event) => setCodigo(event.target.value)}
              placeholder="Ej. 770123456"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* CATEGORÍA */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Categoría
            </label>

            <select
              value={categoriaId}
              onChange={(event) => setCategoriaId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Sin categoría</option>

              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* UNIDAD */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Unidad de medida
            </label>

            {editandoId === null ? (
              <select
                value={unidad}
                onChange={(event) => setUnidad(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="unidad">Unidad</option>
                <option value="kg">Kilogramo (kg)</option>
                <option value="g">Gramo (g)</option>
                <option value="lb">Libra (lb)</option>
                <option value="litro">Litro</option>
                <option value="ml">Mililitro (ml)</option>
                <option value="bolsa">Bolsa</option>
                <option value="caja">Caja</option>
              </select>
            ) : (
              <div className="flex h-[42px] items-center rounded-lg border border-slate-200 bg-slate-100 px-3 text-slate-600">
                <span className="font-medium">{unidad || "unidad"}</span>

                <span className="ml-auto text-xs text-slate-400">
                  No editable
                </span>
              </div>
            )}

            {editandoId !== null && (
              <p className="mt-1 text-xs text-slate-500">
                La unidad de medida no puede modificarse después de crear el
                producto.
              </p>
            )}
          </div>

          {/* PRECIO COMPRA */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Precio compra
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={precioCompra}
              onChange={(event) => setPrecioCompra(event.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* PRECIO VENTA */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Precio venta *
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={precioVenta}
              onChange={(event) => setPrecioVenta(event.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* STOCK */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {editandoId === null ? "Stock inicial" : "Stock actual"}
            </label>

            {editandoId === null ? (
              <input
                type="number"
                min="0"
                step="0.01"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            ) : (
              <div className="flex h-[42px] items-center rounded-lg border border-slate-200 bg-slate-100 px-3 text-slate-600">
                <span className="font-medium">
                  {stock || "0"} {unidad}
                </span>

                <span className="ml-auto text-xs text-slate-400">
                  No editable
                </span>
              </div>
            )}

            {editandoId !== null && (
              <p className="mt-1 text-xs text-slate-500">
                El stock solo puede cambiar mediante compras, ventas o ajustes
                de inventario.
              </p>
            )}
          </div>

          {/* STOCK MÍNIMO */}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Stock mínimo
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={stockMinimo}
              onChange={(event) => setStockMinimo(event.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          {/* BOTÓN */}

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
            >
              {editandoId === null ? "Guardar producto" : "Actualizar producto"}
            </button>
          </div>
        </form>
      </div>

      {/* LISTA */}

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Productos registrados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {productosFiltrados.length} producto(s) encontrado(s)
            </p>
          </div>

          {/* BUSCADOR */}

          <input
            type="text"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, código o categoría..."
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-80"
          />
        </div>

        <div className="mt-6 overflow-x-auto">
          {productosFiltrados.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              No hay productos registrados.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Código</th>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 text-right font-medium">Compra</th>
                  <th className="px-4 py-3 text-right font-medium">Venta</th>
                  <th className="px-4 py-3 text-center font-medium">Stock</th>
                  <th className="px-4 py-3 text-center font-medium">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>
                {productosFiltrados.map((producto) => {
                  const stockBajo = producto.stock <= producto.stockMinimo;

                  return (
                    <tr
                      key={producto.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-slate-500">
                        {producto.codigo || "-"}
                      </td>

                      <td className="px-4 py-3 font-medium text-slate-800">
                        {producto.nombre}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {producto.categoriaNombre || "Sin categoría"}
                      </td>

                      <td className="px-4 py-3 text-right text-slate-600">
                        ${producto.precioCompra.toLocaleString("es-CO")}
                      </td>

                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        ${producto.precioVenta.toLocaleString("es-CO")}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            stockBajo
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {producto.stock} {producto.unidad}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => editarProducto(producto)}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                          >
                            Editar
                          </button>

                          <button
                            onClick={() => eliminarProducto(producto.id)}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
