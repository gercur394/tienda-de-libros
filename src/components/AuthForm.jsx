import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getAuthErrorMessage } from "../utils/authErrors"
import "./Form.css"

function AuthForm({ mode }) {
  const isLogin = mode === "login"
  const { login, register } = useAuth()

  // useNavigate permite cambiar de página desde el código (no desde un link)
  const navigate = useNavigate()
  // useLocation da información de la URL actual. Más adelante, el checkout protegido
  // nos mandará acá guardando de dónde venía el usuario, para devolverlo después.
  const location = useLocation()
  const from = location.state?.from?.pathname || "/"

  // Un estado por cada dato que cambia en el formulario
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    // Evita que el navegador recargue la página al enviar el formulario
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      // Según el modo, llamamos a una función u otra del AuthContext
      if (isLogin) {
        await login(email, password)
      } else {
        await register(email, password)
      }
      // Si no hubo error, volvemos de donde venía el usuario (o al inicio)
      navigate(from, { replace: true })
    } catch (err) {
      // err.code es el código de Firebase; lo traducimos a un mensaje claro
      setError(getAuthErrorMessage(err.code))
    } finally {
      setSubmitting(false)
    }
  }

  let buttonText = isLogin ? "Ingresar" : "Registrarme"
  if (submitting) buttonText = "Procesando..."

  return (
    <section className="auth-form">
      <h2>{isLogin ? "Iniciar sesión" : "Crear cuenta"}</h2>
      {/* location.state.from solo existe si nos mandó el guardia del checkout */}
      {location.state?.from && (
       <p className="auth-notice">
        Iniciá sesión o creá una cuenta para continuar con tu compra. Tu carrito se conserva.
       </p>
)}

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {error && <p className="auth-error">{error}</p>}

        {/* disabled mientras se espera la respuesta: evita enviar dos veces */}
        <button type="submit" disabled={submitting}>
          {buttonText}
        </button>
      </form>

      {/* state={location.state} conserva el "from" al cambiar entre login y registro */}
      {isLogin ? (
        <p>
          ¿No tenés cuenta?{" "}
          <Link to="/register" state={location.state}>Registrate</Link>
        </p>
      ) : (
        <p>
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" state={location.state}>Iniciá sesión</Link>
        </p>
      )}
    </section>
  )
}

export default AuthForm