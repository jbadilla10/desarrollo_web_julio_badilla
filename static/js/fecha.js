// static/Js/fecha.js

// Función para establecer la fecha y hora mínima y predeterminada
const configurarFechaEntrega = () => {
    // Obtiene el elemento input de fecha y hora
    const fechaInput = document.getElementById("fecha-entrega");

    // Si el elemento no existe, no hace nada
    if (!fechaInput) {
        console.warn("Elemento con ID 'fecha-entrega' no encontrado.");
        return;
    }

    // Crea un objeto Date con la fecha y hora actuales del navegador
    const ahora = new Date();

    // Suma 3 horas a la hora actual
    ahora.setHours(ahora.getHours() + 3);


    // Ajuste para obtener la hora local correcta en formato YYYY-MM-DDTHH:mm
    // Restamos la diferencia de zona horaria en minutos para obtener la hora local
    const offsetMinutos = ahora.getTimezoneOffset();
    const ahoraLocal = new Date(ahora.getTime() - (offsetMinutos * 60 * 1000));

    // Formateamos la fecha local al string requerido
    const formatoFechaMinima = ahoraLocal.toISOString().slice(0, 16); // Corta a YYYY-MM-DDTHH:mm

    // Establece el valor predeterminado del input
    fechaInput.value = formatoFechaMinima;

    // Establece la fecha y hora mínima seleccionable
    fechaInput.min = formatoFechaMinima;
};

// Ejecuta la función cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", configurarFechaEntrega);