import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { getProducts } from "../services/products"
import ItemList from "./ItemList"

function ItemListContainer({ greeting }) {
  const { id } = useParams()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cargarProductos = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await getProducts(id)
        setItems(data)
      } catch (err) {
        // El detalle técnico va a la consola; al usuario se le muestra un mensaje claro
        console.error(err)
        setError("No pudimos cargar los libros. Intentá de nuevo en unos minutos.")
      } finally {
        setLoading(false)
      }
    }

    cargarProductos()
  }, [id])

  let contenido

  if (loading) {
    contenido = <p>Cargando...</p>
  } else if (error) {
    contenido = <p>{error}</p>
  } else if (items.length === 0) {
    contenido = <p>No encontramos libros en esta categoría.</p>
  } else {
    contenido = <ItemList items={items} />
  }

  return (
    <>
      <h1 style={{ textAlign: "center" }}>{greeting}</h1>
      {contenido}
    </>
  )
}

export default ItemListContainer