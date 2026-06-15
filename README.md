# FindARoomie Frontend MVP

Base frontend en HTML, CSS y JavaScript modular para un MVP universitario.

## Objetivo

- Mantener una estructura clara y simple para entregar rapido.
- Evitar duplicacion de logica entre paginas.
- Encapsular la integracion del backend en una sola capa.
- Permitir evolucion futura a framework sin rehacer todo el proyecto.

## Estructura

- `index.html`: landing del MVP.
- `pages/auth`: autenticacion.
- `pages/rooms`: listado y detalle de habitaciones.
- `pages/profile`: perfil basico del usuario.
- `assets/js/core`: configuracion, API, auth, storage, validators.
- `assets/js/pages`: controladores por pagina.
- `assets/js/components`: layout compartido.
- `assets/css/base`: tokens, reset, layout y responsive.
- `assets/css/components`: estilos reutilizables.

## Como funciona la integracion del backend

Toda la comunicacion con el backend esta centralizada en:

- `assets/js/core/config.js`
- `assets/js/core/api.js`
- `assets/js/core/auth.js`

Por defecto el proyecto arranca en `modo demo`:

- `apiBaseUrl`: `http://localhost:3000/api`
- `useMockData`: `true`

Para conectar tu backend real, cambia la configuracion en `assets/js/core/config.js`
o define antes de cargar `main.js`:

```html
<script>
  window.FINDAROOMIE_CONFIG = {
    apiBaseUrl: "http://localhost:4000/api",
    useMockData: false
  };
</script>
```

## Endpoints esperados actualmente

- `POST /auth/login`
- `POST /auth/register`
- `GET /users/me`
- `GET /rooms`
- `GET /rooms/:id`

Si tu backend usa otros nombres o payloads, solo debes ajustar `config.js` y `api.js`.

## Nota sobre `findaroomie-backend`

En este entorno no aparece montado el repositorio `findaroomie-backend`, asi que no pude copiar su contrato exacto ni sus endpoints reales.

Si compartes ese repo o su documentacion API, el siguiente paso es:

1. Mapear endpoints reales.
2. Ajustar shapes de request y response.
3. Desactivar `useMockData`.
4. Conectar login, rooms, detail y profile al backend real.
