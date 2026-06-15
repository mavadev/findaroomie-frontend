import * as auth from "../core/auth.js";
import { qs, setStatusMessage } from "../core/utils.js";
import { validateLoginForm } from "../core/validators.js";

function renderErrors(errors) {
  qs('[data-error="email"]').textContent = errors.email ?? "";
  qs('[data-error="password"]').textContent = errors.password ?? "";
}

export async function initLoginPage() {
  const container = qs("#page-content");

  if (!container) {
    return;
  }

  container.innerHTML = `
    <section class="section">
      <div class="container">
        <div class="page-header" style="text-align: center;">
          <h1 class="page-title">Inicia sesion</h1>
          <p class="section-subtitle">Usa el flujo demo o conecta tu backend real desde la capa API.</p>
        </div>
        <article class="surface form-card">
          <form id="login-form" class="form-grid">
            <div id="login-status" class="status-banner">Demo sugerido: demo@findaroomie.com / 123456</div>
            <div class="field">
              <label for="email">Correo</label>
              <input id="email" name="email" type="email" placeholder="tu@correo.edu.co" />
              <span class="field-error" data-error="email"></span>
            </div>
            <div class="field">
              <label for="password">Contrasena</label>
              <input id="password" name="password" type="password" placeholder="Minimo 6 caracteres" />
              <span class="field-error" data-error="password"></span>
            </div>
            <button class="button" type="submit">Entrar</button>
          </form>
        </article>
      </div>
    </section>
  `;

  const form = qs("#login-form");
  const statusElement = qs("#login-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = Object.fromEntries(new FormData(form));
    const errors = validateLoginForm(formData);
    renderErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatusMessage(statusElement, "Corrige los campos marcados.", "error");
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatusMessage(statusElement, "Autenticando...", "default");

    try {
      await auth.login(formData);
      setStatusMessage(statusElement, "Sesion iniciada. Redirigiendo...", "success");
      window.setTimeout(() => {
        window.location.href = "/pages/rooms/rooms.html";
      }, 500);
    } catch (error) {
      setStatusMessage(statusElement, error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}
