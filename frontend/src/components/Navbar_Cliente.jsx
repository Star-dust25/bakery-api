import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiShoppingCart,
  FiHeart,
  FiSearch,
  FiMenu,
  FiX,
  FiPackage,
} from "react-icons/fi";
import { RiCakeLine } from "react-icons/ri";
import {
  MdDeliveryDining,
  MdCake,
  MdIcecream,
  MdCookie,
  MdBakeryDining,
} from "react-icons/md";
import CartSidebar from "./Carrito_Sidebar";
import FavoritesSidebar from "./Favoritos_Sidebar";
import apiService from "../services/apiService";
import { usarFavoritos } from "../context/ContextoFavorito";
import { usarCarrito } from "../context/ContextoCarrito";

const Navbar = ({ alCambiarSidebar }) => {
  const navegar = useNavigate();
  const { contadorFavoritos } = usarFavoritos();
  const { contadorCarrito } = usarCarrito();
  const [menuAbierto, establecerMenuAbierto] = useState(false);
  const [categoriasAbiertas, establecerCategoriasAbiertas] = useState(false);
  const [carritoAbierto, establecerCarritoAbierto] = useState(false);
  const [favoritosAbiertos, establecerFavoritosAbiertos] = useState(false);
  const [usuarioActual, establecerUsuarioActual] = useState(null);
  const [busqueda, establecerBusqueda] = useState("");
  const [sugerencias, establecerSugerencias] = useState([]);
  const [mostrarSugerencias, establecerMostrarSugerencias] = useState(false);
  const [categorias, establecerCategorias] = useState([]);

  // Cargar usuario y categorías al montar el componente
  useEffect(() => {
    const usuario = apiService.obtenerUsuarioActual();
    establecerUsuarioActual(usuario);
    cargarCategorias();
  }, []);

  // Notificar al padre cuando cambian los sidebars
  useEffect(() => {
    if (alCambiarSidebar) {
      const algunSidebarAbierto =
        menuAbierto ||
        categoriasAbiertas ||
        carritoAbierto ||
        favoritosAbiertos;
      alCambiarSidebar(algunSidebarAbierto);
    }
  }, [
    menuAbierto,
    categoriasAbiertas,
    carritoAbierto,
    favoritosAbiertos,
    alCambiarSidebar,
  ]);

  const cargarCategorias = async () => {
    const resultado = await apiService.obtenerCategorias();
    if (resultado.success) {
      establecerCategorias(resultado.data);
    }
  };

  // Controlar scroll del body cuando el sidebar está abierto
  useEffect(() => {
    if (categoriasAbiertas) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    // Cleanup al desmontar
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [categoriasAbiertas]);

  const manejarClicUsuario = () => {
    if (usuarioActual) {
      navegar("/perfil-cliente");
    } else {
      navegar("/iniciar-sesion");
    }
  };

  const manejarBusqueda = (e) => {
    e.preventDefault();
    establecerMostrarSugerencias(false);
    if (busqueda.trim()) {
      navegar(`/catalogo?q=${encodeURIComponent(busqueda.trim())}`);
    } else {
      navegar("/catalogo");
    }
  };

  // Búsqueda en tiempo real
  useEffect(() => {
    const buscarProductos = async () => {
      if (busqueda.trim().length >= 1) {
        const resultado = await apiService.obtenerProductos();
        if (resultado.success) {
          const coincidencias = resultado.data
            .filter(
              (p) =>
                p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                p.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
            )
            .slice(0, 5);
          establecerSugerencias(coincidencias);
          // Solo mostrar si hay coincidencias
          establecerMostrarSugerencias(coincidencias.length > 0);
        }
      } else {
        establecerSugerencias([]);
        establecerMostrarSugerencias(false);
      }
    };

    const timeout = setTimeout(buscarProductos, 300);
    return () => clearTimeout(timeout);
  }, [busqueda]);

  const seleccionarSugerencia = (producto) => {
    establecerMostrarSugerencias(false);
    navegar(`/producto/${producto.id}`);
  };

  // Obtener ícono según nombre de categoría
  const obtenerIconoCategoria = (nombre) => {
    const nombreLower = nombre.toLowerCase();
    if (nombreLower.includes("torta") || nombreLower.includes("chocolate")) {
      return <MdCake className="text-2xl" />;
    } else if (nombreLower.includes("postre") || nombreLower.includes("frio")) {
      return <MdIcecream className="text-2xl" />;
    } else if (
      nombreLower.includes("bocadito") ||
      nombreLower.includes("dulce")
    ) {
      return <MdCookie className="text-2xl" />;
    } else if (nombreLower.includes("pie") || nombreLower.includes("tarta")) {
      return <MdBakeryDining className="text-2xl" />;
    } else if (
      nombreLower.includes("cupcake") ||
      nombreLower.includes("muffin")
    ) {
      return <RiCakeLine className="text-2xl" />;
    } else {
      return <MdCake className="text-2xl" />;
    }
  };

  const alternarMenu = () => {
    establecerMenuAbierto(!menuAbierto);
  };

  const alternarCategorias = () => {
    establecerCategoriasAbiertas(!categoriasAbiertas);
  };

  const alternarCarrito = () => {
    establecerCarritoAbierto(!carritoAbierto);
    establecerFavoritosAbiertos(false); // Cerrar favoritos si está abierto
  };

  const alternarFavoritos = () => {
    establecerFavoritosAbiertos(!favoritosAbiertos);
    establecerCarritoAbierto(false); // Cerrar carrito si está abierto
  };

  return (
    <nav
      className="shadow-xl border-b-4 sticky top-0 z-50"
      style={{ backgroundColor: "#1A1A1A", borderBottomColor: "#D4AF37" }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-between items-center h-22">
          {/* Botón hamburguesa y Logo - Lado izquierdo */}
          <div className="flex-shrink-0 flex items-center gap-10">
            {/* Botón hamburguesa para categorías */}
            <button
              onClick={alternarCategorias}
              className="flex items-center gap-3 p-2 rounded-lg transition-all duration-200"
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#2F2F2F")
              }
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "")}
            >
              <FiMenu className="text-4xl" style={{ color: "#F4C430" }} />
              <span
                className="text-xl font-semibold hidden lg:block"
                style={{ color: "#F4C430" }}
              >
                Menú
              </span>
            </button>

            {/* Logo */}
            <button
              onClick={() => {
                navegar("/");
                window.scrollTo(0, 0);
              }}
              className="flex items-center cursor-pointer transition-opacity duration-200"
            >
              <img
                src="/logo/logo-artesano.jpeg"
                alt="Logo Artesano"
                className="h-21 w-28 object-contain"
              />
            </button>
          </div>

          {/* Barra de búsqueda - Centro (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-xl mx-10 relative">
            <form onSubmit={manejarBusqueda} className="relative w-full">
              <button
                type="submit"
                className="absolute inset-y-0 left-0 pl-4 flex items-center cursor-pointer hover:opacity-70 transition-opacity"
              >
                <FiSearch className="h-5 w-5 text-gray-400" />
              </button>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => establecerBusqueda(e.target.value)}
                placeholder="Buscar postres deliciosos..."
                className="block w-full pl-12 pr-4 py-3 border-2 rounded-full text-base leading-6 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:bg-white transition-all duration-300"
                style={{
                  "--tw-ring-color": "#F4C430",
                  backgroundColor: "#F6F6F6",
                  borderColor: "#2F2F2F",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                onBlur={(e) => {
                  e.target.style.borderColor = "#2F2F2F";
                  setTimeout(() => establecerMostrarSugerencias(false), 200);
                }}
              />
            </form>

            {/* Dropdown de sugerencias */}
            {mostrarSugerencias && sugerencias.length > 0 && (
              <div
                className="absolute top-full mt-2 w-full rounded-xl shadow-2xl z-50 overflow-hidden border-2"
                style={{
                  backgroundColor: "#2F2F2F",
                  borderColor: "#F4C430",
                }}
              >
                {sugerencias.map((producto) => (
                  <div
                    key={producto.id}
                    onClick={() => seleccionarSugerencia(producto)}
                    className="flex items-center gap-3 p-3 cursor-pointer transition-all duration-200 border-b border-gray-700 last:border-b-0 hover:bg-gray-700"
                  >
                    <img
                      src={producto.imagenPrincipal}
                      alt={producto.nombre}
                      className="w-14 h-14 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">
                        {producto.nombre}
                      </p>
                      <p
                        className="text-sm font-bold"
                        style={{ color: "#F4C430" }}
                      >
                        S/ {producto.precioBase.toFixed(2)}
                      </p>
                    </div>
                    <FiSearch className="w-4 h-4 text-gray-500" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Iconos de navegación - Lado derecho */}
          <div className="hidden md:flex items-center gap-10">
            {/* Cuenta */}
            <div
              onClick={manejarClicUsuario}
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 hover:scale-105"
              style={{ color: "#D4AF37" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#D4AF37")}
            >
              <FiUser className="h-7 w-7 mb-1" />
              <span className="text-sm font-medium">Cuenta</span>
            </div>

            {/* Carrito */}
            <div
              onClick={alternarCarrito}
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 hover:scale-105 relative"
              style={{ color: "#D4AF37" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#D4AF37")}
            >
              <div className="relative">
                <FiShoppingCart className="h-7 w-7 mb-1" />
                {contadorCarrito > 0 && (
                  <span
                    className="absolute -top-2 -right-2 text-black text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                    style={{ backgroundColor: "#D4AF37" }}
                  >
                    {contadorCarrito}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium">Carrito</span>
            </div>

            {/* Favoritos */}
            <div
              onClick={alternarFavoritos}
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 hover:scale-105 relative"
              style={{ color: "#D4AF37" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#D4AF37")}
            >
              <div className="relative">
                <FiHeart className="h-7 w-7 mb-1" />
                {contadorFavoritos > 0 && (
                  <span
                    className="absolute -top-2 -right-2 text-black text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                    style={{ backgroundColor: "#D4AF37" }}
                  >
                    {contadorFavoritos}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium">Favoritos</span>
            </div>

            {/* Mis Pedidos */}
            <div
              onClick={() => {
                navegar("/mis-pedidos");
                window.scrollTo(0, 0);
              }}
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 hover:scale-105 relative"
              style={{ color: "#D4AF37" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#D4AF37")}
            >
              <div className="relative">
                <FiPackage className="h-7 w-7 mb-1" />
              </div>
              <span className="text-sm font-medium">Mis Pedidos</span>
            </div>
          </div>

          {/* Botón de menú móvil */}
          <div className="md:hidden">
            <button
              onClick={alternarMenu}
              className="p-2 rounded-md transition-colors duration-200"
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#2F2F2F")
              }
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "")}
            >
              {menuAbierto ? (
                <FiX className="h-7 w-7" style={{ color: "#D4AF37" }} />
              ) : (
                <FiUser className="h-8 w-8" style={{ color: "#D4AF37" }} />
              )}
            </button>
          </div>
        </div>

        {/* Barra de búsqueda móvil */}
        <div className="md:hidden pb-4">
          <form onSubmit={manejarBusqueda} className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => establecerBusqueda(e.target.value)}
              placeholder="Buscar postres..."
              className="block w-full pl-12 pr-4 py-3 border-2 rounded-full text-base leading-6 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:bg-white transition-all duration-300"
              style={{ backgroundColor: "#F6F6F6", borderColor: "#2F2F2F" }}
              onFocus={(e) => (e.target.style.borderColor = "#D4AF37")}
              onBlur={(e) => (e.target.style.borderColor = "#2F2F2F")}
            />
          </form>
        </div>
      </div>

      {/* Menú móvil */}
      {menuAbierto && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
            <div className="flex justify-around py-6">
              {/* Cuenta móvil */}
              <div
                onClick={manejarClicUsuario}
                className="flex flex-col items-center group cursor-pointer transition-all duration-300"
                style={{ color: "#2F2F2F" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#D4AF37")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#2F2F2F")}
              >
                <FiUser className="h-7 w-7 mb-1" />
                <span className="text-sm font-medium">Cuenta</span>
              </div>

              {/* Carrito móvil */}
              <div
                onClick={alternarCarrito}
                className="flex flex-col items-center group cursor-pointer transition-all duration-300 relative"
                style={{ color: "#2F2F2F" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#D4AF37")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#2F2F2F")}
              >
                <div className="relative">
                  <FiShoppingCart className="h-7 w-7 mb-1" />
                  {contadorCarrito > 0 && (
                    <span
                      className="absolute -top-2 -right-2 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                      style={{ backgroundColor: "#D4AF37" }}
                    >
                      {contadorCarrito}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium">Carrito</span>
              </div>

              {/* Favoritos móvil */}
              <div
                onClick={alternarFavoritos}
                className="flex flex-col items-center group cursor-pointer transition-all duration-300 relative"
                style={{ color: "#2F2F2F" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#D4AF37")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#2F2F2F")}
              >
                <div className="relative">
                  <FiHeart className="h-7 w-7 mb-1" />
                  {contadorFavoritos > 0 && (
                    <span
                      className="absolute -top-2 -right-2 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                      style={{ backgroundColor: "#D4AF37" }}
                    >
                      {contadorFavoritos}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium">Favoritos</span>
              </div>

              {/* Mis Pedidos móvil */}
              <div
                onClick={() => navegar("/mis-pedidos")}
                className="flex flex-col items-center group cursor-pointer transition-all duration-300 relative"
                style={{ color: "#2F2F2F" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#D4AF37")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#2F2F2F")}
              >
                <div className="relative">
                  <FiPackage className="h-7 w-7 mb-1" />
                </div>
                <span className="text-sm font-medium">Pedidos</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebars */}
      <CartSidebar
        isOpen={carritoAbierto}
        onClose={() => establecerCarritoAbierto(false)}
      />
      <FavoritesSidebar
        isOpen={favoritosAbiertos}
        onClose={() => establecerFavoritosAbiertos(false)}
      />

      {/* Menú lateral de categorías */}
      <>
        {/* Overlay difuminado */}
        {categoriasAbiertas && (
          <div
            className="fixed inset-0 z-40 transition-all duration-300"
            style={{
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              backgroundColor: "rgba(17, 17, 17, 0.5)",
            }}
            onClick={alternarCategorias}
          />
        )}

        {/* Sidebar de categorías */}
        <div
          className={`fixed top-0 left-0 h-full w-full sm:w-[350px] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
            categoriasAbiertas ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ backgroundColor: "#1A1A1A" }}
        >
          {/* Header */}
          <div
            className="text-black p-6 border-b-4 flex-shrink-0"
            style={{
              background: "linear-gradient(to right, #F4C430, #FFD700)",
              borderBottomColor: "#F4C430",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiMenu className="text-3xl" />
                <h2 className="text-2xl font-bold">Menu</h2>
              </div>
              <button
                onClick={alternarCategorias}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-200"
              >
                <FiX className="text-2xl" />
              </button>
            </div>
          </div>

          {/* Lista de categorías con scroll */}
          <div
            className="p-6 space-y-3 overflow-y-auto flex-1"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#F4C430 #2F2F2F",
            }}
          >
            {/* Separador visual */}
            <div className="flex items-center gap-3 px-4 my-2">
              <div
                className="flex-1 h-px"
                style={{ backgroundColor: "#444444" }}
              ></div>
              <span className="text-gray-500 text-sm font-medium">
                INFORMACIÓN
              </span>
              <div
                className="flex-1 h-px"
                style={{ backgroundColor: "#444444" }}
              ></div>
            </div>
            {/* Opción de Mis Direcciones */}
            <button
              onClick={() => {
                alternarCategorias();
                navegar("/mis-direcciones");
                window.scrollTo(0, 0);
              }}
              className="w-full text-left px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{
                backgroundColor: "#2F2F2F",
                color: "#FFFFFF",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "linear-gradient(to right, #F4C430, #FFD700)";
                e.currentTarget.style.color = "#000000";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "";
                e.currentTarget.style.backgroundColor = "#2F2F2F";
                e.currentTarget.style.color = "#FFFFFF";
              }}
            >
              <span className="text-lg font-semibold">Mis Direcciones</span>
            </button>

            {/* Opción de Delivery */}
            <button
              onClick={() => {
                alternarCategorias();
                navegar("/delivery-info");
                window.scrollTo(0, 0);
              }}
              className="w-full text-left px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{
                backgroundColor: "#2F2F2F",
                color: "#FFFFFF",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "linear-gradient(to right, #F4C430, #FFD700)";
                e.currentTarget.style.color = "#000000";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "";
                e.currentTarget.style.backgroundColor = "#2F2F2F";
                e.currentTarget.style.color = "#FFFFFF";
              }}
            >
              <span className="text-lg font-semibold">
                Información de Delivery
              </span>
            </button>

            {/* Separador visual */}
            <div className="flex items-center gap-3 px-4 my-2">
              <div
                className="flex-1 h-px"
                style={{ backgroundColor: "#444444" }}
              ></div>
              <span className="text-gray-500 text-sm font-medium">
                CATEGORÍAS
              </span>
              <div
                className="flex-1 h-px"
                style={{ backgroundColor: "#444444" }}
              ></div>
            </div>

            {/* Categorías dinámicas de la BD */}
            {categorias.map((categoria) => (
              <button
                key={categoria.id}
                onClick={() => {
                  alternarCategorias();
                  navegar(`/catalogo?categoria=${categoria.id}`);
                }}
                className="w-full text-left px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
                style={{
                  backgroundColor: "#2F2F2F",
                  color: "#FFFFFF",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "linear-gradient(to right, #F4C430, #FFD700)";
                  e.currentTarget.style.color = "#000000";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "";
                  e.currentTarget.style.backgroundColor = "#2F2F2F";
                  e.currentTarget.style.color = "#FFFFFF";
                }}
              >
                <span className="text-lg font-semibold">
                  {categoria.nombre}
                </span>
              </button>
            ))}
          </div>
        </div>
      </>
    </nav>
  );
};

export default Navbar;
