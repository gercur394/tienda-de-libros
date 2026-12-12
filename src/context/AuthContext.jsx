import { createContext, useContext, useEffect, useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth"
import { auth } from "../firebase/config"

// El canal, igual que en CartContext
const AuthContext = createContext()

// La canilla: hook propio con la misma red de seguridad de siempre
// El hook se exporta junto al Provider a propósito; la regla solo afecta al fast refresh en desarrollo.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider")
  }

  return context
}

export function AuthProvider({ children }) {
  // user: la persona logueada, o null si no hay nadie
  const [user, setUser] = useState(null)
  // loading: true mientras Firebase averigua si hay una sesión guardada
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Nos suscribimos: Firebase ejecuta esta función al arrancar
    // y cada vez que alguien inicia o cierra sesión.
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser) // currentUser es el usuario, o null
      setLoading(false)    // ya sabemos cuál es el estado inicial
    })

    // Función de limpieza: cancela la suscripción al desmontar
    return unsubscribe
  }, [])

  // Las tres acciones devuelven una Promise: si algo falla (contraseña incorrecta,
  // email repetido...), el error le llega al componente que las llame,
  // y es ese componente quien decide cómo mostrarlo.
  const register = (email, password) =>
    createUserWithEmailAndPassword(auth, email, password)

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password)

  const logout = () => signOut(auth)

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}