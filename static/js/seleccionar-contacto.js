// static/Js/seleccionar-contacto.js

document.addEventListener("DOMContentLoaded", () => {
    // Obtiene el elemento select múltiple y el div donde irán los inputs de texto
    const contactosSelect = document.getElementById("contacto");
    const idsContainer = document.getElementById("ids-contacto");

    // Función para actualizar los inputs de texto visibles
    const actualizarInputsContacto = () => {
        // Limpia el contenedor de inputs cada vez que cambia la selección
        idsContainer.innerHTML = "";

        // Obtiene todas las opciones actualmente seleccionadas
        const opcionesSeleccionadas = Array.from(contactosSelect.selectedOptions);

        // Itera sobre cada opción seleccionada
        opcionesSeleccionadas.forEach(opcion => {
            // Verifica que la opción tenga un valor (no sea la opción vacía, si la hubiera)
            if (opcion.value) {
                // Crea un nuevo elemento input de tipo texto
                const input = document.createElement("input");
                input.type = "text";
                // El 'name' debe ser único para cada tipo de contacto,
                // Flask lo recibirá como 'ID_whatsapp', 'ID_instagram', etc.
                input.name = `ID_${opcion.value}`;
                // Placeholder para indicar qué ingresar
                input.placeholder = `ID/URL para ${opcion.text}`;
                // Añade validaciones del lado del cliente según Tarea 1
                input.required = true; // El input es obligatorio si se selecciona la opción
                input.minLength = 4;   // Mínimo 4 caracteres
                input.maxLength = 50;  // Máximo 50 caracteres
                input.style.marginTop = '5px'; // Añade un pequeño margen superior

                // Agrega el input creado al contenedor
                idsContainer.appendChild(input);
                // Agrega un salto de línea para separar los inputs
                idsContainer.appendChild(document.createElement("br"));
            }
        });
    };

    // Añade el event listener al select múltiple.
    // Se ejecutará cada vez que el usuario seleccione o deseleccione una opción.
    if (contactosSelect) {
        contactosSelect.addEventListener("change", actualizarInputsContacto);
    }

   
});