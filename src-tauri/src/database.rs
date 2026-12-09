use rusqlite::Connection;
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

pub fn get_database_path(app: &AppHandle) -> Result<PathBuf, String> {
    let app_data_dir = app
        .path()
        .app_local_data_dir()
        .map_err(|error| {
            format!(
                "No fue posible obtener el directorio de datos: {}",
                error
            )
        })?;

    fs::create_dir_all(&app_data_dir).map_err(|error| {
        format!(
            "No fue posible crear el directorio de datos: {}",
            error
        )
    })?;

    Ok(app_data_dir.join("supermarket.db"))
}

pub fn get_connection(app: &AppHandle) -> Result<Connection, String> {
    let database_path = get_database_path(app)?;

    println!("Base de datos: {}", database_path.display());

    Connection::open(&database_path).map_err(|error| {
        format!(
            "No fue posible abrir la base de datos: {}",
            error
        )
    })
}

pub fn initialize_database(app: &AppHandle) -> Result<(), String> {
    let connection = get_connection(app)?;

    connection
        .execute_batch(
            "
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                usuario TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                rol TEXT NOT NULL DEFAULT 'empleado',
                activo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS categorias (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL UNIQUE,
                descripcion TEXT,
                activo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS productos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                codigo TEXT UNIQUE,
                categoria_id INTEGER,
                precio_compra REAL NOT NULL DEFAULT 0,
                precio_venta REAL NOT NULL DEFAULT 0,
                stock REAL NOT NULL DEFAULT 0,
                stock_minimo REAL NOT NULL DEFAULT 0,
                unidad TEXT NOT NULL DEFAULT 'unidad',
                activo INTEGER NOT NULL DEFAULT 1,
                FOREIGN KEY (categoria_id) REFERENCES categorias(id)
            );

            CREATE TABLE IF NOT EXISTS clientes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                documento TEXT,
                telefono TEXT,
                direccion TEXT,
                activo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS proveedores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                documento TEXT,
                telefono TEXT,
                direccion TEXT,
                activo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS compras (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                proveedor_id INTEGER,
                fecha TEXT NOT NULL,
                total REAL NOT NULL DEFAULT 0,
                FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
            );

            CREATE TABLE IF NOT EXISTS detalle_compras (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                compra_id INTEGER NOT NULL,
                producto_id INTEGER NOT NULL,
                cantidad REAL NOT NULL,
                precio REAL NOT NULL,
                subtotal REAL NOT NULL,
                FOREIGN KEY (compra_id) REFERENCES compras(id),
                FOREIGN KEY (producto_id) REFERENCES productos(id)
            );

            CREATE TABLE IF NOT EXISTS ventas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cliente_id INTEGER,
                fecha TEXT NOT NULL,
                total REAL NOT NULL DEFAULT 0,
                metodo_pago TEXT NOT NULL DEFAULT 'efectivo',
                FOREIGN KEY (cliente_id) REFERENCES clientes(id)
            );

            CREATE TABLE IF NOT EXISTS detalle_ventas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                venta_id INTEGER NOT NULL,
                producto_id INTEGER NOT NULL,
                cantidad REAL NOT NULL,
                precio REAL NOT NULL,
                subtotal REAL NOT NULL,
                FOREIGN KEY (venta_id) REFERENCES ventas(id),
                FOREIGN KEY (producto_id) REFERENCES productos(id)
            );

            CREATE TABLE IF NOT EXISTS movimientos_caja (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tipo TEXT NOT NULL,
                concepto TEXT NOT NULL,
                monto REAL NOT NULL,
                fecha TEXT NOT NULL
            );
            ",
        )
        .map_err(|error| {
            format!(
                "No fue posible crear las tablas: {}",
                error
            )
        })?;
        // Agregar unidad de medida a productos si la columna todavía no existe.
let columna_unidad_existe: bool = connection
    .query_row(
        "SELECT COUNT(*) FROM pragma_table_info('productos') WHERE name = 'unidad'",
        [],
        |row| row.get::<_, i64>(0),
    )
    .map_err(|error| {
        format!(
            "No fue posible comprobar la columna unidad: {}",
            error
        )
    })? > 0;

if !columna_unidad_existe {
    connection
        .execute(
            "ALTER TABLE productos ADD COLUMN unidad TEXT NOT NULL DEFAULT 'unidad'",
            [],
        )
        .map_err(|error| {
            format!(
                "No fue posible agregar la unidad de medida: {}",
                error
            )
        })?;

    println!("Columna unidad agregada a productos.");
}

    println!("Base de datos inicializada correctamente.");

    Ok(())
}