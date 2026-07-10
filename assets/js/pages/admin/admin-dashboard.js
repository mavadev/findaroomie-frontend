/**
 * Admin dashboard: verificaciones de identidad y habitaciones.
 */
document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	// Cargar verificaciones de identidad si existe el contenedor
	if (document.getElementById('identityVerificationsContainer')) {
		await loadIdentityVerifications();
	}
	// Cargar verificaciones de habitaciones si existe el contenedor
	if (document.getElementById('roomVerificationsContainer')) {
		await loadRoomVerifications();
	}
});

async function loadIdentityVerifications() {
	const container = document.getElementById('identityVerificationsContainer');
	container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border spinner-border-sm"></div> Cargando...</td></tr>`;

	try {
		const res = await window.Api.get('/admin/identity-verifications?status=pending', { auth: true });
		const verifications = res.verifications || [];

		if (!verifications.length) {
			container.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No hay verificaciones pendientes.</td></tr>`;
			return;
		}

		container.innerHTML = verifications
			.map(v => {
				const user = v.userId;
				const name = user ? `${user.firstName} ${user.lastName}` : 'Desconocido';
				const date = new Date(v.createdAt).toLocaleDateString('es-PE');

				return `
            <tr>
                <td>${window.Utils.escapeHtml(name)}</td>
                <td>${window.Utils.escapeHtml(v.dni)}</td>
                <td>
                    <a href="${v.dniFrontImage?.url}" target="_blank" class="btn btn-sm btn-outline-secondary">
                        Ver DNI
                    </a>
                    <a href="${v.selfieWithDniImage?.url}" target="_blank" class="btn btn-sm btn-outline-secondary ms-1">
                        Ver selfie
                    </a>
                </td>
                <td>${date}</td>
                <td>
                    <div class="d-flex gap-1">
                        <button class="btn btn-sm btn-success" onclick="reviewIdentity('${v._id}', 'approved')">Aprobar</button>
                        <button class="btn btn-sm btn-danger" onclick="reviewIdentity('${v._id}', 'rejected')">Rechazar</button>
                    </div>
                </td>
            </tr>`;
			})
			.join('');
	} catch (err) {
		container.innerHTML = `<tr><td colspan="5" class="text-danger py-4">Error: ${err.message}</td></tr>`;
	}
}

window.reviewIdentity = async function (id, status) {
	const comment = status === 'rejected' ? prompt('Motivo del rechazo (opcional):') : '';
	try {
		await window.Api.request(`/admin/identity-verifications/${id}/status`, {
			method: 'PATCH',
			body: { status, adminComment: comment || '' },
			auth: true,
		});
		await loadIdentityVerifications();
	} catch (err) {
		alert('Error: ' + err.message);
	}
};

async function loadRoomVerifications() {
	const container = document.getElementById('roomVerificationsContainer');
	container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border spinner-border-sm"></div> Cargando...</td></tr>`;

	try {
		const res = await window.Api.get('/admin/room-verifications?status=pending', { auth: true });
		const rooms = res.rooms || [];

		if (!rooms.length) {
			container.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No hay habitaciones pendientes de verificación.</td></tr>`;
			return;
		}

		container.innerHTML = rooms
			.map(room => {
				const owner = room.ownerId;
				const ownerName = owner ? `${owner.firstName} ${owner.lastName}` : 'Desconocido';
				const district = room.location?.district?.name || '';
				const date = new Date(room.createdAt).toLocaleDateString('es-PE');

				return `
            <tr>
                <td>${window.Utils.escapeHtml(room.title)}</td>
                <td>${window.Utils.escapeHtml(ownerName)}</td>
                <td>${window.Utils.escapeHtml(district)}</td>
               <td>
                    ${
											room.verificationDocument?.url
												? `
                            <a
                                href="${room.verificationDocument.url}"
                                target="_blank"
                                title="Abrir documento">
                                <img
                                    src="${room.verificationDocument.url}"
                                    alt="Documento de verificación"
                                    class="document-preview">
                            </a>
                        `
												: '<span class="text-muted small">Sin documento</span>'
										}
                </td>
                <td>
                    <div class="d-flex gap-1">
                        <button class="btn btn-sm btn-success" onclick="reviewRoom('${room._id}', 'approved')">Aprobar</button>
                        <button class="btn btn-sm btn-danger" onclick="reviewRoom('${room._id}', 'rejected')">Rechazar</button>
                    </div>
                </td>
            </tr>`;
			})
			.join('');
	} catch (err) {
		container.innerHTML = `<tr><td colspan="5" class="text-danger py-4">Error: ${err.message}</td></tr>`;
	}
}

window.reviewRoom = async function (id, status) {
	try {
		await window.Api.request(`/admin/room-verifications/${id}/status`, {
			method: 'PATCH',
			body: { status },
			auth: true,
		});
		await loadRoomVerifications();
	} catch (err) {
		alert('Error: ' + err.message);
	}
};
