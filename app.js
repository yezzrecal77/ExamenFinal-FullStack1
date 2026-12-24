/**
 * ====================================================================
 * SERVIDOR BACKEND - app.js
 * ====================================================================
 * Servidor Express con rutas API REST para gestionar la tabla de Videojuegos.
 * Puerto: 3000
 */

const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware para procesar cuerpos de solicitudes en formato JSON
app.use(express.json());

// Middleware para servir archivos estáticos (HTML, CSS, JS frontend) desde la carpeta 'public'
app.use(express.static('public'));


// ====================================================================
// RUTAS DE LA API REST (/videogames)
// ====================================================================

/**
 * 1. GET /videogames
 * Devuelve la lista completa de todos los videojuegos registrados.
 */
app.get('/videogames', (req, res) => {
    const sql = 'SELECT * FROM Videojuegos ORDER BY id DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error al obtener los videojuegos:', err.message);
            res.status(500).json({ error: 'Error al consultar la base de datos' });
            return;
        }
        res.json(rows);
    });
});

/**
 * 2. GET /videogames/:id
 * Devuelve un único videojuego según su ID.
 */
app.get('/videogames/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'SELECT * FROM Videojuegos WHERE id = ?';
    db.get(sql, [id], (err, row) => {
        if (err) {
            console.error('Error al buscar videojuego por ID:', err.message);
            res.status(500).json({ error: 'Error interno en la base de datos' });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Videojuego no encontrado' });
            return;
        }
        res.json(row);
    });
});

/**
 * 3. POST /videogames
 * Inserta un nuevo videojuego recibiendo los datos en formato JSON en el body.
 * Body esperado: { "titulo": "...", "genero": "...", "plataforma": "...", "puntuacion": 9.5 }
 */
app.post('/videogames', (req, res) => {
    const { titulo, genero, plataforma, puntuacion } = req.body;

    if (!titulo || !genero || !plataforma || puntuacion === undefined) {
        res.status(400).json({ error: 'Todos los campos son obligatorios' });
        return;
    }

    const sql = `
        INSERT INTO Videojuegos (titulo, genero, plataforma, puntuacion)
        VALUES (?, ?, ?, ?)
    `;

    db.run(sql, [titulo, genero, plataforma, puntuacion], function (err) {
        if (err) {
            console.error('Error al insertar el videojuego:', err.message);
            res.status(500).json({ error: 'Error al guardar el videojuego en la base de datos' });
            return;
        }
        res.status(201).json({
            message: 'Videojuego agregado exitosamente',
            id: this.lastID,
            videojuego: { id: this.lastID, titulo, genero, plataforma, puntuacion }
        });
    });
});

/**
 * 4. PUT /videogames/:id
 * Actualiza los datos de un videojuego existente identificado por su ID.
 */
app.put('/videogames/:id', (req, res) => {
    const id = req.params.id;
    const { titulo, genero, plataforma, puntuacion } = req.body;

    if (!titulo || !genero || !plataforma || puntuacion === undefined) {
        res.status(400).json({ error: 'Todos los campos son obligatorios para actualizar' });
        return;
    }

    const sql = `
        UPDATE Videojuegos
        SET titulo = ?, genero = ?, plataforma = ?, puntuacion = ?
        WHERE id = ?
    `;

    db.run(sql, [titulo, genero, plataforma, puntuacion, id], function (err) {
        if (err) {
            console.error('Error al actualizar el videojuego:', err.message);
            res.status(500).json({ error: 'Error al actualizar el videojuego' });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'No se encontró el videojuego a actualizar' });
            return;
        }
        res.json({
            message: 'Videojuego actualizado exitosamente',
            videojuego: { id, titulo, genero, plataforma, puntuacion }
        });
    });
});

// ====================================================================
// TODO PARA LOS ALUMNOS:
// Implementar la ruta DELETE /videogames/:id
// ====================================================================
/*
    DESAFÍO 1:
    Crear la ruta HTTP DELETE para eliminar un videojuego por su ID.

    Pasos sugeridos:
    1. Usar app.delete('/videogames/:id', (req, res) => { ... })
    2. Obtener el id desde req.params.id
    3. Ejecutar la consulta SQL: 'DELETE FROM Videojuegos WHERE id = ?'
    4. Manejar posibles errores con if (err) ...
    5. Verificar si this.changes === 0 para responder 404 si no se encontró
    6. Responder con un JSON de éxito: res.json({ message: 'Videojuego eliminado' })
*/
// TODO: Escribe aquí la ruta DELETE /videogames/:id
app.delete('/videogames/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM Videojuegos WHERE id = ?';
    db.run(sql, [id], function (err) {
        if (err) {
            console.error('Error al eliminar el videojuego:', err.message);
            res.status(500).json({ error: 'Error al eliminar el videojuego' });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'No se encontró el videojuego a eliminar' });
            return;
        }
        res.json({ message: 'Videojuego eliminado exitosamente' });
    });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en: http://localhost:${PORT}`);
    console.log(`📊 Página de gráficos disponible en: http://localhost:${PORT}/charts.html`);
});
