import React, { useState, useEffect } from "react";
import { FiX, FiHeart, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import apiService from "../services/apiService";
import { usarFavoritos } from "../context/ContextoFavorito";

const FavoritesSidebar = ({ isOpen, onClose }) => {
  const navegar = useNavigate();
  const { eliminarFavorito, cargarFavoritos } = usarFavoritos();
  const [itemsFavoritos, establecerItemsFavoritos] = useState([]);
  const [cargando, establecerCargando] = useState(false);
  const [error, establecerError] = useState(null);

  // Cargar favoritos cuando se abre el sidebar
  useEffect(() => {
    if (isOpen) {
      cargarFavoritosLocal();
    }
  }, [isOpen]);

  const cargarFavoritosLocal = async () => {
    establecerCargando(true);
    establecerError(null);

    const usuario = apiService.obtenerUsuarioActual();
    if (!usuario?.id) {
      // Si no hay usuario autenticado, simplemente no cargamos favoritos
      establecerCargando(false);
      establecerItemsFavoritos([]);
      return;
    }

    const resultado = await apiService.obtenerFavoritos(usuario.id);
    if (resultado.success) {
      establecerItemsFavoritos(resultado.data || []);
    } else {
      establecerError(resultado.message);
    }
    establecerCargando(false);
  };

  const manejarEliminar = async (productoId) => {
    const resultado = await eliminarFavorito(productoId);
    if (resultado.success) {
      establecerItemsFavoritos(
        itemsFavoritos.filter((item) => item.producto.id !== productoId)
      );
    } else {
      establecerError(resultado.message);
    }
  };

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

      {/* Sidebar de favoritos */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {/* Header de favoritos */}
        <div
          className="text-black p-6 border-b-4"
          style={{
            background: "linear-gradient(to right, #F4C430, #FFD700)",
            borderBottomColor: "#F4C430",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FiHeart className="text-3xl" />
              <h2 className="text-2xl font-bold">Favoritos</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-200"
            >
              <FiX className="text-2xl" />
            </button>
          </div>
        </div>

        {/* Contenido de favoritos*/}
        <div
          className="flex-1 overflow-y-auto p-6"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#F4C430 #2F2F2F",
            maxHeight: "calc(100vh - 200px)",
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
                style={{ borderColor: "#F4C430" }}
              ></div>
            </div>
          ) : itemsFavoritos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              {/* Icono de corazón vacío */}
              <div className="relative">
                <FiHeart className="text-gray-300 text-9xl" />
              </div>

              {/* Mensaje */}
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-white">
                  No hay productos en la lista de deseos.
                </h3>
                <p className="text-gray-400">
                  Guarda tus productos favoritos para más tarde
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
              {itemsFavoritos.map((item) => (
                <div
                  key={item.producto.id}
                  className="flex items-center space-x-4 border-b pb-4 p-3 rounded-lg transition-all"
                  style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
                >
                  {/* Imagen del producto - CLICKEABLE */}
                  <img
                    src={
                      item.producto.imagenPrincipal ||
                      item.producto.imagenes?.[0] ||
                      "/placeholder.jpg"
                    }
                    alt={item.producto.nombre}
                    className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      navegar(`/producto/${item.producto.id}`);
                      onClose();
                    }}
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/80x80?text=Sin+imagen";
                    }}
                  />

                  {/* Información del producto */}
                  <div className="flex-1">
                    <h4 className="font-semibold text-white">
                      {item.producto.nombre}
                    </h4>
                    <p className="text-sm text-gray-400">
                      {item.producto.categoria?.nombre}
                    </p>
                    <p
                      className="text-lg font-bold mt-1"
                      style={{ color: "#F4C430" }}
                    >
                      S/ {parseFloat(item.producto.precio || 0).toFixed(2)}
                    </p>
                  </div>

                  {/* Botón eliminar */}
                  <button
                    onClick={() => manejarEliminar(item.producto.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-all"
                    title="Eliminar de favoritos"
                  >
                    <FiTrash2 className="text-xl" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default FavoritesSidebar;
