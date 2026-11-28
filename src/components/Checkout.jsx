import { useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { createOrder } from "../services/orders"
import "./Form.css"

// Los campos del formulario como datos: así se dibujan con un .map()
// en lugar de repetir cuatro veces el mismo bloque.
const fields = [
  { name: "name", label: "Nombre y apellido", type: "text" },
  { name: "phone", label: "Teléfono", type: "tel" },
  { name: "address", label: "Dirección", type: "text" },
  { name: "city", label: "Ciudad", type: "text" },
]

// Revisa los datos y devuelve un objeto con un mensaje por cada campo inválido.
// Si el objeto vuelve vacío, los datos están bien.
const validate = (buyer) => {
  const errors = {}

  if (buyer.name.trim().length < 3) {
    errors.name = "Ingresá tu nombre y apellido."
  }
  // replace(/\D/g, "") borra todo lo que NO es un dígito, así contamos solo los números
  if (buyer.phone.replace(/\D/g, "").length < 8) {
    errors.phone = "Ingresá un teléfono válido, con al menos 8 dígitos."
  }
  if (buyer.address.trim().length < 5) {
    errors.address = "Ingresá una dirección válida."
  }
  if (buyer.city.trim().length < 2) {
    errors.city = "Ingresá tu ciudad."
  }

  return errors
}

function Checkout() {
  const { cart, totalPrice, clear } = useCart()
  const { user } = useAuth()

  // Un objeto con los datos del comprador, y otros estados para cada situación
  const [buyer, setBuyer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [orderId, setOrderId] = useState(null)

  // Un solo handler para todos los campos: usa el atributo "name" del input
  // para saber cuál propiedad del objeto actualizar. [e.target.name] es una
  // "clave calculada": toma el valor de la variable como nombre de la propiedad.
  const handleChange = (e) => {
    setBuyer({ ...buyer, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    // 1) Validamos ANTES de tocar Firebase
    const validationErrors = validate(buyer)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return // hay datos inválidos: no se crea ninguna orden
    }

    // 2) Verificamos de nuevo las condiciones de la compra
    if (!user || cart.length === 0) {
      setError("No se puede generar la orden: falta iniciar sesión o el carrito está vacío.")
      return
    }

    setSubmitting(true)

    try {
      // 3) Creamos la orden. De cada producto guardamos solo lo necesario.
      const newOrderId = await createOrder({
        userId: user.uid,
        userEmail: user.email,
        buyer: {
          name: buyer.name.trim(),
          phone: buyer.phone.trim(),
          address: buyer.address.trim(),
          city: buyer.city.trim(),
          notes: buyer.notes.trim(),
        },
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        total: totalPrice,
      })

      // 4) Solo si llegamos hasta acá la orden se creó bien:
      //    guardamos el ID y vaciamos el carrito.
      setOrderId(newOrderId)
      clear()
    } catch (err) {
      // Si algo falló, el carrito NO se toca y el usuario puede reintentar
      console.error(err)
      setError("No pudimos registrar tu compra. Intentá de nuevo: tu carrito no se modificó.")
    } finally {
      setSubmitting(false)
    }
  }

  // EL ORDEN IMPORTA: primero preguntamos si ya hay una orden confirmada.
  // Si hiciéramos antes la pregunta del carrito vacío, al vaciarlo después de comprar
  // se redirigiría al inicio y el usuario nunca vería su ID.
  if (orderId) {
    return (
      <section className="checkout">
        <h2>¡Gracias por tu compra!</h2>
        <p>Tu orden fue registrada correctamente.</p>
        <p>
          ID de la orden: <strong>{orderId}</strong>
        </p>
        <Link to="/">Volver al catálogo</Link>
      </section>
    )
  }

  // Con el carrito vacío no se puede comprar: volvemos al catálogo.
  if (cart.length === 0) {
    return <Navigate to="/" replace />
  }

  return (
    <section className="checkout">
      <h2>Finalizar compra</h2>
      <p>Comprador: {user.email}</p>

      <h3>Resumen</h3>
      <ul className="checkout-summary">
        {cart.map((item) => (
          <li key={item.id}>
            {item.name} x {item.quantity} — ${" "}
            {(item.price * item.quantity).toLocaleString("es-AR")}
          </li>
        ))}
      </ul>
      <p className="checkout-total">Total: $ {totalPrice.toLocaleString("es-AR")}</p>

      <h3>Datos de entrega</h3>
      <form onSubmit={handleSubmit} noValidate>
        {fields.map((field) => (
          <div key={field.name} className="form-field">
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              value={buyer[field.name]}
              onChange={handleChange}
            />
            {errors[field.name] && <p className="field-error">{errors[field.name]}</p>}
          </div>
        ))}

        <div className="form-field">
          <label htmlFor="notes">Información adicional (opcional)</label>
          <textarea id="notes" name="notes" value={buyer.notes} onChange={handleChange} />
        </div>

        {error && <p className="field-error">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Procesando..." : "Confirmar compra"}
        </button>
      </form>
    </section>
  )
}

export default Checkout