import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Proveedor {
  id: number;
  nombre: string;
}

interface Producto {
  id: number;
  nombre: string;
  codigo: string | null;
  precio_compra: number;
  stock: number;
}

interface DetalleCompra {
  producto_id: number;
  producto: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

interface Compra {
  id: number;
  proveedor: string;
  fecha: string;
  total: number;
}

interface ProductoCarrito {
  producto_id: number;
  producto: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

export default function Compras() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);

  const [proveedorId, setProveedorId] = useState("");
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [precio, setPrecio] = useState("");

  const [carrito, setCarrito] = useState<ProductoCarrito[]>([]);

  const [compraSeleccionada, setCompraSeleccionada] =
    useState<number | null>(null);

  const [detallesCompra, setDetallesCompra] =
    useState<DetalleCompra[]>([]);

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // =====================================================
  // CARGAR PROVEEDORES
  // =====================================================

  const cargarProveedores = async () => {
    try {
      const resultado = await invoke<Proveedor[]>(
        "listar_proveedores_compra"
      );

      setProveedores(resultado);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar los proveedores.");
    }
  };

  // =====================================================
  // CARGAR PRODUCTOS
  // =====================================================

  const cargarProductos = async () => {
    try {
      const resultado = await invoke<Producto[]>(
        "listar_productos_compra"
      );

      setProductos(resultado);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar los productos.");
    }
  };

  // =====================================================
  // CARGAR COMPRAS
  // =====================================================

  const cargarCompras = async () => {
    try {
      const resultado = await invoke<Compra[]>(
        "listar_compras"
      );

      setCompras(resultado);
    } catch (error) {
      console.error(error);
      setError("No fue posible cargar el historial de compras.");
    }
  };

  // =====================================================
  // CARGAR DATOS INICIALES
  // =====================================================

  useEffect(() => {
    cargarProveedores();
    cargarProductos();
    cargarCompras();
  }, []);

  // =====================================================
  // CAMBIO DE PRODUCTO
  // =====================================================

  const cambiarProducto = (id: string) => {
    setProductoId(id);

    const producto = productos.find(
      (producto) => producto.id === Number(id)
    );

    if (producto) {
      setPrecio(String(producto.precio_compra));
    } else {
      setPrecio("");
    }
  };

  // =====================================================
  // AGREGAR PRODUCTO AL CARRITO
  // =====================================================

  const agregarProducto = () => {
    setMensaje("");
    setError("");

    if (!productoId) {
      setError("Selecciona un producto.");
      return;
    }

    const cantidadNumero = Number(cantidad);
    const precioNumero = Number(precio);

    if (!cantidadNumero || cantidadNumero <= 0) {
      setError("La cantidad debe ser mayor que cero.");
      return;
    }

    if (precio === "" || precioNumero < 0) {
      setError("Ingresa un precio válido.");
      return;
    }

    const producto = productos.find(
      (producto) => producto.id === Number(productoId)
    );

    if (!producto) {
      setError("El producto seleccionado no existe.");
      return;
    }

    const productoExistente = carrito.find(
      (item) => item.producto_id === producto.id
    );

    if (productoExistente) {
      setError(
        "Este producto ya está agregado a la compra."
      );
      return;
    }

    const nuevoProducto: ProductoCarrito = {
      producto_id: producto.id,
      producto: producto.nombre,
      cantidad: cantidadNumero,
      precio: precioNumero,
      subtotal: cantidadNumero * precioNumero,
    };

    setCarrito([...carrito, nuevoProducto]);

    setProductoId("");
    setCantidad("");
    setPrecio("");
  };

  // =====================================================
  // ELIMINAR PRODUCTO DEL CARRITO
  // =====================================================

  const eliminarDelCarrito = (productoId: number) => {
    setCarrito(
      carrito.filter(
        (producto) => producto.producto_id !== productoId
      )
    );
  };

  // =====================================================
  // TOTAL
  // =====================================================

  const totalCompra = carrito.reduce(
    (total, producto) => total + producto.subtotal,
    0
  );

  // =====================================================
  // REGISTRAR COMPRA
  // =====================================================

  const registrarCompra = async () => {
    setMensaje("");
    setError("");

    if (!proveedorId) {
      setError("Selecciona un proveedor.");
      return;
    }

    if (carrito.length === 0) {
      setError(
        "Debes agregar al menos un producto a la compra."
      );
      return;
    }

    try {
      const fecha = new Date().toISOString();

      await invoke("registrar_compra", {
        proveedorId: Number(proveedorId),
        fecha,
        detalles: carrito,
      });

      setMensaje(
        "Compra registrada correctamente. El stock fue actualizado."
      );

      setProveedorId("");
      setCarrito([]);
      setProductoId("");
      setCantidad("");
      setPrecio("");

      await cargarCompras();
      await cargarProductos();
    } catch (error) {
      console.error(error);
      setError(
        "No fue posible registrar la compra."
      );
    }
  };

  // =====================================================
  // VER DETALLES
  // =====================================================

  const verDetalles = async (compraId: number) => {
    try {
      const resultado = await invoke<DetalleCompra[]>(
        "obtener_detalles_compra",
        {
          compraId,
        }
      );

      setDetallesCompra(resultado);
      setCompraSeleccionada(compraId);
    } catch (error) {
      console.error(error);
      setError(
        "No fue posible cargar los detalles de la compra."
      );
    }
  };

