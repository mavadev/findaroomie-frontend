/**
 * Cliente HTTP central del frontend.
 * Evita duplicar la URL base, el manejo del token y el parseo/errores en cada página.
 *
 * Uso:
 *   const data = await Api.get('/rooms');
 *   const data = await Api.post('/rooms', payload, { auth: true });
 *   const data = await Api.upload('/rooms/ID/images', formData, { auth: true });
 *
 * Lanza un Error con el mensaje devuelto por el backend cuando la respuesta no es OK.
 */
const Api = (() => {
	const BASE_URL = 'http://localhost:4000/api';

	function buildHeaders(extra = {}, auth = false) {
		const headers = { ...extra };

		if (auth) {
			const token = window.Storage?.getToken();
			if (token) headers.Authorization = `Bearer ${token}`;
		}

		return headers;
	}

	async function handleResponse(response) {
		let data = null;

		try {
			data = await response.json();
		} catch (error) {
			data = null;
		}

		if (response.status === 401) {
			// Token inválido o expirado: limpiamos sesión para evitar estados inconsistentes.
			window.Storage?.clear();
		}

		if (!response.ok) {
			const message = data?.message || 'Ocurrió un error al procesar la solicitud';
			const err = new Error(message);
			err.status = response.status;
			throw err;
		}

		return data;
	}

	async function request(path, { method = 'GET', body, auth = false } = {}) {
		const options = {
			method,
			headers: buildHeaders({ 'Content-Type': 'application/json' }, auth),
		};

		if (body !== undefined) {
			options.body = JSON.stringify(body);
		}

		const response = await fetch(`${BASE_URL}${path}`, options);
		return handleResponse(response);
	}

	function get(path, opts = {}) {
		return request(path, { ...opts, method: 'GET' });
	}

	function post(path, body, opts = {}) {
		return request(path, { ...opts, method: 'POST', body });
	}

	function put(path, body, opts = {}) {
		return request(path, { ...opts, method: 'PUT', body });
	}

	function del(path, opts = {}) {
		return request(path, { ...opts, method: 'DELETE' });
	}

	function patch(path, body, opts = {}) {
		return request(path, { ...opts, method: 'PATCH', body });
	}

	// Subida de archivos (multipart). No se fija Content-Type: el navegador
	// agrega el boundary automáticamente a partir del FormData.
	async function upload(path, formData, { auth = true } = {}) {
		const response = await fetch(`${BASE_URL}${path}`, {
			method: 'POST',
			headers: buildHeaders({}, auth),
			body: formData,
		});

		return handleResponse(response);
	}

	return { BASE_URL, request, get, post, put, patch, del, upload };
})();

window.Api = Api;
