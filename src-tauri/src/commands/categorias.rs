use rusqlite::params;
use tauri::AppHandle;

use crate::database;

#[tauri::command]
pub fn listar_categorias(
    app: AppHandle,
) -> Result<Vec<(i64, String, Option<String>)>, String> {
    let connection = database::get_connection(&app)?;

    let mut statement = connection
        .prepare(
            "
            SELECT id, nombre, descripcion
            FROM categorias
            WHERE activo = 1
            ORDER BY nombre ASC
            ",
        )
        .map_err(|error| error.to_string())?;

    let categorias = statement
        .query_map([], |row| {
            Ok((
                row.get(0)?,
                row.get(1)?,
                row.get(2)?,
            ))
        })
        .map_err(|error| error.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())?;

    Ok(categorias)
}

#[tauri::command]
pub fn crear_categoria(
    app: AppHandle,
    nombre: String,
    descripcion: Option<String>,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            INSERT INTO categorias (nombre, descripcion)
            VALUES (?1, ?2)
            ",
            params![nombre.trim(), descripcion],
        )
        .map_err(|error| {
            format!(
                "No fue posible crear la categoría: {}",
                error
            )
        })?;

    Ok(())
}

#[tauri::command]
pub fn actualizar_categoria(
    app: AppHandle,
    id: i64,
    nombre: String,
    descripcion: Option<String>,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE categorias
            SET nombre = ?1,
                descripcion = ?2
            WHERE id = ?3
            ",
            params![nombre.trim(), descripcion, id],
        )
        .map_err(|error| {
            format!(
                "No fue posible actualizar la categoría: {}",
                error
            )
        })?;

    Ok(())
}

#[tauri::command]
pub fn eliminar_categoria(
    app: AppHandle,
    id: i64,
) -> Result<(), String> {
    let connection = database::get_connection(&app)?;

    connection
        .execute(
            "
            UPDATE categorias
            SET activo = 0
            WHERE id = ?1
            ",
            params![id],
        )
        .map_err(|error| {
            format!(
                "No fue posible eliminar la categoría: {}",
                error
            )
        })?;

    Ok(())
}