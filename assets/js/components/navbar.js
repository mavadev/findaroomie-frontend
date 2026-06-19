/**
 * Navbar para sesión iniciada.
 * Inyecta el componente, muestra datos del usuario, gestiona logout,
 * dropdown de perfil y menú móvil.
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

	const profileButton = document.getElementById('profileButton');
	const profileMenu = document.getElementById('profileMenu');
	const logoutButton = document.getElementById('logoutButton');
	const userImage = document.getElementById('navbarUserImage');

	const navbarUserToggle = document.getElementById('navbarUserToggle');
	const navbarUserMobileMenu = document.getElementById('navbarUserMobileMenu');

	const user = window.Auth?.getCurrentUser();

	if (userImage) {
		window.Utils?.setImageWithFallback(userImage, user?.profileImage?.url, window.Utils?.USER_FALLBACK);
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
		logoutButton.addEventListener('click', () => window.Auth.logout());
	}
});

function resetMobileIcon(button) {
	const icon = button?.querySelector('i');

	if (icon) {
		icon.className = 'fa-solid fa-bars';
	}
}
