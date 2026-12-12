import { Link } from "react-router-dom"
import { useCart } from "../context/CartContext"
import ItemCount from "./ItemCount"
import "./ItemDetail.css"

function ItemDetail({ product }) {
  const { addItem, cart } = useCart()

  // ¿Cuántas unidades de ESTE libro ya hay en el carrito? Si no está, 0.
  // "?." evita un error cuando find no encuentra nada (devuelve undefined),
  // y "?? 0" pone un 0 en ese caso.
  const inCart = cart.find((p) => p.id === product.id)?.quantity ?? 0

  // Dato derivado: se calcula en cada dibujo, no se guarda en un estado.
  const available = product.stock - inCart

  const handleAdd = (quantity) => {
    addItem(product, quantity)
  }

  // Elegimos qué mostrar en la zona de compra, con if/else (más claro que ternarios anidados)
  let purchaseSection

  if (product.stock === 0) {
    purchaseSection = <p className="item-detail-nostock">Sin stock</p>
  } else if (available === 0) {
    purchaseSection = (
      <p className="item-detail-nostock">
        Ya agregaste al carrito todo el stock disponible.{" "}
        <Link to="/cart">Ver carrito</Link>
      </p>
    )
  } else {
    // Al contador le pasamos lo DISPONIBLE, no el stock total
    purchaseSection = <ItemCount stock={available} onAdd={handleAdd} />
  }

  return (
    <article className="item-detail">
      <div className="item-detail-image">
        <img src={product.img} alt={product.name} />
      </div>

      <div className="item-detail-info">
        <p className="item-detail-category">{product.category}</p>
        <h2>{product.name}</h2>
        <p className="item-detail-price">
          $ {product.price.toLocaleString("es-AR")}
        </p>
        <p className="item-detail-description">{product.description}</p>
        <p className="item-detail-stock">Stock disponible: {product.stock}</p>
        {inCart > 0 && (
          <p className="item-detail-stock">Ya tenés {inCart} en el carrito.</p>
        )}

        {purchaseSection}
      </div>
    </article>
  )
}

export default ItemDetail