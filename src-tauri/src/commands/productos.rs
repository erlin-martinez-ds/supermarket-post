use rusqlite::params;
use tauri::AppHandle;

use crate::database;

#[tauri::command]
pub fn listar_productos(
    app: AppHandle,
) -> Result<
    Vec<(
        i64,
        String,
        Option<String>,
        Option<i64>,
        Option<String>,
        f64,
        f64,
        f64,
        f64,
        String,
    )>,
    String,
> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT
                productos.id,
                productos.nombre,
                productos.codigo,
                productos.categoria_id,
                categorias.nombre,
                productos.precio_compra,
                productos.precio_venta,
                productos.stock,
                productos.stock_minimo,
                productos.unidad
            FROM productos
            LEFT JOIN categorias
                ON productos.categoria_id = categorias.id
            WHERE productos.activo = 1
            ORDER BY productos.nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let productos = statement
        .query_map([], |row| {
            Ok((
                row.get(0)?,
                row.get(1)?,
                row.get(2)?,
                row.get(3)?,
                row.get(4)?,
                row.get(5)?,
                row.get(6)?,
                row.get(7)?,
                row.get(8)?,
                row.get(9)?,
            ))
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(productos)
}

#[tauri::command]
pub fn crear_producto(
    app: AppHandle,
    nombre: String,
    codigo: Option<String>,
    categoria_id: Option<i64>,
    precio_compra: f64,
    precio_venta: f64,
    stock: f64,
    stock_minimo: f64,
    unidad: String,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            INSERT INTO productos (
                nombre,
                codigo,
                categoria_id,
                precio_compra,
                precio_venta,
                stock,
                stock_minimo,
                unidad
            )
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
            ",
            params![
                nombre.trim(),
                codigo,
                categoria_id,
                precio_compra,
                precio_venta,
                stock,
                stock_minimo,
                unidad
            ],
        )
        .map_err(|error| {
            format!("No fue posible crear el producto: {}", error)
        })?;

    Ok(())
}

#[tauri::command]
pub fn actualizar_producto(
    app: AppHandle,
    id: i64,
    nombre: String,
    codigo: Option<String>,
    categoria_id: Option<i64>,
    precio_compra: f64,
    precio_venta: f64,
    stock_minimo: f64,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE productos
            SET
                nombre = ?1,
                codigo = ?2,
                categoria_id = ?3,
                precio_compra = ?4,
                precio_venta = ?5,
                stock_minimo = ?6
            WHERE id = ?7
            ",
            params![
                nombre.trim(),
                codigo,
                categoria_id,
                precio_compra,
                precio_venta,
                stock_minimo,
                id
            ],
        )
        .map_err(|error| {
            format!("No fue posible actualizar el producto: {}", error)
        })?;

    Ok(())
}

#[tauri::command]
pub fn eliminar_producto(
    app: AppHandle,
    id: i64,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE productos
            SET activo = 0
            WHERE id = ?1
            ",
            params![id],
        )
        .map_err(|error| {
            format!("No fue posible eliminar el producto: {}", error)
        })?;

    Ok(())
}