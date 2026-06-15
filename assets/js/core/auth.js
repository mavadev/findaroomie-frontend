import { appConfig } from "./config.js";
import { login as loginRequest, register as registerRequest } from "./api.js";
import { getItem, removeItem, setItem } from "./storage.js";

export function getSession() {
  return getItem(appConfig.storageKeys.session, null);
}

export function isAuthenticated() {
  return Boolean(getSession()?.token);
}

export async function login(credentials) {
  const payload = await loginRequest(credentials);
  setItem(appConfig.storageKeys.session, payload);
  return payload;
}

export async function register(userData) {
  const payload = await registerRequest(userData);
  setItem(appConfig.storageKeys.session, payload);
  return payload;
}

export function logout() {
  removeItem(appConfig.storageKeys.session);
}
