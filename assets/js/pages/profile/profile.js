/**
 * Perfil público de usuario.
 * Puede verse el perfil propio (?me=1) o de otro usuario (?id=userId).
 */

let currentProfileUser = null;
let isOwnProfile = false;

document.addEventListener('DOMContentLoaded', async () => {
	const params = new URLSearchParams(window.location.search);
	const userId = params.get('id');
	const isMe = params.get('me') === '1';

	try {
		if (isMe || (!userId && window.Auth.isAuthenticated())) {
			if (!window.Auth.requireAuth()) return;

			const res = await window.Api.get('/users/me', { auth: true });

			currentProfileUser = res.user;
			isOwnProfile = true;
		} else if (userId) {
			const res = await window.Api.get(`/users/${userId}/public-profile`);

			currentProfileUser = res.user;

			const loggedUser = window.Auth?.getCurrentUser();
			isOwnProfile = loggedUser?.id === currentProfileUser._id;
		} else {
			showError('No se especificó un usuario.');
			return;
		}

		renderProfile(currentProfileUser);
		setupReportVisibility();
		setupReportModal(currentProfileUser);
	} catch (err) {
		showError('No se pudo cargar el perfil: ' + (err.message || 'Error desconocido'));
	}
});

function setupReportVisibility() {
	const reportWrapper = document.querySelector('.report-wrapper');

	if (!reportWrapper) return;

	if (isOwnProfile) {
		reportWrapper.classList.add('d-none');
	} else {
		reportWrapper.classList.remove('d-none');
	}
}

function renderProfile(user) {
	const img = document.querySelector('.profile-photo-box img');

	if (img) {
		window.Utils.setImageWithFallback(img, user.profileImage?.url, window.Utils.USER_FALLBACK);
	}

	const nameEl = document.querySelector('.profile-name-row h1');

	if (nameEl) {
		nameEl.textContent = `${user.firstName} ${user.lastName}`;
	}

	const badge = document.querySelector('.verified-badge');

	if (badge) {
		badge.style.display = user.identityVerificationStatus === 'approved' ? '' : 'none';
	}

	const dniEl = document.querySelector('.dni-text');

	if (dniEl) {
		dniEl.textContent = user.dni ? `DNI: ${user.dni}` : 'DNI: No registrado';
	}

	const metaSpans = document.querySelectorAll('.profile-meta span');

	if (metaSpans[0]) {
		metaSpans[0].innerHTML = user.age
			? `<i class="fa-regular fa-calendar"></i> ${user.age} años`
			: `<i class="fa-regular fa-calendar"></i> Edad no especificada`;
	}

	if (metaSpans[1]) {
		metaSpans[1].innerHTML = user.district
			? `<i class="fa-solid fa-location-dot"></i> ${window.Utils.escapeHtml(user.district)}`
			: `<i class="fa-solid fa-location-dot"></i> Distrito no especificado`;
	}

	if (metaSpans[2]) {
		metaSpans[2].innerHTML = user.occupation
			? `<i class="fa-solid fa-briefcase"></i> ${window.Utils.escapeHtml(user.occupation)}`
			: `<i class="fa-solid fa-briefcase"></i> Ocupación no especificada`;
	}

	const descEl = document.querySelector('.profile-description');

	if (descEl) {
		descEl.textContent = user.bio || 'Sin descripción.';
	}

	renderPrefList('.preference-box.positive ul', user.preferences?.lookingFor || []);
	renderPrefList('.preference-box.negative ul', user.preferences?.notComfortableWith || []);
}

function renderPrefList(selector, items) {
	const ul = document.querySelector(selector);

	if (!ul) return;

	if (!items.length) {
		ul.innerHTML = '<li>Sin preferencias registradas.</li>';
		return;
	}

	ul.innerHTML = items.map(item => `<li>${window.Utils.escapeHtml(item)}</li>`).join('');
}

function showError(msg) {
	document.querySelector('main').innerHTML = `
		<div class="container py-5 text-center text-muted">
			<i class="fa-solid fa-triangle-exclamation fa-2x mb-3"></i>
			<p>${window.Utils.escapeHtml(msg)}</p>
		</div>
	`;
}

function setupReportModal(user) {
	const btnOpen = document.getElementById('btnOpenReport');
	const btnClose = document.getElementById('btnCloseReport');
	const overlay = document.getElementById('reportOverlay');
	const form = document.getElementById('reportForm');
	const dateEl = document.getElementById('reportDate');

	if (!btnOpen || isOwnProfile) return;

	const modalImg = overlay?.querySelector('.reported-user img');
	const modalName = overlay?.querySelector('.reported-user h3');
	const modalDni = overlay?.querySelector('.reported-user p');

	if (modalImg) {
		window.Utils.setImageWithFallback(modalImg, user.profileImage?.url, window.Utils.USER_FALLBACK);
	}

	if (modalName) {
		modalName.textContent = `${user.firstName} ${user.lastName}`;
	}

	if (modalDni) {
		modalDni.textContent = user.dni ? `DNI: ${user.dni}` : 'DNI: No registrado';
	}

	btnOpen.addEventListener('click', () => {
		if (!window.Auth.isAuthenticated()) {
			window.location.href = '/pages/auth/login.html';
			return;
		}

		if (dateEl) {
			dateEl.textContent = new Date().toLocaleString('es-PE', {
				day: '2-digit',
				month: 'long',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit',
			});
		}

		overlay.classList.remove('d-none');
	});

	if (btnClose) {
		btnClose.addEventListener('click', () => {
			overlay.classList.add('d-none');
		});
	}

	overlay?.addEventListener('click', event => {
		if (event.target === overlay) {
			overlay.classList.add('d-none');
		}
	});

	form?.addEventListener('submit', async event => {
		event.preventDefault();

		const description = document.getElementById('reportDescription').value.trim();
		const file = document.getElementById('reportFile').files[0];

		if (!description) {
			alert('Escribe una descripción del problema.');
			return;
		}

		const formData = new FormData();

		formData.append('reportedUserId', user._id);
		formData.append('reason', 'Comportamiento inapropiado');
		formData.append('description', description);

		if (file) {
			formData.append('evidence', file);
		}

		try {
			await window.Api.upload('/reports', formData, { auth: true });

			overlay.classList.add('d-none');
			form.reset();

			alert('Reporte enviado correctamente al administrador.');
		} catch (err) {
			alert('Error al enviar reporte: ' + err.message);
		}
	});
}
