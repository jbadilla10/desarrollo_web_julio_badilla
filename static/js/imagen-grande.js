// static/Js/imagen-grande.js

// Obtiene los elementos del DOM necesarios para el modal
const modal = document.getElementById("modal-imagen");
const modalImg = document.getElementById("img-modal-grande");
const cerrarBtn = document.querySelector(".cerrar-modal"); // Selecciona por clase

// Función para mostrar el modal con la imagen seleccionada
function mostrarImagenGrande(imgSrc) {
    if (modal && modalImg) {
        modalImg.src = imgSrc; // Establece la fuente de la imagen en el modal
        modal.style.display = "flex"; // Muestra el modal (usamos flex para centrar)
    } else {
        console.error("Elementos del modal no encontrados.");
    }
}

// Función para cerrar el modal
function cerrarImagenGrande(event) {
    // Si el clic fue directamente sobre el fondo del modal (no en la imagen) o en el botón de cerrar
    if (modal && (event.target == modal || event.target == cerrarBtn)) {
        modal.style.display = "none"; // Oculta el modal
        modalImg.src = ""; 
    }
}



