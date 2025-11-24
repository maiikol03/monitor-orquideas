function guardarCalendario() {
  const dia = document.getElementById("dia").value;
  const hora = document.getElementById("hora").value;

  fetch("/guardar_calendario", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dia, hora })
  }).then(() => {
    alert("Calendario guardado con éxito");
    cargarCalendario();
  });
}

function cargarCalendario() {
  fetch("/calendario")
    .then((r) => r.json())
    .then((filas) => {
      const lista = document.getElementById("listaCalendario");
      lista.innerHTML = "";
      filas.forEach((f) => {
        const item = document.createElement("li");
        item.innerText = `${f.dia} - ${f.hora}`;
        lista.appendChild(item);
      });
    });
}

function obtenerDatos() {
  fetch("/registro_sensor", { method: "POST" })
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("valorHumedad").innerText = data.humedad;
      document.getElementById("valorTemperatura").innerText = data.temperatura;
    });
}

function cargarHistorial() {
  fetch("/historial")
    .then((r) => r.json())
    .then((filas) => {
      const lista = document.getElementById("historial");
      lista.innerHTML = "";
      filas.forEach((f) => {
        const li = document.createElement("li");
        li.innerText = `${f.fecha_hora} | Humedad: ${f.humedad}% | Temperatura: ${f.temperatura}°C`;
        lista.appendChild(li);
      });
    });
}
