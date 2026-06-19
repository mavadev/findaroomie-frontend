const API_URL = 'http://localhost:4000/api';

const registerForm = document.getElementById('registerForm');
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const termsInput = document.getElementById('terms');
const registerAlert = document.getElementById('registerAlert');
const registerButton = document.getElementById('registerButton');

document.addEventListener('DOMContentLoaded', () => {
	registerForm.addEventListener('submit', handleRegister);
});

async function handleRegister(event) {
	event.preventDefault();

	try {
		hideAlert();
		setLoading(true);

		const firstName = firstNameInput.value.trim();
		const lastName = lastNameInput.value.trim();
		const email = emailInput.value.trim();
		const password = passwordInput.value.trim();
		const confirmPassword = confirmPasswordInput.value.trim();

		if (password !== confirmPassword) {
			throw new Error('Las contraseñas no coinciden');
		}

		if (!termsInput.checked) {
			throw new Error('Debes aceptar los términos y condiciones');
		}

		const response = await fetch(`${API_URL}/auth/register`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				firstName,
				lastName,
				email,
				password,
			}),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'No se pudo crear la cuenta');
		}

		showAlert(data.message || 'Cuenta creada correctamente', 'success');

		registerForm.reset();

		setTimeout(() => {
			window.location.href = `./verify-email.html?email=${encodeURIComponent(email)}`;
		}, 1000);
	} catch (error) {
		showAlert(error.message, 'danger');
	} finally {
		setLoading(false);
	}
}

function showAlert(message, type) {
	registerAlert.textContent = message;
	registerAlert.className = `alert alert-${type}`;
	registerAlert.classList.remove('d-none');
}

function hideAlert() {
	registerAlert.textContent = '';
	registerAlert.className = 'alert d-none';
}

function setLoading(isLoading) {
	registerButton.disabled = isLoading;

	registerButton.textContent = isLoading ? 'Creando cuenta...' : 'Crear cuenta';
}
