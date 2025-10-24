// static/Js/agregarfoto.js

// Espera a que el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", () => {
    // Obtiene el contenedor de los inputs de fotos y el botón para agregar más
    const fotosContainer = document.getElementById("fotos-container");
    const botonAgregar = document.getElementById("agregar-foto");

    // Límite máximo de fotos permitido (según Tarea 1)
    const MAX_FOTOS = 5;

    // Función que se ejecuta al hacer clic en el botón "Agregar otra foto"
    const agregarCampoFoto = () => {
        // Cuenta cuántos inputs de tipo 'file' con el nombre 'foto' ya existen
        const contadorActual = fotosContainer.querySelectorAll("input[type='file'][name='foto']").length;

        // Verifica si aún no se ha alcanzado el límite
        if (contadorActual < MAX_FOTOS) {
            // Crea un nuevo elemento input
            const nuevoInput = document.createElement("input");
            nuevoInput.type = "file"; 
            nuevoInput.name = "foto"; 
            nuevoInput.accept = "image/*"; 

            // Crea un salto de línea para separar visualmente los inputs
            const lineBreak = document.createElement("br");

            // Inserta el nuevo input y el salto de línea *antes* del botón "Agregar otra foto"
            fotosContainer.insertBefore(nuevoInput, botonAgregar);
            fotosContainer.insertBefore(lineBreak, botonAgregar); // Añadir salto de línea también

            // Si se alcanza el límite después de agregar, deshabilita el botón (opcional)
            if (contadorActual + 1 >= MAX_FOTOS) {
                botonAgregar.disabled = true;
                
            }
        } else {
            // Si ya se alcanzó el límite, muestra una alerta 
            alert(`Ya has alcanzado el máximo de ${MAX_FOTOS} fotos permitidas.`);
            // Asegurarse de que el botón esté deshabilitado
            botonAgregar.disabled = true;
        }
    };

    // Añade el event listener al botón
    if (botonAgregar) {
        botonAgregar.addEventListener("click", agregarCampoFoto);
    }
});