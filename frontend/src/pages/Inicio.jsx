import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import CarruselCategoria from "../components/Carrusel_Categoria";
import BotonWhatsApp from "../components/Boton_Whatsapp";
import Footer from "../components/Footer";
import ModalCarrito from "../components/Modal_Carrito";
import apiService from "../services/apiService";
import { usarFavoritos } from "../context/ContextoFavorito";
import { usarCarrito } from "../context/ContextoCarrito";
import {
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiShoppingCart,
} from "react-icons/fi";

const Inicio = () => {
  const navegar = useNavigate();
  const [searchParams] = useSearchParams();
  const { favoritos, agregarFavorito, eliminarFavorito, esFavorito } =
    usarFavoritos();
  const { agregarAlCarrito } = usarCarrito();
  const [diapositivaActual, establecerDiapositivaActual] = useState(0);
  const [estaAnimando, establecerEstaAnimando] = useState(false);
  const [productos, establecerProductos] = useState([]);
  const [productosHero, establecerProductosHero] = useState([]);
  const [categoriasPadre, establecerCategoriasPadre] = useState([]);
  const [categoriaSeleccionada, establecerCategoriaSeleccionada] =
    useState(null);
  const [cargando, establecerCargando] = useState(true);
  const [mostrarModalCarrito, establecerMostrarModalCarrito] = useState(false);
  const [datosModal, establecerDatosModal] = useState({
    producto: null,
    cantidad: 0,
    precioTotal: 0,
  });
  const [ocultarWhatsapp, establecerOcultarWhatsapp] = useState(false);

  // Limpiar scroll guardado para que catálogo inicie en top
  useEffect(() => {
    sessionStorage.removeItem("catalogoScrollY");
    window.scrollTo(0, 0); // Forzar scroll al inicio
  }, []);
  const usuario = apiService.obtenerUsuarioActual();

  // Manejar cambios en sidebars
  const manejarCambioSidebar = (sidebarAbierto) => {
    establecerOcultarWhatsapp(sidebarAbierto);
  };

  // Manejar redirección de OAuth2
  useEffect(() => {
    const authSuccess = searchParams.get("authSuccess");
    const userId = searchParams.get("userId");
    const email = searchParams.get("email");
    const tipoPersona = searchParams.get("tipoPersona");

    if (authSuccess === "true" && userId && email) {
      // Guardar datos de sesión en localStorage (usar "id" en lugar de "userId" para consistencia)
      const userData = {
        id: parseInt(userId),
        email: decodeURIComponent(email),
        tipoPersona: tipoPersona || "CLIENTE",
      };

      localStorage.setItem("user", JSON.stringify(userData));

      // Limpiar parámetros de la URL y recargar
      navegar("/", { replace: true });
      window.location.reload();
    }
  }, [searchParams, navegar]);

  // Cargar productos destacados para el hero al inicio
  useEffect(() => {
    cargarProductosHero();
  }, []);

  const cargarProductosHero = async () => {
    const resProductos = await apiService.obtenerProductosDestacados();
    if (resProductos.success && resProductos.data.length > 0) {
      // Tomar los primeros 3 productos destacados para el hero
      establecerProductosHero(resProductos.data.slice(0, 3));
    }
  };

  // Usar productos de la BD o fallback a array vacío
  const diapositivas = productosHero.length > 0 ? productosHero : [];

  const siguienteDiapositiva = () => {
    if (!estaAnimando) {
      establecerEstaAnimando(true);
      establecerDiapositivaActual(
        (previo) => (previo + 1) % diapositivas.length
      );
      setTimeout(() => establecerEstaAnimando(false), 500);
    }
  };

  const diapositivaAnterior = () => {
    if (!estaAnimando) {
      establecerEstaAnimando(true);
      establecerDiapositivaActual(
        (previo) => (previo - 1 + diapositivas.length) % diapositivas.length
      );
      setTimeout(() => establecerEstaAnimando(false), 500);
    }
  };

  // Auto-play del carrusel
  useEffect(() => {
    if (diapositivas.length === 0) return;

    const intervalo = setInterval(() => {
      establecerDiapositivaActual(
        (previo) => (previo + 1) % diapositivas.length
      );
    }, 5000); // Cambia cada 5 segundos

    return () => clearInterval(intervalo);
  }, [diapositivas.length]);

  // Cargar categorías padre y productos iniciales
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // Cargar productos cuando cambia la categoría seleccionada
  useEffect(() => {
    if (categoriaSeleccionada) {
      cargarProductosPorCategoria(categoriaSeleccionada);
    } else {
      cargarProductosDestacados();
    }
  }, [categoriaSeleccionada]);

  const cargarDatosIniciales = async () => {
    establecerCargando(true);

    // Cargar categorías padre
    const resCategorias = await apiService.obtenerCategoriasPadre();
    if (resCategorias.success) {
      establecerCategoriasPadre(resCategorias.data);
    }

    // Cargar productos destacados
    await cargarProductosDestacados();

    establecerCargando(false);
  };

  const cargarProductosDestacados = async () => {
    const resProductos = await apiService.obtenerProductosDestacados();
    if (resProductos.success) {
      // Mostrar solo 6 productos destacados/temporada
      establecerProductos(resProductos.data.slice(0, 6));
    }
  };

  const cargarProductosPorCategoria = async (categoriaId) => {
    establecerCargando(true);
    const resProductos = await apiService.obtenerProductosPorCategoria(
      categoriaId
    );
    if (resProductos.success) {
      // Mostrar todos los productos disponibles de la categoría (incluyendo subcategorías), máximo 6
      establecerProductos(resProductos.data.slice(0, 6));
    }
    establecerCargando(false);
  };

  const toggleFavorito = async (productoId) => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    if (esFavorito(productoId)) {
      // Eliminar de favoritos
      await eliminarFavorito(productoId);
    } else {
      // Agregar a favoritos
      await agregarFavorito(productoId);
    }
  };

  const agregarAlCarritoHandler = async (producto, inventarioId) => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }
    const resultado = await agregarAlCarrito(inventarioId, 1);
    if (resultado.success) {
      const inventarioPrincipal = producto.inventarios?.[0];
      const precioTotal =
        producto.precioBase + (inventarioPrincipal?.precioAdicional || 0);
      establecerDatosModal({
        producto: producto,
        cantidad: 1,
        precioTotal: precioTotal,
      });
      establecerMostrarModalCarrito(true);
    }
  };

  const handleCategoriaClick = (categoriaId) => {
    if (categoriaSeleccionada === categoriaId) {
      // Si ya está seleccionada, deseleccionar y mostrar destacados
      establecerCategoriaSeleccionada(null);
    } else {
      establecerCategoriaSeleccionada(categoriaId);
    }
  };

  const formatearPrecio = (precio) => {
    return `S/ ${parseFloat(precio).toFixed(2)}`;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar alCambiarSidebar={manejarCambioSidebar} />

      {/* Hero Section Carrusel */}
      <section
        className="relative min-h-[calc(100vh-80px)] flex items-center overflow-hidden pt-8 animate-fade-in px-4"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {diapositivas.length > 0 ? (
          <div className="container mx-auto px-6 lg:px-16 relative z-10">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              {/* Contenido de texto - Lado izquierdo con animación */}
              <div
                key={`text-${diapositivaActual}`}
                className="space-y-8 lg:pl-0 flex flex-col items-start lg:items-center animate-slide-in-left"
              >
                <div className="space-y-4 text-left lg:text-center">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight">
                    <span className="block" style={{ color: "#F4C430" }}>
                      {diapositivas[diapositivaActual].nombre}
                    </span>
                  </h1>
                  <p className="text-lg lg:text-xl text-gray-300 max-w-lg leading-relaxed mx-auto">
                    {diapositivas[diapositivaActual].descripcion ||
                      "Delicioso producto artesanal"}
                  </p>
                  <p
                    className="text-3xl font-bold"
                    style={{ color: "#F4C430" }}
                  >
                    S/ {diapositivas[diapositivaActual].precioBase?.toFixed(2)}
                  </p>
                </div>

                {/* Botones principales */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                  <button
                    onClick={() =>
                      navegar(
                        `/catalogo?categoria=${diapositivas[diapositivaActual].categoria?.id}`
                      )
                    }
                    className="text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                    style={{ backgroundColor: "#F4C430", color: "#000000" }}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = "#E6B865")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = "#F4C430")
                    }
                  >
                    Ver{" "}
                    {diapositivas[diapositivaActual].categoria?.nombre ||
                      "categoría"}
                  </button>
                  <button
                    onClick={() =>
                      navegar(`/producto/${diapositivas[diapositivaActual].id}`)
                    }
                    className="border-2 font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300"
                    style={{ borderColor: "#F4C430", color: "#F4C430" }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = "#F4C430";
                      e.target.style.color = "#000000";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "transparent";
                      e.target.style.borderColor = "#F4C430";
                      e.target.style.color = "#F4C430";
                    }}
                  >
                    Hacer pedido
                  </button>
                </div>
              </div>

              {/* Imagen del producto - Lado derecho con animación y tarjeta */}
              <div
                key={`image-${diapositivaActual}`}
                className="relative flex justify-center lg:justify-end animate-slide-in-right"
              >
                {/* Tarjeta para la imagen */}
                <div
                  className="relative bg-gray-900 rounded-3xl shadow-2xl p-4 backdrop-blur-sm bg-opacity-90 transform transition-all duration-500 max-w-screen-3x"
                  style={{ borderWidth: "2px", borderColor: "#F4C430" }}
                >
                  {/* Imagen dentro de la tarjeta */}
                  <div className="relative z-6 w-full h-120 flex items-center justify-center">
                    <img
                      src={
                        diapositivas[diapositivaActual].imagenPrincipal ||
                        "/productos/default.jpg"
                      }
                      alt={diapositivas[diapositivaActual].nombre}
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="container mx-auto px-6 text-center">
            <p className="text-gray-400 text-xl">
              Cargando productos destacados...
            </p>
          </div>
        )}

        {/* Controles del carrusel */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4 z-20">
          {/* Indicadores de slides */}
          <div className="flex gap-2">
            {diapositivas.map((_, indice) => (
              <button
                key={indice}
                onClick={() => {
                  if (!estaAnimando) {
                    establecerEstaAnimando(true);
                    establecerDiapositivaActual(indice);
                    setTimeout(() => establecerEstaAnimando(false), 500);
                  }
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  indice === diapositivaActual ? "w-8" : "w-2"
                }`}
                style={{
                  backgroundColor:
                    indice === diapositivaActual ? "#F4C430" : "#333333",
                }}
                onMouseEnter={(e) => {
                  if (indice !== diapositivaActual)
                    e.target.style.backgroundColor = "#F4C430";
                }}
                onMouseLeave={(e) => {
                  if (indice !== diapositivaActual)
                    e.target.style.backgroundColor = "#333333";
                }}
                aria-label={`Ir a slide ${indice + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Carrusel de categorías */}
      <CarruselCategoria />

      {/* Sección de Productos Recomendados */}
      <section
        className="py-12 px-4 max-w-7xl mx-auto"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Productos */}
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-white mb-6">
              Recomendados para ti
            </h2>

            {cargando ? (
              <div className="flex justify-center items-center py-20">
                <div
                  className="animate-spin rounded-full h-12 w-12 border-b-2"
                  style={{ borderColor: "#F4C430" }}
                ></div>
              </div>
            ) : productos.length === 0 ? (
              <div className="text-center py-20 text-gray-300">
                <p className="text-xl">No hay productos disponibles</p>
              </div>
            ) : (
              <div
                key={categoriaSeleccionada || "todos"}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {productos.map((producto) => {
                  const inventarioPrincipal = producto.inventarios?.[0];
                  const imagenPrincipal =
                    producto.imagenes?.find((img) => img.esPrincipal) ||
                    producto.imagenes?.[0];

                  return (
                    <div
                      key={producto.id}
                      className="rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105"
                      style={{
                        backgroundColor: "#2F2F2F",
                        border: "2px solid #444444",
                      }}
                    >
                      {/* Imagen */}
                      <div
                        className="relative cursor-pointer"
                        onClick={() => navegar(`/producto/${producto.id}`)}
                        style={{ aspectRatio: "4 / 3" }}
                      >
                        <img
                          src={
                            imagenPrincipal?.urlImagen ||
                            producto.imagenPrincipal ||
                            "/placeholder.jpg"
                          }
                          alt={producto.nombre}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/400x300?text=Sin+imagen";
                          }}
                        />

                        {/* Badge destacado */}
                        {producto.destacado && (
                          <div
                            className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: "#F4C430",
                              color: "#000000",
                            }}
                          >
                            Destacado
                          </div>
                        )}

                        {/* Badge temporada */}
                        {producto.esDeTemporada && (
                          <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white">
                            Temporada
                          </div>
                        )}

                        {/* Botón favorito */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorito(producto.id);
                          }}
                          className={`absolute bottom-3 right-3 p-2 rounded-full transition-all duration-300 ${
                            esFavorito(producto.id)
                              ? "bg-red-500 text-white"
                              : "bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white"
                          } shadow-lg`}
                        >
                          <FiHeart className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Info */}
                      <div className="p-4">
                        {/* Categoría */}
                        <span
                          className="text-xs font-medium px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: "#1A1A1A",
                            color: "#F4C430",
                          }}
                        >
                          {producto.categoria?.nombre}
                        </span>

                        {/* Nombre */}
                        <h3
                          className="text-lg font-bold text-white mt-2 cursor-pointer hover:opacity-80"
                          onClick={() => navegar(`/producto/${producto.id}`)}
                        >
                          {producto.nombre}
                        </h3>

                        {/* Descripción */}
                        <p className="text-sm text-gray-400 mt-1 line-clamp-2 h-10">
                          {producto.descripcion}
                        </p>

                        {/* Precio y botón */}
                        <div className="flex items-center justify-between mt-4">
                          <div>
                            <p
                              className="text-2xl font-bold"
                              style={{ color: "#F4C430" }}
                            >
                              S/ {producto.precioBase.toFixed(2)}
                            </p>
                            {inventarioPrincipal && (
                              <p className="text-xs text-gray-500">
                                Stock: {inventarioPrincipal.stock}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              inventarioPrincipal &&
                                agregarAlCarritoHandler(
                                  producto,
                                  inventarioPrincipal.id
                                );
                            }}
                            disabled={
                              !producto.disponible || !inventarioPrincipal
                            }
                            className="p-3 rounded-xl transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: "#F4C430",
                              color: "#000000",
                            }}
                          >
                            <FiShoppingCart className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar de Categorías */}
          <aside className="lg:w-64">
            <div
              className="rounded-lg shadow-md p-4"
              style={{ borderWidth: "2px", borderColor: "#F4C430" }}
            >
              <h3 className="text-xl font-bold text-white mb-4">Categorías</h3>

              <div className="space-y-2">
                {/* Botón "Todos" */}
                <button
                  onClick={() => handleCategoriaClick(null)}
                  className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    categoriaSeleccionada === null
                      ? "text-black shadow-md"
                      : "text-white hover:bg-gray-700"
                  }`}
                  style={
                    categoriaSeleccionada === null
                      ? { backgroundColor: "#F4C430", color: "#000000" }
                      : { backgroundColor: "#2F2F2F" }
                  }
                  onMouseEnter={(e) => {
                    if (categoriaSeleccionada !== null) {
                      e.currentTarget.style.backgroundColor = "#1A1A1A";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (categoriaSeleccionada !== null) {
                      e.currentTarget.style.backgroundColor = "#2F2F2F";
                    }
                  }}
                >
                  Todos
                </button>

                {/* Categorías padre */}
                {categoriasPadre.map((categoria) => (
                  <button
                    key={categoria.id}
                    onClick={() => handleCategoriaClick(categoria.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      categoriaSeleccionada === categoria.id
                        ? "text-black shadow-md"
                        : "text-white hover:bg-gray-700"
                    }`}
                    style={
                      categoriaSeleccionada === categoria.id
                        ? { backgroundColor: "#F4C430", color: "#000000" }
                        : { backgroundColor: "#2F2F2F" }
                    }
                    onMouseEnter={(e) => {
                      if (categoriaSeleccionada !== categoria.id) {
                        e.currentTarget.style.backgroundColor = "#1A1A1A";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (categoriaSeleccionada !== categoria.id) {
                        e.currentTarget.style.backgroundColor = "#2F2F2F";
                      }
                    }}
                  >
                    {categoria.nombre}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Botón de WhatsApp */}
      <BotonWhatsApp ocultarBoton={ocultarWhatsapp} />

      {/* Modal de carrito */}
      <ModalCarrito
        mostrar={mostrarModalCarrito}
        alCerrar={() => establecerMostrarModalCarrito(false)}
        producto={datosModal.producto}
        cantidad={datosModal.cantidad}
        precioTotal={datosModal.precioTotal}
      />
    </div>
  );
};

export default Inicio;
