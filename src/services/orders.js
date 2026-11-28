import { addDoc, collection, serverTimestamp } from "firebase/firestore"
import { db } from "../firebase/config"

// Crea una orden en la colección "orders" y devuelve el ID que le asignó Firestore.
export const createOrder = async (orderData) => {
  const docRef = await addDoc(collection(db, "orders"), {
    ...orderData,
    // serverTimestamp() hace que la fecha la ponga el SERVIDOR de Firebase,
    // y no el reloj de la computadora del usuario (que podría estar mal o alterado).
    createdAt: serverTimestamp(),
  })

  // addDoc devuelve una referencia al documento creado; su .id es el ID único
  return docRef.id
}