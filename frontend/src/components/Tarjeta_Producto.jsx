import React from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiShoppingCart } from "react-icons/fi";
import { usarFavoritos } from "../context/ContextoFavorito";
import { usarCarrito } from "../context/ContextoCarrito";
import apiService from "../services/apiService";

const TarjetaProducto = ({ producto, index = 0, alAgregarCarrito }) => {
  const navegar = useNavigate();
  const { esFavorito, agregarFavorito, eliminarFavorito } = usarFavoritos();
  const { agregarAlCarrito: agregarAlCarritoContexto } = usarCarrito();
  const usuario = apiService.obtenerUsuarioActual();

  const imagenPrincipal = producto.imagenes?.find((img) => img.esPrincipal);
  const precioFinal =
    producto.precioBase + (producto.inventarios?.[0]?.precioAdicional || 0);

  const toggleFavorito = async (e) => {
    e.stopPropagation();
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    if (esFavorito(producto.id)) {
      await eliminarFavorito(producto.id);
    } else {
      await agregarFavorito(producto.id);
    }
  };

  const handleAgregarCarrito = async (e) => {
    e.stopPropagation();

    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    // Si no tiene inventarios o solo tiene uno, agregar directamente
    if (!producto.inventarios || producto.inventarios.length === 0) {
      alert("Este producto no está disponible");
      return;
    }

    if (producto.inventarios.length === 1) {
      const resultado = await agregarAlCarritoContexto(
        producto.inventarios[0].id,
        1
      );

      if (resultado.success && alAgregarCarrito) {
        alAgregarCarrito({
          producto: producto,
          cantidad: 1,
          precioTotal: precioFinal,
        });
      }
    } else {
      // Si tiene múltiples opciones, ir al detalle
      navegar(`/producto/${producto.id}`);
    }
  };

  const irAlDetalle = () => {
    navegar(`/producto/${producto.id}`);
  };

  const formatearPrecio = (precio) => {
    return `S/ ${parseFloat(precio).toFixed(2)}`;
  };

  return (
    <div
      className="bg-gray-900 rounded-lg shadow hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border-2 animate-fade-in-up flex flex-col h-full"
      style={{
        borderColor: "#333333",
        animationDelay: `${index * 0.1}s`,
        opacity: 0,
        animationFillMode: "forwards",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#F4C430")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#333333")}
      onClick={irAlDetalle}
    >
      {/* Imagen del producto */}
      <div className="relative aspect-square bg-black overflow-hidden">
        <img
          src={
            imagenPrincipal?.urlImagen ||
            producto.imagenPrincipal ||
            "/placeholder.jpg"
          }
          alt={imagenPrincipal?.textoAlternativo || producto.nombre}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src =
              "https://via.placeholder.com/300x300?text=Sin+imagen";
          }}
        />

        {/* Botones de acción */}
        <div className="absolute top-2 right-2 flex flex-col gap-2">
          {/* Botón de favorito */}
          <button
            onClick={toggleFavorito}
            className={`p-2 rounded-full transition-all duration-300 ${
              esFavorito(producto.id)
                ? "bg-red-500 text-white"
                : "bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white"
            } shadow-md`}
            aria-label={
              esFavorito(producto.id)
                ? "Quitar de favoritos"
                : "Agregar a favoritos"
            }
          >
            <FiHeart
              className={`w-4 h-4 ${
                esFavorito(producto.id) ? "fill-current" : ""
              }`}
            />
          </button>

          {/* Botón de carrito */}
          <button
            onClick={handleAgregarCarrito}
            className="p-2 rounded-full bg-white/90 text-gray-700 hover:bg-yellow-400 hover:text-black transition-all duration-300 shadow-md"
            style={{ backgroundColor: "rgba(255,255,255,0.9)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#F4C430";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.9)";
            }}
            aria-label="Agregar al carrito"
          >
            <FiShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Información del producto */}
      <div className="p-3 flex flex-col" style={{ height: "128px" }}>
        <h3 className="text-sm font-semibold text-white mb-2 line-clamp-2">
          {producto.nombre}
        </h3>

        {/* Espaciador flexible */}
        <div className="flex-grow"></div>

        {/* Contenedor inferior con precio y stock */}
        <div className="mt-auto">
          {/* Stock */}
          {producto.inventarios && producto.inventarios.length > 0 && (
            <p className="text-xs text-gray-400 mb-1">
              Stock: {producto.inventarios[0].stock} unidades
            </p>
          )}

          {/* Precio */}
          <p className="text-lg font-bold" style={{ color: "#F4C430" }}>
            {formatearPrecio(precioFinal)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TarjetaProducto;
