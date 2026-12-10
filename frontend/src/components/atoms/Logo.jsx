import { Link } from "react-router-dom"
import logoNegro from "../../assets/img/logo.negro.png"

/**
 * Logo para header y footer.
 */
export default function Logo({ variant = "header" }) {
  return (
    <Link to="/" className={variant === "footer" ? "logo logo--footer" : "logo logo--header"}>
      <img src={logoNegro} alt="VELOCE logo" className="logo__mark" />
      <span className="logo__text">VELOCE</span>
    </Link>
  )
}
