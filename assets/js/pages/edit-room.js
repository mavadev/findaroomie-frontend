/**
 * Mi Anuncio: ver, editar y eliminar (lógicamente) una habitación propia.
 * Conectado al backend real. Requiere sesión y propiedad de la habitación.
 */
const SERVICE_LABELS = {
	internet: 'WiFi',
	water: 'Agua',
	electricity: 'Luz',
	gas: 'Gas',
	parking: 'Estacionamiento',
};

let currentRoom = null;
let districts = [];
let newImageFiles = [];

document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	const roomId = window.Utils.getQueryParam('id');
	if (!roomId) {
		alert('No se indicó qué anuncio editar.');
		window.location.href = '/pages/rooms/my-rooms.html';
		return;
	}

	setupTabs();
	setupPanelButtons();
	setupImageUpload();
	setupDelete(roomId);

	try {
		const [districtData, roomData] = await Promise.all([
			window.Api.get('/districts'),
			window.Api.get(`/rooms/${roomId}`),
		]);

		districts = districtData.districts || [];
		currentRoom = roomData.room;

		const user = window.Auth.getCurrentUser();
		const ownerId = currentRoom.ownerId?._id || currentRoom.ownerId;

		if (!user || String(ownerId) !== String(user.id)) {
			alert('No tienes permiso para administrar este anuncio.');
			window.location.href = '/index.html';
			return;
		}

		renderRoom(currentRoom);
		fillDistrictSelect();
	} catch (error) {
		alert(error.message || 'No se pudo cargar el anuncio.');
		window.location.href = '/pages/rooms/my-rooms.html';
	}
});

function renderRoom(room) {
	document.getElementById('roomTitleText').textContent = room.title;
	document.getElementById('districtText').textContent = room.location?.district?.name || 'No especificado';
	document.getElementById('addressText').textContent = room.location?.address || 'No especificada';
	document.getElementById('bedroomsText').textContent = `${room.bedroomCount} habitación(es)`;
	document.getElementById('bathroomsText').textContent = `${room.bathroomCount} baño(s)`;
	document.getElementById('areaText').textContent = room.area ? `${room.area} m²` : 'Área no especificada';
	document.getElementById('descriptionText').textContent = room.description;
	document.getElementById('priceText').textContent = window.Utils.formatPriceSoles(room.price);

	const servicesText = document.getElementById('servicesText');
	const activeServices = Object.entries(SERVICE_LABELS).filter(([key]) => room.services?.[key]);
	servicesText.innerHTML = activeServices.length
		? activeServices.map(([, label]) => `<span>${label}</span>`).join('')
		: '<span>Sin servicios indicados</span>';

	const badge = document.querySelector('.verified-badge');
	if (badge) badge.style.display = room.verificationStatus === 'approved' ? '' : 'none';

	renderImages(room.images || []);
	renderRulesList(room.houseRules || []);
	setupRoomVerification(room._id);
}

function renderRulesList(rules) {
	const list = document.getElementById('rulesList');
	list.innerHTML = rules.length
		? rules.map(rule => `<li>${window.Utils.escapeHtml(rule)}</li>`).join('')
		: '<li>No se especificaron reglas de convivencia.</li>';
}

function fillDistrictSelect() {
	const select = document.getElementById('districtInput');
	const currentId = currentRoom.location?.district?.id;

	select.innerHTML = districts
		.map(
			d =>
				`<option value="${d._id}" ${String(d._id) === String(currentId) ? 'selected' : ''}>${window.Utils.escapeHtml(
					d.name
				)}</option>`
		)
		.join('');
}

