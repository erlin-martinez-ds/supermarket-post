use rusqlite::params;
use tauri::AppHandle;

use crate::database;

#[tauri::command]
pub fn listar_proveedores(
    app: AppHandle,
) -> Result<Vec<(i64, String, Option<String>, Option<String>, Option<String>)>, String> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT id, nombre, documento, telefono, direccion
            FROM proveedores
            WHERE activo = 1
            ORDER BY nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let proveedores = statement
        .query_map([], |row| {
            Ok((
                row.get(0)?,
                row.get(1)?,
                row.get(2)?,
                row.get(3)?,
                row.get(4)?,
            ))
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(proveedores)
}

#[tauri::command]
pub fn crear_proveedor(
    app: AppHandle,
    nombre: String,
    documento: Option<String>,
    telefono: Option<String>,
    direccion: Option<String>,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            INSERT INTO proveedores (
                nombre,
                documento,
                telefono,
                direccion
            )
            VALUES (?1, ?2, ?3, ?4)
            ",
            params![
                nombre.trim(),
                documento,
                telefono,
                direccion
            ],
        )
        .map_err(|error| {
            format!("No fue posible crear el proveedor: {}", error)
        })?;

    Ok(())
}

#[tauri::command]
pub fn actualizar_proveedor(
    app: AppHandle,
    id: i64,
    nombre: String,
    documento: Option<String>,
    telefono: Option<String>,
    direccion: Option<String>,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE proveedores
            SET
                nombre = ?1,
                documento = ?2,
                telefono = ?3,
                direccion = ?4
            WHERE id = ?5
            ",
            params![
                nombre.trim(),
                documento,
                telefono,
                direccion,
                id
            ],
        )
        .map_err(|error| {
            format!("No fue posible actualizar el proveedor: {}", error)
        })?;

    Ok(())
}

#[tauri::command]
pub fn eliminar_proveedor(
    app: AppHandle,
    id: i64,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE proveedores
            SET activo = 0
            WHERE id = ?1
            ",
            params![id],
        )
        .map_err(|error| {
            format!("No fue posible eliminar el proveedor: {}", error)
        })?;

    Ok(())
}