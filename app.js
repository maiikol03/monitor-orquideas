// app.js
const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const cors = require("cors");
const cron = require("node-cron");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// --- BASE DE DATOS ---
const RUTA_BD = "orquideas.db";

const bd = new sqlite3.Database(RUTA_BD, (error) => {
  if (error) return console.error("Error al conectar BD:", error.message);
  console.log("📌 Base de datos conectada correctamente");
});

// Crear tablas
bd.exec(`
CREATE TABLE IF NOT EXISTS calendario_riego (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dia TEXT,
  hora TEXT
);

CREATE TABLE IF NOT EXISTS datos_ambiente (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  humedad REAL,
  temperatura REAL,
  fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mensaje TEXT,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  visto INTEGER DEFAULT 0
);
`);


// --- ENDPOINTS ---

// RF1 → Guardar calendario
app.post("/guardar_calendario", (req, res) => {
  const { dia, hora } = req.body;
  bd.run(
    "INSERT INTO calendario_riego (dia, hora) VALUES (?, ?)",
    [dia, hora]
  );
  res.json({ mensaje: "Calendario guardado correctamente" });
});

// RF3 y RF4 → Recibir datos (simulados o reales)
app.post("/registro_sensor", (req, res) => {
  let humedad = +(Math.random() * (90 - 60) + 60).toFixed(2);
  let temperatura = +(Math.random() * (25 - 16) + 16).toFixed(2);

  bd.run(
    "INSERT INTO datos_ambiente (humedad, temperatura) VALUES (?, ?)",
    [humedad, temperatura]
  );

  res.json({ humedad, temperatura });
});

// RF5 → Historial
app.get("/historial", (req, res) => {
  bd.all(
    "SELECT * FROM datos_ambiente ORDER BY id DESC LIMIT 20",
    [],
    (err, filas) => res.json(filas)
  );
});

// RF2 → Cron para verificar hora de riego
cron.schedule("* * * * *", () => {
  console.log("⏱ Verificando calendario…");
});

// Iniciar servidor
app.listen(3000, () => console.log("🚀 Servidor activo en http://localhost:3000"));
