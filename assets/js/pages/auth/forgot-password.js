const FORGOT_PASSWORD_URL = window.APP_CONFIG.API_URL + '/auth/forgot-password';

const forgotForm = document.getElementById('forgotForm');
const emailInput = document.getElementById('email');
const forgotButton = document.getElementById('forgotButton');
const forgotAlert = document.getElementById('forgotAlert');
const successBox = document.getElementById('successMessage');

document.addEventListener('DOMContentLoaded', () => {
	forgotForm.addEventListener('submit', handleForgotPassword);
});

async function handleForgotPassword(event) {
	event.preventDefault();

	try {
		hideAlert();
		hideSuccess();
		setLoading(true);

		const email = emailInput.value.trim();

		if (!email) {
			throw new Error('Ingresa tu correo electrónico');
		}

		const response = await fetch(FORGOT_PASSWORD_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ email }),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'No se pudo generar el código de recuperación');
		}

		showSuccess(data.message || 'Código de recuperación enviado correctamente');

		forgotForm.reset();

		setTimeout(() => {
			window.location.href = `./reset-password.html?email=${encodeURIComponent(email)}`;
		}, 1200);
	} catch (error) {
		showAlert(error.message, 'danger');
	} finally {
		setLoading(false);
	}
}

function showSuccess(message) {
	successBox.classList.remove('d-none');

	const title = successBox.querySelector('h5');

	if (title) {
		title.textContent = message;
	}
}

function hideSuccess() {
	successBox.classList.add('d-none');
}

function showAlert(message, type) {
	forgotAlert.textContent = message;
	forgotAlert.className = `alert alert-${type}`;
	forgotAlert.classList.remove('d-none');
}

function hideAlert() {
	forgotAlert.textContent = '';
	forgotAlert.className = 'alert d-none';
}

function setLoading(isLoading) {
	forgotButton.disabled = isLoading;

	forgotButton.textContent = isLoading ? 'Enviando código...' : 'Enviar enlace de recuperación';
}
