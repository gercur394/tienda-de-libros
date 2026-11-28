import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import ItemListContainer from "./components/ItemListContainer"
import NotFound from "./components/NotFound"
import ItemDetailContainer from "./components/ItemDetailContainer"
import { CartProvider } from "./context/CartContext"
import Cart from "./components/Cart"
import { AuthProvider } from "./context/AuthContext"
import AuthForm from "./components/AuthForm"
import ProtectedRoute from "./components/ProtectedRoute"
import Checkout from "./components/Checkout"


function App() {
  return (
   <AuthProvider>
   <CartProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={<ItemListContainer greeting="¡Bienvenidos a la tienda de tus libros!" />}
          />
          <Route
            path="/category/:id"
            element={<ItemListContainer greeting="¡Bienvenidos a la tienda de tus libros!" />}
          />
          <Route path="/item/:id" element={<ItemDetailContainer />} 
          />
          <Route path="/cart" element={<Cart />}
          />
          <Route path="/login" element={<AuthForm mode="login" />} 
          />
          <Route path="/register" element={<AuthForm mode="register" />} 
          />
          <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
         </Route>
          <Route path="*" element={<NotFound />} 
          />
        </Route>
      </Routes>
    </BrowserRouter>
   </CartProvider> 
   </AuthProvider>
  )
}

export default App