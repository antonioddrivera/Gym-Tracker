export interface User {
  id: number
  username: string
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// App registers this so any expired session sends the user back to the login screen
let onUnauthorized: () => void = () => {}
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'same-origin'
    })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection.")
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/')) onUnauthorized()
    throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`)
  }
  return data as T
}

export const getCurrentUser = () => api<User>('GET', '/auth/me')
export const login = (username: string, password: string) =>
  api<User>('POST', '/auth/login', { username, password })
export const register = (username: string, password: string) =>
  api<User>('POST', '/auth/register', { username, password })
export const logout = () => api<{ ok: true }>('POST', '/auth/logout')
