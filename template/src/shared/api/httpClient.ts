import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

type HttpClientOptions = {
  baseURL: string;
  timeoutMs?: number;
  getAccessToken?: () => Promise<string | null> | string | null;
};

export function createHttpClient({
  baseURL,
  timeoutMs = 15_000,
  getAccessToken,
}: HttpClientOptions): AxiosInstance {
  if (!baseURL.trim()) {
    throw new Error('A non-empty API baseURL is required.');
  }

  const client = axios.create({
    baseURL,
    timeout: timeoutMs,
    headers: { Accept: 'application/json' },
  });

  if (getAccessToken) {
    client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
      const token = await getAccessToken();
      if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }
      return config;
    });
  }

  return client;
}