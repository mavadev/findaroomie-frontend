/**
 * Publicar habitación: crea la habitación en el backend y, si se eligieron
 * fotos, las sube. Requiere sesión iniciada.
 */
let selectedFiles = [];

document.addEventListener('DOMContentLoaded', () => {
	if (!window.Auth.requireAuth()) return;

	loadDistricts();
	setupImagePreview();

	document.getElementById('createRoomForm').addEventListener('submit', handleSubmit);
});

async function loadDistricts() {
	const select = document.getElementById('districtInput');

	try {
		const data = await window.Api.get('/districts');
		const districts = data.districts || [];

		select.innerHTML =
			'<option value="">Selecciona un distrito</option>' +
			districts
				.map(d => `<option value="${d._id}">${window.Utils.escapeHtml(d.name)}</option>`)
				.join('');
	} catch (error) {
		select.innerHTML = '<option value="">No se pudieron cargar los distritos</option>';
	}
}

function setupImagePreview() {
	const input = document.getElementById('roomImages');
	const preview = document.getElementById('imagePreview');

	input.addEventListener('change', () => {
		const files = Array.from(input.files);

		if (selectedFiles.length + files.length > 6) {
			showAlert('Puedes subir como máximo 6 imágenes.', 'warning');
			input.value = '';
			return;
		}

		selectedFiles = selectedFiles.concat(files);
		input.value = '';
		renderPreview(preview);
	});
}

function renderPreview(preview) {
	preview.innerHTML = selectedFiles
		.map((file, index) => {
			const url = URL.createObjectURL(file);
			return `
				<div class="photo-preview">
					<img src="${url}" alt="Imagen ${index + 1}">
					<button type="button" class="remove-image" data-index="${index}" aria-label="Quitar imagen">×</button>
				</div>`;
		})
		.join('');

	preview.querySelectorAll('.remove-image').forEach(btn => {
		btn.addEventListener('click', () => {
			selectedFiles.splice(Number(btn.dataset.index), 1);
			renderPreview(preview);
		});
	});
}

function getSelectedServices() {
	const services = { internet: false, water: false, electricity: false, gas: false, parking: false };
	document.querySelectorAll('input[name="services"]:checked').forEach(input => {
		if (input.value in services) services[input.value] = true;
	});
	return services;
}

function getHouseRules() {
	return document
		.getElementById('rulesInput')
		.value.split('\n')
		.map(rule => rule.trim())
		.filter(Boolean);
}

async function handleSubmit(event) {
	event.preventDefault();

	const button = document.getElementById('publishButton');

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
		services: getSelectedServices(),
		houseRules: getHouseRules(),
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
		showAlert(validationError, 'danger');
		return;
	}

	try {
		setLoading(button, true);

		const data = await window.Api.post('/rooms', payload, { auth: true });
		const roomId = data.room?._id;

		if (roomId && selectedFiles.length > 0) {
			const formData = new FormData();
			selectedFiles.forEach(file => formData.append('images', file));
			await window.Api.upload(`/rooms/${roomId}/images`, formData, { auth: true });
		}

		showAlert('Habitación publicada correctamente. Redirigiendo...', 'success');
		setTimeout(() => (window.location.href = '/pages/rooms/my-rooms.html'), 900);
	} catch (error) {
		showAlert(error.message, 'danger');
		setLoading(button, false);
	}
}

function setLoading(button, loading) {
	button.disabled = loading;
	button.textContent = loading ? 'Publicando...' : 'Publicar anuncio';
}

function showAlert(message, type) {
	const alert = document.getElementById('createRoomAlert');
	alert.textContent = message;
	alert.className = `alert alert-${type}`;
	alert.classList.remove('d-none');
	alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