function prefillForm() {
	document.getElementById('titleInput').value = currentRoom.title || '';
	document.getElementById('priceInput').value = currentRoom.price ?? '';
	document.getElementById('addressInput').value = currentRoom.location?.address || '';
	document.getElementById('bedroomsInput').value = currentRoom.bedroomCount ?? '';
	document.getElementById('bathroomsInput').value = currentRoom.bathroomCount ?? '';
	document.getElementById('areaInput').value = currentRoom.area ?? '';
	document.getElementById('descriptionInput').value = currentRoom.description || '';
	document.getElementById('availabilityInput').value = String(currentRoom.isAvailable !== false);
	document.getElementById('rulesInput').value = (currentRoom.houseRules || []).join('\n');

	document.querySelectorAll('.services-checks input[type="checkbox"]').forEach(input => {
		input.checked = Boolean(currentRoom.services?.[input.value]);
	});

	fillDistrictSelect();
}

function setupTabs() {
	const tabDetails = document.getElementById('tabDetails');
	const tabRequests = document.getElementById('tabRequests');
	const detailsContent = document.getElementById('detailsContent');
	const requestsContent = document.getElementById('requestsContent');

	let requestsLoaded = false;

	tabDetails.addEventListener('click', () => {
		tabDetails.classList.add('active-tab');
		tabRequests.classList.remove('active-tab');
		detailsContent.classList.remove('d-none');
		requestsContent.classList.add('d-none');
	});

	tabRequests.addEventListener('click', async () => {
		tabRequests.classList.add('active-tab');
		tabDetails.classList.remove('active-tab');
		requestsContent.classList.remove('d-none');
		detailsContent.classList.add('d-none');

		if (!requestsLoaded) {
			requestsLoaded = true;
			await loadRoomRequests();
		}
	});
}

function setupPanelButtons() {
	const editPanel = document.getElementById('editPanel');

	document.getElementById('btnEditRoom').addEventListener('click', () => {
		prefillForm();
		editPanel.classList.remove('d-none');
		editPanel.scrollIntoView({ behavior: 'smooth' });
	});

	document.getElementById('btnCancelEdit').addEventListener('click', () => {
		editPanel.classList.add('d-none');
		newImageFiles = [];
		document.getElementById('editImagePreview').innerHTML = '';
	});

	document.getElementById('editRoomForm').addEventListener('submit', handleSave);
}

function setupImageUpload() {
	const input = document.getElementById('imagesInput');
	const preview = document.getElementById('editImagePreview');

	input.addEventListener('change', () => {
		const files = Array.from(input.files);
		const existing = currentRoom?.images?.length || 0;

		if (existing + newImageFiles.length + files.length > 6) {
			alert('Una habitación puede tener máximo 6 imágenes en total.');
			input.value = '';
			return;
		}

		newImageFiles = newImageFiles.concat(files);
		input.value = '';

		preview.innerHTML = newImageFiles
			.map((file, index) => {
				const url = URL.createObjectURL(file);
				return `
					<div class="edit-image-item">
						<img src="${url}" alt="Nueva imagen">
						<button type="button" class="remove-image" data-index="${index}">×</button>
					</div>`;
			})
			.join('');

		preview.querySelectorAll('.remove-image').forEach(btn => {
			btn.addEventListener('click', () => {
				newImageFiles.splice(Number(btn.dataset.index), 1);
				input.dispatchEvent(new Event('change'));
			});
		});
	});
}

function getServicesFromForm() {
	const services = { internet: false, water: false, electricity: false, gas: false, parking: false };
	document.querySelectorAll('.services-checks input[type="checkbox"]:checked').forEach(input => {
		if (input.value in services) services[input.value] = true;
	});
	return services;
}

