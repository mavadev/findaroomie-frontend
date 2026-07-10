/**
 * Solicitudes: enviadas y recibidas.
 * Conectado a: GET /api/requests/sent, GET /api/requests/received,
 *              PATCH /api/requests/:id/status
 */
document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	await loadRequests();

	document.getElementById('tabSent')?.addEventListener('click', () => switchTab('sent'));
	document.getElementById('tabReceived')?.addEventListener('click', () => switchTab('received'));
});

let currentTab = 'sent';

async function loadRequests() {
	showLoading();
	try {
		const [sentRes, receivedRes] = await Promise.all([
			window.Api.get('/requests/sent', { auth: true }),
			window.Api.get('/requests/received', { auth: true }),
		]);

		renderSent(sentRes.requests || []);
		renderReceived(receivedRes.requests || []);
		switchTab(currentTab);
	} catch (err) {
		const errorHtml = `
			<div class="alert alert-danger">
				Error al cargar solicitudes: ${window.Utils.escapeHtml(err.message)}
			</div>
		`;

		const sentList = document.getElementById('sentList');
		const receivedList = document.getElementById('receivedList');

		if (sentList) sentList.innerHTML = errorHtml;
		if (receivedList) receivedList.innerHTML = errorHtml;
	}
}

function switchTab(tab) {
	currentTab = tab;

	const tabSent = document.getElementById('tabSent');
	const tabReceived = document.getElementById('tabReceived');
	const sentContent = document.getElementById('sentContent');
	const receivedContent = document.getElementById('receivedContent');

	if (tab === 'sent') {
		tabSent?.classList.add('active');
		tabReceived?.classList.remove('active');
		sentContent?.classList.remove('d-none');
		receivedContent?.classList.add('d-none');
	} else {
		tabReceived?.classList.add('active');
		tabSent?.classList.remove('active');
		receivedContent?.classList.remove('d-none');
		sentContent?.classList.add('d-none');
	}
}

function showLoading() {
	const loadingHtml = `
		<div class="text-center text-muted py-5">
			<div class="spinner-border" role="status"></div>
			<p class="mt-2">Cargando solicitudes...</p>
		</div>
	`;

	const sentList = document.getElementById('sentList');
	const receivedList = document.getElementById('receivedList');

	if (sentList) sentList.innerHTML = loadingHtml;
	if (receivedList) receivedList.innerHTML = loadingHtml;
}

function renderSent(requests) {
	const container = document.getElementById('sentList');
	if (!container) return;

	if (!requests.length) {
		container.innerHTML = `<p class="text-muted text-center py-4">No has enviado solicitudes.</p>`;
		return;
	}

	container.innerHTML = requests
		.map(r => {
			const room = r.roomId;
			const receiver = r.receiverId;
			const image = room?.images?.[0]?.url || '';
			const title = window.Utils.escapeHtml(room?.title || 'Habitación eliminada');
			const district = window.Utils.escapeHtml(room?.location?.district?.name || '');
			const price = room?.price ? window.Utils.formatPriceSoles(room.price) : '';
			const statusBadge = statusBadgeHtml(r.status);
			const receiverName = receiver
				? window.Utils.escapeHtml(`${receiver.firstName} ${receiver.lastName}`)
				: 'Anunciante';

			console.log({ receiver });
			const contactCard =
				r.status === 'accepted'
					? `
		<div class="alert alert-success mt-3 mb-0">
			<h6 class="fw-bold mb-2">
				<i class="fa-solid fa-circle-check me-1"></i>
				Solicitud aceptada
			</h6>

			<p class="mb-2">
				Ya puedes comunicarte directamente con el anunciante.
			</p>

			<p class="mb-2">
				<strong>Teléfono:</strong>
				${receiver?.phone || 'No registrado'}
			</p>

			${
				receiver?.phone
					? `
				<a
					href="https://wa.me/51${receiver.phone}?text=Hola,%20vi%20tu%20habitación%20en%20FindARoomie%20y%20mi%20solicitud%20fue%20aceptada."
					target="_blank"
					class="btn btn-success btn-sm">

					<i class="fa-brands fa-whatsapp"></i>
					Hablar por WhatsApp

				</a>
				`
					: ''
			}
		</div>
`
					: '';

			return `
        <div class="card mb-3 shadow-sm">
            <div class="row g-0">
                <div class="col-md-3">
                    <img src="${image || window.Utils.ROOM_FALLBACK}" class="img-fluid rounded-start"
                        style="height:100%; object-fit:cover; max-height:140px;"
                        onerror="this.src='${window.Utils.ROOM_FALLBACK}'">
                </div>
                <div class="col-md-9">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5 class="card-title mb-1">${title}</h5>
                            ${statusBadge}
                        </div>
                        <p class="text-muted small mb-1">${district} · ${price}</p>
                        <p class="small mb-1">Para: <strong>${receiverName}</strong></p>
                        ${r.message ? `<p class="small text-muted fst-italic">"${window.Utils.escapeHtml(r.message)}"</p>` : ''}
                        <p class="small text-muted mb-0">${formatDate(r.createdAt)}</p>
												${contactCard}
                    </div>
                </div>
            </div>
        </div>`;
		})
		.join('');
}

