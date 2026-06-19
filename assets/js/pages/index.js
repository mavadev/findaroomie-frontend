// URL DE NUESTRO BACKEND (API)
const API_URL = 'http://localhost:4000/api';

// ELEMENTOS QUE SE MODIFICARAN
const roomsContainer = document.getElementById('roomsContainer');
const roomsLoading = document.getElementById('roomsLoading');
const roomsError = document.getElementById('roomsError');
const roomsEmpty = document.getElementById('roomsEmpty');
const roomsCounter = document.getElementById('roomsCounter');

// ELEMENTOS DE FILTRADO
const districtFilter = document.getElementById('districtFilter');
const minPriceFilter = document.getElementById('minPriceFilter');
const maxPriceFilter = document.getElementById('maxPriceFilter');
const applyFiltersBtn = document.getElementById('applyFilters');
const clearFiltersBtn = document.getElementById('clearFilters');

// FUNCIÓN LLAMADA AL CARGAR LA PAGINA
document.addEventListener('DOMContentLoaded', async () => {
	await loadDistricts();
	await loadRooms();

	applyFiltersBtn.addEventListener('click', loadRooms);

	clearFiltersBtn.addEventListener('click', () => {
		clearFilters();
		loadRooms();
	});
});

async function loadDistricts() {
	try {
		const response = await fetch(`${API_URL}/districts`);

		if (!response.ok) {
			throw new Error('Error al cargar distritos');
		}

		const data = await response.json();

		const districts = data.districts || data;

		renderDistricts(districts);
	} catch (error) {
		console.error('Error cargando distritos:', error);
	}
}

function renderDistricts(districts) {
	districtFilter.innerHTML = '<option value="">Todos los distritos</option>';

	districts.forEach(district => {
		const option = document.createElement('option');

		option.value = district._id;
		option.textContent = district.name;

		districtFilter.appendChild(option);
	});
}

// FUNCION PARA OBTENER LAS HABITACIONES
async function loadRooms() {
	try {
		// Mostramos el loader de "Cargando"
		showLoading();

		// Construimos los parametros de consulta
		const queryParams = buildQueryParams();
		// Realizamos la solicitud a la API con los parametros de consulta
		const response = await fetch(`${API_URL}/rooms${queryParams}`);

		// Si la respuesta no es exitosa, lanzamos un error
		if (!response.ok) {
			throw new Error('Error al obtener habitaciones');
		}

		// Si la respuesta es exitosa, parseamos el JSON
		const data = await response.json();
		// Si hay habitaciones, las usamos, si no, usamos el objeto data
		const rooms = data.rooms || data;

		// Renderizamos las habitaciones en la página
		renderRooms(rooms);
	} catch (error) {
		console.error(error);
		showError();
	}
}

// FUNCION PARA CONSTRUIR LOS PARAMETROS DE CONSULTA
function buildQueryParams() {
	// Creamos un objeto URLSearchParams para construir la cadena de consulta
	const params = new URLSearchParams();

	// Obtenemos los filtros seleccionados
	const district = districtFilter.value;
	const minPrice = minPriceFilter.value;
	const maxPrice = maxPriceFilter.value;
	const services = getSelectedServices();

	// Agregamos los filtros a la URL
	if (district) params.append('district', district);
	if (minPrice) params.append('minPrice', minPrice);
	if (maxPrice) params.append('maxPrice', maxPrice);
	services.forEach(service => params.append(service, 'true'));

	// Convertimos los filtros a una cadena de consulta
	const queryString = params.toString();

	// Devolvemos la cadena de consulta
	return queryString ? `?${queryString}` : '';
}

// FUNCION PARA OBTENER LOS SERVICIOS SELECCIONADOS
function getSelectedServices() {
	// Obtenemos los elementos de los servicios seleccionados
	const checkedServices = document.querySelectorAll('input[name="services"]:checked');
	// Mapeamos los elementos a un arreglo de valores
	return Array.from(checkedServices).map(input => input.value);
}

