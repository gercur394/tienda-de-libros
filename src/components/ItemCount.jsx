import { useState } from "react"
import "./ItemCount.css"

function ItemCount({ stock, onAdd }) {
  const [count, setCount] = useState(0)

  const increase = () => {
    if (count < stock) {
      setCount(count + 1)
    }
  }

  const decrease = () => {
    if (count > 0) {
      setCount(count - 1)
    }
  }

  // Después de agregar, el contador vuelve a 0: lo que ya se agregó pasó al carrito,
  // y si no se reiniciara, podría quedar un número mayor al disponible.
  const handleAdd = () => {
    onAdd(count)
    setCount(0)
  }

  return (
    <div className="item-count">
      <div className="item-count-controls">
        <button onClick={decrease} disabled={count === 0}>-</button>
        <span>{count}</span>
        {/* Cambió "===" por ">=": el stock disponible puede achicarse mientras el
            contador ya tiene un valor, y con "===" podría pasarse de largo. */}
        <button onClick={increase} disabled={count >= stock}>+</button>
      </div>

      <button onClick={handleAdd} disabled={count === 0}>
        Agregar al carrito
      </button>
    </div>
  )
}

export default ItemCount