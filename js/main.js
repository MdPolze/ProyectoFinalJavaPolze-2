let horarios = [];

const formulario = document.getElementById("formularioReserva");
const nombreInput = document.getElementById("nombreCompleto");
const telefonoInput = document.getElementById("telefono");
const emailInput = document.getElementById("email");
const canchaSelect = document.getElementById("canchaSeleccionada");
const horarioSelect = document.getElementById("horarioSeleccionado");
const contenedorHorarios = document.getElementById("contenedorHorarios");
const btnVaciarAgenda = document.getElementById("btnVaciarAgenda");

function cargarDatos() {
  fetch('./horarios.json')
    .then(response => {
      return response.json();
    })
    .then(data => {
      horarios = data;
      
      const reservasGuardadas = recuperarDeStorage();
      
      // Si hay reservas guardadas, piso los datos del JSON con lo que está en localStorage
      if (reservasGuardadas) {
        horarios.forEach(horario => {
          const guardado = reservasGuardadas.find(h => {
            return h.id === horario.id;
          });
          if (guardado) {
            horario.disponible = guardado.disponible;
            horario.reserva = guardado.reserva;
          }
        });
      }
      
      cargarSelectCanchas();
      mostrarHorarios();
    })
    .catch(error => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los datos. Por favor, recargá la página.'
      });
    });
}

function cargarSelectCanchas() {
  const canchas = obtenerCanchas(horarios);
  
  canchaSelect.innerHTML = 
    '<option value="">Seleccioná una cancha</option>' +
    canchas.map(cancha => {
      return `<option value="${cancha}">Cancha ${cancha}</option>`;
    }).join("");
}

function cargarHorariosPorCancha() {
  const canchaSeleccionada = canchaSelect.value;
  
  if (canchaSeleccionada === "") {
    horarioSelect.innerHTML = '<option value="">Seleccioná un horario</option>';
    return;
  }
  
  const horariosFiltrados = filtrarPorCancha(horarios, canchaSeleccionada);
  
  horarioSelect.innerHTML = 
    '<option value="">Seleccioná un horario</option>' +
    horariosFiltrados.map(horario => {
      const disponibilidad = horario.disponible ? "✓ Disponible" : "✗ Ocupado";
      return `
        <option value="${horario.id}" ${!horario.disponible ? 'disabled' : ''}>
          ${horario.hora} - ${disponibilidad}
        </option>
      `;
    }).join("");
}

function mostrarHorarios() {
  contenedorHorarios.innerHTML = "";

  const canchas = obtenerCanchas(horarios);

  canchas.forEach(numeroCancha => {
    const horariosCancha = filtrarPorCancha(horarios, numeroCancha);

    let cards = "";

    horariosCancha.forEach(horario => {
      if (horario.disponible) {
        cards += `
          <div class="card-horario libre">
            <div class="hora">${horario.hora}</div>
            <div class="estado">Disponible</div>
          </div>
        `;
      } else {
        cards += `
          <div class="card-horario ocupado">
            <div class="hora">${horario.hora}</div>
            <div class="estado">Ocupado</div>
            <div class="info-reserva">
              <p><strong>Nombre:</strong> ${horario.reserva.nombre}</p>
              <p><strong>Teléfono:</strong> ${horario.reserva.telefono}</p>
            </div>
            <div class="botones-card">
              <button class="btn-editar" data-id="${horario.id}">Editar</button>
              <button class="btn-cancelar" data-id="${horario.id}">Cancelar</button>
            </div>
          </div>
        `;
      }
    });

    contenedorHorarios.innerHTML += `
      <div class="seccion-cancha">
        <h3>Cancha ${numeroCancha}</h3>
        <div class="contenedor-cards">${cards}</div>
      </div>
    `;
  });

  // Como uso innerHTML para generar las cards, tengo que volver a asignar los eventos
  asignarEventosBotones();
}

function asignarEventosBotones() {
  const botonesEditar = document.querySelectorAll('.btn-editar');
  botonesEditar.forEach(boton => {
    boton.onclick = () => {
      const id = boton.getAttribute('data-id');
      editarReserva(id);
    };
  });
  
  const botonesCancelar = document.querySelectorAll('.btn-cancelar');
  botonesCancelar.forEach(boton => {
    boton.onclick = () => {
      const id = boton.getAttribute('data-id');
      cancelarReserva(id);
    };
  });
}

