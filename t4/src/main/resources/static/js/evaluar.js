const evaluarAviso = async (avisoId) => {
    // 1. Solicitar nota al usuario
    let input = prompt("Ingrese una nota para este aviso (1 a 7):");

    // Si el usuario cancela, no hacemos nada
    if (input === null) return;

    // 2. Validar que sea un entero entre 1 y 7
    let nota = parseInt(input);
    if (isNaN(nota) || nota < 1 || nota > 7 || !Number.isInteger(parseFloat(input))) {
        alert("Error: La nota debe ser un número entero entre 1 y 7.");
        return;
    }

    try {
        // 3. Enviar petición asíncrona al servidor
        const response = await fetch('/api/nota', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            // Enviamos los datos como JSON
            body: JSON.stringify({
                avisoId: avisoId,
                nota: nota
            })
        });

        const data = await response.json();

        if (data.success) {
            // 4. Actualizar la interfaz (el promedio) sin recargar
            const celdaPromedio = document.getElementById(`promedio-aviso-${avisoId}`);
            if (celdaPromedio) {
                celdaPromedio.textContent = data.promedio;
                // Efecto visual opcional (parpadeo verde) para indicar cambio
                celdaPromedio.style.backgroundColor = "#d4edda";
                setTimeout(() => celdaPromedio.style.backgroundColor = "", 1000);
            }
            alert("¡Nota agregada correctamente!");
        } else {
            alert("Error al guardar la nota: " + data.message);
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Ocurrió un error al comunicarse con el servidor.");
    }
};