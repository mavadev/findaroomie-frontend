/**
 * Carga el footer compartido en cualquier página con un #footer-container.
 */
document.addEventListener('DOMContentLoaded', async () => {
	const container = document.getElementById('footer-container');
	if (!container) return;

	try {
		const response = await fetch('/components/footer.html');
		container.innerHTML = await response.text();
	} catch (error) {
		console.error('No se pudo cargar el footer:', error);
	}
});
