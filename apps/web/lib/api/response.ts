import { NextResponse } from 'next/server'

export type ApiResponse<T> =
  | { data: T; error: null }
  | { data: null; error: { message: string; code?: string } }

export function apiSuccess<T>(data: T, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ data, error: null }, { status })
}

export function apiError(
  message: string,
  status: number,
  code?: string,
): NextResponse<ApiResponse<never>> {
  return NextResponse.json(
    { data: null, error: { message, ...(code ? { code } : {}) } },
    { status },
  )
}