  // =====================================================
  // FORMATO DE MONEDA
  // =====================================================

  const formatoMoneda = (valor: number) => {
    return `$${valor.toLocaleString("es-CO")}`;
  };

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Compras
        </h1>

        <p className="mt-2 text-slate-500">
          Registra las compras de productos y actualiza el
          inventario.
        </p>
      </div>

      {/* MENSAJES */}

      {mensaje && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* =================================================
          REGISTRAR COMPRA
          ================================================= */}

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">
          Registrar compra
        </h2>

        {/* PROVEEDOR */}

        <div className="mt-6 max-w-md">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Proveedor *
          </label>

          <select
            value={proveedorId}
            onChange={(event) =>
              setProveedorId(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">
              Selecciona un proveedor
            </option>

            {proveedores.map((proveedor) => (
              <option
                key={proveedor.id}
                value={proveedor.id}
              >
                {proveedor.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* AGREGAR PRODUCTO */}

        <div className="mt-6 border-t border-slate-200 pt-6">
          <h3 className="text-sm font-semibold text-slate-700">
            Productos
          </h3>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            {/* PRODUCTO */}

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Producto
              </label>

              <select
                value={productoId}
                onChange={(event) =>
                  cambiarProducto(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  Selecciona un producto
                </option>

                {productos.map((producto) => (
                  <option
                    key={producto.id}
                    value={producto.id}
                  >
                    {producto.codigo
                      ? `${producto.codigo} - `
                      : ""}
                    {producto.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* CANTIDAD */}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Cantidad
              </label>

              <input
                type="number"
                min="1"
                step="1"
                value={cantidad}
                onChange={(event) =>
                  setCantidad(event.target.value)
                }
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* PRECIO */}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Precio de compra
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={precio}
                onChange={(event) =>
                  setPrecio(event.target.value)
                }
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={agregarProducto}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
            >
              + Agregar producto
            </button>
          </div>
        </div>

        {/* CARRITO */}

        {carrito.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    Producto
                  </th>

                  <th className="px-4 py-3 text-center font-medium">
                    Cantidad
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Precio
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Subtotal
                  </th>

                  <th className="px-4 py-3 text-center font-medium">
                    Acción
                  </th>
                </tr>
              </thead>

              <tbody>
                {carrito.map((producto) => (
                  <tr
                    key={producto.producto_id}
                    className="border-b border-slate-100"
                  >
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {producto.producto}
                    </td>

                    <td className="px-4 py-3 text-center text-slate-600">
                      {producto.cantidad}
                    </td>

                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatoMoneda(producto.precio)}
                    </td>

                    <td className="px-4 py-3 text-right font-medium text-slate-800">
                      {formatoMoneda(producto.subtotal)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          eliminarDelCarrito(
                            producto.producto_id
                          )
                        }
                        className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* TOTAL */}

            <div className="mt-6 flex flex-col items-end border-t border-slate-200 pt-4">
              <p className="text-sm text-slate-500">
                Total de la compra
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-800">
                {formatoMoneda(totalCompra)}
              </p>

              <button
                type="button"
                onClick={registrarCompra}
                className="mt-4 rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white transition hover:bg-blue-700"
              >
                Registrar compra
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =================================================
          HISTORIAL DE COMPRAS
          ================================================= */}

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Historial de compras
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Compras registradas en el sistema.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto">
          {compras.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              No hay compras registradas.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    ID
                  </th>

                  <th className="px-4 py-3 font-medium">
                    Proveedor
                  </th>

                  <th className="px-4 py-3 font-medium">
                    Fecha
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Total
                  </th>

                  <th className="px-4 py-3 text-center font-medium">
                    Acción
                  </th>
                </tr>
              </thead>

              <tbody>
                {compras.map((compra) => (
                  <tr
                    key={compra.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 text-slate-500">
                      #{compra.id}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-800">
                      {compra.proveedor}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {new Date(compra.fecha).toLocaleString(
                        "es-CO"
                      )}
                    </td>

                    <td className="px-4 py-3 text-right font-medium text-slate-800">
                      {formatoMoneda(compra.total)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          verDetalles(compra.id)
                        }
                        className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                      >
                        Ver detalles
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* =================================================
          DETALLES DE COMPRA
          ================================================= */}

      {compraSeleccionada !== null && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Detalles de la compra #{compraSeleccionada}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Productos incluidos en esta compra.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCompraSeleccionada(null);
                setDetallesCompra([]);
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cerrar
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    Producto
                  </th>

                  <th className="px-4 py-3 text-center font-medium">
                    Cantidad
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Precio
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody>
                {detallesCompra.map((detalle, index) => (
                  <tr
                    key={`${detalle.producto_id}-${index}`}
                    className="border-b border-slate-100"
                  >
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {detalle.producto}
                    </td>

                    <td className="px-4 py-3 text-center text-slate-600">
                      {detalle.cantidad}
                    </td>

                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatoMoneda(detalle.precio)}
                    </td>

                    <td className="px-4 py-3 text-right font-medium text-slate-800">
                      {formatoMoneda(detalle.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}