import { getCurrentUser } from "../core/api.js";
import { isAuthenticated } from "../core/auth.js";
import { qs } from "../core/utils.js";

export async function initProfilePage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  if (!isAuthenticated()) {
    container.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <h1>Necesitas iniciar sesion</h1>
            <p class="muted">El perfil usa la sesion central almacenada por la capa de autenticacion.</p>
            <a class="button" href="/pages/auth/login.html">Ir a iniciar sesion</a>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const user = await getCurrentUser();

  container.innerHTML = `
    <section class="section">
      <div class="container page-shell page-shell--sidebar">
        <aside class="sidebar-card">
          <div class="stack">
            <div class="brand-mark">FR</div>
            <div>
              <h1 class="page-title" style="font-size: 1.8rem;">${user?.name ?? "Usuario"}</h1>
              <p class="muted">${user?.email ?? "Sin correo"}</p>
            </div>
            <div class="status-banner">Rol: ${user?.role ?? "student"}</div>
          </div>
        </aside>
        <section class="stack">
          <article class="summary-card">
            <h2>Resumen del perfil</h2>
            <div class="meta-row" style="margin-top: 1rem;">
              <span>Ciudad: ${user?.city ?? "No definida"}</span>
              <span>Sesion activa</span>
            </div>
            <p class="muted" style="margin-top: 1rem;">
              Este espacio queda listo para conectar edicion de perfil, preferencias de roomie y solicitudes.
            </p>
          </article>
          <article class="summary-card">
            <h2>Siguientes integraciones</h2>
            <div class="stack" style="margin-top: 1rem;">
              <div class="status-banner">Actualizar datos desde el endpoint de perfil real de tu backend.</div>
              <div class="status-banner">Cargar historial de aplicaciones, chats o favoritos.</div>
              <div class="status-banner">Habilitar roles de admin si el proyecto los necesita.</div>
            </div>
          </article>
        </section>
      </div>
    </section>
  `;
}
