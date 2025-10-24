// static/Js/seleccion-comuna.js

// Espera a que el contenido del DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", () => {
    // Obtiene los elementos select del DOM
    const regionSelect = document.getElementById("seleccion-region");
    const comunaSelect = document.getElementById("seleccion-comuna");

    // Función asíncrona para cargar las comunas
    const cargarComunas = async () => {
        const regionId = regionSelect.value; // Obtiene el ID de la región seleccionada

        // Limpia las opciones actuales de comunas, excepto la primera ("Seleccione...")
        comunaSelect.innerHTML = '<option value="">Seleccione una comuna</option>';

        // Si se seleccionó una región válida (no es el valor vacío "")
        if (regionId) {
            try {
                // Construye la URL de la API
                const url = `/api/comunas/${regionId}`;
                // Realiza la petición fetch a la API
                const response = await fetch(url);

                // Verifica si la respuesta de la red fue exitosa
                if (!response.ok) {
                    throw new Error(`Error de red: ${response.statusText}`);
                }

                // Convierte la respuesta a JSON
                const comunas = await response.json();

                // Itera sobre las comunas recibidas y crea las opciones
                comunas.forEach(comuna => {
                    const option = document.createElement("option");
                    option.value = comuna.id; // El valor es el ID de la comuna
                    option.textContent = comuna.nombre; // El texto visible es el nombre
                    comunaSelect.appendChild(option); // Añade la opción al select
                });

            } catch (error) {
                // Muestra un error en la consola si algo falla
                console.error("Error al cargar comunas:", error);
                // Opcional: Mostrar un mensaje al usuario en la interfaz
                // alert("Hubo un problema al cargar las comunas. Intente de nuevo.");
            }
        }
    };

    // Añade el event listener al select de regiones que llama a cargarComunas cuando cambia
    if (regionSelect) {
        regionSelect.addEventListener("change", cargarComunas);
    }
});