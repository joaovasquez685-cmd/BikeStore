import { Link, NavLink } from "react-router-dom"
import { useState, useRef, useEffect } from "react"
import Logo from "../atoms/Logo"
import { CartIcon } from "../atoms/Icons"
import { useAuth } from "../../hooks/useAuth"
import { useCart } from "../../hooks/useCart"

const ENLACES = [
  { to: "/", texto: "Inicio", end: true },
  { to: "/catalogo", texto: "Catálogo" },
  { to: "/accesorios", texto: "Accesorios" },
]

function SesionNav(){
  const { user, isAdmin, logout } = useAuth()
  const liStyle = { display: "flex", alignItems: "center", gap: 10, fontSize: ".88rem", whiteSpace: "nowrap" }
  if (!user) return <li style={liStyle}><Link to="/login" style={{ fontWeight: 600, color: "var(--accent)" }}>Ingresar</Link></li>
  return (
    <li style={liStyle}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 600, color: "var(--ink)" }}>
        👤 {user.nombre.split(" ")[0]}
        {isAdmin && <span className="admin-pill">ADMIN</span>}
      </span>
      {isAdmin && <Link to="/admin" className="panel-link">Panel</Link>}
      <button type="button" className="logout-btn" onClick={logout}>Salir</button>
    </li>
  )
}

function MobileMenu({ isOpen, onClose, count }) {
  const menuRef = useRef(null)

  // Cerrar menú al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  // Cerrar menú con ESC
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  // Cerrar menú al navegar
  const handleNav = () => {
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className={`mobile-menu ${isOpen ? 'mobile-menu--open' : ''}`}
      role="menu"
      aria-label="Menú de navegación móvil"
    >
      <div className="mobile-menu__overlay" onClick={onClose} aria-hidden="true" />
      <nav className="mobile-menu__panel" role="presentation">
        <ul className="mobile-menu__list">
          {ENLACES.map(l => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className="mobile-menu__link"
                onClick={handleNav}
                aria-label={l.texto === "Inicio" ? "Ir a inicio" : `Ir a ${l.texto.toLowerCase()}`}
              >
                {l.texto}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink
              to="/carrito"
              className="mobile-menu__cart-link"
              onClick={handleNav}
              aria-label="Ver carrito"
            >
              <CartIcon />
              <span className="cart-count" id="cart-count-mobile">{count}</span>
            </NavLink>
          </li>
          <li>
            <SesionNav />
          </li>
        </ul>
      </nav>
    </div>
  )
}

export default function Header(){
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />

        {/* Menú de escritorio */}
        <nav className="nav" aria-label="Navegación principal">
          <ul className="nav__list">
            {ENLACES.map(l => (
              <li key={l.to}><NavLink to={l.to} end={l.end} className="nav__link"aria-current="page">{l.texto}</NavLink></li>
            ))}
            <li>
              <NavLink to="/carrito" className="cart-icon" aria-label="Ver carrito">
                <CartIcon /><span className="cart-count" id="cart-count">{count}</span>
              </NavLink>
            </li>
            <SesionNav />
          </ul>
        </nav>

        {/* Botón hamburguesa móvil */}
        <button
          className="hamburger-btn"
          onClick={toggleMenu}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          type="button"
        >
          <span className="hamburger-icon" aria-hidden="true"></span>
        </button>

        {/* Menú móvil */}
        <MobileMenu
          isOpen={menuOpen}
          onClose={closeMenu}
          count={count}
        />
      </div>
    </header>
  )
}