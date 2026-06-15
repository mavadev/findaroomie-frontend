import * as auth from "../core/auth.js";
import { qs, setStatusMessage } from "../core/utils.js";
import { validateRegisterForm } from "../core/validators.js";

function renderErrors(errors) {
  qs('[data-error="name"]').textContent = errors.name ?? "";
  qs('[data-error="email"]').textContent = errors.email ?? "";
  qs('[data-error="city"]').textContent = errors.city ?? "";
  qs('[data-error="password"]').textContent = errors.password ?? "";
}

export async function initRegisterPage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  container.innerHTML = `
    <section class="section">
      <div class="container">
        <div class="page-header" style="text-align: center;">
          <h1 class="page-title">Crea tu cuenta</h1>
          <p class="section-subtitle">La base ya incluye validacion simple y persistencia local de sesion.</p>
        </div>
        <article class="surface form-card">
          <form id="register-form" class="form-grid">
            <div id="register-status" class="status-banner">Crea una cuenta de prueba para navegar el MVP.</div>
            <div class="field">
              <label for="name">Nombre</label>
              <input id="name" name="name" type="text" placeholder="Tu nombre completo" />
              <span class="field-error" data-error="name"></span>
            </div>
            <div class="field">
              <label for="email">Correo</label>
              <input id="email" name="email" type="email" placeholder="tu@correo.edu.co" />
              <span class="field-error" data-error="email"></span>
            </div>
            <div class="field">
              <label for="city">Ciudad</label>
              <input id="city" name="city" type="text" placeholder="Ciudad donde buscas roomie" />
              <span class="field-error" data-error="city"></span>
            </div>
            <div class="field">
              <label for="password">Contrasena</label>
              <input id="password" name="password" type="password" placeholder="Minimo 6 caracteres" />
              <span class="field-error" data-error="password"></span>
            </div>
            <button class="button" type="submit">Crear cuenta</button>
          </form>
        </article>
      </div>
    </section>
  `;

  const form = qs("#register-form");
  const statusElement = qs("#register-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = Object.fromEntries(new FormData(form));
    const errors = validateRegisterForm(formData);
    renderErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatusMessage(statusElement, "Completa correctamente el formulario.", "error");
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatusMessage(statusElement, "Creando cuenta...", "default");

    try {
      await auth.register(formData);
      setStatusMessage(statusElement, "Cuenta creada. Redirigiendo...", "success");
      window.setTimeout(() => {
        window.location.href = "/pages/profile/profile.html";
      }, 500);
    } catch (error) {
      setStatusMessage(statusElement, error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}
