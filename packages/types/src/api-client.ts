export type ApiResponse<T> =
  | { data: T; error: null }
  | { data: null; error: { message: string; code?: string } }

interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  params?: Record<string, string | number | boolean | undefined>
}

class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  baseUrl: string,
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const { params, ...fetchOptions } = options

  let url = `${baseUrl}${path}`
  if (params) {
    const qs = new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)]),
    ).toString()
    if (qs) url = `${url}?${qs}`
  }

  const res = await fetch(url, {
    ...fetchOptions,
    method,
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })

  const json = (await res.json()) as ApiResponse<T>

  if (!res.ok || json.error) {
    throw new ApiError(json.error?.message ?? `HTTP ${res.status}`, res.status, json.error?.code)
  }

  return (json as { data: T; error: null }).data
}

export interface ApiClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  delete<T>(path: string, options?: RequestOptions): Promise<T>
}

export function createApiClient(baseUrl: string): ApiClient {
  return {
    get: <T>(path: string, options?: RequestOptions) =>
      request<T>(baseUrl, 'GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(baseUrl, 'POST', path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(baseUrl, 'PATCH', path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(baseUrl, 'PUT', path, body, options),
    delete: <T>(path: string, options?: RequestOptions) =>
      request<T>(baseUrl, 'DELETE', path, undefined, options),
  }
}

export { ApiError }
