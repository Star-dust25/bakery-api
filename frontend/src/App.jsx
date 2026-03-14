import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ProveedorFavoritos } from "./context/ContextoFavorito";
import { ProveedorCarrito } from "./context/ContextoCarrito";
import Inicio from "./pages/Inicio";
import Iniciar_Sesion from "./pages/Iniciar_Sesion";
import Registro from "./pages/Registro";
import Perfil_Cliente from "./pages/Perfil_Cliente";
import Olvidar_Contrasena from "./pages/Olvidar_Contrasena";
import Verificar_Codigo from "./pages/Verificar_Codigo";
import Nueva_Contrasena from "./pages/Nueva_Contrasena";
import Verificacion_Email_Exito from "./pages/Verificacion_Email_Exito";
import DetalleProducto from "./pages/DetalleProducto";
import Catalogo from "./pages/Catalogo";
import Checkout from "./pages/Checkout";
import DeliveryInfo from "./pages/Delivery_Info";
import MisPedidos from "./pages/Mis_Pedidos";
import MisDirecciones from "./pages/Mis_Direcciones";
import "./index.css";

function Aplicacion() {
  return (
    <Router>
      <ProveedorFavoritos>
        <ProveedorCarrito>
          <div className="App">
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/iniciar-sesion" element={<Iniciar_Sesion />} />
              <Route path="/registro" element={<Registro />} />
              <Route
                path="/olvidar-contrasena"
                element={<Olvidar_Contrasena />}
              />
              <Route path="/verificar-codigo" element={<Verificar_Codigo />} />
              <Route path="/nueva-contrasena" element={<Nueva_Contrasena />} />
              <Route
                path="/verificacion-email/:token"
                element={<Verificacion_Email_Exito />}
              />
              <Route path="/perfil-cliente" element={<Perfil_Cliente />} />
              <Route path="/producto/:id" element={<DetalleProducto />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/mis-direcciones" element={<MisDirecciones />} />
              <Route path="/delivery-info" element={<DeliveryInfo />} />
              <Route path="/mis-pedidos" element={<MisPedidos />} />
            </Routes>
          </div>
        </ProveedorCarrito>
      </ProveedorFavoritos>
    </Router>
  );
}

export default Aplicacion;
