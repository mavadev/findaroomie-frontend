export function formatCurrency(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(value);
}

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function createElementFromHTML(template) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = template.trim();
  return wrapper.firstElementChild;
}

export function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function setStatusMessage(element, message, type = "default") {
  if (!element) {
    return;
  }

  element.textContent = message;
  element.className = "status-banner";

  if (type === "error") {
    element.classList.add("is-error");
  }

  if (type === "success") {
    element.classList.add("is-success");
  }
}
