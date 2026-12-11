/**
 * Adaptadores REST. Contrato alineado con el backend real (BikeStore API v3.0).
 *
 * Todas las rutas NO incluyen el prefijo /api (aniadido automaticamente por httpClient).
 * Las respuestas del backend vienen envueltas en { success, message, data }.
 *
 * ===========================================
 * AUTENTICACION
 * ===========================================
 * POST   /auth/register           {nombre, correo, clave}        -> {success, message, data: {usuario, token}}
 * POST   /auth/login              {correo, clave}                -> {success, message, data: {token, usuario}}
 * POST   /auth/recover-password   {correo}                       -> {success, message, data: {clave_temporal_simulada}}
 * POST   /auth/register-admin     {nombre, correo, clave} + x-secret-key -> {success, message, data: {usuario, token}}
 *
 * ===========================================
 * PRODUCTOS (publico)
 * ===========================================
 * GET    /productos               (query: categoria, tipo, busqueda, orden, page, limit)
 * GET    /productos/categorias
 * GET    /productos/:id
 * POST   /productos               (admin, JWT)  -> crea producto completo
 * PUT    /productos/:id           (admin, JWT)  -> actualiza producto completo
 *
 * ===========================================
 * USUARIOS
 * ===========================================
 * GET    /usuarios                (admin, JWT)  -> lista usuarios
 * PATCH  /usuarios/:id/status     (admin, JWT)  -> toggle activo
 *
 * ===========================================
 * PEDIDOS
 * ===========================================
 * POST   /pedidos                 (JWT)         -> checkout con {items, direccion_envio}
 * GET    /pedidos                 (admin, JWT)  -> lista todos los pedidos
 * GET    /pedidos/mis-pedidos     (JWT)         -> mis pedidos
 * GET    /pedidos/:id             (JWT)         -> detalle pedido
 * PUT    /pedidos/:id/estado      (admin, JWT)  -> {estado}
 *
 * ===========================================
 * CATEGORIAS
 * ===========================================
 * GET    /categorias              (publico)
 *
 * ===========================================
 * NOTA sobre normalizacion de campos:
 * El frontend puede recibir {email, password, name} de los formularios,
 * pero el backend espera {nombre, correo, clave}.
 * Un normalizador convierte automaticamente cuando es necesario.
 * ===========================================
 */
import { http, tokenStore, subirImagenProducto } from "./httpClient"
import { cartService as cartLocal } from "../local/cartService"

const SESSION_KEY = "veloce_session"
const guardarSesion = u => localStorage.setItem(SESSION_KEY, JSON.stringify(u))

/** Normalizador de campos: mapea nombres del frontend a los que espera el backend. */
function normalizarCampos(campos) {
  if (!campos) return campos
  const { email, password, name, ...rest } = campos
  const resultado = { ...rest }
  if (name !== undefined) resultado.nombre = name
  if (email !== undefined) resultado.correo = email
  if (password !== undefined) resultado.clave = password
  return resultado
}

export const productService = {
  list: ({ incluirInactivos = false } = {}) => {
    // NOTA: El backend filtra por activo=TRUE por defecto. No existe parametro includeInactive.
    return http.get("/productos")
  },
  getById: id => http.get("/productos/" + encodeURIComponent(id)).catch(() => null),
  create: datos => http.post("/productos", datos),
  update: (id, datos) => http.put("/productos/" + encodeURIComponent(id), datos),
  setActivo: (id, activo) => {
    // Decision: el backend no tiene PATCH /productos/:id con solo {activo}.
    // El endpoint PUT /productos/:id acepta el campo 'activo' y lo actualiza.
    // Usamos PUT enviando solo el campo activo, ya que el backend ignora otros campos.
    return http.put("/productos/" + encodeURIComponent(id), { activo })
  },
  descontarStock: async () => {}, // lo hace el servidor al crear el pedido
  subirImagen: (file) => subirImagenProducto(file),
}

export const authService = {
  async init(){},
  getSession(){ try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null } },
  register: datos => {
    const body = normalizarCampos(datos)
    return http.post("/auth/register", body).then(r => r.data)
  },
  async login(credenciales){
    const body = normalizarCampos(credenciales)
    const r = await http.post("/auth/login", body)
    const { token, usuario: user } = r.data
    tokenStore.set(token); guardarSesion(user)
    return user
  },
  async logout(){ tokenStore.set(null); localStorage.removeItem(SESSION_KEY) },
  requestRecovery: email => {
    const body = email ? { correo: email } : {}
    return http.post("/auth/recover-password", body).then(() => ({ simulatedCode: null }))
  },
  resetPassword: (correo, codigo, nuevaClave) => {
    // NOTA: El backend no tiene resetPassword confirm - la recuperacion usa clave temporal
    // Este metodo queda sin implementacion real en el backend
    return Promise.reject(new Error("Reset de contrasena no implementado en el backend"))
  },
  listUsers: () => http.get("/usuarios").then(r => r.data.usuarios),
  setRol: (id, rol) => {
    // SIN IMPLEMENTACION: El backend solo tiene PATCH /usuarios/:id/status para toggle de activo
    throw new Error("No implementado en el backend")
  },
  setActivo: (id, activo) => http.patch("/usuarios/" + encodeURIComponent(id) + "/status", { activo }),
}

export const orderService = {
  create: datos => http.post("/pedidos", datos).then(r => r.data.pedido),
  list: () => http.get("/pedidos/mis-pedidos").then(r => r.data.pedidos),
  listAll: () => http.get("/pedidos").then(r => r.data.pedidos),
  getById: id => http.get("/pedidos/" + encodeURIComponent(id)).then(r => r.data.pedido),
  // NOTA: DELETE /pedidos/:id NO existe en el backend (solo PUT /pedidos/:id/estado)
  // El endpoint remove está deshabilitado hasta que el backend implemente eliminación de pedidos
  remove: () => Promise.reject(new Error("Eliminación de pedidos no implementada en el backend")),
  setEstado: (id, estado) => http.put("/pedidos/" + encodeURIComponent(id) + "/estado", { estado }).then(r => r.data),
}

export const appointmentService = {
  list: () => Promise.reject(new Error("Citas no implementadas en el backend")),
  create: cita => Promise.reject(new Error("Citas no implementadas en el backend")),
  setEstado: (id, estado) => Promise.reject(new Error("Citas no implementadas en el backend")),
  remove: id => Promise.reject(new Error("Citas no implementadas en el backend")),
}

/* Carrito: se mantiene en el cliente hasta que exista /cart en el backend. */
export const cartService = cartLocal