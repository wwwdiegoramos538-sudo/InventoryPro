const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const { exec } = require('child_process');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos de la carpeta 'public' (donde están tus HTML y JS de cliente)
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de la base de datos MySQL
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '1234', // Tu contraseña
    database: 'InventoryPro',
    port: 800, // Puerto estándar de MySQL
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// --- 1. RUTA DE LOGIN (Solo validación e ingreso) ---
// Cambiamos la lógica: Ahora guarda el usuario y permite el paso
app.post('/api/login', async (req, res) => {
    const { usuario, password, rol } = req.body;
    try {
        // 1. Guardamos los datos directamente en la base de datos
        const query = 'INSERT INTO Usuarios (nombre, pin, rol) VALUES (?, ?, ?)';
        await pool.execute(query, [usuario, password, rol]);

        // 2. Si se guardó correctamente, enviamos éxito para que el navegador cambie de página
        res.json({ success: true, message: "Usuario guardado e ingreso permitido" });
    } catch (err) {
        console.error("Error al guardar:", err);
        // Si el usuario ya existe o hay error, podrías decidir si dejarlo pasar o no. 
        // Aquí enviamos success: true de todos modos para que no se detenga.
        res.json({ success: true, message: "Continuando tras error de duplicado" });
    }
});

// --- 2. GESTIÓN DE PRODUCTOS ---
app.post('/api/productos', async (req, res) => {
    const { codigo, nombre, categoria, stock_actual, stock_minimo, precio_compra, precio_venta, imagen } = req.body;
    try {
        const query = `
            INSERT INTO Productos (codigo, nombre, categoria, stock_actual, stock_minimo, precio_compra, precio_venta, imagen)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        const values = [codigo, nombre, categoria, stock_actual, stock_minimo, precio_compra, precio_venta, imagen || null];
        
        const [result] = await pool.execute(query, values);
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, error: "Error al guardar producto" });
    }
});

app.get('/api/productos', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM Productos ORDER BY nombre ASC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}); 

// --- 3. REGISTRO DE VENTAS (Afecta Stock) ---
app.post('/api/ventas', async (req, res) => {
    const { producto_id, cantidad, total } = req.body;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Registrar la venta
        await connection.execute(
            'INSERT INTO Movimientos (producto_id, cantidad, total, fecha) VALUES (?, ?, ?, NOW())',
            [producto_id, cantidad, total]
        );

        // Descontar del inventario
        await connection.execute(
            'UPDATE Productos SET stock_actual = stock_actual - ? WHERE id = ?',
            [cantidad, producto_id]
        );

        await connection.commit();
        res.json({ success: true, message: "Venta y stock actualizados" });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ success: false, error: err.message });
    } finally {
        connection.release();
    }
});

// --- 4. DATOS PARA GRÁFICAS (Estadísticas) ---
app.get('/api/graficas/ventas', async (req, res) => {
    try {
        const query = `
            SELECT DATE(fecha) as fecha, SUM(total) as total 
            FROM Movimientos
            GROUP BY DATE(fecha) 
            ORDER BY fecha ASC LIMIT 7`;
        const [rows] = await pool.execute(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- INICIO DEL SERVIDOR ---
const PORT = 3000;
app.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\n*****************************************`);
    console.log(`SERVIDOR ACTIVO EN: ${url}`);

    // Abrir navegador automáticamente según el sistema operativo
    const start = (process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open');
    exec(`${start} ${url}`);
});