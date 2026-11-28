// Traduce los códigos de error de Firebase Authentication a mensajes en español.
export const getAuthErrorMessage = (code) => {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "El email o la contraseña no son correctos."
    case "auth/email-already-in-use":
      return "Ya existe una cuenta con ese email."
    case "auth/weak-password":
      return "La contraseña es muy débil: usá al menos 6 caracteres."
    case "auth/invalid-email":
      return "El email no tiene un formato válido."
    case "auth/too-many-requests":
      return "Demasiados intentos. Esperá unos minutos e intentá de nuevo."
    case "auth/network-request-failed":
      return "No hay conexión con el servidor. Revisá tu internet."
    default:
      return "Ocurrió un error inesperado. Intentá de nuevo."
  }
}