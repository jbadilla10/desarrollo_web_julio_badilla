// static/Js/comentarios.js

document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const listaComentariosDiv = document.getElementById('lista-comentarios');
    const formComentario = document.getElementById('form-comentario');
    const nombreInput = document.getElementById('nombre-comentario');
    const textoInput = document.getElementById('texto-comentario');
    const errorDiv = document.getElementById('error-comentario');

    // --- Obtener el ID del aviso desde la URL ---
    const pathParts = window.location.pathname.split('/');
    const avisoId = pathParts[pathParts.length - 1];

    // --- Función para formatear la fecha ---
    const formatearFecha = (fechaISO) => {
        if (!fechaISO) return 'Fecha desconocida';
        try {
            const fecha = new Date(fechaISO);
            const opciones = {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit', hour12: false
            };
            return fecha.toLocaleDateString('es-CL', opciones);
        } catch (e) {
            console.error("Error formateando fecha:", e);
            return fechaISO;
        }
    };

    // --- Función para mostrar un comentario en la lista ---
    const mostrarComentario = (comentario) => { // Ya no necesitamos 'alPrincipio'
        const divComentario = document.createElement('div');
        divComentario.classList.add('comentario');

        const metaP = document.createElement('p');
        metaP.classList.add('comentario-meta');
        metaP.innerHTML = `<strong>${comentario.nombre || 'Anónimo'}</strong> - <span class="fecha">${formatearFecha(comentario.fecha)}</span>`;

        const textoP = document.createElement('p');
        textoP.classList.add('comentario-texto');
        textoP.textContent = comentario.texto || '';

        divComentario.appendChild(metaP);
        divComentario.appendChild(textoP);

        // Siempre añade al final, ya que cargamos toda la lista
        listaComentariosDiv.appendChild(divComentario);
    };

    // --- Función para cargar los comentarios ---
    const cargarComentarios = async () => {
        if (!avisoId || isNaN(avisoId)) {
            listaComentariosDiv.innerHTML = '<p style="color:red;">Error: No se pudo identificar el aviso.</p>';
            return;
        }

        // Mostrar "Cargando..." mientras se hace la petición
        listaComentariosDiv.innerHTML = '<p>Cargando comentarios...</p>';

        try {
            const response = await fetch(`/api/avisos/${avisoId}/comentarios`);
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
            const comentarios = await response.json();

            // Limpiar antes de mostrar los nuevos
            listaComentariosDiv.innerHTML = '';

            if (comentarios.length === 0) {
                listaComentariosDiv.innerHTML = '<p>Aún no hay comentarios. ¡Sé el primero!</p>';
            } else {
                // Mostrar cada comentario recibido
                comentarios.forEach(comentario => mostrarComentario(comentario));
            }
        } catch (error) {
            console.error('Error al cargar comentarios:', error);
            listaComentariosDiv.innerHTML = `<p style="color:red;">Error al cargar comentarios: ${error.message}</p>`;
        }
    };

    // --- Función para manejar el envío del formulario ---
    const enviarComentario = async (event) => {
        event.preventDefault();
        errorDiv.style.display = 'none';
        errorDiv.textContent = '';

        const nombre = nombreInput.value.trim();
        const texto = textoInput.value.trim();

        // Validaciones del lado del cliente
        let errores = [];
        if (nombre.length < 3 || nombre.length > 80) {
            errores.push("El nombre debe tener entre 3 y 80 caracteres.");
        }
        if (texto.length < 5) {
            errores.push("El comentario debe tener al menos 5 caracteres.");
        }
        if (texto.length > 300) {
             errores.push("El comentario no puede exceder los 300 caracteres.");
        }

        if (errores.length > 0) {
            errorDiv.textContent = errores.join(' ');
            errorDiv.style.display = 'block';
            return;
        }

        try {
            const response = await fetch(`/api/avisos/${avisoId}/comentarios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nombre: nombre, texto: texto })
            });

            const result = await response.json();

            if (!response.ok) {
                // Mostrar errores de validación del servidor si existen
                if (result.errors && Array.isArray(result.errors)) {
                     throw new Error(result.errors.join(' '));
                } else {
                    throw new Error(result.message || `Error ${response.status}`);
                }
            }

            // Éxito: Limpiar formulario y RECARGAR la lista completa
            if (result.success) {
                formComentario.reset(); // Limpiar campos
                // ******** LÍNEA MODIFICADA ********
                cargarComentarios(); // Volver a cargar todos los comentarios
                // ******** FIN LÍNEA MODIFICADA ********
            } else {
                 throw new Error(result.message || 'Respuesta inesperada del servidor.');
            }

        } catch (error) {
            console.error('Error al enviar comentario:', error);
            errorDiv.textContent = `Error al enviar: ${error.message}`;
            errorDiv.style.display = 'block';
        }
    };

    // --- Ejecución Inicial ---
    cargarComentarios(); // Carga inicial

    // Listener para el formulario
    if (formComentario) {
        formComentario.addEventListener('submit', enviarComentario);
    }

}); // Fin del DOMContentLoaded