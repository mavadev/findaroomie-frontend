/**
 * Utilidades de sesión a nivel de página.
 * Protege rutas privadas y centraliza el cierre de sesión.
 */
const Auth = (() => {
	const LOGIN_PATH = '/pages/auth/login.html';
	const HOME_PATH = '/index.html';

	function getCurrentUser() {
		return window.Storage?.getUser() || null;
	}

	function isAuthenticated() {
		return Boolean(window.Storage?.isAuthenticated());
	}

	/**
	 * Protege una página privada. Si no hay sesión, redirige al login.
	 * Devuelve true si hay sesión (la página puede continuar).
	 */
	function requireAuth() {
		if (!isAuthenticated()) {
			window.location.href = LOGIN_PATH;
			return false;
		}
		return true;
	}

	/** Evita que un usuario ya logueado vea login/registro. */
	function redirectIfAuthenticated() {
		if (isAuthenticated()) {
			window.location.href = HOME_PATH;
		}
	}

	function logout() {
		window.Storage?.clear();
		window.location.href = LOGIN_PATH;
	}

	return { LOGIN_PATH, HOME_PATH, getCurrentUser, isAuthenticated, requireAuth, redirectIfAuthenticated, logout };
})();

window.Auth = Auth;
