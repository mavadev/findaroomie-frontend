import { getRooms } from "../core/api.js";
import { formatCurrency, qs } from "../core/utils.js";

function roomCard(room) {
  return `
    <article class="room-card">
      <div class="price">${formatCurrency(room.price)}</div>
      <h3>${room.title}</h3>
      <p>${room.description}</p>
      <div class="meta-row" style="margin: 1rem 0;">
        <span>${room.city}</span>
        <span>${room.location}</span>
        <span>${room.type}</span>
      </div>
      <div class="pill-row" style="margin-bottom: 1rem;">
        ${room.amenities.map((amenity) => `<span class="pill" style="background:#eef3ff;color:#1d2433;border-color:#d7e0f0;">${amenity}</span>`).join("")}
      </div>
      <a class="button" href="/pages/rooms/room-detail.html?id=${room.id}">Ver detalle</a>
    </article>
  `;
}

export async function initRoomsPage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  container.innerHTML = `
    <section class="section">
      <div class="container stack">
        <div class="page-header">
          <h1 class="page-title">Habitaciones publicadas</h1>
          <p class="section-subtitle">El listado consume una fuente central de datos y queda listo para reemplazar el modo demo por endpoints reales.</p>
        </div>
        <div id="rooms-list" class="card-grid"></div>
      </div>
    </section>
  `;

  const roomsList = qs("#rooms-list");
  const rooms = await getRooms();

  if (!rooms.length) {
    roomsList.innerHTML = `
      <div class="empty-state">
        <h2>No hay habitaciones disponibles</h2>
        <p class="muted">Cuando conectes el backend real, este componente seguira funcionando sin rehacer la pagina.</p>
      </div>
    `;
    return;
  }

  roomsList.innerHTML = rooms.map(roomCard).join("");
}
