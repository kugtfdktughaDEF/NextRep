export type ServiceErrorCode =
  | 'SUPABASE_NOT_CONFIGURED'
  | 'AUTH_REQUIRED'
  | 'PERMISSION_DENIED'
  | 'VALIDATION_ERROR'
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'UNKNOWN_ERROR';

export class AppServiceError extends Error {
  public readonly code: ServiceErrorCode;
  public readonly statusCode: number;
  public readonly details?: string;

  constructor(
    code: ServiceErrorCode,
    message: string,
    statusCode = 400,
    details?: string
  ) {
    super(message);
    this.name = 'AppServiceError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export interface ServiceResult<T> {
  data: T | null;
  error: AppServiceError | null;
  source: 'supabase' | 'local' | 'unconfigured';
}

export function normalizeServiceError(err: unknown): AppServiceError {
  if (err instanceof AppServiceError) {
    return err;
  }

  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const rawMsg = typeof record.message === 'string' ? record.message : 'An unexpected data error occurred.';
    const rawCode = typeof record.code === 'string' ? record.code : '';
    const status = typeof record.status === 'number' ? record.status : 500;

    if (rawCode === '42501' || status === 403 || rawMsg.toLowerCase().includes('row-level security')) {
      return new AppServiceError(
        'PERMISSION_DENIED',
        'Access denied by security policy. Please verify your account permissions.',
        403,
        rawMsg
      );
    }

    if (status === 401 || rawMsg.toLowerCase().includes('jwt') || rawMsg.toLowerCase().includes('not authenticated')) {
      return new AppServiceError(
        'AUTH_REQUIRED',
        'Please sign in to access your NEXTREP player records.',
        401,
        rawMsg
      );
    }

    if (rawCode === 'PGRST116' || status === 404) {
      return new AppServiceError('NOT_FOUND', 'Requested record was not found.', 404, rawMsg);
    }

    if (rawMsg.toLowerCase().includes('fetch') || rawMsg.toLowerCase().includes('network')) {
      return new AppServiceError(
        'NETWORK_ERROR',
        'Unable to connect to the backend service. Check your connection and try again.',
        503,
        rawMsg
      );
    }

    return new AppServiceError('UNKNOWN_ERROR', rawMsg, status);
  }

  return new AppServiceError('UNKNOWN_ERROR', 'An unexpected error occurred.', 500);
}
