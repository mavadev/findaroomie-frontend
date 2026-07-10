const RESET_PASSWORD_URL = window.APP_CONFIG.API_URL + '/auth/reset-password';

const resetForm = document.getElementById('resetForm');
const codeInputs = document.querySelectorAll('.code-input');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const resetButton = document.getElementById('resetButton');
const resetAlert = document.getElementById('resetAlert');
const successBox = document.getElementById('successMessage');

document.addEventListener('DOMContentLoaded', () => {
	setupPasswordToggles();
	setupCodeInputs();

	resetForm.addEventListener('submit', handleResetPassword);

	if (codeInputs.length > 0) {
		codeInputs[0].focus();
	}
});

function setupPasswordToggles() {
	const toggles = document.querySelectorAll('.toggle-password');

	toggles.forEach(button => {
		button.addEventListener('click', () => {
			const target = document.getElementById(button.dataset.target);
			const icon = button.querySelector('i');

			const isPassword = target.type === 'password';

			target.type = isPassword ? 'text' : 'password';

			if (icon) {
				icon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
			}
		});
	});
}

function setupCodeInputs() {
	codeInputs.forEach((input, index) => {
		input.addEventListener('input', () => {
			input.value = input.value.replace(/\D/g, '');

			if (input.value && index < codeInputs.length - 1) {
				codeInputs[index + 1].focus();
			}
		});

		input.addEventListener('keydown', event => {
			if (event.key === 'Backspace' && !input.value && index > 0) {
				codeInputs[index - 1].focus();
			}
		});

		input.addEventListener('paste', event => {
			event.preventDefault();

			const pastedCode = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);

			pastedCode.split('').forEach((digit, i) => {
				if (codeInputs[i]) {
					codeInputs[i].value = digit;
				}
			});

			const nextIndex = Math.min(pastedCode.length, codeInputs.length - 1);
			codeInputs[nextIndex].focus();
		});
	});
}

async function handleResetPassword(event) {
	event.preventDefault();

	try {
		hideAlert();
		hideSuccess();
		setLoading(true);

		const email = getEmailFromUrl();
		const code = getCode();
		const newPassword = passwordInput.value.trim();
		const confirmPassword = confirmPasswordInput.value.trim();

		if (!email) {
			throw new Error('No se encontró el correo de recuperación');
		}

		if (code.length !== 6) {
			throw new Error('Ingresa el código de 6 dígitos');
		}

		if (newPassword !== confirmPassword) {
			throw new Error('Las contraseñas no coinciden');
		}

		const response = await fetch(RESET_PASSWORD_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email,
				code,
				newPassword,
			}),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'No se pudo actualizar la contraseña');
		}

		showSuccess(data.message || 'Contraseña actualizada correctamente');

		resetForm.reset();

		setTimeout(() => {
			window.location.href = './login.html';
		}, 1200);
	} catch (error) {
		showAlert(error.message, 'danger');
	} finally {
		setLoading(false);
	}
}

function getEmailFromUrl() {
	const params = new URLSearchParams(window.location.search);
	return params.get('email');
}

function getCode() {
	return Array.from(codeInputs)
		.map(input => input.value)
		.join('');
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
	resetAlert.textContent = message;
	resetAlert.className = `alert alert-${type}`;
	resetAlert.classList.remove('d-none');
}

function hideAlert() {
	resetAlert.textContent = '';
	resetAlert.className = 'alert d-none';
}

function setLoading(isLoading) {
	resetButton.disabled = isLoading;

	resetButton.textContent = isLoading ? 'Guardando...' : 'Guardar contraseña';
}
