/**
 * Detalle público de una habitación. Si el visitante es el dueño, ofrece
 * administrar el anuncio en lugar de enviar una solicitud.
 */
let currentRoom = null;

document.addEventListener('DOMContentLoaded', async () => {
	const roomId = window.Utils.getQueryParam('id');

	if (!roomId) {
		showError();
		return;
	}

	await loadRoom(roomId);
});

async function loadRoom(roomId) {
	try {
		showLoading();
		const data = await window.Api.get(`/rooms/${roomId}`);
		currentRoom = data.room;
		renderRoom(currentRoom);
	} catch (error) {
		console.error(error);
		showError();
	}
}

function renderRoom(room) {
	hideStates();
	document.getElementById('roomContent').classList.remove('d-none');

	renderOwner(room.ownerId);
	renderRoomInfo(room);
	renderServices(room.services);
	renderImages(room.images);
	renderRules(room.houseRules);
	setupActionButton(room);
}

function renderOwner(owner) {
	if (!owner) return;

	const ownerId = owner._id || owner.id;
	const ownerSummary = document.getElementById('ownerSummary');

	document.getElementById('ownerName').textContent = `${owner.firstName} ${owner.lastName}`;

	window.Utils.setImageWithFallback(
		document.getElementById('ownerImage'),
		owner.profileImage?.url,
		window.Utils.USER_FALLBACK,
	);

	if (owner.identityVerificationStatus === 'approved') {
		document.getElementById('ownerVerified').classList.remove('d-none');
	}

	if (ownerSummary && ownerId) {
		ownerSummary.classList.add('clickable-owner');

		ownerSummary.addEventListener('click', () => {
			window.location.href = `/pages/profile/profile.html?id=${ownerId}`;
		});
	}
}

function renderRoomInfo(room) {
	document.getElementById('roomTitle').textContent = room.title;
	document.getElementById('roomDescription').textContent = room.description;
	document.getElementById('roomPrice').textContent = window.Utils.formatPriceSoles(room.price);
	document.getElementById('roomDistrict').textContent = room.location?.district?.name || 'No especificado';
	document.getElementById('roomAddress').textContent = room.location?.address || 'No especificada';
	document.getElementById('roomBedrooms').textContent = `${room.bedroomCount} habitación(es)`;
	document.getElementById('roomBathrooms').textContent = `${room.bathroomCount} baño(s)`;
	document.getElementById('roomArea').textContent = room.area ? `${room.area} m²` : 'Área no especificada';

	if (room.verificationStatus === 'approved') {
		document.getElementById('roomVerified').classList.remove('d-none');
	}
}

function renderImages(images = []) {
	const mainRoomImage = document.getElementById('mainRoomImage');
	const thumbnailList = document.getElementById('thumbnailList');
	const modalCarouselInner = document.getElementById('modalCarouselInner');

	thumbnailList.innerHTML = '';
	modalCarouselInner.innerHTML = '';

	if (!images.length) {
		mainRoomImage.src = window.Utils?.ROOM_FALLBACK || '/assets/images/default-room.jpg';
		return;
	}

	mainRoomImage.src = images[0].url;

	images.forEach((image, index) => {
		const img = document.createElement('img');

		img.src = image.url;
		img.alt = `Foto de habitación ${index + 1}`;

		img.addEventListener('click', () => {
			mainRoomImage.src = image.url;
		});

		thumbnailList.appendChild(img);

		const carouselItem = document.createElement('div');
		carouselItem.className = `carousel-item ${index === 0 ? 'active' : ''}`;

		carouselItem.innerHTML = `
			<img
				src="${image.url}"
				class="d-block w-100"
				alt="Foto de habitación ${index + 1}">
		`;

		modalCarouselInner.appendChild(carouselItem);
	});

	mainRoomImage.addEventListener('click', () => {
		openImageModal(getActiveImageIndex());
	});

	thumbnailList.querySelectorAll('img').forEach((thumbnail, index) => {
		thumbnail.addEventListener('dblclick', () => {
			openImageModal(index);
		});
	});
}

function getActiveImageIndex() {
	const mainRoomImage = document.getElementById('mainRoomImage');
	const thumbnails = Array.from(document.querySelectorAll('#thumbnailList img'));

	const index = thumbnails.findIndex(img => img.src === mainRoomImage.src);

	return index >= 0 ? index : 0;
}

function openImageModal(index = 0) {
	const modalElement = document.getElementById('roomImagesModal');
	const carouselElement = document.getElementById('roomImagesCarousel');

	const modal = new bootstrap.Modal(modalElement);
	const carousel = bootstrap.Carousel.getOrCreateInstance(carouselElement);

	carousel.to(index);
	modal.show();
}

function renderServices(services = {}) {
	const container = document.getElementById('roomServices');
	container.innerHTML = '';

	const serviceLabels = {
		internet: { label: 'WiFi', icon: 'fa-solid fa-wifi' },
		water: { label: 'Agua', icon: 'fa-solid fa-droplet' },
		electricity: { label: 'Luz', icon: 'fa-regular fa-lightbulb' },
		gas: { label: 'Gas', icon: 'fa-solid fa-fire-flame-simple' },
		parking: { label: 'Estacionamiento', icon: 'fa-solid fa-square-parking' },
	};

	Object.entries(serviceLabels)
		.filter(([key]) => services[key])
		.forEach(([, service]) => {
			const span = document.createElement('span');
			span.innerHTML = `<i class="${service.icon}"></i> ${service.label}`;
			container.appendChild(span);
		});
}

function renderRules(rules = []) {
	const list = document.getElementById('roomRules');
	list.innerHTML = '';

	if (!rules.length) {
		const li = document.createElement('li');
		li.textContent = 'No se especificaron reglas de convivencia.';
		list.appendChild(li);
		return;
	}

	rules.forEach(rule => {
		const li = document.createElement('li');
		li.textContent = rule;
		list.appendChild(li);
	});
}

function setupActionButton(room) {
	const button = document.getElementById('requestButton');
	const user = window.Auth.getCurrentUser();
	const ownerId = room.ownerId?._id || room.ownerId;

	// El dueño no se envía solicitud a sí mismo: puede administrar el anuncio.
	if (user && String(ownerId) === String(user.id)) {
		button.textContent = 'ADMINISTRAR ANUNCIO';
		button.addEventListener('click', () => {
			window.location.href = `/pages/rooms/edit-room.html?id=${room._id}`;
		});
		return;
	}

	button.addEventListener('click', async () => {
		if (!window.Auth.isAuthenticated()) {
			window.location.href = '/pages/auth/login.html';
			return;
		}
		button.disabled = true;
		button.textContent = 'Enviando...';
		try {
			await window.Api.post('/requests', { roomId: room._id }, { auth: true });
			button.textContent = 'SOLICITUD ENVIADA ✓';
			button.classList.add('sent');
		} catch (err) {
			button.disabled = false;
			button.textContent = 'INICIAR SOLICITUD DE CONTACTO';
			alert(err.message || 'No se pudo enviar la solicitud.');
		}
	});
}

function showLoading() {
	document.getElementById('roomLoading').classList.remove('d-none');
	document.getElementById('roomError').classList.add('d-none');
	document.getElementById('roomContent').classList.add('d-none');
}

function showError() {
	document.getElementById('roomLoading').classList.add('d-none');
	document.getElementById('roomError').classList.remove('d-none');
	document.getElementById('roomContent').classList.add('d-none');
}

function hideStates() {
	document.getElementById('roomLoading').classList.add('d-none');
	document.getElementById('roomError').classList.add('d-none');
}
