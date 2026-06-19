/**
 * Capa de almacenamiento de sesión.
 * Centraliza el acceso a localStorage usando claves consistentes en todo
 * el proyecto (las mismas que ya escribe el login: findaroomie_token / findaroomie_user).
 */
const Storage = (() => {
	const TOKEN_KEY = 'findaroomie_token';
	const USER_KEY = 'findaroomie_user';

	function getToken() {
		return localStorage.getItem(TOKEN_KEY);
	}

	function setSession({ token, user }) {
		if (token) localStorage.setItem(TOKEN_KEY, token);
		if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
	}

	function getUser() {
		const raw = localStorage.getItem(USER_KEY);

		if (!raw) return null;

		try {
			return JSON.parse(raw);
		} catch (error) {
			return null;
		}
	}

	function isAuthenticated() {
		return Boolean(getToken());
	}

	function clear() {
		localStorage.removeItem(TOKEN_KEY);
		localStorage.removeItem(USER_KEY);
	}

	return { TOKEN_KEY, USER_KEY, getToken, setSession, getUser, isAuthenticated, clear };
})();

window.Storage = Storage;
