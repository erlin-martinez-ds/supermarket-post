mod database;
mod commands;

#[tauri::command]
fn get_database_info(
    app: tauri::AppHandle,
) -> Result<String, String> {
    let database_path = database::get_database_path(&app)?;

    let _connection = database::get_connection(&app)?;

    Ok(database_path.display().to_string())
}

#[tauri::command]
fn show_main_window(
    window: tauri::Window,
) -> tauri::Result<()> {
    window.show()?;
    window.set_focus()?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            database::initialize_database(app.handle())?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            show_main_window,
            get_database_info,
            commands::categorias::listar_categorias,
            commands::categorias::crear_categoria,
            commands::categorias::actualizar_categoria,
            commands::categorias::eliminar_categoria,

            commands::productos::listar_productos,
            commands::productos::crear_producto,
            commands::productos::actualizar_producto,
            commands::productos::eliminar_producto,

            commands::proveedores::listar_proveedores,
            commands::proveedores::crear_proveedor,
            commands::proveedores::actualizar_proveedor,
            commands::proveedores::eliminar_proveedor,

            commands::compras::listar_proveedores_compra,
            commands::compras::listar_productos_compra,
            commands::compras::registrar_compra,
            commands::compras::listar_compras,
            commands::compras::obtener_detalles_compra,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}