// FUNCION PARA RENDERIZAR LAS HABITACIONES EN LA PAGINA
function renderRooms(rooms) {
	// Limpiamos el contenedor de habitaciones
	roomsContainer.innerHTML = '';

	// Ocultamos los elementos de estado
	hideStates();

	// Si hay habitaciones, las renderizamos
	if (!rooms || rooms.length === 0) {
		roomsEmpty.classList.remove('d-none');
		roomsCounter.textContent = '0 habitaciones encontradas';
		return;
	}

	// Si hay habitaciones, las renderizamos
	roomsCounter.textContent = `${rooms.length} habitaciones encontradas`;

	// Renderizamos las habitaciones en el contenedor
	rooms.forEach(room => {
		const card = createRoomCard(room);
		roomsContainer.appendChild(card);
	});
}

// FUNCION PARA CREAR UNA TARJETA DE HABITACION
function createRoomCard(room) {
	// Creamos un elemento article para la tarjeta
	const article = document.createElement('article');
	article.classList.add('room-card');

	// Obtenemos la imagen de la habitación
	const image = getRoomImage(room);
	// Obtenemos el nombre del distrito de la habitación
	const districtName = room.location?.district?.name || 'Distrito no especificado';

	article.innerHTML = `
        <img src="${image}" alt="${room.title}" class="room-card-img" onerror="this.onerror=null;this.src=(window.Utils&&window.Utils.ROOM_FALLBACK)||''">

        <div class="room-card-body">
            <div class="room-card-header">
                <h3>${room.title}</h3>
                <span>S/ ${room.price}</span>
            </div>

            <p class="room-card-location">
                ${districtName}
            </p>

            <p class="room-card-description">
                ${room.description || 'Sin descripción disponible'}
            </p>

            <div class="room-card-services">
                ${renderServices(room.services)}
            </div>

            <a href="/pages/rooms/room-detail.html?id=${room._id}" class="btn-room-detail">
                Ver detalle
            </a>
        </div>
    `;

	return article;
}

// FUNCION PARA OBTENER LA IMAGEN DE UNA HABITACION
function getRoomImage(room) {
	// Si hay imágenes, usamos la primera
	if (room.images && room.images.length > 0) {
		return room.images[0].url;
	}

	// Si no hay imágenes, usamos la imagen predeterminada
	return (window.Utils && window.Utils.ROOM_FALLBACK) || '';
}

// FUNCION PARA RENDERIZAR LOS SERVICIOS DE UNA HABITACION
function renderServices(services = {}) {
	// Creamos un objeto para mapear los servicios a sus etiquetas
	const serviceLabels = {
		internet: 'Internet',
		water: 'Agua',
		electricity: 'Luz',
		gas: 'Gas',
		parking: 'Estacionamiento',
	};

	// Filtramos los servicios que están activos
	return Object.entries(serviceLabels)
		.filter(([key]) => services[key])
		.map(([, label]) => `<span>${label}</span>`)
		.join('');
}

// FUNCION PARA LIMPIAR LOS FILTROS
function clearFilters() {
	districtFilter.value = '';
	minPriceFilter.value = '';
	maxPriceFilter.value = '';

	const services = document.querySelectorAll('input[name="services"]');

	services.forEach(service => {
		service.checked = false;
	});
}

// FUNCION PARA MOSTRAR UNA MENSAJE DE CARGANDO EN LA PAGINA
function showLoading() {
	roomsContainer.innerHTML = '';
	hideStates();
	roomsLoading.classList.remove('d-none');
	roomsCounter.textContent = 'Cargando habitaciones...';
}

// FUNCION PARA MOSTRAR UN ERROR EN LA PAGINA
function showError() {
	roomsContainer.innerHTML = '';
	hideStates();
	roomsError.classList.remove('d-none');
	roomsCounter.textContent = 'Error al cargar habitaciones';
}

// FUNCION PARA OCULTAR LOS ELEMENTOS DE ESTADO
function hideStates() {
	roomsLoading.classList.add('d-none');
	roomsError.classList.add('d-none');
	roomsEmpty.classList.add('d-none');
}
