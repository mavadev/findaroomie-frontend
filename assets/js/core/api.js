import { appConfig } from "./config.js";
import { getItem } from "./storage.js";

const demoRooms = [
  {
    id: "room-1",
    title: "Habitacion cerca de la universidad",
    city: "Bogota",
    price: 850000,
    type: "Compartida",
    location: "Teusaquillo",
    amenities: ["Internet", "Lavadora", "Escritorio"],
    description:
      "Habitacion iluminada para estudiantes, a 10 minutos del campus y con servicios incluidos.",
    host: "Laura Gomez"
  },
  {
    id: "room-2",
    title: "Apto compartido para dos roomies",
    city: "Medellin",
    price: 1100000,
    type: "Apartamento",
    location: "Laureles",
    amenities: ["Parqueadero", "Cocina equipada", "Zona de estudio"],
    description:
      "Espacio tranquilo y organizado, ideal para roomies con horarios academicos estables.",
    host: "Nicolas Ruiz"
  },
  {
    id: "room-3",
    title: "Studio practico y seguro",
    city: "Cali",
    price: 1300000,
    type: "Privada",
    location: "San Fernando",
    amenities: ["Porteria", "Aire acondicionado", "Gym"],
    description:
      "Opcion para un MVP realista con filtros basicos, disponibilidad inmediata y buena conectividad.",
    host: "Sara Lopez"
  }
];

function getAuthHeaders() {
  const session = getItem(appConfig.storageKeys.session, {});

  if (!session?.token) {
    return {};
  }

  return {
    Authorization: `Bearer ${session.token}`
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...(options.headers ?? {})
    },
    ...options
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string" ? payload : payload.message ?? "La solicitud fallo.";
    throw new Error(message);
  }

  return payload;
}

async function withFallback(executor, fallbackFactory) {
  if (appConfig.useMockData) {
    return fallbackFactory();
  }

  try {
    return await executor();
  } catch (error) {
    console.warn("Fallo la API real. Se usa modo demo.", error);
    return fallbackFactory();
  }
}

export async function login(credentials) {
  return withFallback(
    () =>
      request(appConfig.endpoints.auth.login, {
        method: "POST",
        body: JSON.stringify(credentials)
      }),
    async () => ({
      token: "demo-token",
      user: {
        id: "user-demo",
        name: "Demo Roomie",
        email: credentials.email,
        city: "Bogota",
        role: "student"
      }
    })
  );
}

export async function register(payload) {
  return withFallback(
    () =>
      request(appConfig.endpoints.auth.register, {
        method: "POST",
        body: JSON.stringify(payload)
      }),
    async () => ({
      token: "demo-token",
      user: {
        id: "user-demo",
        name: payload.name,
        email: payload.email,
        city: payload.city,
        role: "student"
      }
    })
  );
}

export async function getCurrentUser() {
  return withFallback(
    () => request(appConfig.endpoints.profile.me),
    async () => getItem(appConfig.storageKeys.session, null)?.user ?? null
  );
}

export async function getRooms() {
  return withFallback(
    () => request(appConfig.endpoints.rooms.list),
    async () => demoRooms
  );
}

export async function getRoomById(roomId) {
  return withFallback(
    () => request(appConfig.endpoints.rooms.detail(roomId)),
    async () => demoRooms.find((room) => room.id === roomId) ?? null
  );
}
