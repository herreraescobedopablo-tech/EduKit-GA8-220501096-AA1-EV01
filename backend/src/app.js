const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db");
const jwt = require("jsonwebtoken");
require("dotenv").config();


const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
// Middleware de autenticación mediante JWT
function verificarToken(req, res, next) {

    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Token de autenticación requerido"
        });
    }

    const token = autorizacion.split(" ")[1];

    try {

        const datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (!Number.isInteger(datos.id_usuario) || datos.id_usuario < 1) {
            return res.status(401).json({ error: "Token inválido" });
        }
        req.usuario = datos;

        next();

    } catch (error) {

        return res.status(401).json({
            error: "Token inválido o expirado"
        });

    }
}



// Ruta principal
app.get("/", (req, res) => {
    res.json({
        mensaje: "API de EduKit funcionando correctamente"
    });
});

// Consultar usuarios
app.get("/api/usuarios", verificarToken, async (req, res) => {
    try {
        const [usuarios] = await db.query(
            "SELECT id_usuario, nombre, correo, tipo_usuario, estado FROM usuarios WHERE id_usuario = ?",
            [req.usuario.id_usuario]
        );
        return res.json(usuarios);
    } catch (error) {
        return res.status(500).json({ error: "Error al consultar el usuario" });
    }
});

// Registrar usuario
// Registrar usuario en MySQL
app.post("/api/registro", async (req, res) => {
    const {
        nombre,
        correo,
        contrasena,
        telefono,
        direccion,
        tipo_usuario
    } = req.body || {};

    // Validar campos obligatorios
    if (![nombre, correo, contrasena, telefono,
        direccion, tipo_usuario].every(
        campo => typeof campo === "string" && campo.trim()
    )) {
        return res.status(400).json({
            error: "Todos los campos son obligatorios"
        });
    }

    if (contrasena.length < 8) {
        return res.status(400).json({
            error: "La contraseña debe tener mínimo 8 caracteres"
        });
    }

    try {
        // Cifrado mediante hash de la contraseña
        const hash = await bcrypt.hash(contrasena, 10);

        // Registrar usuario en la base de datos
        const [resultado] = await db.query(
            `INSERT INTO usuarios
            (nombre, correo, contrasena, telefono,
            direccion, tipo_usuario, fecha_registro, estado)
            VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'Activo')`,
            [nombre, correo, hash, telefono,
            direccion, tipo_usuario]
        );

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            id_usuario: resultado.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "El correo ya está registrado"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            error: "Error al registrar el usuario"
        });
    }
});
// Inicio de sesión con MySQL
app.post("/api/login", async (req, res) => {
    const { correo, contrasena } = req.body || {};

    // Validar campos obligatorios
    if (typeof correo !== "string" || !correo.trim() ||
        typeof contrasena !== "string" || !contrasena) {
        return res.status(400).json({
            error: "El correo y la contraseña son obligatorios"
        });
    }

    try {
        // Buscar el usuario en MySQL
        const [usuarios] = await db.query(
            "SELECT * FROM usuarios WHERE correo = ?",
            [correo]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        const usuario = usuarios[0];

        // Comparar la contraseña con el hash almacenado
        const valida = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!valida) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        // Verificar el estado del usuario
        if (usuario.estado !== "Activo") {
            return res.status(403).json({
                error: "El usuario no está activo"
            });
        }
// Generar token de autenticación JWT
const token = jwt.sign(
    {
        id_usuario: usuario.id_usuario,
        tipo_usuario: usuario.tipo_usuario
    },
    process.env.JWT_SECRET,
    {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "2h"
    }
);
    return res.status(200).json({
    mensaje: "Inicio de sesión exitoso",
    token: token,
    usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        tipo_usuario: usuario.tipo_usuario
    }
});

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            error: "Error al iniciar sesión"
        });
    }
});

