export interface ApiMeta {
  readonly requestId: string;
  readonly timestamp: string;
}

export interface ApiResponse<T> {
  readonly data: T;
  readonly meta: ApiMeta;
}

export type AppErrorCode =
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'OUT_OF_STOCK'
  | 'STORAGE_ERROR'
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly statusCode: number;

  constructor(message: string, code: AppErrorCode = 'UNKNOWN_ERROR', statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
