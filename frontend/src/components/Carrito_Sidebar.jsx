import React, { useState, useEffect } from "react";
import { FiX, FiShoppingCart, FiTrash2, FiPlus, FiMinus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { usarCarrito } from "../context/ContextoCarrito";
import ModalConfirmacion from "./Modal_Confirmacion";

const CartSidebar = ({ isOpen, onClose }) => {
  const navegar = useNavigate();
  const {
    resumenCarrito,
    cargarCarrito,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
  } = usarCarrito();
  const [cargando, establecerCargando] = useState(false);
  const [error, establecerError] = useState(null);
  const [mostrarModalVaciar, establecerMostrarModalVaciar] = useState(false);

  // Cargar carrito cuando se abre el sidebar
  useEffect(() => {
    if (isOpen) {
      cargarCarritoLocal();
    }
  }, [isOpen]);

  // Auto-ocultar error después de 2 segundos
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        establecerError(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const cargarCarritoLocal = async () => {
    establecerCargando(true);
    establecerError(null);
    await cargarCarrito();
    establecerCargando(false);
  };

  const manejarActualizarCantidad = async (inventarioId, nuevaCantidad) => {
    if (nuevaCantidad < 1) return;

    const resultado = await actualizarCantidad(inventarioId, nuevaCantidad);
    if (!resultado.success) {
      establecerError(resultado.message);
    }
  };

  const manejarEliminar = async (inventarioId) => {
    const resultado = await eliminarDelCarrito(inventarioId);
    if (!resultado.success) {
      establecerError(resultado.message);
    }
  };

  const manejarVaciarCarrito = async () => {
    const resultado = await vaciarCarrito();
    if (resultado.success) {
      establecerMostrarModalVaciar(false);
    } else {
      establecerError(resultado.message);
      establecerMostrarModalVaciar(false);
    }
  };

  const itemsCarrito = resumenCarrito?.items || [];

  // Controlar scroll del body cuando el sidebar está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* Overlay difuminado */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 transition-all duration-300"
          style={{
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
          }}
          onClick={onClose}
        />
      )}

      {/* Sidebar del carrito */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {/* Header del carrito */}
        <div
          className="text-black p-6 border-b-4"
          style={{
            background: "linear-gradient(to right, #F4C430, #FFD700)",
            borderBottomColor: "#F4C430",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FiShoppingCart className="text-3xl" />
              <h2 className="text-2xl font-bold">
                Mi carrito{" "}
                {resumenCarrito?.totalItems > 0 &&
                  `(${resumenCarrito.totalItems})`}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-200"
            >
              <FiX className="text-2xl" />
            </button>
          </div>
        </div>

        {/* Contenido del carrito - Scroll mejorado */}
        <div
          className="flex-1 overflow-y-auto p-6"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#F4C430 #2F2F2F",
            maxHeight: "calc(100vh - 320px)",
          }}
        >
          {/* Mensaje de error */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Icono cargando */}
          {cargando ? (
            <div className="flex items-center justify-center h-full">
              <div
                className="animate-spin rounded-full h-16 w-16 border-b-2"
                style={{ borderBottomColor: "#F4C430" }}
              ></div>
            </div>
          ) : itemsCarrito.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              {/* Icono del carrito vacío */}
              <div className="relative">
                <FiShoppingCart className="text-gray-300 text-9xl" />
              </div>

              {/* Mensaje */}
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-white">
                  No hay productos en el carrito.
                </h3>
                <p className="text-gray-400">
                  Agrega algunos productos para comenzar tu compra
                </p>
              </div>

              {/* Botón para volver a la tienda */}
              <button
                onClick={onClose}
                className="font-semibold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
                style={{
                  backgroundColor: "#F4C430",
                  color: "#000000",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor = "#FFD700")
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor = "#F4C430")
                }
              >
                VOLVER A LA TIENDA
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Botón vaciar carrito */}
              <button
                onClick={() => establecerMostrarModalVaciar(true)}
                className="text-sm text-red-500 hover:text-red-700 underline mb-4"
              >
                Vaciar carrito
              </button>

              {itemsCarrito.map((item) => (
                <div
                  key={item.inventario.id}
                  className="flex items-start space-x-4 border-b pb-4 p-3 rounded-lg transition-all h-32"
                  style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
                >
                  {/* Imagen del producto - CLICKEABLE */}
                  <img
                    src={
                      item.inventario.producto?.imagenPrincipal ||
                      "/placeholder.jpg"
                    }
                    alt={item.inventario.producto?.nombre}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      navegar(`/producto/${item.inventario.producto?.id}`);
                      onClose();
                    }}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/80x80?text=Sin+imagen";
                    }}
                  />

                  {/* Información del producto */}
                  <div className="flex-1 flex flex-col justify-between h-full overflow-hidden">
                    <div>
                      <h4 className="font-semibold text-white truncate">
                        {item.inventario.producto?.nombre}
                      </h4>
                      <p className="text-xs text-gray-400 truncate">
                        {item.inventario.nombreOpcion &&
                          item.inventario.valorOpcion &&
                          `${item.inventario.nombreOpcion}: ${item.inventario.valorOpcion}`}
                      </p>
                      <p className="text-xs text-gray-300 mt-1">
                        {item.inventario.disponible
                          ? "✓ Disponible"
                          : "✗ Sin stock"}
                      </p>
                    </div>

                    {/* Controles de cantidad y precio */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() =>
                            manejarActualizarCantidad(
                              item.inventario.id,
                              item.cantidad - 1
                            )
                          }
                          className="p-1 rounded text-xs text-white"
                          style={{ backgroundColor: "#444444" }}
                          disabled={item.cantidad <= 1}
                        >
                          <FiMinus size={12} />
                        </button>
                        <span className="font-semibold text-white text-sm w-6 text-center">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() =>
                            manejarActualizarCantidad(
                              item.inventario.id,
                              item.cantidad + 1
                            )
                          }
                          className="p-1 rounded text-xs text-white"
                          style={{ backgroundColor: "#444444" }}
                        >
                          <FiPlus size={12} />
                        </button>
                      </div>
                      <p
                        className="text-base font-bold"
                        style={{ color: "#F4C430" }}
                      >
                        S/ {item.subtotal?.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Botón eliminar */}
                  <button
                    onClick={() => manejarEliminar(item.inventario.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-all"
                    title="Eliminar del carrito"
                  >
                    <FiTrash2 className="text-xl" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer con total (solo si hay productos) */}
        {itemsCarrito.length > 0 && resumenCarrito && (
          <div
            className="absolute bottom-0 left-0 right-0 border-t-2 p-6 space-y-4"
            style={{ backgroundColor: "#2F2F2F", borderColor: "#F4C430" }}
          >
            {/* Desglose de precios */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal:</span>
                <span>S/ {resumenCarrito.subtotal?.toFixed(2)}</span>
              </div>
              {resumenCarrito.descuento > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Descuento:</span>
                  <span>- S/ {resumenCarrito.descuento?.toFixed(2)}</span>
                </div>
              )}
              {resumenCarrito.envio > 0 && (
                <div className="flex justify-between text-gray-300">
                  <span>Envío:</span>
                  <span>S/ {resumenCarrito.envio?.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div
              className="flex justify-between items-center pt-3"
              style={{ borderTop: "1px solid #F4C430" }}
            >
              <span className="text-lg font-semibold text-white">Total:</span>
              <span className="text-2xl font-bold" style={{ color: "#F4C430" }}>
                S/ {resumenCarrito.total?.toFixed(2)}
              </span>
            </div>

            {/* Botón pagar */}
            <button
              onClick={() => {
                onClose();
                navegar("/checkout");
              }}
              className="w-full font-bold py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
              style={{
                background: "linear-gradient(to right, #F4C430, #FFD700)",
                color: "#000000",
              }}
            >
              PROCEDER AL PAGO
            </button>
          </div>
        )}
      </div>

      {/* Modal de confirmación para vaciar carrito */}
      {mostrarModalVaciar && (
        <ModalConfirmacion
          title="¿Vaciar carrito?"
          message="Se eliminarán todos los productos de tu carrito. Esta acción no se puede deshacer."
          confirmText="Sí, vaciar"
          cancelText="Cancelar"
          confirmColor="red"
          onConfirm={manejarVaciarCarrito}
          onCancel={() => establecerMostrarModalVaciar(false)}
        />
      )}
    </>
  );
};

export default CartSidebar;
