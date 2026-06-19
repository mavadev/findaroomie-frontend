const API_URL = 'http://localhost:4000/api';

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const togglePasswordIcon = document.getElementById('togglePasswordIcon');
const loginButton = document.getElementById('loginButton');
const loginAlert = document.getElementById('loginAlert');

document.addEventListener('DOMContentLoaded', () => {
	setupPasswordToggle();
	loginForm.addEventListener('submit', handleLogin);
});

function setupPasswordToggle() {
	togglePassword.addEventListener('click', () => {
		const isPassword = passwordInput.type === 'password';
		passwordInput.type = isPassword ? 'text' : 'password';
		togglePasswordIcon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
	});
}

async function handleLogin(event) {
	event.preventDefault();

	try {
		setLoading(true);
		hideAlert();

		const email = emailInput.value.trim();
		const password = passwordInput.value.trim();

		const response = await fetch(`${API_URL}/auth/login`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email,
				password,
			}),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'Credenciales inválidas');
		}

		saveSession(data);

		showAlert(data.message || 'Inicio de sesión correcto', 'success');

		setTimeout(() => {
			window.location.href = '../../index.html';
		}, 800);
	} catch (error) {
		showAlert(error.message, 'danger');
	} finally {
		setLoading(false);
	}
}

function saveSession(data) {
	localStorage.setItem('findaroomie_token', data.token);
	localStorage.setItem('findaroomie_user', JSON.stringify(data.user));
}

function showAlert(message, type) {
	loginAlert.textContent = message;
	loginAlert.className = `alert alert-${type}`;
	loginAlert.classList.remove('d-none');
}

function hideAlert() {
	loginAlert.textContent = '';
	loginAlert.className = 'alert d-none';
}

function setLoading(isLoading) {
	loginButton.disabled = isLoading;
	loginButton.textContent = isLoading ? 'Ingresando...' : 'Iniciar sesión';
}
