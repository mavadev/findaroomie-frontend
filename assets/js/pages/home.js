import { appConfig } from "../core/config.js";
import { qs } from "../core/utils.js";

export async function initHomePage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  container.innerHTML = `
    <section class="section section--hero">
      <div class="container hero-grid">
        <div class="stack">
          <div class="pill-row">
            <span class="pill">MVP universitario</span>
            <span class="pill">Escalable a futuro</span>
          </div>
          <h1 class="section-title">Encuentra habitacion, roomies y proceso claro en un solo flujo.</h1>
          <p class="lead" style="color: rgba(255,255,255,0.84);">
            ${appConfig.appName} organiza el MVP con paginas simples, modulos reutilizables y una capa API lista para conectar tu backend real.
          </p>
          <div class="actions-row">
            <a class="button" href="/pages/rooms/rooms.html">Ver habitaciones</a>
            <a class="button-ghost" href="/pages/auth/register.html">Crear cuenta</a>
          </div>
        </div>
        <aside class="hero-panel stack">
          <h2>Que queda resuelto en esta base</h2>
          <div class="meta-row"><span>Arquitectura clara</span><span>Sesion local</span><span>Cliente API central</span></div>
          <p class="muted">El frontend no depende de copiar logica entre paginas. Las vistas consumen funciones compartidas y el backend queda encapsulado en un solo punto.</p>
        </aside>
      </div>
    </section>
    <section class="section">
      <div class="container stack">
        <div class="page-header">
          <h2 class="page-title">Estructura pensada para crecer sin romper el MVP</h2>
          <p class="section-subtitle">La prioridad es mantener claridad en el proyecto universitario y permitir conectar servicios reales despues.</p>
        </div>
        <div class="card-grid">
          <article class="feature-card">
            <h3>Paginas foco</h3>
            <p>Inicio, autenticacion, listado de habitaciones, detalle y perfil con una experiencia consistente.</p>
          </article>
          <article class="feature-card">
            <h3>Core reutilizable</h3>
            <p>Configuracion, almacenamiento, validaciones y cliente API centralizados en la carpeta assets/js/core.</p>
          </article>
          <article class="feature-card">
            <h3>Integracion futura</h3>
            <p>Solo ajustas endpoints y contratos en un lugar para reemplazar el modo demo por backend real.</p>
          </article>
        </div>
        <div class="stats-grid">
          <article class="surface stat-card">
            <strong>1</strong>
            <span>Cliente API central para autenticar, listar habitaciones y recuperar perfil.</span>
          </article>
          <article class="surface stat-card">
            <strong>2</strong>
            <span>Layout compartido con header y footer para evitar inconsistencias visuales.</span>
          </article>
          <article class="surface stat-card">
            <strong>3</strong>
            <span>Base estable para migrar luego a framework si el proyecto crece.</span>
          </article>
        </div>
      </div>
    </section>
  `;
}
