# EventYunks – Frontend 

Interfaz para el usuario final (asistente) de EventYunks: registro e inicio de sesión, catálogo de eventos, selección de asientos, compra con pago simulado y consulta de tickets. Consume la API REST de `eventYunksAPI` solo por HTTP (Fetch API) con un token JWT.

## Requisitos previos

- La API `eventYunksAPI` corriendo en `http://localhost:8080` (sigue su README).
- VS Code con la extensión **Live Server** (o Python 3).
- Un navegador moderno. Abre el proyecto con un servidor local: con doble clic (`file://`) los `import` no funcionan.

## Configuración

1. Clona el repositorio.
2. Si la API no corre en `http://localhost:8080`, cambia la constante `BASE_URL` en `js/services/` (`AuthService.js`, `EventoService.js`, `CompraService.js` y `TicketService.js`).

No hay nada que instalar: no usa Node ni dependencias externas.

## Ejecutar

1. Levanta primero el backend (`./mvnw spring-boot:run` en `eventYunksAPI`).
2. Abre este proyecto en VS Code, clic derecho en `index.html` → **Open with Live Server**.
   También funciona con `python -m http.server 5500` y abrir `http://localhost:5500`.

## Credenciales de prueba

Correo: `ana.lopez@correo.com`
Contraseña: `Prueba2026!`

También puedes crear una cuenta nueva desde `registro.html` (contraseña de mínimo 8 caracteres).

## Tecnologías

- HTML5
- CSS3 (modo claro y oscuro, diseño responsivo)
- JavaScript vanilla: módulos ES, Fetch API, async/await, DOM, `localStorage` (token) y `sessionStorage` (asientos elegidos)

## Estructura del proyecto

```
index.html, registro.html   Inicio de sesión y registro
catalogo.html               Catálogo con búsqueda y filtros
evento.html                 Detalle del evento y selección de asientos
resumen-compra.html         Resumen de la compra
pago.html                   Estado del pago
mis-tickets.html            Perfil, tickets activos e historial
css/styles.css              Estilos
img/                        Imágenes y logos
js/pages/                   Lógica de cada pantalla (DOM y eventos)
js/services/                Peticiones a la API (Fetch)
js/templates.js             Plantillas HTML de las pantallas
```

Flujo de compra: Catálogo -> Evento (elegir asientos) -> Resumen -> Pago -> Mis tickets.
