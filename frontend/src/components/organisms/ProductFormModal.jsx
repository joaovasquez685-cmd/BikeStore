import { useState, useRef } from "react"
import Modal from "../molecules/Modal"
import FormGroup from "../atoms/FormGroup"
import Select from "../atoms/Select"
import Button from "../atoms/Button"
import { CAT_NOMBRES } from "../../utils/format"
import { avisar } from "../../utils/notify"
import { productService } from "../../services/http"

const BADGES = ["", "Más Vendida", "Novedad", "Oferta", "Últimas unidades"]
const FRENOS = ["Disco hidráulico", "Disco mecánico", "V-Brake", "U-Brake", "Zapata"]

// Para el preview en modo demo
const PLACEHOLDER = `placeholder.svg`

function inicial(p){
  const sp = p?.specs || {}
  return {
    nombre: p?.nombre ?? "", marca: p?.marca ?? "", categoria: p?.categoria ?? "montaña", precio: p?.precio ?? "", stock: p?.stock ?? "",
    badge: p?.badge ?? "", imagen: p?.imagen ?? "", descripcion: p?.descripcion ?? "", tallas: p ? p.tallas.join(", ") : "S, M, L",
    c1n: p ? p.nombresColores[0] : "Negro", c1h: p ? p.colores[0] : "#1A1A2E",
    c2n: p?.nombresColores?.[1] ?? "", c2h: p?.colores?.[1] ?? "#6C757D",
    cuadro: sp.cuadro ?? "", suspension: sp.suspension ?? "", velocidades: sp.velocidades ?? "", frenos: sp.frenos ?? FRENOS[0], rueda: sp.rueda ?? "", peso: sp.peso ?? "",
  }
}

/** Comprueba si una cadena es una URL completa de imagen */
function esUrlImagen(url) {
  return url && (url.startsWith('http://') || url.startsWith('https://'))
}

/** Comprueba si es una URL de uploads del backend */
function esUrlUploads(url) {
  return url && url.startsWith('/uploads/')
}

