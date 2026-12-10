import AuthCard from "../components/organisms/AuthCard"
import { usePageMeta } from "../hooks/usePageMeta"

export default function Login(){
  usePageMeta("Ingresar | Veloce Bikes", "Inicia sesión o crea tu cuenta en Veloce Bikes. Recuperación de contraseña con código de 6 dígitos.")
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100%", padding: "36px 0" }}>
      <div className="container">
        <AuthCard />
      </div>
    </div>
  )
}