import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore"
import { db } from "../firebase/config"

// Trae todos los productos, o solo los de una categoría si llega un slug.
// Al ser "async", la función devuelve una Promise automáticamente.
export const getProducts = async (categorySlug) => {
  // Apunta a la colección "products"
  const productsRef = collection(db, "products")

  // Con categoría: query + where arma una consulta que Firestore filtra en el servidor,
  // así no se descarga toda la colección. Sin categoría: se trae todo.
  const q = categorySlug
    ? query(productsRef, where("categorySlug", "==", categorySlug))
    : productsRef

  // getDocs ejecuta la consulta y devuelve un snapshot (un paquete de documentos)
  const snapshot = await getDocs(q)

  // Convertimos cada documento en un objeto: el ID (la etiqueta) + los datos (el contenido)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// Trae un único producto por su ID.
export const getProductById = async (productId) => {
  // doc() apunta a UN documento puntual: base de datos, colección e ID
  const snapshot = await getDoc(doc(db, "products", productId))

  // exists() dice si el documento realmente existe en la base
  if (!snapshot.exists()) {
    // En una función async, "throw" equivale al reject de antes:
    // el try/catch de ItemDetailContainer lo atrapa igual que siempre.
    throw new Error("Producto no encontrado")
  }

  return { id: snapshot.id, ...snapshot.data() }
}