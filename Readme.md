```markdown
   # Tarea 3 - Desarrollo Web
   

## Descripción
Esta tarea incluye la implementación de una aplicación web para la gestión de avisos de adopción de mascotas, utilizando HTML, CSS, JavaScript, Python (con Flask y SQLAlchemy) y MySQL. Se desarrollaron interfaces para ver, agregar y listar avisos, además de una sección de estadísticas y comentarios.

## Decisiones tomadas
Durante el desarrollo, tomé las siguientes decisiones:

- **Estructura y Estilo:** Me basé en los auxiliares para la estructura y estilo. Ademas mi entrega de la tarea 2 fue incompleta por eso me esforze al momento de hacer la tarea 3 en empezar casi de 0 para asegurarme de tener una buena entrega.
- **JavaScript Asíncrono:** Implementé la carga dinámica de comunas, la generación de gráficos y la gestión de comentarios (carga y envío) utilizando **`fetch`** para realizar llamadas asíncronas al backend de Flask. Esto mejora la experiencia del usuario al no requerir recargas completas de la página. En agregar aviso la entrega de la mascota debe ser minimo 3 horas despues de agregar el aviso por lo que esta automaticamente desde ahi pero si no cambias la fecha en la reaidad avanzara un minuto (o mas) y no te dejara entregar el archivo pero si cambias la fecha y hora para otro dia o mas de 3 horas no habra ningun problema.
- **Claridad del Código:** Agregué **comentarios** en las partes más relevantes del código (HTML, CSS, JS y Python) para explicar la lógica y facilitar la comprensión durante la corrección.
- **Depuración de Errores:** Durante el desarrollo, nos encontramos con varios errores (como `TypeError: 'tuple object' has no attribute 'id'`, `ValueError: Invalid format string`, `OperationalError` de base de datos, errores HTTP 400/405). Para solucionarlos:
    - Agregué **`print()`** temporales en el código **Python (Flask)** para inspeccionar el tipo y contenido de las variables que se enviaban a las plantillas, lo que nos ayudó a identificar problemas con las consultas de SQLAlchemy.
    - Mejoré el manejo de errores en el **JavaScript** (en los bloques `catch` de `fetch` y al verificar `!response.ok`) para mostrar los mensajes de error específicos devueltos por el servidor Flask, en lugar de mensajes genéricos. Esto fue crucial para diagnosticar fallos en las validaciones del lado del servidor.
    - Utilicé la **consola del navegador (F12)** para revisar errores de JavaScript y verificar las respuestas de las peticiones de red (API).
    