function renderReceived(requests) {
	const container = document.getElementById('receivedList');
	if (!container) return;

	if (!requests.length) {
		container.innerHTML = `<p class="text-muted text-center py-4">No has recibido solicitudes.</p>`;
		return;
	}

	container.innerHTML = requests
		.map(r => {
			const room = r.roomId;
			const sender = r.senderId;
			const senderName = sender
				? window.Utils.escapeHtml(`${sender.firstName} ${sender.lastName}`)
				: 'Usuario desconocido';
			const senderImg = sender?.profileImage?.url || window.Utils.USER_FALLBACK;
			const title = window.Utils.escapeHtml(room?.title || 'Habitación');
			const statusBadge = statusBadgeHtml(r.status);
			const verified =
				sender?.identityVerificationStatus === 'approved'
					? '<span class="badge bg-success ms-1"><i class="fa-solid fa-check"></i> Verificado</span>'
					: '';

			const acceptedInfo =
				r.status === 'accepted'
					? `
		<div class="alert alert-info mt-3 mb-0">
			<i class="fa-solid fa-phone me-1"></i>
			Tu solicitud fue aceptada y tu número de teléfono ya fue compartido con el interesado para que puedan comunicarse.
		</div>
`
					: '';

			const actions =
				r.status === 'pending'
					? `
            <div class="d-flex gap-2 mt-2">
                <button class="btn btn-success btn-sm" onclick="updateStatus('${r._id}', 'accepted')">
                    Aceptar
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="updateStatus('${r._id}', 'rejected')">
                    Rechazar
                </button>
            </div>`
					: '';

			return `
        <div class="card mb-3 shadow-sm" id="req-${r._id}">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div class="d-flex align-items-center gap-2">
                        <img src="${senderImg}" alt="${senderName}"
                            style="width:44px;height:44px;border-radius:50%;object-fit:cover;"
                            onerror="this.src='${window.Utils.USER_FALLBACK}'">
                        <div>
                            <strong>${senderName}</strong>${verified}
                            <br><span class="text-muted small">para: ${title}</span>
                        </div>
                    </div>
                    ${statusBadge}
                </div>
                ${r.message ? `<p class="small text-muted fst-italic mb-1">"${window.Utils.escapeHtml(r.message)}"</p>` : ''}
                <p class="small text-muted mb-0">${formatDate(r.createdAt)}</p>
                ${actions}
								${acceptedInfo}
            </div>
        </div>`;
		})
		.join('');
}

window.updateStatus = async function (requestId, status) {
	try {
		await window.Api.request(`/requests/${requestId}/status`, {
			method: 'PATCH',
			body: { status },
			auth: true,
		});
		await loadRequests();
	} catch (err) {
		alert('Error al actualizar solicitud: ' + err.message);
	}
};

function statusBadgeHtml(status) {
	const map = {
		pending: '<span class="badge bg-warning text-dark">Pendiente</span>',
		accepted: '<span class="badge bg-success">Aceptada</span>',
		rejected: '<span class="badge bg-danger">Rechazada</span>',
	};
	return map[status] || '';
}

function formatDate(iso) {
	if (!iso) return '';
	return new Date(iso).toLocaleDateString('es-PE', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
	});
}