/** Alta (RF-17) y edición (RF-18) de producto. Devuelve el objeto a persistir mediante onSave(datos). */
export default function ProductFormModal({ producto, onClose, onSave }){
  const [f, setF] = useState(() => inicial(producto))
  const [subiendo, setSubiendo] = useState(false)
  const fileInputRef = useRef(null)
  const previewUrl = useRef(null)

  const set = k => e => setF({ ...f, [k]: e.target.value })

  // Manejo de preview y subida de imagen
  const manejarArchivo = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validaciones
    const tipoValido = file.type.startsWith('image/')
    const tamanoValido = file.size <= 5 * 1024 * 1024 // 5 MB

    if (!tipoValido) {
      avisar("⚠️ El archivo debe ser una imagen (jpeg, png, webp, gif, svg).")
      e.target.value = ''
      return
    }
    if (!tamanoValido) {
      avisar("⚠️ El archivo debe ser menor a 5 MB.")
      e.target.value = ''
      return
    }

    // Modo demo (VITE_USE_API=false): usar preview local
    const usarApi = import.meta.env.VITE_USE_API === "true"

    if (!usarApi) {
      // Modo demo: generar preview con ObjectURL y guardar como dataURL si es pequeño
      const url = URL.createObjectURL(file)
      previewUrl.current = url
      setF({ ...f, imagen: url })
      return
    }

    // Modo API: subir al backend
    setSubiendo(true)
    try {
      const url = await productService.subirImagen(file)
      setF({ ...f, imagen: url })
    } catch (e) {
      avisar(`⚠️ Error al subir la imagen: ${e.message}`)
    } finally {
      setSubiendo(false)
    }
  }

  // Obtener URL de preview para mostrar
  const getPreviewUrl = () => {
    if (!f.imagen) return null

    // Si es una URL de uploads, necesitamos anteponer la base de la API
    if (esUrlUploads(f.imagen)) {
      return `${import.meta.env.VITE_API_URL}${f.imagen}`
    }

    // Si es una URL pública completa, usarla directamente
    if (esUrlImagen(f.imagen)) {
      return f.imagen
    }

    // Es un nombre de archivo local (placeholder.svg o dataURL)
    return f.imagen
  }

  const guardar = async e => {
    e.preventDefault()
    // Validar precio antes de construir datos
    const precioNum = Number(f.precio)
    if (!Number.isInteger(precioNum) || precioNum < 0 || precioNum > 10000000 || f.precio.trim() === "") return avisar("⚠️ El precio debe estar entre 0 y 10.000.000 COP.")
    // Validar stock antes de construir datos
    const stockNum = Number(f.stock)
    if (!Number.isInteger(stockNum) || stockNum < 0 || f.stock.trim() === "") return avisar("⚠️ El stock debe ser un número entero mayor o igual a 0.")
    // Definir variables usadas en la construcción de datos y redistribución
    const c1n = f.c1n.trim() || "Negro", c1h = (f.c1h.trim() || "#1A1A2E").toLowerCase(), c2n = f.c2n.trim(), c2h = (f.c2h.trim() || "#6C757D").toLowerCase()
    const stock = stockNum
    // Construir datos con valores ya validados
    const datos = {
      nombre: f.nombre.trim(), categoria: f.categoria, marca: f.marca.trim(), precio: precioNum, stock: stockNum,
      imagen: f.imagen.trim() || "placeholder.svg",
      descripcion: f.descripcion.trim() || "Producto registrado por el administrador.", badge: f.badge,
      tallas: f.tallas.split(",").map(s => s.trim()).filter(Boolean),
      colores: c2n ? [c1h, c2h] : [c1h], nombresColores: c2n ? [c1n, c2n] : [c1n],
      stockPorColor: c2n ? [Math.ceil(stockNum / 2), Math.floor(stockNum / 2)] : [stockNum],
      specs: {
        cuadro: f.cuadro.trim() || "Aluminio 6061", suspension: f.suspension.trim() || "Rígida", velocidades: f.velocidades.trim() || "1x7 (7 velocidades)",
        frenos: f.frenos, rueda: f.rueda.trim() || '29"', peso: f.peso.trim() || "13 kg",
        componentes: "Definidos por el administrador", horquilla: "Según modelo", cargaMax: "120 kg",
      },
    }
    if (!datos.nombre || !datos.precio) return avisar("⚠️ Nombre y precio son obligatorios.")
    /* Al editar solo el stock, se redistribuye entre los colores existentes (comportamiento original). */
    if (producto && producto.stock !== stock && producto.nombresColores?.length){
      const n = producto.nombresColores.length
      datos.nombresColores = producto.nombresColores
      datos.colores = producto.colores
      datos.stockPorColor = producto.nombresColores.map((_, i) => (i === 0 ? Math.ceil(stock / n) : Math.floor(stock / n)))
    }
    await onSave(datos)
  }

  const full = { gridColumn: "1/-1" }

  // Estilos para el preview
  const previewStyle = {
    maxWidth: '120px',
    maxHeight: '120px',
    objectFit: 'cover',
    borderRadius: '8px',
    background: '#EDEFF2',
    marginLeft: '12px'
  }

  return (
    <Modal titulo={producto ? "Editar producto (RF-18)" : "Registrar producto (RF-17)"} onClose={onClose}>
      <form onSubmit={guardar}>
        <div className="form-grid">
          <FormGroup label="Nombre *" id="pf-nombre" required value={f.nombre} onChange={set("nombre")} />
          <FormGroup label="Marca *" id="pf-marca" required value={f.marca} onChange={set("marca")} />
          <FormGroup label="Categoría *" id="pf-categoria"><Select id="pf-categoria" required value={f.categoria} onChange={set("categoria")} options={Object.entries(CAT_NOMBRES).map(([value, label]) => ({ value, label }))} /></FormGroup>
          <FormGroup label="Precio (COP) *" id="pf-precio" type="number" min="0" max="10000000" step="1" required value={f.precio} onChange={set("precio")} />
          <FormGroup label="Stock total *" id="pf-stock" type="number" min="0" max="100000" step="1" required value={f.stock} onChange={set("stock")} />
          <FormGroup label="Badge" id="pf-badge"><Select id="pf-badge" value={f.badge} onChange={set("badge")} options={BADGES.map(b => ({ value: b, label: b || "(ninguno)" }))} /></FormGroup>
          <FormGroup style={full} label="URL o ruta de imagen" id="pf-imagen" placeholder="https://..." value={f.imagen} onChange={set("imagen")} />
          <FormGroup style={full} label="Subir imagen desde tu equipo">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={manejarArchivo}
              disabled={subiendo}
              style={{ width: '100%', padding: '8px' }}
            />
            {subiendo && <span style={{ color: '#666', fontSize: '0.9em' }}>Subiendo...</span>}
          </FormGroup>
          {f.imagen && !esUrlImagen(f.imagen) && !esUrlUploads(f.imagen) && (
            <div style={{ gridColumn: full.gridColumn, textAlign: 'center' }}>
              <img
                src={getPreviewUrl()}
                alt="Preview"
                style={previewStyle}
                onLoad={(e) => {
                  previewUrl.current = e.target.src
                }}
              />
            </div>
          )}
          <FormGroup style={full} label="Descripción" id="pf-desc" value={f.descripcion} onChange={set("descripcion")} />
          <FormGroup style={full} label="Tallas (separadas por coma)" id="pf-tallas" value={f.tallas} onChange={set("tallas")} />
          <FormGroup label="Color 1 (nombre)" id="pf-c1n" value={f.c1n} onChange={set("c1n")} />
          <FormGroup label="Color 1 (hex)" id="pf-c1h">
            <div className="color-picker">
              <input type="color" id="pf-c1h" value={String(f.c1h || "#1A1A2E").toLowerCase()} onChange={e => setF({ ...f, c1h: e.target.value })} />
              <span className="color-picker__swatch" style={{ background: f.c1h }} aria-hidden="true" />
              <span className="color-picker__hex">{String(f.c1h || "").toLowerCase()}</span>
            </div>
          </FormGroup>
          <FormGroup label="Color 2 (nombre, opcional)" id="pf-c2n" value={f.c2n} onChange={set("c2n")} />
          <FormGroup label="Color 2 (hex)" id="pf-c2h">
            <div className="color-picker">
              <input type="color" id="pf-c2h" value={String(f.c2h || "#6C757D").toLowerCase()} onChange={e => setF({ ...f, c2h: e.target.value })} />
              <span className="color-picker__swatch" style={{ background: f.c2h }} aria-hidden="true" />
              <span className="color-picker__hex">{String(f.c2h || "").toLowerCase()}</span>
            </div>
          </FormGroup>
          <FormGroup label="Cuadro" id="pf-cuadro" value={f.cuadro} onChange={set("cuadro")} />
          <FormGroup label="Suspensión" id="pf-susp" value={f.suspension} onChange={set("suspension")} />
          <FormGroup label="Velocidades" id="pf-vel" value={f.velocidades} onChange={set("velocidades")} />
          <FormGroup label="Frenos" id="pf-frenos"><Select id="pf-frenos" value={f.frenos} onChange={set("frenos")} options={FRENOS} /></FormGroup>
          <FormGroup label="Rueda" id="pf-rueda" value={f.rueda} onChange={set("rueda")} />
          <FormGroup label="Peso" id="pf-peso" value={f.peso} onChange={set("peso")} />
        </div>
        <Button type="submit" style={{ width: "100%", marginTop: 14 }} disabled={subiendo}>
          {subiendo ? "⏳ Guardando..." : "💾 Guardar producto"}
        </Button>
      </form>
    </Modal>
  )
}