async function handleSave(event) {
	event.preventDefault();

	const payload = {
		title: document.getElementById('titleInput').value.trim(),
		description: document.getElementById('descriptionInput').value.trim(),
		price: Number(document.getElementById('priceInput').value),
		location: {
			districtId: document.getElementById('districtInput').value,
			address: document.getElementById('addressInput').value.trim(),
		},
		bedroomCount: Number(document.getElementById('bedroomsInput').value),
		bathroomCount: Number(document.getElementById('bathroomsInput').value),
		area: document.getElementById('areaInput').value ? Number(document.getElementById('areaInput').value) : null,
		services: getServicesFromForm(),
		houseRules: document
			.getElementById('rulesInput')
			.value.split('\n')
			.map(rule => rule.trim())
			.filter(Boolean),
		isAvailable: document.getElementById('availabilityInput').value === 'true',
	};

	const validationError = window.Validators.validateRoomForm({
		title: payload.title,
		description: payload.description,
		price: payload.price,
		districtId: payload.location.districtId,
		address: payload.location.address,
		bedroomCount: payload.bedroomCount,
		bathroomCount: payload.bathroomCount,
	});

	if (validationError) {
		alert(validationError);
		return;
	}

	const button = event.submitter || document.querySelector('.btn-save-room');

	try {
		if (button) {
			button.disabled = true;
			button.textContent = 'Guardando...';
		}

		await window.Api.put(`/rooms/${currentRoom._id}`, payload, { auth: true });

		if (newImageFiles.length > 0) {
			const formData = new FormData();
			newImageFiles.forEach(file => formData.append('images', file));
			await window.Api.upload(`/rooms/${currentRoom._id}/images`, formData, { auth: true });
		}

		alert('Publicación actualizada correctamente.');
		window.location.reload();
	} catch (error) {
		alert(error.message || 'No se pudo actualizar el anuncio.');
		if (button) {
			button.disabled = false;
			button.textContent = 'Guardar cambios';
		}
	}
}

function setupDelete(roomId) {
	document.getElementById('btnDeleteRoom').addEventListener('click', async () => {
		const confirmed = confirm(
			'¿Seguro que deseas eliminar este anuncio? Dejará de mostrarse en la plataforma.'
		);
		if (!confirmed) return;

		try {
			await window.Api.del(`/rooms/${roomId}`, { auth: true });
			alert('Anuncio eliminado correctamente.');
			window.location.href = '/pages/rooms/my-rooms.html';
		} catch (error) {
			alert(error.message || 'No se pudo eliminar el anuncio.');
		}
	});
}

// ── Eliminar imagen individual ─────────────────────────────────────────────
function renderImages(images) {
    const main = document.getElementById('mainRoomImage');
    const thumbs = document.getElementById('thumbnailList');

    if (!images.length) {
        window.Utils.setImageWithFallback(main, null, window.Utils.ROOM_FALLBACK);
        thumbs.innerHTML = '';
        return;
    }

    window.Utils.setImageWithFallback(main, images[0].url, window.Utils.ROOM_FALLBACK);

    thumbs.innerHTML = '';
    images.forEach((image, index) => {
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'position:relative;display:inline-block;';

        const img = document.createElement('img');
        img.src = image.url;
        img.alt = `Imagen ${index + 1}`;
        img.addEventListener('click', () => (main.src = image.url));

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.innerHTML = '×';
        btn.title = 'Eliminar imagen';
        btn.style.cssText = `
            position:absolute;top:2px;right:2px;
            background:rgba(220,53,69,.85);color:#fff;border:none;
            border-radius:50%;width:22px;height:22px;
            font-size:14px;line-height:1;cursor:pointer;padding:0;
        `;
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (!confirm('¿Eliminar esta imagen?')) return;
            try {
                const encodedId = encodeURIComponent(image.publicId);
                const res = await window.Api.del(
                    `/rooms/${currentRoom._id}/images/${encodedId}`,
                    { auth: true }
                );
                currentRoom.images = res.images;
                renderImages(currentRoom.images);
            } catch (err) {
                alert('Error al eliminar imagen: ' + err.message);
            }
        });

        wrapper.appendChild(img);
        wrapper.appendChild(btn);
        thumbs.appendChild(wrapper);
    });
}

