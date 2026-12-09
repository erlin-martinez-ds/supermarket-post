use rusqlite::{params, Connection};
use serde::Serialize;
use tauri::AppHandle;
use crate::database;

#[derive(Serialize)]
pub struct ProductoCompra {
    pub id: i64,
    pub nombre: String,
    pub codigo: Option<String>,
    pub precio_compra: f64,
    pub stock: f64,
}

#[derive(Serialize)]
pub struct ProveedorCompra {
    pub id: i64,
    pub nombre: String,
}

#[derive(Serialize)]
pub struct CompraRegistrada {
    pub id: i64,
    pub proveedor: String,
    pub fecha: String,
    pub total: f64,
}

#[derive(Serialize, serde::Deserialize)]
pub struct DetalleCompra {
    pub producto_id: i64,
    pub producto: String,
    pub cantidad: f64,
    pub precio: f64,
    pub subtotal: f64,
}

// =====================================================
// LISTAR PROVEEDORES
// =====================================================

#[tauri::command]
pub fn listar_proveedores_compra(
    app: AppHandle,
) -> Result<Vec<ProveedorCompra>, String> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT id, nombre
            FROM proveedores
            WHERE activo = 1
            ORDER BY nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let proveedores = statement
        .query_map([], |row| {
            Ok(ProveedorCompra {
                id: row.get(0)?,
                nombre: row.get(1)?,
            })
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(proveedores)
}

// =====================================================
// LISTAR PRODUCTOS
// =====================================================

#[tauri::command]
pub fn listar_productos_compra(
    app: AppHandle,
) -> Result<Vec<ProductoCompra>, String> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT
                id,
                nombre,
                codigo,
                precio_compra,
                stock
            FROM productos
            WHERE activo = 1
            ORDER BY nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let productos = statement
        .query_map([], |row| {
            Ok(ProductoCompra {
                id: row.get(0)?,
                nombre: row.get(1)?,
                codigo: row.get(2)?,
                precio_compra: row.get(3)?,
                stock: row.get(4)?,
            })
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(productos)
}

// =====================================================
// REGISTRAR COMPRA
// =====================================================

#[tauri::command]
pub fn registrar_compra(
    app: AppHandle,
    proveedor_id: i64,
    fecha: String,
    detalles: Vec<DetalleCompra>,
) -> Result<(), String> {
    if detalles.is_empty() {
        return Err("La compra debe tener al menos un producto.".to_string());
    }

    let mut connection = database::get_connection(&app)?;

    let total: f64 = detalles.iter().map(|detalle| detalle.subtotal).sum();

    let transaction = connection
        .transaction()
        .map_err(|error| {
            format!(
                "No fue posible iniciar la transacción: {}",
                error
            )
        })?;

    // -------------------------------------------------
    // CREAR LA COMPRA
    // -------------------------------------------------

    transaction
        .execute(
            "
            INSERT INTO compras (
                proveedor_id,
                fecha,
                total
            )
            VALUES (?1, ?2, ?3)
            ",
            params![proveedor_id, fecha, total],
        )
        .map_err(|error| {
            format!("No fue posible registrar la compra: {}", error)
        })?;

    let compra_id = transaction.last_insert_rowid();

    // -------------------------------------------------
    // CREAR DETALLES Y ACTUALIZAR STOCK
    // -------------------------------------------------

    for detalle in &detalles {
        if detalle.cantidad <= 0.0 {
            return Err(
                "La cantidad de cada producto debe ser mayor que cero."
                    .to_string(),
            );
        }

        if detalle.precio < 0.0 {
            return Err(
                "El precio de compra no puede ser negativo."
                    .to_string(),
            );
        }

        let subtotal = detalle.cantidad * detalle.precio;

        transaction
            .execute(
                "
                INSERT INTO detalle_compras (
                    compra_id,
                    producto_id,
                    cantidad,
                    precio,
                    subtotal
                )
                VALUES (?1, ?2, ?3, ?4, ?5)
                ",
                params![
                    compra_id,
                    detalle.producto_id,
                    detalle.cantidad,
                    detalle.precio,
                    subtotal
                ],
            )
            .map_err(|error| {
                format!(
                    "No fue posible registrar el detalle de la compra: {}",
                    error
                )
            })?;

        // Aumentar el stock del producto
        transaction
            .execute(
                "
                UPDATE productos
                SET stock = stock + ?1,
                    precio_compra = ?2
                WHERE id = ?3
                ",
                params![
                    detalle.cantidad,
                    detalle.precio,
                    detalle.producto_id
                ],
            )
            .map_err(|error| {
                format!(
                    "No fue posible actualizar el stock: {}",
                    error
                )
            })?;
    }

    // -------------------------------------------------
    // CONFIRMAR TRANSACCIÓN
    // -------------------------------------------------

    transaction.commit().map_err(|error| {
        format!(
            "No fue posible confirmar la compra: {}",
            error
        )
    })?;

    Ok(())
}

// =====================================================
// LISTAR COMPRAS
// =====================================================

#[tauri::command]
pub fn listar_compras(
    app: AppHandle,
) -> Result<Vec<CompraRegistrada>, String> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT
                compras.id,
                proveedores.nombre,
                compras.fecha,
                compras.total
            FROM compras
            INNER JOIN proveedores
                ON compras.proveedor_id = proveedores.id
            ORDER BY compras.id DESC
            ",
        )
        .map_err(|error| error.to_string())?;

    let compras = statement
        .query_map([], |row| {
            Ok(CompraRegistrada {
                id: row.get(0)?,
                proveedor: row.get(1)?,
                fecha: row.get(2)?,
                total: row.get(3)?,
            })
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(compras)
}

// =====================================================
// OBTENER DETALLES DE UNA COMPRA
// =====================================================

#[tauri::command]
pub fn obtener_detalles_compra(
    app: AppHandle,
    compra_id: i64,
) -> Result<Vec<DetalleCompra>, String> {
    let connection: Connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT
                detalle_compras.producto_id,
                productos.nombre,
                detalle_compras.cantidad,
                detalle_compras.precio,
                detalle_compras.cantidad * detalle_compras.precio
            FROM detalle_compras
            INNER JOIN productos
                ON detalle_compras.producto_id = productos.id
            WHERE detalle_compras.compra_id = ?1
            ORDER BY productos.nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let detalles = statement
        .query_map(params![compra_id], |row| {
            Ok(DetalleCompra {
                producto_id: row.get(0)?,
                producto: row.get(1)?,
                cantidad: row.get(2)?,
                precio: row.get(3)?,
                subtotal: row.get(4)?,
            })
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(detalles)
}