// static/Js/listado.js

document.addEventListener('DOMContentLoaded', () => {
    // Selecciona todas las filas que tengan el atributo 'data-url'
    const rows = document.querySelectorAll('tr[data-url]');

    // Itera sobre cada fila encontrada
    rows.forEach(row => {
        // Añade un evento de clic a la fila
        row.addEventListener('click', () => {
            // Redirige a la URL guardada en el atributo 'data-url'
            window.location.href = row.dataset.url;
        });
    });
});