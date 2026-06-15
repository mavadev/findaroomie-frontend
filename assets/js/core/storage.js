export function getItem(key, fallback = null) {
  const value = localStorage.getItem(key);

  if (value === null) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return value;
  }
}

export function setItem(key, value) {
  const serializedValue = typeof value === "string" ? value : JSON.stringify(value);
  localStorage.setItem(key, serializedValue);
}

export function removeItem(key) {
  localStorage.removeItem(key);
}