// ── Verificación de habitación ─────────────────────────────────────────────
function setupRoomVerification(roomId) {
    const section = document.getElementById('verificationSection');
    if (!section) return;

    const status = currentRoom.verificationStatus;

    if (status === 'approved') {
        section.innerHTML = `<div class="alert alert-success mb-0">
            <i class="fa-solid fa-circle-check"></i> Habitación verificada.
        </div>`;
    } else if (status === 'pending') {
        section.innerHTML = `<div class="alert alert-warning mb-0">
            <i class="fa-solid fa-clock"></i> Verificación en revisión.
        </div>`;
    } else {
        section.innerHTML = `
        <p class="text-muted small">Sube un recibo de luz o agua para verificar esta habitación y generar más confianza.</p>
        <div class="mb-2">
            <label class="form-label">Recibo de luz o agua</label>
            <input type="file" id="utilityBillInput" class="form-control" accept="image/*,application/pdf">
        </div>
        <button type="button" id="btnSubmitVerification" class="btn btn-primary btn-sm">
            Enviar verificación
        </button>`;

        document.getElementById('btnSubmitVerification').addEventListener('click', async () => {
            const file = document.getElementById('utilityBillInput').files[0];
            if (!file) {
                alert('Selecciona un archivo de recibo.');
                return;
            }
            const formData = new FormData();
            formData.append('utilityBill', file);
            try {
                await window.Api.upload(`/rooms/${roomId}/verification`, formData, { auth: true });
                currentRoom.verificationStatus = 'pending';
                setupRoomVerification(roomId);
                alert('Verificación enviada. Será revisada por el administrador.');
            } catch (err) {
                alert('Error: ' + err.message);
            }
        });
    }
}

async function loadRoomRequests() {
	const container = document.getElementById('roomRequestsList');
	if (!container || !currentRoom) return;

	try {
		const res = await window.Api.get('/requests/received', { auth: true });
		const allRequests = res.requests || [];

		// Filtrar solo las de esta habitación
		const roomRequests = allRequests.filter(r => {
			const rid = r.roomId?._id || r.roomId;
			return String(rid) === String(currentRoom._id);
		});

		if (!roomRequests.length) {
			container.innerHTML = '<p class="text-muted text-center py-3">No hay solicitudes para este anuncio.</p>';
			return;
		}

		container.innerHTML = roomRequests.map(r => {
			const sender = r.senderId;
			const name = sender ? window.Utils.escapeHtml(`${sender.firstName} ${sender.lastName}`) : 'Usuario desconocido';
			const img = sender?.profileImage?.url || window.Utils.USER_FALLBACK;
			const verified = sender?.identityVerificationStatus === 'approved'
				? '<span class="badge bg-success ms-1 small"><i class="fa-solid fa-check"></i> Verificado</span>' : '';
			const date = new Date(r.createdAt).toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });

			const statusBadge = {
				pending: '<span class="badge bg-warning text-dark">Pendiente</span>',
				accepted: '<span class="badge bg-success">Aceptada</span>',
				rejected: '<span class="badge bg-danger">Rechazada</span>',
			}[r.status] || '';

			const actions = r.status === 'pending' ? `
				<div class="d-flex gap-2 mt-2">
					<button class="btn btn-success btn-sm" onclick="handleRequestAction('${r._id}','accepted')">Aceptar</button>
					<button class="btn btn-outline-danger btn-sm" onclick="handleRequestAction('${r._id}','rejected')">Rechazar</button>
				</div>` : '';

			return `
			<div class="d-flex align-items-start gap-3 py-3 border-bottom" id="req-${r._id}">
				<img src="${img}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;"
					onerror="this.src='${window.Utils.USER_FALLBACK}'">
				<div class="flex-grow-1">
					<div class="d-flex justify-content-between align-items-start">
						<div><strong>${name}</strong>${verified}</div>
						${statusBadge}
					</div>
					${r.message ? `<p class="small text-muted fst-italic mb-1">"${window.Utils.escapeHtml(r.message)}"</p>` : ''}
					<p class="small text-muted mb-0">${date}</p>
					${actions}
				</div>
			</div>`;
		}).join('');
	} catch (err) {
		container.innerHTML = `<p class="text-danger">Error al cargar solicitudes: ${err.message}</p>`;
	}
}

window.handleRequestAction = async function(requestId, status) {
	try {
		await window.Api.request(`/requests/${requestId}/status`, {
			method: 'PATCH', body: { status }, auth: true,
		});
		await loadRoomRequests();
	} catch (err) {
		alert('Error: ' + err.message);
	}
};
