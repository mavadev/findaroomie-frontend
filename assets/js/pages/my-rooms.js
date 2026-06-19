/**
 * Mis anuncios: lista las habitaciones del usuario autenticado (no eliminadas)
 * y permite administrarlas o verlas. Requiere sesión.
 */
document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	const container = document.getElementById('myRoomsContainer');
	const loading = document.getElementById('myRoomsLoading');
	const error = document.getElementById('myRoomsError');
	const empty = document.getElementById('myRoomsEmpty');

	const hide = el => el.classList.add('d-none');
	const show = el => el.classList.remove('d-none');

	try {
		const data = await window.Api.get('/rooms/mine', { auth: true });
		const rooms = data.rooms || [];

		hide(loading);

		if (!rooms.length) {
			show(empty);
			return;
		}

		container.innerHTML = rooms.map(renderCard).join('');

		// Fallback de imágenes sin romper el layout.
		container.querySelectorAll('img[data-fallback]').forEach(img => {
			window.Utils.setImageWithFallback(img, img.src, window.Utils.ROOM_FALLBACK);
		});
	} catch (err) {
		hide(loading);
		document.getElementById('myRoomsErrorMsg').textContent = err.message || 'Error desconocido';
		show(error);
	}
});

function renderCard(room) {
	const image = room.images?.[0]?.url || '';
	const district = window.Utils.escapeHtml(room.location?.district?.name || 'Sin distrito');
	const title = window.Utils.escapeHtml(room.title);
	const price = window.Utils.formatPriceSoles(room.price);

	const availability =
		room.isAvailable !== false
			? '<span class="badge bg-success">Disponible</span>'
			: '<span class="badge bg-secondary">No disponible</span>';

	const verification =
		room.verificationStatus === 'approved'
			? '<span class="badge bg-primary">Verificada</span>'
			: '<span class="badge bg-light text-dark border">Sin verificar</span>';

	return `
		<div class="col-12 col-sm-6 col-lg-4">
			<div class="card h-100 shadow-sm">
				<img src="${image}" data-fallback class="card-img-top" alt="${title}"
					style="height: 180px; object-fit: cover;">
				<div class="card-body d-flex flex-column">
					<h5 class="card-title">${title}</h5>
					<p class="text-muted mb-2"><i class="fa-solid fa-location-dot"></i> ${district}</p>
					<div class="mb-2 d-flex gap-2 flex-wrap">${availability} ${verification}</div>
					<p class="fw-bold mb-3">${price}</p>
					<div class="mt-auto d-flex gap-2">
						<a href="/pages/rooms/edit-room.html?id=${room._id}" class="btn btn-primary btn-sm flex-fill">
							Administrar
						</a>
						<a href="/pages/rooms/room-detail.html?id=${room._id}" class="btn btn-outline-secondary btn-sm flex-fill">
							Ver
						</a>
					</div>
				</div>
			</div>
		</div>`;
}
