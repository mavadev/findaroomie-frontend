const DEFAULT_CONFIG = {
  appName: "FindARoomie",
  apiBaseUrl: "http://localhost:3000/api",
  useMockData: true,
  storageKeys: {
    session: "findaroomie_session",
    appConfig: "findaroomie_config"
  },
  endpoints: {
    auth: {
      login: "/auth/login",
      register: "/auth/register",
      me: "/auth/me"
    },
    rooms: {
      list: "/rooms",
      detail: (roomId) => `/rooms/${roomId}`
    },
    profile: {
      me: "/users/me"
    }
  }
};

function safeParse(value) {
  if (!value) {
    return {};
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn("No se pudo leer la configuracion almacenada.", error);
    return {};
  }
}

const persistedConfig = safeParse(localStorage.getItem(DEFAULT_CONFIG.storageKeys.appConfig));
const runtimeConfig = window.FINDAROOMIE_CONFIG ?? {};

export const appConfig = {
  ...DEFAULT_CONFIG,
  ...persistedConfig,
  ...runtimeConfig,
  storageKeys: {
    ...DEFAULT_CONFIG.storageKeys,
    ...(persistedConfig.storageKeys ?? {}),
    ...(runtimeConfig.storageKeys ?? {})
  },
  endpoints: {
    ...DEFAULT_CONFIG.endpoints,
    ...(persistedConfig.endpoints ?? {}),
    ...(runtimeConfig.endpoints ?? {}),
    auth: {
      ...DEFAULT_CONFIG.endpoints.auth,
      ...(persistedConfig.endpoints?.auth ?? {}),
      ...(runtimeConfig.endpoints?.auth ?? {})
    },
    rooms: {
      ...DEFAULT_CONFIG.endpoints.rooms,
      ...(persistedConfig.endpoints?.rooms ?? {}),
      ...(runtimeConfig.endpoints?.rooms ?? {})
    },
    profile: {
      ...DEFAULT_CONFIG.endpoints.profile,
      ...(persistedConfig.endpoints?.profile ?? {}),
      ...(runtimeConfig.endpoints?.profile ?? {})
    }
  }
};

export function saveRuntimeConfig(nextConfig) {
  const merged = {
    ...persistedConfig,
    ...nextConfig
  };

  localStorage.setItem(appConfig.storageKeys.appConfig, JSON.stringify(merged));
}
