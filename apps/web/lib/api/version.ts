export const API_VERSION_CURRENT = 'v1'
export const API_VERSION_SUPPORTED = ['v1'] as const
export const API_VERSION_DEPRECATED: string[] = []

export type SupportedApiVersion = (typeof API_VERSION_SUPPORTED)[number]

/**
 * Returns response headers that advertise the current API version
 * and optionally emit a Deprecation header for older versions.
 */
export function getVersionHeaders(requestedVersion?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'X-API-Version': API_VERSION_CURRENT,
  }

  if (requestedVersion && API_VERSION_DEPRECATED.includes(requestedVersion)) {
    headers.Deprecation = 'true'
    headers.Sunset = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString()
    headers.Link = `</api/${API_VERSION_CURRENT}>; rel="successor-version"`
  }

  return headers
}

/**
 * Extracts the API version from a URL path, e.g. /api/v1/memories → "v1".
 * Returns undefined when no version segment is present.
 */
export function extractVersionFromPath(pathname: string): string | undefined {
  const match = /\/api\/(v\d+)\//.exec(pathname)
  return match?.[1]
}
