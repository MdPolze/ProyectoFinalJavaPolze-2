// Guardo todo el array de horarios con las reservas
function guardarEnStorage(datos) {
  localStorage.setItem("reservas", JSON.stringify(datos));
}

function recuperarDeStorage() {
  const data = localStorage.getItem("reservas");
  return data ? JSON.parse(data) : null;
}

function buscarHorarioPorId(horarios, id) {
  return horarios.find(horario => {
    return horario.id === parseInt(id);
  });
}

function filtrarOcupados(horarios) {
  return horarios.filter(horario => {
    return horario.disponible === false;
  });
}

function filtrarPorCancha(horarios, numeroCancha) {
  return horarios.filter(horario => {
    return horario.cancha === parseInt(numeroCancha);
  });
}

function obtenerCanchas(horarios) {
  const canchas = [];
  
  horarios.forEach(horario => {
    if (!canchas.includes(horario.cancha)) {
      canchas.push(horario.cancha);
    }
  });
  
  return canchas;
}

function validarEmail(email) {
  if (email.includes("@") && email.includes(".")) {
    return true;
  }
  return false;
}

function validarTelefono(telefono) {
  if (telefono.length === 10 && !isNaN(Number(telefono))) {
    return true;
  }
  return false;
}

function crearReserva(nombre, telefono, email) {
  return {
    nombre: nombre,
    telefono: telefono,
    email: email
  };
}
