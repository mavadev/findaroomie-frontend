import { appConfig } from "../core/config.js";
import { getSession, isAuthenticated, logout } from "../core/auth.js";
import { qs } from "../core/utils.js";

function navLinks(currentPage) {
  const links = [
    { id: "home", href: "/index.html", label: "Inicio" },
    { id: "rooms", href: "/pages/rooms/rooms.html", label: "Habitaciones" },
    { id: "profile", href: "/pages/profile/profile.html", label: "Perfil" }
  ];

  return links
    .map(
      (link) => `
        <a class="site-nav-link ${currentPage === link.id ? "is-active" : ""}" href="${link.href}">
          ${link.label}
        </a>
      `
    )
    .join("");
}

export function renderShell() {
  const header = qs("#site-header");
  const footer = qs("#site-footer");
  const currentPage = document.body.dataset.page;
  const session = getSession();

  if (header) {
    header.innerHTML = `
      <div class="container site-nav">
        <a class="brand" href="/index.html">
          <span class="brand-mark">FR</span>
          <span>${appConfig.appName}</span>
        </a>
        <nav class="site-nav-links" aria-label="Principal">
          ${navLinks(currentPage)}
        </nav>
        <div class="site-nav-actions">
          ${
            isAuthenticated()
              ? `
                <span class="muted">${session?.user?.name ?? "Mi cuenta"}</span>
                <button id="logout-button" class="button-secondary" type="button">Cerrar sesion</button>
              `
              : `
                <a class="button-secondary" href="/pages/auth/login.html">Ingresar</a>
                <a class="button" href="/pages/auth/register.html">Crear cuenta</a>
              `
          }
        </div>
      </div>
    `;
  }

  if (footer) {
    footer.innerHTML = `
      <div class="container footer-grid">
        <div>
          <strong>${appConfig.appName}</strong>
          <p class="muted">Base frontend lista para un MVP universitario escalable.</p>
        </div>
        <div class="meta-row">
          <span>HTML + CSS + JS modular</span>
          <span>Backend desacoplado</span>
        </div>
      </div>
    `;
  }

  const logoutButton = qs("#logout-button");

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      logout();
      window.location.href = "/index.html";
    });
  }
}
