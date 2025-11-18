# Tarea 4 - Desarrollo de Aplicaciones WEB (Spring Boot)

## Descripción
Esta tarea consistió en la implementación de una parte de la aplicación de gestión de avisos de adopción de mascotas, migrando la tecnología del lado del servidor a **Java con el framework Spring Boot**. Específicamente, se desarrolló la vista de "Listado de Avisos" con una nueva funcionalidad que permite a los usuarios calificar (evaluar) cada aviso con una nota del 1 al 7 de forma asíncrona. Mayormente me base en los auxiliares para el desarrollo.

## Decisiones tomadas

Para el desarrollo de esta entrega, tomé las siguientes decisiones de diseño e implementación:

- **Arquitectura MVC:** Organicé el código siguiendo el patrón Modelo-Vista-Controlador recomendado por Spring Boot y visto en los auxiliares:
    - **Models:** Entidades JPA (`AvisoAdopcion`, `Region`, `Comuna`, `Nota`) que mapean las tablas de la base de datos MySQL existente.
    - **Repositories:** Interfaces que extienden de `JpaRepository` para abstraer el acceso a datos.
    - **Services:** La clase `MascotaService` contiene la lógica de negocio, como el formateo de los datos para la vista y el cálculo del promedio de notas.
    - **Controllers:** Separé la lógica en `AppController` (para servir las vistas HTML con Thymeleaf) y `ApiController` (para manejar las peticiones JSON de las evaluaciones).

- **Thymeleaf:** Utilicé Thymeleaf como motor de plantillas para renderizar el listado de avisos en el servidor, integrándolo dinámicamente con los datos provenientes del controlador.

- **Interactividad Asíncrona:** Para la funcionalidad de "Evaluar", decidí no recargar la página. Implementé un script JavaScript (`evaluar.js`) que:
    1.  Solicita la nota mediante un `prompt`.
    2.  Valida la entrada en el cliente.
    3.  Envía la nota al servidor mediante `fetch` (POST).
    4.  Actualiza el promedio en la celda correspondiente del DOM inmediatamente tras recibir la confirmación del servidor.

- **Manejo de Errores:**
    - Durante el desarrollo, me encontré con un error al iniciar la aplicación (`Parameter 0 of constructor... required a bean...`). Identifiqué que se debía a que la carpeta `models` estaba fuera del paquete principal. Lo solucioné moviendo todos los paquetes (`models`, `controllers`, `services`, `repositories`) dentro de `com.tarea4.t4` para que el escaneo de componentes de Spring Boot funcionara correctamente.
    - AL archivo html le agregue algunos estilos ahi mismo solo por orden mio, los demas estilos estan dentro de style.css
