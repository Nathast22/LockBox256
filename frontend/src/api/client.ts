const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function request(path: string, init: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(API_URL + path, init)
  } catch {
    throw new ApiError(0, 'network', 'No pude conectarme con el servidor. ¿Está encendido el backend?')
  }

  if (response.ok) return response

  let code = 'http_error'
  let detail = `Algo salió mal (error ${response.status}).`
  const body = await response.json().catch(() => null)
  if (typeof body?.code === 'string') code = body.code
  if (typeof body?.detail === 'string') detail = body.detail

  if (response.status === 422) {
    detail = 'Revisa los datos: al cifrar, la contraseña debe tener al menos 8 caracteres.'
  } else if (response.status === 429) {
    code = 'rate_limited'
    detail = 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.'
  }
  throw new ApiError(response.status, code, detail)
}
