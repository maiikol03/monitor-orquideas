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

const RUTA_BD = "orquideas.db";
console.log("Usando base de datos en:", path.resolve(RUTA_BD));

const bd = new sqlite3.Database(RUTA_BD, (error) => {
  if (error) {
    console.error("Error al conectar BD:", error.message);
  } else {
    console.log("Base de datos conectada correctamente");
  }
});

bd.run(`
CREATE TABLE IF NOT EXISTS calendario_riego (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dia TEXT,
  hora TEXT
)`);

bd.run(`
CREATE TABLE IF NOT EXISTS datos_ambiente (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  humedad REAL,
  temperatura REAL,
  fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

bd.run(`
CREATE TABLE IF NOT EXISTS notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mensaje TEXT,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  visto INTEGER DEFAULT 0
)`);

app.post("/guardar_calendario", (req, res) => {
  const { dia, hora } = req.body;
  bd.run(
    "INSERT INTO calendario_riego (dia, hora) VALUES (?, ?)",
    [dia, hora],
    function (err) {
      if (err) {
        console.error("Error al guardar calendario:", err.message);
        return res.status(500).json({ mensaje: "Error al guardar" });
      }
      res.json({ mensaje: "Calendario guardado", id: this.lastID });
    }
  );
});

app.get("/calendario", (req, res) => {
  bd.all("SELECT * FROM calendario_riego ORDER BY id DESC", [], (err, filas) => {
    if (err) {
      console.error("Error al obtener calendario:", err.message);
      return res.status(500).json([]);
    }
    res.json(filas);
  });
});

app.post("/registro_sensor", (req, res) => {
  let humedad = +(Math.random() * (90 - 60) + 60).toFixed(2);
  let temperatura = +(Math.random() * (25 - 16) + 16).toFixed(2);

  bd.run(
    "INSERT INTO datos_ambiente (humedad, temperatura) VALUES (?, ?)",
    [humedad, temperatura],
    function (err) {
      if (err) {
        console.error("Error al insertar datos:", err.message);
      } else {
        console.log("Registro guardado ID:", this.lastID);
      }
    }
  );

  res.json({ humedad, temperatura });
});

app.get("/historial", (req, res) => {
  bd.all(
    "SELECT * FROM datos_ambiente ORDER BY id DESC LIMIT 20",
    [],
    (err, filas) => {
      if (err) {
        console.error("Error al obtener historial:", err.message);
        return res.status(500).json([]);
      }
      res.json(filas);
    }
  );
});

cron.schedule("* * * * *", () => {
  console.log("Verificando calendario...");
});

const PUERTO = 3000;

app.listen(PUERTO, () => {
  console.log(`Servidor activo en http://localhost:${PUERTO}`);
});
