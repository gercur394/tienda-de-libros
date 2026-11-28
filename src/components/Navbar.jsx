import { Link, NavLink } from "react-router-dom"
import CartWidget from "./CartWidget"
import { useAuth } from "../context/AuthContext"
import { slugify } from "../utils/slugify"
import "./Navbar.css"

const categorias = ["Filosofía", "Historia", "Religión y espiritualidad", "Divulgación científica", "Autoconocimiento", "Ciencia ficción", "Novela"]

function Navbar() {
  const { user, loading, logout } = useAuth()

  return (
    <nav className="navcss">
      <h2 className="titulo">
        <Link to="/">Tienda de Libros</Link>
      </h2>

      <ul className="lista">
        {categorias.map((categoria) => (
          <li key={categoria}>
            <NavLink to={`/category/${slugify(categoria)}`}>{categoria}</NavLink>
          </li>
        ))}
      </ul>

      <div className="navbar-right">
        {/* Mientras Firebase revisa si hay sesión (loading), no mostramos nada:
            así no aparece "Ingresar" por un instante a quien ya está logueado. */}
        {!loading && (
          user ? (
            <div className="navbar-user">
              <span>{user.email}</span>
              <button onClick={logout}>Cerrar sesión</button>
            </div>
          ) : (
            <div className="navbar-user">
              <NavLink to="/login">Ingresar</NavLink>
              <NavLink to="/register">Registrarse</NavLink>
            </div>
          )
        )}
        <CartWidget />
      </div>
    </nav>
  )
}

export default Navbar