/**
 * Validaciones de formularios de habitación, alineadas con el modelo del backend.
 * Devuelve un string con el primer error encontrado, o null si todo es válido.
 */
const Validators = (() => {
	function validateRoomForm({ title, description, price, districtId, address, bedroomCount, bathroomCount }) {
		if (!title || !title.trim()) return 'El título es obligatorio.';
		if (!description || !description.trim()) return 'La descripción es obligatoria.';
		if (!districtId) return 'Selecciona un distrito.';
		if (!address || !address.trim()) return 'La dirección es obligatoria.';

		if (price === '' || price === null || price === undefined || Number(price) < 0) {
			return 'El precio debe ser un número válido (0 o mayor).';
		}
		if (!bedroomCount || Number(bedroomCount) < 1) return 'El número de habitaciones debe ser al menos 1.';
		if (!bathroomCount || Number(bathroomCount) < 1) return 'El número de baños debe ser al menos 1.';

		return null;
	}

	return { validateRoomForm };
})();

window.Validators = Validators;