// Consultar las donaciones registradas en MySQL
app.get("/api/donaciones", async (req, res) => {
    try {
        const [donaciones] = await db.query(`
            SELECT
                d.id_donacion,
                d.titulo,
                d.descripcion,
                d.cantidad,
                d.estado,
                d.fecha_publicacion,
                d.lugar_entrega,
                d.id_usuario,
                d.id_categoria,
                c.nombre_categoria AS categoria,
                u.nombre AS donante
            FROM donaciones d
            INNER JOIN categorias c
                ON d.id_categoria = c.id_categoria
            INNER JOIN usuarios u
                ON d.id_usuario = u.id_usuario
        `);

        return res.status(200).json(donaciones);

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            error: "Error al consultar las donaciones"
        });
    }
});

// Consultar una donación por su ID
app.get("/api/donaciones/:id", async (req, res) => {
    const id = Number(req.params.id);

    // Validar el identificador
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "ID de donación inválido"
        });
    }

    try {
        const [donaciones] = await db.query(`
            SELECT d.*,
                c.nombre_categoria AS categoria,
                u.nombre AS donante
            FROM donaciones d
            INNER JOIN categorias c
                ON d.id_categoria = c.id_categoria
            INNER JOIN usuarios u
                ON d.id_usuario = u.id_usuario
            WHERE d.id_donacion = ?
        `, [id]);

        // Verificar si existe la donación
        if (donaciones.length === 0) {
            return res.status(404).json({
                error: "Donación no encontrada"
            });
        }

        return res.status(200).json(donaciones[0]);

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            error: "Error al consultar la donación"
        });
    }
});
// Crear una donación en MySQL
app.post("/api/donaciones", verificarToken, async (req, res) => {   const {
    titulo,
    descripcion,
    cantidad,
    lugar_entrega,
    id_categoria
} = req.body || {};

// Obtener el usuario autenticado mediante JWT
const id_usuario = req.usuario.id_usuario;

    // Validar los campos obligatorios
    if (![titulo, descripcion, lugar_entrega].every(
        campo => typeof campo === "string" && campo.trim()
    ) ||
        !Number.isInteger(cantidad) || cantidad < 1 ||
        !Number.isInteger(id_usuario) || id_usuario < 1 ||
        !Number.isInteger(id_categoria) || id_categoria < 1) {

        return res.status(400).json({
            error: "Completa correctamente los campos obligatorios"
        });
    }

    try {
        // Almacenar la donación en MySQL
        const [resultado] = await db.query(
            `INSERT INTO donaciones
            (titulo, descripcion, cantidad, estado,
            fecha_publicacion, lugar_entrega,
            id_usuario, id_categoria)
            VALUES (?, ?, ?, 'Disponible', CURDATE(), ?, ?, ?)`,
            [
                titulo,
                descripcion,
                cantidad,
                lugar_entrega,
                id_usuario,
                id_categoria
            ]
        );

        return res.status(201).json({
            mensaje: "Donación registrada correctamente",
            id_donacion: resultado.insertId
        });

    } catch (error) {
        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                error: "El usuario o la categoría no existe"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            error: "Error al registrar la donación"
        });
    }
});
// Actualizar una donación en MySQL
app.put("/api/donaciones/:id", verificarToken, async (req, res) => {
    const id = Number(req.params.id);

    const {
        titulo,
        descripcion,
        cantidad,
        lugar_entrega,
        id_categoria
    } = req.body || {};

    // Validar el ID y los campos obligatorios
    if (!Number.isInteger(id) || id < 1 ||
        ![titulo, descripcion, lugar_entrega].every(
            campo => typeof campo === "string" && campo.trim()
        ) ||
        !Number.isInteger(cantidad) || cantidad < 1 ||
        !Number.isInteger(id_categoria) || id_categoria < 1) {

        return res.status(400).json({
            error: "Datos incorrectos o incompletos"
        });
    }

    try {
        // Actualizar la información en MySQL
        const [resultado] = await db.query(`
            UPDATE donaciones
            SET titulo = ?,
                descripcion = ?,
                cantidad = ?,
                lugar_entrega = ?,
                id_categoria = ?
            WHERE id_donacion = ? AND id_usuario = ?
        `, [
            titulo,
            descripcion,
            cantidad,
            lugar_entrega,
            id_categoria,
            id, req.usuario.id_usuario
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                error: "Donación no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Donación actualizada correctamente"
        });

    } catch (error) {
        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                error: "La categoría no existe"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            error: "Error al actualizar la donación"
        });
    }
});

