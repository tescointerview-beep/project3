import axios, {AxiosError, AxiosInstance} from 'axios';
import {AppError, AppErrorCode} from '../../domain';
import {mockHttpAdapter} from './mockServer';

interface ErrorBody {
  message?: string;
  code?: AppErrorCode;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: 'https://api.smartgrocer.internal/v1',
  timeout: 8000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-App-Client': 'SmartGrocer-Mobile/1.0.0',
  },
  adapter: mockHttpAdapter,
});

httpClient.interceptors.request.use(config => {
  config.headers.set('X-Request-Timestamp', new Date().toISOString());
  return config;
});

httpClient.interceptors.response.use(
  response => response,
  (error: unknown) => {
    if (error instanceof AppError) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorBody>;
      const status = axiosError.response?.status ?? 500;
      const body = axiosError.response?.data;
      const message = body?.message ?? axiosError.message ?? 'Request failed';
      const code = body?.code ?? (status === 404 ? 'NOT_FOUND' : 'NETWORK_ERROR');
      return Promise.reject(new AppError(message, code, status));
    }

    return Promise.reject(
      new AppError(
        error instanceof Error ? error.message : 'Unexpected client error',
        'UNKNOWN_ERROR',
        500,
      ),
    );
  },
);
