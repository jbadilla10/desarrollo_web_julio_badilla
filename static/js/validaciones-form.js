// static/Js/validaciones-form.js

document.addEventListener("DOMContentLoaded", () => {
    // --- Funciones de Validación Específicas ---

    // Valida si un select tiene una opción seleccionada (no la vacía)
    const validateSelect = (selectElement) => {
        return selectElement && selectElement.value !== "";
    };

    // Valida el campo sector (opcional, max 100)
    const validarSector = (sectorValue) => {
        return sectorValue.trim().length <= 100;
    };

    // Valida el campo nombre (obligatorio, min 3, max 200)
    const validarNombre = (nombreValue) => {
        const trimmedNombre = nombreValue.trim();
        return trimmedNombre.length >= 3 && trimmedNombre.length <= 200;
    };

    // Valida el campo email (obligatorio, formato email, max 100)
    const validarEmail = (emailValue) => {
        if (!emailValue || emailValue.length > 100) return false;
        // Expresión regular simple para validar formato de email
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(emailValue);
    };

    // Valida el campo teléfono (opcional, formato +NNN.NNNNNNNN)
    const validarTelefono = (phoneValue) => {
        const trimmedPhone = phoneValue.trim();
        if (trimmedPhone === "") return true; // Es opcional
        // Expresión regular para el formato +NNN.NNNNNNNN
        const re = /^\+\d{1,3}\.\d{8,}$/; // Ajustado para 1-3 dígitos después de + y al menos 8 después del punto
        return re.test(trimmedPhone);
    };

    // Valida que si se seleccionan contactos, sus IDs/URLs sean válidos (min 4, max 50)
    const validarContactosEIDs = (form) => {
        const seleccion = form.elements["contacto"]; // Acceder por nombre
        if (!seleccion) return true; // Si no existe el select, es válido

        const opcionesSeleccionadas = Array.from(seleccion.selectedOptions);

        // Validar cantidad máxima de selecciones (max 5)
        if (opcionesSeleccionadas.length > 5) {
            return { valido: false, mensaje: "Solo puedes seleccionar un máximo de 5 métodos de contacto." };
        }

        for (let opcion of opcionesSeleccionadas) {
            const idInput = form.elements[`ID_${opcion.value}`]; // Acceder por nombre
            if (!idInput || idInput.value.trim().length < 4 || idInput.value.trim().length > 50) {
                 return { valido: false, mensaje: `El ID/URL para ${opcion.text} debe tener entre 4 y 50 caracteres.` };
            }
        }
        return { valido: true }; // Todo correcto
    };

    // Valida que un número sea entero y >= 1
    const validarNumeroPositivo = (numeroValue) => {
        if (!numeroValue) return false;
        const valor = Number(numeroValue);
        // isInteger verifica que sea entero, y comprobamos que sea >= 1
        return Number.isInteger(valor) && valor >= 1;
    };

    // Valida la fecha de entrega (obligatorio, >= fecha actual + 3 horas)
    const validarFecha = (fechaValue) => {
        const fechaInput = document.getElementById("fecha-entrega");
        if (!fechaValue || !fechaInput || !fechaInput.min) return false; // Si no hay valor o no se pudo setear el min

        try {
            const fechaSeleccionada = new Date(fechaValue);
            const fechaMinima = new Date(fechaInput.min);
            // Compara los timestamps
            return fechaSeleccionada.getTime() >= fechaMinima.getTime();
        } catch (e) {
            return false; // Error al parsear fechas
        }
    };

    // Valida las fotos (mínimo 1, máximo 5 archivos seleccionados)
    const validarFotos = () => {
        // Selecciona todos los inputs de tipo file con name='foto'
        const inputsDeFoto = document.querySelectorAll("input[type='file'][name='foto']");
        let cantidadConArchivo = 0;
        inputsDeFoto.forEach(input => {
            // Verifica si el input tiene al menos un archivo seleccionado
            if (input.files.length > 0) {
                cantidadConArchivo++;
            }
        });
        // Debe haber al menos 1 y como máximo 5
        return cantidadConArchivo >= 1 && cantidadConArchivo <= 5;
    };

    // --- Función Principal de Validación y Envío ---
    const procesarFormulario = async (event) => {
        event.preventDefault(); // Previene el envío HTML tradicional

        const myForm = document.forms["Aviso"];
        const validationBox = document.getElementById("val-box");
        const validationMessageElem = document.getElementById("val-msg");
        const validationListElem = document.getElementById("val-list");

        // Limpiar mensajes de error anteriores
        validationListElem.innerHTML = "";
        validationBox.hidden = true;

        // --- Recolección y Validación de Datos ---
        const datos = {
            region: myForm.elements["seleccion-region"],
            comuna: myForm.elements["seleccion-comuna"],
            sector: myForm.elements["sector"],
            nombre: myForm.elements["nombre"],
            email: myForm.elements["email"],
            phone: myForm.elements["phone"],
            tipoMascota: myForm.elements["tipo-mascota"],
            cantidad: myForm.elements["cantidad-mascotas"],
            edad: myForm.elements["edad-mascotas"],
            formatoEdad: myForm.elements["formato-edad"],
            fechaEntrega: myForm.elements["fecha-entrega"]
            // No necesitamos validar descripción (opcional)
        };

        let errores = [];

        // Validaciones individuales
        if (!validateSelect(datos.region)) errores.push("Debe seleccionar una región.");
        if (!validateSelect(datos.comuna)) errores.push("Debe seleccionar una comuna.");
        if (!validarSector(datos.sector.value)) errores.push("El sector excede el largo máximo de 100 caracteres.");
        if (!validarNombre(datos.nombre.value)) errores.push("El nombre es obligatorio (mínimo 3, máximo 200 caracteres).");
        if (!validarEmail(datos.email.value)) errores.push("El email es obligatorio, debe tener formato válido y máximo 100 caracteres.");
        if (!validarTelefono(datos.phone.value)) errores.push("El formato del número de celular es incorrecto (ej: +569.12345678).");

        const validacionContactos = validarContactosEIDs(myForm);
        if (!validacionContactos.valido) errores.push(validacionContactos.mensaje);

        if (!validateSelect(datos.tipoMascota)) errores.push("Debe seleccionar un tipo de mascota.");
        if (!validarNumeroPositivo(datos.cantidad.value)) errores.push("La cantidad debe ser un número entero mayor o igual a 1.");
        if (!validarNumeroPositivo(datos.edad.value)) errores.push("La edad debe ser un número entero mayor o igual a 1.");
        if (!validateSelect(datos.formatoEdad)) errores.push("Debe seleccionar la unidad de medida para la edad.");
        if (!validarFecha(datos.fechaEntrega.value)) errores.push("La fecha de entrega es obligatoria y debe ser igual o posterior a la fecha/hora actual + 3 horas.");
        if (!validarFotos()) errores.push("Debe seleccionar entre 1 y 5 fotos.");

        // --- Mostrar Errores o Pedir Confirmación ---
        if (errores.length > 0) {
            validationMessageElem.innerText = "Por favor, corrija los siguientes errores:";
            errores.forEach(error => {
                const li = document.createElement("li");
                li.innerText = error;
                validationListElem.appendChild(li);
            });
            validationBox.style.backgroundColor = "var(--danger-bg)"; // Rojo pálido
            validationBox.style.borderLeftColor = "var(--danger-border)"; // Rojo
            validationBox.hidden = false;
            window.scrollTo(0, 0); // Ir al inicio de la página para ver los errores
            return; // Detener ejecución si hay errores
        }

        // --- Confirmación ---
        myForm.style.display = "none"; // Ocultar formulario
        validationMessageElem.innerText = "¿Está seguro que desea agregar este aviso de adopción?";
        validationListElem.innerHTML = ""; // Limpiar lista anterior

        const btnSi = document.createElement("button");
        btnSi.type = "button";
        btnSi.innerText = "Sí, estoy seguro";
        btnSi.style.marginRight = "10px";

        const btnNo = document.createElement("button");
        btnNo.type = "button";
        btnNo.innerText = "No, volver al formulario";

        validationListElem.appendChild(btnSi);
        validationListElem.appendChild(btnNo);
        validationBox.style.backgroundColor = "var(--success-bg)"; // Verde pálido
        validationBox.style.borderLeftColor = "var(--success-border)"; // Verde
        validationBox.hidden = false;
        window.scrollTo(0, 0); // Ir al mensaje

        // Event listener para el botón "No"
        btnNo.addEventListener("click", () => {
            myForm.style.display = "block"; // Mostrar formulario de nuevo
            validationBox.hidden = true; // Ocultar caja de confirmación
        });

        // Event listener para el botón "Sí" (Envío con Fetch)
        btnSi.addEventListener("click", async () => {
            // Deshabilitar botones para evitar doble envío
            btnSi.disabled = true;
            btnNo.disabled = true;
            validationMessageElem.innerText = "Procesando...";
            validationListElem.innerHTML = "";

            try {
                // Crear FormData a partir del formulario HTML
                const formData = new FormData(myForm);

                // Enviar los datos usando Fetch a la acción del formulario (ruta /agregar)
                const response = await fetch(myForm.action, {
                    method: "POST",
                    body: formData
                    // No necesitas 'headers' con FormData, el navegador los pone
                });

                // Si Flask responde con JSON 
                const result = await response.json();

                if (result.success) {
                    // Mostrar mensaje de éxito y botón para volver a portada
                    validationMessageElem.innerText = "¡Hemos recibido la información de adopción, muchas gracias y suerte!";
                    validationListElem.innerHTML = ""; // Limpiar
                    const btnPortada = document.createElement("button");
                    btnPortada.type = "button";
                    btnPortada.innerText = "Volver a la Portada";
                    btnPortada.onclick = () => { window.location.href = "/"; }; // Redirigir a la portada
                    validationListElem.appendChild(btnPortada);
                } else {
                    // Si Flask indica un error (ej. validación del servidor falló)
                    validationMessageElem.innerText = "Error al guardar el aviso:";
                    const li = document.createElement("li");
                    li.innerText = result.message || "Ocurrió un error inesperado.";
                    validationListElem.appendChild(li);
                    validationBox.style.backgroundColor = "var(--danger-bg)";
                    validationBox.style.borderLeftColor = "var(--danger-border)";
                    // Opcional: Mostrar el formulario de nuevo
                    // myForm.style.display = "block";
                }

            } catch (error) {
                // Error de red o al procesar la respuesta
                console.error("Error al enviar el formulario:", error);
                // Dentro del catch(error) en validaciones-form.js
                validationMessageElem.innerText = "Error al guardar el aviso:";
                validationListElem.innerHTML = ''; // Limpiar lista
                try {
                    // Intenta parsear la respuesta de error como JSON (si fetch no lo hizo ya)
                    const errorData = JSON.parse(await error.response.text()); // O similar dependiendo de cómo manejes el error
                    if (errorData && errorData.errors && Array.isArray(errorData.errors)) {
                        // Si el servidor envió la lista de errores, muéstralos
                        errorData.errors.forEach(err => {
                            const li = document.createElement('li');
                            li.textContent = err;
                            validationListElem.appendChild(li);
                        });
                    } else {
                        // Si no hay lista de errores, muestra el mensaje general
                        const li = document.createElement('li');
                        li.textContent = errorData.message || error.message || 'Ocurrió un error inesperado.';
                        validationListElem.appendChild(li);
                    }
                } catch (parseError) {
                    // Si ni siquiera se pudo parsear el error
                    const li = document.createElement('li');
                    li.textContent = error.message || 'Error desconocido al procesar la respuesta del servidor.';
                    validationListElem.appendChild(li);
                }
                // Mantener el estilo de error
                validationBox.style.backgroundColor = "var(--danger-bg)";
                validationBox.style.borderLeftColor = "var(--danger-border)";
                validationBox.hidden = false;
                
                
                validationBox.style.backgroundColor = "var(--danger-bg)";
                validationBox.style.borderLeftColor = "var(--danger-border)";
                // Habilitar botón "No" para volver
                btnNo.disabled = false;
                validationListElem.appendChild(btnNo);
            }
        });
    };

    // Asocia la función al evento 'submit' del formulario
    const formElement = document.forms["Aviso"];
    if (formElement) {
        formElement.addEventListener("submit", procesarFormulario);
    } else {
        console.error("Formulario 'Aviso' no encontrado.");
    }
});