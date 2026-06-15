export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function hasMinLength(value, minLength) {
  return String(value).trim().length >= minLength;
}

export function validateLoginForm(formData) {
  const errors = {};

  if (!isEmail(formData.email)) {
    errors.email = "Ingresa un correo valido.";
  }

  if (!hasMinLength(formData.password, 6)) {
    errors.password = "La contrasena debe tener al menos 6 caracteres.";
  }

  return errors;
}

export function validateRegisterForm(formData) {
  const errors = validateLoginForm(formData);

  if (!hasMinLength(formData.name, 3)) {
    errors.name = "El nombre debe tener al menos 3 caracteres.";
  }

  if (!hasMinLength(formData.city, 2)) {
    errors.city = "La ciudad es obligatoria.";
  }

  return errors;
}
