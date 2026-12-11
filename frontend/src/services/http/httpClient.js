const BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/$/, "")
const TOKEN_KEY = "veloce_token"

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: t => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)),
}

/** Cliente fetch unico: agrega JWT, serializa JSON y normaliza errores en Error(message). */
async function request(method, path, body, extraHeaders = {}){
  const headers = { "Content-Type": "application/json", ...extraHeaders }
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new Error("⚠️ No se pudo conectar con el servidor. Inténtalo de nuevo.")
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok){
    if (res.status === 401) tokenStore.set(null)
    throw new Error(data?.message || `Error ${res.status}`)
  }
  return data
}

/**
 * Subir imagen de producto vía FormData.
 * @param {File} file - Archivo a subir
 * @returns {Promise<string>} - URL de la imagen subida (ej: /uploads/producto-xxx.png)
 */
export async function subirImagenProducto(file) {
  const token = tokenStore.get()
  if (!token) throw new Error("No hay token de autenticación")

  const form = new FormData()
  form.append('imagen', file)

  let res
  try {
    res = await fetch(BASE + '/api/productos/upload-imagen', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: form
    })
  } catch {
    throw new Error("⚠️ No se pudo conectar con el servidor. Inténtalo de nuevo.")
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401) tokenStore.set(null)
    throw new Error(data?.message || `Error ${res.status}`)
  }
  return data.data?.url || null
}

export const http = {
  get: (p, h) => request("GET", p, undefined, h),
  post: (p, b, h) => request("POST", p, b, h),
  put: (p, b, h) => request("PUT", p, b, h),
  patch: (p, b, h) => request("PATCH", p, b, h),
  delete: (p, h) => request("DELETE", p, undefined, h),
}