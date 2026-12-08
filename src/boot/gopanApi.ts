import { defineBoot } from "#q-app";
import type { InternalAxiosRequestConfig } from "axios";
import { gopanApi } from "@/api/gopanApi";
import { useSessionStore, type Token } from "@/stores/useSession";

function isPublicRequest({ url }: InternalAxiosRequestConfig): boolean {
  return url?.startsWith("/go-pan/v1/public/") ?? false;
}

export default defineBoot(({ router }) => {
  const store = useSessionStore();
  let refreshPromise: Promise<Token> | null = null;

  function refreshToken(token: string): Promise<Token> {
    refreshPromise ??= gopanApi
      .post<{ code: number; data: Token }>("/go-pan/v1/public/refresh", {
        refresh_token: token
      })
      .then(({ data }) => {
        if (data.code !== 0 || data.data == null) {
          throw new Error("Token refresh failed");
        }

        return data.data;
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  }

  async function logout() {
    store.clearSession();
    await router.replace("/login");
  }

  gopanApi.interceptors.request.use(config => {
    const token = store.getToken();
    if (!isPublicRequest(config) && token != null) {
      config.headers.set("Authorization", `Bearer ${token.access_token}`);
    }

    return config;
  });

  gopanApi.interceptors.response.use(
    response => response,
    async error => {
      const config = error.config as InternalAxiosRequestConfig;
      if (error.response?.status !== 401 || isPublicRequest(config)) {
        throw error;
      }

      const token = store.getToken();
      if (config._retry || token == null) {
        await logout();
        throw error;
      }

      config._retry = true;
      try {
        const refreshedToken = await refreshToken(token.refresh_token);
        store.setToken(refreshedToken);
        config.headers.set(
          "Authorization",
          `Bearer ${refreshedToken.access_token}`
        );
        return gopanApi(config);
      } catch (refreshError) {
        await logout();
        throw refreshError;
      }
    }
  );
});
