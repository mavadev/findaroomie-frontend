/**
 * Navbar dinámico según autenticación y rol.
 */

document.addEventListener('DOMContentLoaded', async () => {
	const container = document.getElementById('navbar-container');

	if (!container) return;

	try {
		const response = await fetch('/components/navbar.html');
		container.innerHTML = await response.text();
	} catch (error) {
		console.error('No se pudo cargar el navbar:', error);
		return;
	}

	const user = window.Auth?.getCurrentUser();

	const isLoggedIn = Boolean(user);
	const isAdmin = user?.role === 'admin';

	// ==========================
	// Mostrar / ocultar opciones
	// ==========================

	document.querySelectorAll('.auth-required').forEach(element => {
		if (!isLoggedIn) {
			element.remove();
		}
	});

	document.querySelectorAll('.guest-only').forEach(element => {
		if (isLoggedIn) {
			element.remove();
		}
	});

	document.querySelectorAll('.admin-only').forEach(element => {
		if (!isAdmin) {
			element.remove();
		}
	});

	// ==========================
	// Si no hay sesión termina aquí
	// ==========================

	if (!isLoggedIn) return;

	// ==========================
	// Elementos autenticados
	// ==========================

	const profileButton = document.getElementById('profileButton');
	const profileMenu = document.getElementById('profileMenu');
	const logoutButton = document.getElementById('logoutButton');
	const userImage = document.getElementById('navbarUserImage');

	const navbarUserToggle = document.getElementById('navbarUserToggle');
	const navbarUserMobileMenu = document.getElementById('navbarUserMobileMenu');

	if (userImage) {
		updateNavbarUserImage(user?.profileImage?.url);
	}
	if (profileButton && profileMenu) {
		profileButton.addEventListener('click', event => {
			event.stopPropagation();

			profileMenu.classList.toggle('active');

			navbarUserMobileMenu?.classList.remove('active');

			resetMobileIcon(navbarUserToggle);
		});
	}

	if (navbarUserToggle && navbarUserMobileMenu) {
		navbarUserToggle.addEventListener('click', event => {
			event.stopPropagation();

			navbarUserMobileMenu.classList.toggle('active');

			profileMenu?.classList.remove('active');

			const icon = navbarUserToggle.querySelector('i');

			if (icon) {
				icon.className = navbarUserMobileMenu.classList.contains('active') ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
			}
		});
	}

	document.addEventListener('click', event => {
		const clickedInsideNavbar = event.target.closest('.navbar-user');

		if (!clickedInsideNavbar) {
			profileMenu?.classList.remove('active');

			navbarUserMobileMenu?.classList.remove('active');

			resetMobileIcon(navbarUserToggle);
		}
	});

	if (logoutButton) {
		logoutButton.addEventListener('click', () => {
			window.Auth.logout();
		});
	}
});

function resetMobileIcon(button) {
	const icon = button?.querySelector('i');

	if (icon) {
		icon.className = 'fa-solid fa-bars';
	}
}

function updateNavbarUserImage(imageUrl) {
	const userImage = document.getElementById('navbarUserImage');

	if (!userImage) return;

	window.Utils?.setImageWithFallback(userImage, imageUrl, window.Utils?.USER_FALLBACK);
}

window.updateNavbarUserImage = updateNavbarUserImage;
