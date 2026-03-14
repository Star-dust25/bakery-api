import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import Footer from "../components/Footer";
import BotonWhatsApp from "../components/Boton_Whatsapp";
import ModalCarrito from "../components/Modal_Carrito";
import { usarFavoritos } from "../context/ContextoFavorito";
import { usarCarrito } from "../context/ContextoCarrito";
import apiService from "../services/apiService";
import {
  FiHeart,
  FiShoppingCart,
  FiAlertCircle,
  FiArrowLeft,
  FiClock,
} from "react-icons/fi";
import { BiZoomIn } from "react-icons/bi";

const DetalleProducto = () => {
  const { id } = useParams();
  const navegar = useNavigate();
  const { esFavorito, agregarFavorito, eliminarFavorito } = usarFavoritos();
  const { agregarAlCarrito: agregarAlCarritoContexto } = usarCarrito();
  const [producto, establecerProducto] = useState(null);
  const [imagenSeleccionada, establecerImagenSeleccionada] = useState(0);
  const [cantidad, establecerCantidad] = useState(1);
  const [inventarioSeleccionado, establecerInventarioSeleccionado] =
    useState(null);
  const [cargando, establecerCargando] = useState(true);
  const [error, establecerError] = useState(null);
  const [zoomActivo, establecerZoomActivo] = useState(false);
  const [posicionMouse, establecerPosicionMouse] = useState({ x: 50, y: 50 });
  const [mostrarModalCarrito, establecerMostrarModalCarrito] = useState(false);
  const [datosModal, establecerDatosModal] = useState({
    producto: null,
    cantidad: 0,
    precioTotal: 0,
  });
  const [productosRelacionados, establecerProductosRelacionados] = useState([]);
  const usuario = apiService.obtenerUsuarioActual();

  // Manejar movimiento del mouse para zoom
  const manejarMovimientoMouse = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    establecerPosicionMouse({ x, y });
  };

  // Scroll al top cuando cambia el producto
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    cargarProducto();
  }, [id]);

  const cargarProducto = async () => {
    establecerCargando(true);
    establecerError(null);

    const resultado = await apiService.obtenerProductoPorId(id);
    if (resultado.success) {
      establecerProducto(resultado.data);
      // Seleccionar primer inventario por defecto
      if (resultado.data.inventarios && resultado.data.inventarios.length > 0) {
        establecerInventarioSeleccionado(resultado.data.inventarios[0]);
      }
      // Cargar productos relacionados
      cargarProductosRelacionados(resultado.data.categoria.id);
    } else {
      establecerError("No se pudo cargar el producto");
    }
    establecerCargando(false);
  };

  const cargarProductosRelacionados = async (categoriaId) => {
    try {
      console.log(
        "Cargando productos relacionados para categoría:",
        categoriaId
      );

      // Obtener productos de la misma categoría
      const resultado = await apiService.obtenerProductosPorCategoria(
        categoriaId
      );

      if (resultado.success) {
        // Filtrar el producto actual y tomar hasta 4 productos
        const relacionados = resultado.data
          .filter((p) => p.id !== parseInt(id))
          .slice(0, 4);

        console.log("Productos relacionados encontrados:", relacionados.length);
        establecerProductosRelacionados(relacionados);
      }
    } catch (error) {
      console.error("Error al cargar productos relacionados:", error);
    }
  };

  const toggleFavorito = async () => {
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

  const incrementarCantidad = () => {
    if (inventarioSeleccionado && cantidad < inventarioSeleccionado.stock) {
      establecerCantidad(cantidad + 1);
    }
  };

  const decrementarCantidad = () => {
    if (cantidad > 1) {
      establecerCantidad(cantidad - 1);
    }
  };

  const agregarAlCarrito = async () => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    if (!inventarioSeleccionado) {
      alert("Por favor selecciona una opción");
      return;
    }

    const resultado = await agregarAlCarritoContexto(
      inventarioSeleccionado.id,
      cantidad
    );

    if (resultado.success) {
      const precioTotal = calcularPrecioTotal() * cantidad;
      establecerDatosModal({
        producto: producto,
        cantidad: cantidad,
        precioTotal: precioTotal,
      });
      establecerMostrarModalCarrito(true);
    } else {
      alert(resultado.message || "Error al agregar al carrito");
    }
  };

  const comprarAhora = async () => {
    console.log("Función comprarAhora ejecutada!");
    console.log("Usuario:", usuario);
    console.log("Inventario seleccionado:", inventarioSeleccionado);
    console.log("Producto:", producto);

    if (!usuario) {
      console.log("No hay usuario, redirigiendo a login");
      navegar("/iniciar-sesion");
      return;
    }

    if (!inventarioSeleccionado) {
      console.log("No hay inventario seleccionado");
      alert("Por favor selecciona una opción");
      return;
    }

    console.log("Validaciones pasadas, creando compra directa...");

    // Obtener la URL de la imagen principal
    const imagenPrincipal =
      producto.imagenes?.[0]?.urlImagen ||
      producto.imagenUrl ||
      "/productos/default.jpg";

    // Crear compra directa temporal (NO agregar al carrito)
    const compraDirecta = {
      producto: {
        id: producto.id,
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        imagenUrl: imagenPrincipal,
        precioBase: producto.precioBase,
      },
      inventario: {
        id: inventarioSeleccionado.id,
        tamano: inventarioSeleccionado.tamano,
        forma: inventarioSeleccionado.forma,
        precioAdicional: inventarioSeleccionado.precioAdicional,
      },
      cantidad: cantidad,
      precioUnitario: calcularPrecioTotal(),
      precioTotal: calcularPrecioTotal() * cantidad,
    };

    console.log("Guardando compra directa:", compraDirecta);

    // Guardar en sessionStorage para compra temporal
    sessionStorage.setItem("compraDirecta", JSON.stringify(compraDirecta));

    // Verificar que se guardó
    const verificar = sessionStorage.getItem("compraDirecta");
    console.log("Verificación guardado:", verificar ? "OK" : "ERROR");

    // Navegar directamente al checkout
    navegar("/checkout");
  };

  const calcularPrecioTotal = () => {
    if (!producto || !inventarioSeleccionado) return 0;
    return producto.precioBase + inventarioSeleccionado.precioAdicional;
  };

  const toggleFavoritoRelacionado = async (productoId) => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    if (esFavorito(productoId)) {
      await eliminarFavorito(productoId);
    } else {
      await agregarFavorito(productoId);
    }
  };

  const agregarAlCarritoRelacionado = async (productoRel, inventarioId) => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    const resultado = await agregarAlCarritoContexto(inventarioId, 1);

    if (resultado.success) {
      const inventarioSelec = productoRel.inventarios.find(
        (inv) => inv.id === inventarioId
      );
      const precioUnitario =
        productoRel.precioBase + (inventarioSelec?.precioAdicional || 0);

      establecerDatosModal({
        producto: productoRel,
        cantidad: 1,
        precioTotal: precioUnitario,
      });
      establecerMostrarModalCarrito(true);
    } else {
      alert(resultado.message || "Error al agregar al carrito");
    }
  };

  const navegarAProductoRelacionado = (productoId) => {
    navegar(`/producto/${productoId}`);
    window.scrollTo(0, 0);
  };

  if (cargando) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div
            className="animate-spin rounded-full h-16 w-16 border-b-2"
            style={{ borderColor: "#F4C430" }}
          ></div>
        </div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
        <Navbar />
        <div className="flex flex-col items-center justify-center h-screen">
          <h2 className="text-2xl font-bold text-white mb-4">
            Producto no encontrado
          </h2>
          <button
            onClick={() => navegar("/")}
            className="px-6 py-3 rounded-lg font-bold"
            style={{ backgroundColor: "#F4C430", color: "#000000" }}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const imagenPrincipal = producto.imagenes?.[imagenSeleccionada];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6 mt-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sección de Imágenes */}
          <div className="space-y-4 relative">
            {/* Botón de retroceso fuera de la imagen */}
            <button
              onClick={() => navegar(-1)}
              className="absolute -left-16 top-4 bg-white/90 hover:bg-white p-3 rounded-full transition-all duration-200 shadow-lg z-10"
            >
              <FiArrowLeft className="text-xl text-gray-700" />
            </button>

            {/* Imagen Principal con Zoom */}
            <div
              className="relative bg-gray-50 rounded-2xl overflow-hidden group cursor-zoom-in"
              style={{ aspectRatio: "1 / 0.85" }}
              onMouseEnter={() => establecerZoomActivo(true)}
              onMouseLeave={() => establecerZoomActivo(false)}
              onMouseMove={manejarMovimientoMouse}
            >
              <img
                src={imagenPrincipal?.urlImagen || "/placeholder.jpg"}
                alt={imagenPrincipal?.textoAlternativo || producto.nombre}
                className="w-full h-full object-cover transition-transform duration-200"
                style={{
                  transform: zoomActivo ? "scale(2)" : "scale(1)",
                  transformOrigin: `${posicionMouse.x}% ${posicionMouse.y}%`,
                }}
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/600x600?text=Sin+imagen";
                }}
              />

              {/* Ícono de zoom */}
              {!zoomActivo && (
                <div className="absolute top-4 left-4 bg-white/90 p-2 rounded-full">
                  <BiZoomIn className="text-2xl text-gray-700" />
                </div>
              )}

              {/* Botón de favorito */}
              <button
                onClick={toggleFavorito}
                className={`absolute top-4 right-4 p-3 rounded-full transition-all duration-300 ${
                  esFavorito(producto.id)
                    ? "bg-red-500 text-white"
                    : "bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white"
                } shadow-lg`}
              >
                <FiHeart
                  className={`w-6 h-6 ${
                    esFavorito(producto.id) ? "fill-current" : ""
                  }`}
                />
              </button>

              {/* Badge de disponibilidad */}
              {!producto.disponible && (
                <div className="absolute bottom-4 left-4 bg-red-500 text-white px-4 py-2 rounded-full font-semibold">
                  No disponible
                </div>
              )}
            </div>

            {/* Miniaturas */}
            {producto.imagenes && producto.imagenes.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {producto.imagenes.map((imagen, index) => (
                  <button
                    key={index}
                    onClick={() => establecerImagenSeleccionada(index)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      imagenSeleccionada === index
                        ? "scale-105"
                        : "border-gray-200"
                    }`}
                    style={{
                      borderColor:
                        imagenSeleccionada === index ? "#F4C430" : undefined,
                    }}
                  >
                    <img
                      src={imagen.urlImagen}
                      alt={imagen.textoAlternativo}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información del Producto */}
          <div className="space-y-2">
            {/* Categoría y Badges */}
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className="text-sm font-medium px-3 py-1 rounded-full"
                style={{ backgroundColor: "#1A1A1A", color: "#F4C430" }}
              >
                {producto.categoria?.nombre}
              </span>
              {producto.destacado && (
                <span
                  className="text-sm font-semibold px-3 py-1 rounded-full"
                  style={{ backgroundColor: "#1A1A1A", color: "#F4C430" }}
                >
                  Destacado
                </span>
              )}
              {producto.esDeTemporada && (
                <span className="text-sm font-semibold px-3 py-1 rounded-full bg-green-900/50 text-green-400">
                  Temporada
                </span>
              )}
            </div>

            {/* Nombre */}
            <h1 className="text-4xl font-bold text-white">{producto.nombre}</h1>

            {/* Precio y Disponibilidad */}
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-4xl font-bold" style={{ color: "#F4C430" }}>
                S/ {calcularPrecioTotal().toFixed(2)}
              </span>
              {inventarioSeleccionado && (
                <span
                  className="text-sm px-3 py-1 rounded-full font-medium"
                  style={{
                    backgroundColor: "#1A1A1A",
                    color:
                      inventarioSeleccionado.stock > 0 ? "#10b981" : "#ef4444",
                  }}
                >
                  {inventarioSeleccionado.stock > 0
                    ? `Disponible: ${inventarioSeleccionado.stock}`
                    : "No disponible"}
                </span>
              )}
              {inventarioSeleccionado?.precioAdicional > 0 && (
                <span className="text-sm text-gray-400">
                  Precio base: S/ {producto.precioBase.toFixed(2)}
                </span>
              )}
            </div>

            {/* Descripción */}
            <p className="text-gray-300 leading-relaxed text-lg">
              {producto.descripcion}
            </p>

            {/* Opciones de inventario */}
            {producto.inventarios && producto.inventarios.length > 0 && (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-white">
                  Selecciona una opción:
                </label>
                <div
                  className={`grid gap-3 ${
                    producto.inventarios.length === 3
                      ? "grid-cols-2"
                      : "grid-cols-1"
                  }`}
                >
                  {producto.inventarios.map((inventario, index) => (
                    <button
                      key={inventario.id}
                      onClick={() => {
                        establecerInventarioSeleccionado(inventario);
                        establecerCantidad(1);
                      }}
                      className={`px-3 py-2 rounded-xl border-2 transition-all text-left ${
                        inventarioSeleccionado?.id === inventario.id
                          ? ""
                          : "border-gray-200"
                      } ${
                        producto.inventarios.length === 3 && index === 2
                          ? "col-span-2"
                          : ""
                      }`}
                      style={{
                        borderColor:
                          inventarioSeleccionado?.id === inventario.id
                            ? "#F4C430"
                            : undefined,
                        backgroundColor:
                          inventarioSeleccionado?.id === inventario.id
                            ? "#1A1A1A"
                            : undefined,
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <p className="font-semibold text-white">
                            {inventario.nombreOpcion}: {inventario.valorOpcion}
                          </p>
                          <p className="text-sm text-gray-400">
                            Stock disponible: {inventario.stock}
                          </p>
                        </div>
                        {inventario.precioAdicional > 0 && (
                          <span
                            className="font-bold text-lg whitespace-nowrap ml-2"
                            style={{ color: "#F4C430" }}
                          >
                            +S/ {inventario.precioAdicional.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selector de Cantidad y Botón Agregar al Carrito */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-white">
                Cantidad:
              </label>
              <div className="flex items-center gap-4">
                {/* Contador de cantidad */}
                <div
                  className="flex items-center rounded-lg overflow-hidden"
                  style={{ border: "2px solid #444444" }}
                >
                  <button
                    onClick={decrementarCantidad}
                    className="px-4 py-2 transition-colors text-lg font-bold text-white"
                    style={{ backgroundColor: "#2F2F2F" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#3F3F3F")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#2F2F2F")
                    }
                    disabled={cantidad <= 1}
                  >
                    −
                  </button>
                  <span className="px-6 py-2 font-bold text-base text-white">
                    {cantidad}
                  </span>
                  <button
                    onClick={incrementarCantidad}
                    className="px-4 py-2 transition-colors text-lg font-bold text-white"
                    style={{ backgroundColor: "#2F2F2F" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#3F3F3F")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#2F2F2F")
                    }
                    disabled={
                      !inventarioSeleccionado ||
                      cantidad >= inventarioSeleccionado.stock
                    }
                  >
                    +
                  </button>
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-3">
                  {/* Botón Agregar al Carrito */}
                  <button
                    onClick={agregarAlCarrito}
                    disabled={!producto.disponible || !inventarioSeleccionado}
                    className="flex-1 px-12 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: "#2F2F2F",
                      color: "#F4C430",
                      border: "2px solid #F4C430",
                    }}
                    onMouseEnter={(e) => {
                      if (producto.disponible && inventarioSeleccionado) {
                        e.target.style.backgroundColor = "#F4C430";
                        e.target.style.color = "#000000";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "#2F2F2F";
                      e.target.style.color = "#F4C430";
                    }}
                  >
                    <FiShoppingCart className="text-lg" />
                    <span>CARRITO</span>
                  </button>

                  {/* Botón Comprar Ahora */}
                  <button
                    onClick={comprarAhora}
                    disabled={!producto.disponible || !inventarioSeleccionado}
                    className="flex-1 px-12 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                    style={{ backgroundColor: "#F4C430", color: "#000000" }}
                    onMouseEnter={(e) => {
                      if (producto.disponible && inventarioSeleccionado) {
                        e.target.style.backgroundColor = "#FFD700";
                        e.target.style.transform = "scale(1.02)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "#F4C430";
                      e.target.style.transform = "scale(1)";
                    }}
                  >
                    <FiShoppingCart className="text-lg" />
                    <span>COMPRAR AHORA</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Alérgenos y Tiempo de Preparación */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Alérgenos */}
              {producto.alergenos && (
                <div
                  className="rounded-xl p-2"
                  style={{
                    backgroundColor: "#2F2F2F",
                    border: "2px solid #ef4444",
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <FiAlertCircle
                      className="text-lg mt-0.5 flex-shrink-0"
                      style={{ color: "#ef4444" }}
                    />
                    <div>
                      <p
                        className="font-semibold mb-1"
                        style={{ color: "#ef4444" }}
                      >
                        Alérgenos:
                      </p>
                      <p className="text-sm text-gray-300">
                        {producto.alergenos}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tiempo de Preparación */}
              {producto.tiempoPreparacionHoras && (
                <div
                  className="rounded-xl p-2"
                  style={{
                    backgroundColor: "#2F2F2F",
                    border: "2px solid #F4C430",
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <FiClock
                      className="text-lg mt-0.5 flex-shrink-0"
                      style={{ color: "#F4C430" }}
                    />
                    <div>
                      <p
                        className="font-semibold mb-1"
                        style={{ color: "#F4C430" }}
                      >
                        Tiempo de preparación:
                      </p>
                      <p className="text-sm text-gray-300">
                        {producto.tiempoPreparacionHoras} horas
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sección de productos relacionados */}
        {productosRelacionados.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h2
              className="text-3xl font-bold mb-8 text-center"
              style={{ color: "#F4C430" }}
            >
              Puede que te gusten
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {productosRelacionados.map((productoRelacionado) => {
                const inventarioPrincipal =
                  productoRelacionado.inventarios?.[0];
                const imagenPrincipal =
                  productoRelacionado.imagenes?.find(
                    (img) => img.esPrincipal
                  ) || productoRelacionado.imagenes?.[0];

                return (
                  <div
                    key={productoRelacionado.id}
                    className="rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105"
                    style={{
                      backgroundColor: "#2F2F2F",
                      border: "2px solid #444444",
                    }}
                  >
                    {/* Imagen */}
                    <div
                      className="relative cursor-pointer"
                      onClick={() =>
                        navegarAProductoRelacionado(productoRelacionado.id)
                      }
                      style={{ aspectRatio: "4 / 3" }}
                    >
                      <img
                        src={imagenPrincipal?.urlImagen || "/placeholder.jpg"}
                        alt={productoRelacionado.nombre}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/400x300?text=Sin+imagen";
                        }}
                      />

                      {/* Badge destacado */}
                      {productoRelacionado.destacado && (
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
                      {productoRelacionado.esDeTemporada && (
                        <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white">
                          Temporada
                        </div>
                      )}

                      {/* Botón favorito */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoritoRelacionado(productoRelacionado.id);
                        }}
                        className={`absolute bottom-3 right-3 p-2 rounded-full transition-all duration-300 ${
                          esFavorito(productoRelacionado.id)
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
                        {productoRelacionado.categoria?.nombre}
                      </span>

                      {/* Nombre */}
                      <h3
                        className="text-lg font-bold text-white mt-2 cursor-pointer hover:opacity-80"
                        onClick={() =>
                          navegarAProductoRelacionado(productoRelacionado.id)
                        }
                      >
                        {productoRelacionado.nombre}
                      </h3>

                      {/* Descripción */}
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                        {productoRelacionado.descripcion}
                      </p>

                      {/* Precio y botón */}
                      <div className="flex items-center justify-between mt-4">
                        <div>
                          <p
                            className="text-2xl font-bold"
                            style={{ color: "#F4C430" }}
                          >
                            S/ {productoRelacionado.precioBase.toFixed(2)}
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
                              agregarAlCarritoRelacionado(
                                productoRelacionado,
                                inventarioPrincipal.id
                              );
                          }}
                          disabled={
                            !productoRelacionado.disponible ||
                            !inventarioPrincipal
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
          </div>
        )}

        {/* Espaciado adicional antes del footer */}
        <div className="h-12"></div>
      </div>

      <Footer />
      <BotonWhatsApp />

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

export default DetalleProducto;
