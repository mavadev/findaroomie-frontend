/**
 * Helpers de presentación reutilizables.
 */
const Utils = (() => {
	// Imagen de respaldo (SVG en data URI) para no depender de archivos locales
	// cuando una habitación o usuario aún no tiene imagen del backend.
	const ROOM_FALLBACK =
		'data:image/svg+xml;utf8,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#e9ecef"/><text x="50%" y="50%" font-family="sans-serif" font-size="18" fill="#868e96" text-anchor="middle" dominant-baseline="middle">Sin imagen</text></svg>'
		);

	const USER_FALLBACK =
		'data:image/svg+xml;utf8,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="100%" height="100%" fill="#dee2e6"/><circle cx="60" cy="46" r="24" fill="#adb5bd"/><rect x="24" y="78" width="72" height="40" rx="20" fill="#adb5bd"/></svg>'
		);

	function formatPriceSoles(price) {
		const value = Number(price) || 0;
		return `S/ ${value.toLocaleString('es-PE')} / mes`;
	}

	function getQueryParam(name) {
		return new URLSearchParams(window.location.search).get(name);
	}

	// Escapa texto del usuario antes de insertarlo en innerHTML (previene XSS).
	function escapeHtml(value) {
		if (value === null || value === undefined) return '';
		return String(value)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#039;');
	}

	// Aplica fallback de imagen sin que aparezca el ícono de imagen rota.
	function setImageWithFallback(imgEl, url, fallback) {
		if (!imgEl) return;
		imgEl.src = url || fallback;
		imgEl.onerror = () => {
			imgEl.onerror = null;
			imgEl.src = fallback;
		};
	}

	return {
		ROOM_FALLBACK,
		USER_FALLBACK,
		formatPriceSoles,
		getQueryParam,
		escapeHtml,
		setImageWithFallback,
	};
})();

window.Utils = Utils;
