import { getRoomById } from "../core/api.js";
import { formatCurrency, getQueryParam, qs } from "../core/utils.js";

export async function initRoomDetailPage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  const roomId = getQueryParam("id");
  const room = roomId ? await getRoomById(roomId) : null;

  if (!room) {
    container.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <h1>Habitacion no encontrada</h1>
            <p class="muted">Verifica el identificador o vuelve al listado principal.</p>
            <a class="button" href="/pages/rooms/rooms.html">Volver a habitaciones</a>
          </div>
        </div>
      </section>
    `;
    return;
  }

  container.innerHTML = `
    <section class="section">
      <div class="container stack">
        <a class="site-nav-link" href="/pages/rooms/rooms.html">Volver al listado</a>
        <article class="detail-card">
          <div class="detail-banner">
            <div class="pill-row">
              <span class="pill" style="background:#eef3ff;color:#1d2433;border-color:#d7e0f0;">${room.type}</span>
              <span class="pill" style="background:#eef3ff;color:#1d2433;border-color:#d7e0f0;">${room.city}</span>
            </div>
            <h1 class="page-title">${room.title}</h1>
            <p class="lead">${room.description}</p>
            <div class="meta-row">
              <span>${room.location}</span>
              <span>Anfitrion: ${room.host}</span>
              <span>${formatCurrency(room.price)}</span>
            </div>
          </div>
        </article>
        <div class="content-grid">
          <article class="summary-card">
            <h2>Servicios</h2>
            <div class="stack" style="margin-top: 1rem;">
              ${room.amenities
                .map((amenity) => `<div class="status-banner">${amenity}</div>`)
                .join("")}
            </div>
          </article>
          <article class="summary-card">
            <h2>Proximo paso MVP</h2>
            <p class="muted" style="margin: 1rem 0;">
              Integra aqui la accion de aplicar, agendar visita o iniciar chat cuando conectemos el backend real.
            </p>
            <a class="button" href="/pages/profile/profile.html">Continuar con mi perfil</a>
          </article>
        </div>
      </div>
    </section>
  `;
}
