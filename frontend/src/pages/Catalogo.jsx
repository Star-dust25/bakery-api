import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import Footer from "../components/Footer";
import BotonWhatsApp from "../components/Boton_Whatsapp";
import ModalCarrito from "../components/Modal_Carrito";
import apiService from "../services/apiService";
import { usarFavoritos } from "../context/ContextoFavorito";
import { usarCarrito } from "../context/ContextoCarrito";
import {
  FiHeart,
  FiShoppingCart,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiFilter,
} from "react-icons/fi";

const Catalogo = () => {
  const navegar = useNavigate();
  const [searchParams] = useSearchParams();
  const { esFavorito, agregarFavorito, eliminarFavorito } = usarFavoritos();
  const { agregarAlCarrito } = usarCarrito();

  const [productos, establecerProductos] = useState([]);
  const [categorias, establecerCategorias] = useState([]);
  const [cargando, establecerCargando] = useState(true);
  const [mostrarFiltros, establecerMostrarFiltros] = useState(true);
  const [mostrarModalCarrito, establecerMostrarModalCarrito] = useState(false);
  const [datosModal, establecerDatosModal] = useState({
    producto: null,
    cantidad: 0,
    precioTotal: 0,
  });

  // Estados de filtros
  const [filtros, establecerFiltros] = useState({
    busqueda: searchParams.get("q") || "",
    categoriaId: searchParams.get("categoria") || "",
    precioMin: "",
    precioMax: "",
    disponible: true,
    destacado: false,
    esDeTemporada: false,
    ordenarPor: "nombre-asc", // nombre-asc, nombre-desc, precio-asc, precio-desc
  });

  // Estados de paginación
  const [paginaActual, establecerPaginaActual] = useState(1);
  const productosPorPagina = 9;

  const [filtrosExpandidos, establecerFiltrosExpandidos] = useState({
    categoria: true,
    precio: true,
    caracteristicas: true,
  });

  const usuario = apiService.obtenerUsuarioActual();

  // Restaurar scroll SOLO si venimos de detalle de producto
  useEffect(() => {
    const scrollGuardado = sessionStorage.getItem("catalogoScrollY");
    if (scrollGuardado) {
      // Restaurar posición guardada
      setTimeout(() => {
        window.scrollTo(0, parseInt(scrollGuardado));
        sessionStorage.removeItem("catalogoScrollY");
      }, 0);
    } else {
      // Si no hay scroll guardado, ir al top
      window.scrollTo(0, 0);
    }
  }, []);

  const navegarAProducto = (productoId) => {
    sessionStorage.setItem("catalogoScrollY", window.scrollY.toString());
    navegar(`/producto/${productoId}`);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    // Actualizar búsqueda desde URL
    const q = searchParams.get("q");
    const cat = searchParams.get("categoria");
    if (q || cat) {
      establecerFiltros((prev) => ({
        ...prev,
        busqueda: q || "",
        categoriaId: cat || "",
      }));
    }
  }, [searchParams]);

  const cargarDatos = async () => {
    establecerCargando(true);

    // Cargar productos
    const resultadoProductos = await apiService.obtenerProductos();
    if (resultadoProductos.success) {
      establecerProductos(resultadoProductos.data);
    }

    // Cargar categorías
    const resultadoCategorias = await apiService.obtenerCategorias();
    if (resultadoCategorias.success) {
      establecerCategorias(resultadoCategorias.data);
    }

    establecerCargando(false);
  };

  const toggleFavorito = async (productoId) => {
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

  // Aplicar filtros
  const productosFiltrados = productos.filter((producto) => {
    // Búsqueda por nombre o descripción
    if (
      filtros.busqueda &&
      !producto.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) &&
      !producto.descripcion
        .toLowerCase()
        .includes(filtros.busqueda.toLowerCase())
    ) {
      return false;
    }

    // Filtro por categoría (incluyendo subcategorías)
    if (filtros.categoriaId) {
      const categoriaIdFiltro = parseInt(filtros.categoriaId);
      const categoriaProducto = producto.categoria?.id;
      const categoriaPadreProducto = producto.categoria?.categoriaPadreId;

      // Verificar si el producto pertenece a la categoría seleccionada o si su categoría padre es la seleccionada
      if (
        categoriaProducto !== categoriaIdFiltro &&
        categoriaPadreProducto !== categoriaIdFiltro
      ) {
        return false;
      }
    }

    // Filtro por precio
    if (
      filtros.precioMin &&
      producto.precioBase < parseFloat(filtros.precioMin)
    ) {
      return false;
    }
    if (
      filtros.precioMax &&
      producto.precioBase > parseFloat(filtros.precioMax)
    ) {
      return false;
    }

    // Filtro por disponibilidad
    if (filtros.disponible && !producto.disponible) {
      return false;
    }

    // Filtro por destacado
    if (filtros.destacado && !producto.destacado) {
      return false;
    }

    // Filtro por temporada
    if (filtros.esDeTemporada && !producto.esDeTemporada) {
      return false;
    }

    return true;
  });

  // Ordenar productos
  const productosOrdenados = [...productosFiltrados].sort((a, b) => {
    switch (filtros.ordenarPor) {
      case "nombre-asc":
        return a.nombre.localeCompare(b.nombre);
      case "nombre-desc":
        return b.nombre.localeCompare(a.nombre);
      case "precio-asc":
        return a.precioBase - b.precioBase;
      case "precio-desc":
        return b.precioBase - a.precioBase;
      default:
        return 0;
    }
  });

  const limpiarFiltros = () => {
    establecerFiltros({
      busqueda: "",
      categoriaId: "",
      precioMin: "",
      precioMax: "",
      disponible: true,
      destacado: false,
      esDeTemporada: false,
      ordenarPor: "nombre-asc",
    });
  };

  const toggleSeccionFiltro = (seccion) => {
    establecerFiltrosExpandidos((prev) => ({
      ...prev,
      [seccion]: !prev[seccion],
    }));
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

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar />
      <BotonWhatsApp />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-2">
            <h1 className="text-4xl font-bold text-white">
              Catálogo de <span style={{ color: "#F4C430" }}>Productos</span>
            </h1>

            {/* Paginación */}
            {productosOrdenados.length > productosPorPagina && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    establecerPaginaActual(Math.max(1, paginaActual - 1))
                  }
                  disabled={paginaActual === 1}
                  className="px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: paginaActual === 1 ? "#444" : "#F4C430",
                    color: paginaActual === 1 ? "#888" : "#000",
                  }}
                >
                  Anterior
                </button>
                <span className="text-white font-semibold">
                  Página {paginaActual}/
                  {Math.ceil(productosOrdenados.length / productosPorPagina)}
                </span>
                <button
                  onClick={() =>
                    establecerPaginaActual(
                      Math.min(
                        Math.ceil(
                          productosOrdenados.length / productosPorPagina
                        ),
                        paginaActual + 1
                      )
                    )
                  }
                  disabled={
                    paginaActual ===
                    Math.ceil(productosOrdenados.length / productosPorPagina)
                  }
                  className="px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor:
                      paginaActual ===
                      Math.ceil(productosOrdenados.length / productosPorPagina)
                        ? "#444"
                        : "#F4C430",
                    color:
                      paginaActual ===
                      Math.ceil(productosOrdenados.length / productosPorPagina)
                        ? "#888"
                        : "#000",
                  }}
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
          <p className="text-gray-400">
            Mostrando{" "}
            {Math.min(
              productosPorPagina,
              productosOrdenados.length -
                (paginaActual - 1) * productosPorPagina
            )}{" "}
            {Math.min(
              productosPorPagina,
              productosOrdenados.length -
                (paginaActual - 1) * productosPorPagina
            ) === 1
              ? "producto"
              : "productos"}{" "}
            del total de {productosOrdenados.length}
          </p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar de Filtros */}
          <div
            className={`${
              mostrarFiltros ? "block" : "hidden"
            } lg:block w-full lg:w-80 flex-shrink-0`}
          >
            <div
              className="rounded-2xl p-6"
              style={{ backgroundColor: "#2F2F2F" }}
            >
              {/* Header de filtros */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiFilter style={{ color: "#F4C430" }} />
                  Filtros
                </h2>
                <button
                  onClick={limpiarFiltros}
                  className="text-sm font-medium px-3 py-1 rounded-lg transition-colors"
                  style={{ color: "#F4C430", backgroundColor: "#1A1A1A" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#2A2A2A")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#1A1A1A")
                  }
                >
                  Limpiar
                </button>
              </div>

              {/* Ordenar */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-2">
                  Ordenar por
                </label>
                <select
                  value={filtros.ordenarPor}
                  onChange={(e) =>
                    establecerFiltros({
                      ...filtros,
                      ordenarPor: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                  style={{
                    backgroundColor: "#444444",
                    border: "2px solid #555555",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "#555555")}
                >
                  <option value="nombre-asc">Nombre (A-Z)</option>
                  <option value="nombre-desc">Nombre (Z-A)</option>
                  <option value="precio-asc">Precio (Menor a Mayor)</option>
                  <option value="precio-desc">Precio (Mayor a Menor)</option>
                </select>
              </div>

              {/* Categorías */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSeccionFiltro("categoria")}
                  className="w-full flex items-center justify-between text-white font-semibold mb-3"
                >
                  <span>Categorías</span>
                  {filtrosExpandidos.categoria ? (
                    <FiChevronUp style={{ color: "#F4C430" }} />
                  ) : (
                    <FiChevronDown style={{ color: "#F4C430" }} />
                  )}
                </button>
                {filtrosExpandidos.categoria && (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="categoria"
                        checked={filtros.categoriaId === ""}
                        onChange={() =>
                          establecerFiltros({ ...filtros, categoriaId: "" })
                        }
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "#F4C430" }}
                      />
                      <span className="text-gray-300 group-hover:text-white transition-colors">
                        Todas las categorías
                      </span>
                    </label>
                    {categorias
                      .filter((cat) => !cat.categoriaPadreId) // Solo categorías padre
                      .map((categoria) => (
                        <div key={categoria.id}>
                          <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                              type="radio"
                              name="categoria"
                              checked={
                                filtros.categoriaId === categoria.id.toString()
                              }
                              onChange={() =>
                                establecerFiltros({
                                  ...filtros,
                                  categoriaId: categoria.id.toString(),
                                })
                              }
                              className="w-4 h-4 cursor-pointer"
                              style={{ accentColor: "#F4C430" }}
                            />
                            <span className="text-gray-300 group-hover:text-white transition-colors font-semibold">
                              {categoria.nombre}
                            </span>
                          </label>
                          {/* Mostrar subcategorías */}
                          {categoria.subcategorias &&
                            categoria.subcategorias.length > 0 && (
                              <div className="ml-6 mt-1 space-y-1">
                                {categoria.subcategorias.map((subcategoria) => (
                                  <label
                                    key={subcategoria.id}
                                    className="flex items-center gap-2 cursor-pointer group"
                                  >
                                    <input
                                      type="radio"
                                      name="categoria"
                                      checked={
                                        filtros.categoriaId ===
                                        subcategoria.id.toString()
                                      }
                                      onChange={() =>
                                        establecerFiltros({
                                          ...filtros,
                                          categoriaId:
                                            subcategoria.id.toString(),
                                        })
                                      }
                                      className="w-3 h-3 cursor-pointer"
                                      style={{ accentColor: "#F4C430" }}
                                    />
                                    <span className="text-sm text-gray-400 group-hover:text-gray-200 transition-colors">
                                      {subcategoria.nombre}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            )}
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Rango de Precio */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSeccionFiltro("precio")}
                  className="w-full flex items-center justify-between text-white font-semibold mb-3"
                >
                  <span>Rango de Precio</span>
                  {filtrosExpandidos.precio ? (
                    <FiChevronUp style={{ color: "#F4C430" }} />
                  ) : (
                    <FiChevronDown style={{ color: "#F4C430" }} />
                  )}
                </button>
                {filtrosExpandidos.precio && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Precio mínimo
                      </label>
                      <input
                        type="text"
                        placeholder="S/ 0.00"
                        value={filtros.precioMin}
                        onChange={(e) => {
                          const valor = e.target.value.replace(/[^0-9.]/g, "");
                          if (valor.split(".").length <= 2) {
                            establecerFiltros({ ...filtros, precioMin: valor });
                          }
                        }}
                        className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                        style={{
                          backgroundColor: "#444444",
                          border: "2px solid #555555",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#F4C430")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#555555")}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Precio máximo
                      </label>
                      <input
                        type="text"
                        placeholder="S/ 999.00"
                        value={filtros.precioMax}
                        onChange={(e) => {
                          const valor = e.target.value.replace(/[^0-9.]/g, "");
                          if (valor.split(".").length <= 2) {
                            establecerFiltros({ ...filtros, precioMax: valor });
                          }
                        }}
                        className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                        style={{
                          backgroundColor: "#444444",
                          border: "2px solid #555555",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#F4C430")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#555555")}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Características */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSeccionFiltro("caracteristicas")}
                  className="w-full flex items-center justify-between text-white font-semibold mb-3"
                >
                  <span>Características</span>
                  {filtrosExpandidos.caracteristicas ? (
                    <FiChevronUp style={{ color: "#F4C430" }} />
                  ) : (
                    <FiChevronDown style={{ color: "#F4C430" }} />
                  )}
                </button>
                {filtrosExpandidos.caracteristicas && (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtros.disponible}
                        onChange={(e) =>
                          establecerFiltros({
                            ...filtros,
                            disponible: e.target.checked,
                          })
                        }
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "#F4C430" }}
                      />
                      <span className="text-gray-300 group-hover:text-white transition-colors">
                        Solo disponibles
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtros.destacado}
                        onChange={(e) =>
                          establecerFiltros({
                            ...filtros,
                            destacado: e.target.checked,
                          })
                        }
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "#F4C430" }}
                      />
                      <span className="text-gray-300 group-hover:text-white transition-colors">
                        Destacados
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtros.esDeTemporada}
                        onChange={(e) =>
                          establecerFiltros({
                            ...filtros,
                            esDeTemporada: e.target.checked,
                          })
                        }
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "#F4C430" }}
                      />
                      <span className="text-gray-300 group-hover:text-white transition-colors">
                        De temporada
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Productos Grid */}
          <div className="flex-1">
            {/* Botón toggle filtros (móvil) */}
            <button
              onClick={() => establecerMostrarFiltros(!mostrarFiltros)}
              className="lg:hidden mb-4 px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
              style={{ backgroundColor: "#F4C430", color: "#000000" }}
            >
              <FiFilter />
              {mostrarFiltros ? "Ocultar" : "Mostrar"} Filtros
            </button>

            {/* Grid de productos */}
            {productosOrdenados.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400 text-xl">
                  No se encontraron productos con los filtros seleccionados
                </p>
                <button
                  onClick={limpiarFiltros}
                  className="mt-4 px-6 py-3 rounded-xl font-bold"
                  style={{ backgroundColor: "#F4C430", color: "#000000" }}
                >
                  Limpiar Filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {productosOrdenados
                  .slice(
                    (paginaActual - 1) * productosPorPagina,
                    paginaActual * productosPorPagina
                  )
                  .map((producto) => {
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
                          onClick={() => navegarAProducto(producto.id)}
                          style={{ aspectRatio: "4 / 3" }}
                        >
                          <img
                            src={
                              imagenPrincipal?.urlImagen || "/placeholder.jpg"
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
                            onClick={() => navegarAProducto(producto.id)}
                          >
                            {producto.nombre}
                          </h3>

                          {/* Descripción */}
                          <p className="text-sm text-gray-400 mt-1 line-clamp-2">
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
        </div>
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

export default Catalogo;
