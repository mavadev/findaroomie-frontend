const VERIFY_EMAIL_URL = window.APP_CONFIG.API_URL + '/auth/verify-email';
const verifyForm = document.getElementById('verifyForm');
const codeInputs = document.querySelectorAll('.code-input');
const verifyButton = document.getElementById('verifyButton');
const verifyAlert = document.getElementById('verifyAlert');

const RESEND_VERIFY_EMAIL_URL = window.APP_CONFIG.API_URL + '/auth/resend-email-verification-code';
const resendButton = document.getElementById('resendButton');

document.addEventListener('DOMContentLoaded', () => {
	codeInputs[0].focus();

	setupCodeInputs();

	verifyForm.addEventListener('submit', handleVerifyEmail);
	resendButton.addEventListener('click', handleResendCode);
});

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

async function handleVerifyEmail(event) {
	event.preventDefault();

	try {
		hideAlert();
		setLoading(true);

		const email = getEmailFromUrl();
		const code = getCode();

		if (!email) {
			throw new Error('No se encontró el correo a verificar');
		}

		if (code.length !== 6) {
			throw new Error('Ingresa el código de 6 dígitos');
		}

		const response = await fetch(VERIFY_EMAIL_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email,
				code,
			}),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'Código inválido');
		}

		showAlert(data.message || 'Correo verificado correctamente', 'success');

		setTimeout(() => {
			window.location.href = './login.html';
		}, 1000);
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

function showAlert(message, type) {
	verifyAlert.textContent = message;
	verifyAlert.className = `alert alert-${type}`;
	verifyAlert.classList.remove('d-none');
}

function hideAlert() {
	verifyAlert.textContent = '';
	verifyAlert.className = 'alert d-none';
}

function setLoading(isLoading) {
	verifyButton.disabled = isLoading;

	verifyButton.textContent = isLoading ? 'Verificando...' : 'Verificar correo';
}

async function handleResendCode() {
	try {
		hideAlert();
		setResendLoading(true);

		const email = getEmailFromUrl();

		if (!email) {
			throw new Error('No se encontró el correo para reenviar el código');
		}

		const response = await fetch(RESEND_VERIFY_EMAIL_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ email }),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'No se pudo reenviar el código');
		}

		clearCodeInputs();

		showAlert(data.message || 'Código reenviado correctamente', 'success');

		startResendCooldown(60);
	} catch (error) {
		showAlert(error.message, 'danger');
		setResendLoading(false);
	}
}

function setResendLoading(isLoading) {
	resendButton.disabled = isLoading;
	resendButton.textContent = isLoading ? 'Reenviando...' : 'Reenviar código';
}

function startResendCooldown(seconds) {
	let remaining = seconds;

	resendButton.disabled = true;
	resendButton.textContent = `Reenviar código en ${remaining}s`;

	const interval = setInterval(() => {
		remaining--;

		resendButton.textContent = `Reenviar código en ${remaining}s`;

		if (remaining <= 0) {
			clearInterval(interval);
			resendButton.disabled = false;
			resendButton.textContent = 'Reenviar código';
		}
	}, 1000);
}

function clearCodeInputs() {
	codeInputs.forEach(input => {
		input.value = '';
	});

	codeInputs[0].focus();
}