// Eliminar una donación de MySQL
app.delete("/api/donaciones/:id", verificarToken, async (req, res) => {
    const id = Number(req.params.id);

    // Validar el identificador
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "ID de donación inválido"
        });
    }

    try {
        // Eliminar la donación
        const [resultado] = await db.query(
            "DELETE FROM donaciones WHERE id_donacion = ? AND id_usuario = ?",
            [id, req.usuario.id_usuario]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                error: "Donación no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Donación eliminada correctamente"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                error: "La donación tiene registros asociados"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            error: "Error al eliminar la donación"
        });
    }
});
// Verificar la conexión entre la API y MySQL
app.get("/api/prueba-db", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.status(200).json({
            mensaje: "Conexion a MySQL exitosa"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Error de conexion con MySQL"
        });
    }
});
// Crear una solicitud de donación
app.post("/api/solicitudes", verificarToken, async (req, res) => {

    const {
    descripcion_necesidad,
    id_donacion
} = req.body || {};

// Identificar al solicitante mediante JWT
const id_usuario = req.usuario.id_usuario;

    // Validar los datos recibidos
    if (
        typeof descripcion_necesidad !== "string" ||
        !descripcion_necesidad.trim() ||
        !Number.isInteger(Number(id_usuario)) ||
        Number(id_usuario) < 1 ||
        !Number.isInteger(Number(id_donacion)) ||
        Number(id_donacion) < 1
    ) {
        return res.status(400).json({
            error: "Completa todos los campos correctamente"
        });
    }

    try {

        // Verificar que la donación esté disponible
        const [donaciones] = await db.query(
            "SELECT * FROM donaciones WHERE id_donacion = ? AND estado = ?",
            [id_donacion, "Disponible"]
        );

        if (donaciones.length === 0) {
            return res.status(404).json({
                error: "Donación no disponible"
            });
        }

        // Evitar que el usuario solicite su propia donación
        if (Number(donaciones[0].id_usuario) === Number(id_usuario)) {
            return res.status(400).json({
                error: "No puedes solicitar tu propia donación"
            });
        }

        // Guardar la solicitud en MySQL
        const [resultado] = await db.query(
            `INSERT INTO solicitudes
            (descripcion_necesidad, estado, fecha_solicitud,
            id_usuario, id_donacion)
            VALUES (?, 'Pendiente', CURDATE(), ?, ?)`,
            [
                descripcion_necesidad.trim(),
                id_usuario,
                id_donacion
            ]
        );

        res.status(201).json({
            mensaje: "Solicitud registrada correctamente",
            id_solicitud: resultado.insertId
        });

    } catch (error) {

        console.error(error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                error: "El usuario o la donación no existen"
            });
        }

        res.status(500).json({
            error: "Error al registrar la solicitud"
        });
    }
});
// Consultar las solicitudes registradas
app.get("/api/solicitudes", verificarToken, async (req, res) => {

    try {

        const [solicitudes] = await db.query(`
            SELECT
                s.id_solicitud,
                s.descripcion_necesidad,
                s.estado,
                s.fecha_solicitud,
                s.id_usuario,
                s.id_donacion,
                u.nombre AS solicitante,
                d.titulo AS donacion
            FROM solicitudes s
            INNER JOIN usuarios u
                ON s.id_usuario = u.id_usuario
            INNER JOIN donaciones d
                ON s.id_donacion = d.id_donacion
            WHERE s.id_usuario = ? OR d.id_usuario = ?
            ORDER BY s.id_solicitud DESC
        `, [req.usuario.id_usuario, req.usuario.id_usuario]);

        res.status(200).json(solicitudes);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Error al consultar las solicitudes"
        });
    }
});
// Iniciar servidor
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
}
module.exports = { app, verificarToken };