function reservarTurno() {
  const nombreCompleto = nombreInput.value.trim();
  const telefono = telefonoInput.value.trim();
  const email = emailInput.value.trim();
  const horarioId = horarioSelect.value;
  
  if (nombreCompleto === "") {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Por favor ingresá tu nombre completo'
    });
    return;
  }
  
  if (telefono === "") {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Por favor ingresá tu teléfono'
    });
    return;
  }
  
  if (!validarTelefono(telefono)) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'El teléfono debe tener 10 dígitos'
    });
    return;
  }
  
  if (email === "") {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Por favor ingresá tu email'
    });
    return;
  }
  
  if (!validarEmail(email)) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Por favor ingresá un email válido'
    });
    return;
  }
  
  if (horarioId === "") {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Por favor seleccioná una cancha y un horario'
    });
    return;
  }
  
  const horario = buscarHorarioPorId(horarios, horarioId);
  
  if (!horario.disponible) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Ese horario ya está reservado'
    });
    return;
  }
  
  horario.disponible = false;
  horario.reserva = crearReserva(nombreCompleto, telefono, email);
  
  guardarEnStorage(horarios);
  
  Swal.fire({
    icon: 'success',
    title: 'Reserva confirmada',
    text: `Turno reservado para ${nombreCompleto} a las ${horario.hora} en la Cancha ${horario.cancha}`
  });
  
  formulario.reset();
  mostrarHorarios();
}

function editarReserva(id) {
  const horario = buscarHorarioPorId(horarios, id);
  
  Swal.fire({
    title: 'Editar Reserva',
    html: `
      <input id="edit-nombre" class="swal2-input" placeholder="Nombre completo" value="${horario.reserva.nombre}">
      <input id="edit-telefono" class="swal2-input" placeholder="Teléfono" value="${horario.reserva.telefono}">
      <input id="edit-email" class="swal2-input" placeholder="Email" value="${horario.reserva.email}">
    `,
    confirmButtonText: 'Guardar cambios',
    showCancelButton: true,
    cancelButtonText: 'Cancelar',
    preConfirm: () => {
      const nombre = document.getElementById('edit-nombre').value.trim();
      const telefono = document.getElementById('edit-telefono').value.trim();
      const email = document.getElementById('edit-email').value.trim();
      
      if (nombre === "" || telefono === "" || email === "") {
        Swal.showValidationMessage('Todos los campos son obligatorios');
        return false;
      }
      
      if (!validarTelefono(telefono)) {
        Swal.showValidationMessage('El teléfono debe tener 10 dígitos');
        return false;
      }
      
      if (!validarEmail(email)) {
        Swal.showValidationMessage('Email inválido');
        return false;
      }
      
      return { nombre: nombre, telefono: telefono, email: email };
    }
  }).then(result => {
    if (result.isConfirmed) {
      horario.reserva = crearReserva(result.value.nombre, result.value.telefono, result.value.email);
      guardarEnStorage(horarios);
      mostrarHorarios();
      
      Swal.fire({
        icon: 'success',
        title: 'Reserva actualizada',
        text: 'Los datos fueron modificados correctamente'
      });
    }
  });
}

function cancelarReserva(id) {
  const horario = buscarHorarioPorId(horarios, id);
  
  Swal.fire({
    title: '¿Estás seguro?',
    text: `¿Querés cancelar la reserva de ${horario.reserva.nombre}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, cancelar',
    cancelButtonText: 'No'
  }).then(result => {
    if (result.isConfirmed) {
      horario.disponible = true;
      horario.reserva = null;
      
      guardarEnStorage(horarios);
      mostrarHorarios();
      
      Swal.fire({
        icon: 'success',
        title: 'Reserva cancelada',
        text: 'El horario quedó libre nuevamente'
      });
    }
  });
}

function vaciarAgenda() {
  const ocupados = filtrarOcupados(horarios);
  
  if (ocupados.length === 0) {
    Swal.fire({
      icon: 'info',
      title: 'Agenda vacía',
      text: 'No hay reservas para cancelar'
    });
    return;
  }
  
  Swal.fire({
    title: '¿Estás seguro?',
    text: 'Se cancelarán TODAS las reservas',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, vaciar todo',
    cancelButtonText: 'Cancelar'
  }).then(result => {
    if (result.isConfirmed) {
      horarios.forEach(horario => {
        horario.disponible = true;
        horario.reserva = null;
      });
      
      guardarEnStorage(horarios);
      mostrarHorarios();
      
      Swal.fire({
        icon: 'success',
        title: 'Agenda vaciada',
        text: 'Todas las reservas fueron canceladas'
      });
    }
  });
}

formulario.onsubmit = (e) => {
  e.preventDefault();
  reservarTurno();
};
canchaSelect.onchange = () => {
  cargarHorariosPorCancha();
};
btnVaciarAgenda.onclick = () => {
  vaciarAgenda();
};

cargarDatos();
