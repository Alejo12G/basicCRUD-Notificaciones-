// Importación de módulos necesarios
import express from "express"; // Express: framework para manejar servidores y rutas HTTP
import fs from "fs"; // Módulo para manejar archivos en el sistema de archivos
import bodyParser from "body-parser"; // Middleware para analizar cuerpos de solicitud en formato JSON

// Inicialización de la aplicación Express
const app = express();
app.use(bodyParser.json()); // Permite que Express interprete JSON en las solicitudes

// Función para leer datos desde un archivo JSON
const readData = () => {
    try {
        const data = fs.readFileSync("./db.json", "utf-8"); // Lee el archivo db.json
        return JSON.parse(data); // Convierte el contenido JSON en un objeto JavaScript
    } catch (error) {
        console.log(error); // Si hay un error, se muestra en la consola
    }
};

// Función para escribir datos en un archivo JSON
const writeData = (data) => {
    try {
        fs.writeFileSync("./db.json", JSON.stringify(data)); // Convierte el objeto a JSON y lo guarda en el archivo
    } catch (error) {
        console.log(error); // Si hay un error, se muestra en la consola
    }
};

// Ruta de bienvenida - Página principal del API
app.get("/", (req, res) => {
    res.send("Welcome to my first API with Node js!"); // Mensaje de bienvenida en el navegador
});

// Ruta para obtener todas las notificaciones
app.get("/notifications", (req, res) => {
    const data = readData(); // Lee los datos actuales de la base de datos
    res.json(data.notifications || []); // Envía la lista de notificaciones
});

// Ruta para obtener una notificación específica por su ID
app.get("/notifications/:id", (req, res) => {
    const data = readData(); // Lee los datos actuales
    const id = parseInt(req.params.id); // Convierte el parámetro ID de string a número
    const notification = data.notifications.find((n) => n.id === id);
    notification ? res.json(notification) : res.status(404).send("Notification not found");
});

// Ruta para agregar una nueva notificación
app.post("/notifications", (req, res) => {
    const data = readData(); // Lee los datos actuales
    const body = req.body; // Extrae la información enviada en la solicitud

    const newNotification = {
        id: data.notifications.length > 0 ? Math.max(...data.notifications.map(n => n.id)) + 1 : 1,
        id_usuario: body.id_usuario,
        tipo: body.tipo, // enum('cita','vacuna','stock','general')
        titulo: body.titulo,
        mensaje: body.mensaje,
        leida: 0, // 0 para no leída
        fecha_envio: new Date().toISOString(),
        fecha_lectura: null
    };

    data.notifications.push(newNotification);
    writeData(data); // Guarda los cambios en la base de datos
    res.status(201).json(newNotification);
});

// Ruta para actualizar una notificación (ej. marcar como leída)
app.put("/notifications/:id", (req, res) => {
    const data = readData(); // Lee los datos actuales
    const body = req.body; // Extrae el contenido del cuerpo de la solicitud
    const id = parseInt(req.params.id); // Convierte el ID a número
    const index = data.notifications.findIndex((n) => n.id === id);

    if (index !== -1) {
        data.notifications[index] = { ...data.notifications[index], ...body };
        writeData(data);
        res.json({ message: "Notification updated successfully" });
    } else {
        res.status(404).json({ message: "Notification not found" });
    }
});

// Ruta para eliminar una notificación por su ID
app.delete("/notifications/:id", (req, res) => {
    const data = readData();
    const id = parseInt(req.params.id);
    const index = data.notifications.findIndex((n) => n.id === id);

    if (index !== -1) {
        data.notifications.splice(index, 1);
        writeData(data);
        res.json({ message: "Notification deleted successfully" });
    } else {
        res.status(404).json({ message: "Notification not found" });
    }
});

// Inicia el servidor en el puerto 3000
app.listen(3000, () => {
    console.log("Server listening on port 3000"); // Muestra un mensaje en la consola indicando que el servidor está corriendo
});