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

function SesionNav({ isMobile = false, onClose }){
  const { user, isAdmin, logout } = useAuth()
  const Container = isMobile ? "div" : "li"
  const LinkComp = isMobile ? "div" : "div"
  const handleLoginClick = () => {
    if (onClose) onClose()
  }
  const handleLogout = () => {
    if (onClose) onClose()
    logout()
  }
  if (!user) return (
    <Container className={isMobile ? "mobile-menu__session mobile-menu__session--vertical" : ""}>
      <Link to="/login" className={isMobile ? "mobile-menu__session__span" : "nav__link"} onClick={handleLoginClick}>Ingresar</Link>
    </Container>
  )
  return (
    <Container className={isMobile ? "mobile-menu__session mobile-menu__session--vertical" : "session-desktop"}>
      {/* En móvil: tarjeta con usuario a la izquierda y acciones a la derecha */}
      {isMobile ? (
        <>
          <div className="mobile-menu__session__user">
            <span className="session-info">
              👤 {user.nombre.split(" ")[0]}
              {isAdmin && <span className="admin-pill">ADMIN</span>}
            </span>
          </div>
          <div className="mobile-menu__session__actions">
            {isAdmin && <Link to="/admin" className="mobile-menu__session__link" onClick={handleLoginClick}>Panel</Link>}
            <button type="button" className="mobile-menu__session__logout" onClick={handleLogout}>Salir</button>
          </div>
        </>
      ) : (
        // En escritorio: estructura horizontal (no cambiar)
        <>
          <span className="session-info">
            👤 {user.nombre.split(" ")[0]}
            {isAdmin && <span className="admin-pill">ADMIN</span>}
          </span>
          <span className="session-separator">|</span>
          {isAdmin && <Link to="/admin" className="panel-link" onClick={handleLoginClick}>Panel</Link>}
          <button type="button" className="logout-btn" onClick={handleLogout}>Salir</button>
        </>
      )}
    </Container>
  )
}

function MobileMenu({ isOpen, onClose, count }) {
  const menuRef = useRef(null)

  // Cerrar menú al hacer click fuera (solo en overlay, no en el panel)
  useEffect(() => {
    function handleClickOutside(event) {
      if (!isOpen) return
      // Solo cerrar si el click está en el overlay (fuera del panel)
      const overlay = menuRef.current?.querySelector('.mobile-menu__overlay')
      if (overlay && overlay.contains(event.target)) {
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
      id="mobile-menu"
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
          {/* Icono del carrito movido fuera de la lista */}
          <li>
            <SesionNav isMobile onClose={onClose} />
          </li>
        </ul>
      </nav>
    </div>
  )
}

export default function Header(){
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  // Bloquear scroll del body cuando menú móvil está abierto
  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('mobile-menu-open');
    } else {
      document.body.classList.remove('mobile-menu-open');
    }
  }, [menuOpen]);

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

        {/* Acciones móviles: carrito y hamburguesa juntos a la derecha */}
        <div className="header__mobile-actions">
          {/* Icono del carrito en header móvil (fuera del menú) */}
          <NavLink to="/carrito" className="cart-icon-mobile" aria-label="Ver carrito">
            <CartIcon /><span className="cart-count" id="cart-count-mobile">{count}</span>
          </NavLink>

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
        </div>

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
