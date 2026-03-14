import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import Footer from "../components/Footer";
import ModalExito from "../components/Modal_Exito";
import {
  FiPackage,
  FiArrowLeft,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiTruck,
  FiShoppingBag,
  FiCalendar,
  FiFilter,
  FiX,
  FiEye,
} from "react-icons/fi";
import apiService from "../services/apiService";

const MisPedidos = () => {
  const navegar = useNavigate();
  const [pedidos, establecerPedidos] = useState([]);
  const [pedidosFiltrados, establecerPedidosFiltrados] = useState([]);
  const [cargando, establecerCargando] = useState(true);
  const [mostrarModalDetalle, establecerMostrarModalDetalle] = useState(false);
  const [pedidoSeleccionado, establecerPedidoSeleccionado] = useState(null);
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);

  // Estados de filtros
  const [filtroEstado, establecerFiltroEstado] = useState("TODOS");
  const [filtroTipoEntrega, establecerFiltroTipoEntrega] = useState("TODOS");
  const [filtroFechaDesde, establecerFiltroFechaDesde] = useState("");
  const [filtroFechaHasta, establecerFiltroFechaHasta] = useState("");
  const [mostrarFiltros, establecerMostrarFiltros] = useState(false);
  const [fechaAnteriorDesde, establecerFechaAnteriorDesde] = useState("");
  const [fechaAnteriorHasta, establecerFechaAnteriorHasta] = useState("");

  // Estados de paginación
  const [paginaActual, establecerPaginaActual] = useState(1);
  const pedidosPorPagina = 6;

  const usuario = apiService.obtenerUsuarioActual();

  // Limpiar scroll guardado
  useEffect(() => {
    sessionStorage.removeItem("catalogoScrollY");
    window.scrollTo(0, 0);

    // Verificar si venimos de un pedido exitoso
    const pedidoExitoso = sessionStorage.getItem("pedidoExitoso");
    if (pedidoExitoso === "true") {
      sessionStorage.removeItem("pedidoExitoso");
      establecerMostrarModalExito(true);
    }
  }, []);

  useEffect(() => {
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }
    cargarPedidos();
  }, []);

  // Bloquear/desbloquear scroll cuando el modal está abierto
  useEffect(() => {
    if (mostrarModalDetalle) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mostrarModalDetalle]);

  // Aplicar filtros cuando cambien
  useEffect(() => {
    aplicarFiltros();
  }, [
    pedidos,
    filtroEstado,
    filtroTipoEntrega,
    filtroFechaDesde,
    filtroFechaHasta,
  ]);

  const cargarPedidos = async () => {
    try {
      const respuesta = await apiService.obtenerPedidosCliente(usuario.id);
      console.log("Respuesta del servidor:", respuesta);

      // El API devuelve { success, data }
      let pedidosArray = [];
      if (respuesta.success && Array.isArray(respuesta.data)) {
        pedidosArray = respuesta.data;
      } else if (Array.isArray(respuesta)) {
        pedidosArray = respuesta;
      }

      console.log("Pedidos procesados:", pedidosArray);
      establecerPedidos(pedidosArray);
      establecerPedidosFiltrados(pedidosArray);
    } catch (error) {
      console.error("Error al cargar pedidos:", error);
      establecerPedidos([]);
      establecerPedidosFiltrados([]);
    } finally {
      establecerCargando(false);
    }
  };

  const aplicarFiltros = () => {
    // Validar que pedidos sea un array
    if (!Array.isArray(pedidos)) {
      console.warn("Pedidos no es un array:", pedidos);
      establecerPedidosFiltrados([]);
      return;
    }

    let filtrados = [...pedidos];

    if (filtroEstado !== "TODOS") {
      filtrados = filtrados.filter((p) => p.estado === filtroEstado);
    }

    if (filtroTipoEntrega !== "TODOS") {
      filtrados = filtrados.filter((p) => p.tipoEntrega === filtroTipoEntrega);
    }

    // Obtener fecha actual en zona horaria local (Perú)
    const ahora = new Date();
    const hoy = new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate()
    );

    if (filtroFechaDesde) {
      const fechaDesdeISO = convertirFechaAISO(filtroFechaDesde);
      if (fechaDesdeISO) {
        const partes = fechaDesdeISO.split("-");
        const fechaDesde = new Date(
          parseInt(partes[0]),
          parseInt(partes[1]) - 1,
          parseInt(partes[2])
        );

        // Si la fecha "desde" es futura, no mostrar nada
        if (fechaDesde > hoy) {
          establecerPedidosFiltrados([]);
          establecerPaginaActual(1);
          return;
        }

        // Filtrar pedidos: solo mostrar si hay pedidos en la fecha "desde" o posterior
        filtrados = filtrados.filter((p) => {
          const fechaPedido = new Date(p.fechaCreacion);
          const fechaPedidoLocal = new Date(
            fechaPedido.getFullYear(),
            fechaPedido.getMonth(),
            fechaPedido.getDate()
          );

          // Solo mostrar pedidos que sean de la fecha "desde" en adelante
          return fechaPedidoLocal.getTime() >= fechaDesde.getTime();
        });

        // Si después del filtro no hay resultados, significa que no hay pedidos desde esa fecha
        if (filtrados.length === 0) {
          establecerPedidosFiltrados([]);
          establecerPaginaActual(1);
          return;
        }
      }
    }

    if (filtroFechaHasta) {
      const fechaHastaISO = convertirFechaAISO(filtroFechaHasta);
      if (fechaHastaISO) {
        const partes = fechaHastaISO.split("-");
        const fechaHasta = new Date(
          parseInt(partes[0]),
          parseInt(partes[1]) - 1,
          parseInt(partes[2])
        );

        // Si la fecha "hasta" es futura, no mostrar nada
        if (fechaHasta > hoy) {
          establecerPedidosFiltrados([]);
          establecerPaginaActual(1);
          return;
        }

        // Establecer el final del día para la fecha hasta
        const fechaHastaFinal = new Date(fechaHasta);
        fechaHastaFinal.setHours(23, 59, 59, 999);

        // Filtrar pedidos hasta esta fecha
        filtrados = filtrados.filter((p) => {
          const fechaPedido = new Date(p.fechaCreacion);
          return fechaPedido <= fechaHastaFinal;
        });
      }
    }

    establecerPedidosFiltrados(filtrados);
    establecerPaginaActual(1);
  };

  const limpiarFiltros = () => {
    establecerFiltroEstado("TODOS");
    establecerFiltroTipoEntrega("TODOS");
    establecerFiltroFechaDesde("");
    establecerFiltroFechaHasta("");
    establecerFechaAnteriorDesde("");
    establecerFechaAnteriorHasta("");
    establecerPaginaActual(1);
  };

  // Convertir DD/MM/YYYY a YYYY-MM-DD
  const convertirFechaAISO = (fecha) => {
    if (!fecha || fecha.length !== 10) return null;
    const partes = fecha.split("/");
    if (
      partes.length === 3 &&
      partes[0].length === 2 &&
      partes[1].length === 2 &&
      partes[2].length === 4
    ) {
      return `${partes[2]}-${partes[1]}-${partes[0]}`;
    }
    return null;
  };

  // Manejar cambio de fecha desde con formato DD/MM/YYYY
  const manejarCambioFechaDesde = (e) => {
    let valor = e.target.value.replace(/[^0-9/]/g, "");

    if (valor.length < fechaAnteriorDesde.length) {
      establecerFechaAnteriorDesde(valor);
      establecerFiltroFechaDesde(valor);
      return;
    }

    if (valor.includes("/")) {
      const segmentos = valor.split("/");
      let dia = (segmentos[0] || "").slice(0, 2);
      let mes = (segmentos[1] || "").slice(0, 2);
      let anio = (segmentos[2] || "").slice(0, 4);

      let valorFormateado = dia;
      if (segmentos.length >= 2) valorFormateado += "/" + mes;
      if (segmentos.length >= 3) valorFormateado += "/" + anio;
      if (
        mes.length === 2 &&
        segmentos.length === 2 &&
        valor[valor.length - 1] !== "/"
      ) {
        valorFormateado += "/";
      }

      establecerFechaAnteriorDesde(valorFormateado);
      establecerFiltroFechaDesde(valorFormateado);
      return;
    }

    let numeros = valor.replace(/\D/g, "").slice(0, 8);
    let valorFormateado = "";
    if (numeros.length <= 2) {
      valorFormateado = numeros;
    } else if (numeros.length <= 4) {
      valorFormateado = numeros.slice(0, 2) + "/" + numeros.slice(2);
    } else {
      valorFormateado =
        numeros.slice(0, 2) +
        "/" +
        numeros.slice(2, 4) +
        "/" +
        numeros.slice(4);
    }

    establecerFechaAnteriorDesde(valorFormateado);
    establecerFiltroFechaDesde(valorFormateado);
  };

  // Manejar cambio de fecha hasta con formato DD/MM/YYYY
  const manejarCambioFechaHasta = (e) => {
    let valor = e.target.value.replace(/[^0-9/]/g, "");

    if (valor.length < fechaAnteriorHasta.length) {
      establecerFechaAnteriorHasta(valor);
      establecerFiltroFechaHasta(valor);
      return;
    }

    if (valor.includes("/")) {
      const segmentos = valor.split("/");
      let dia = (segmentos[0] || "").slice(0, 2);
      let mes = (segmentos[1] || "").slice(0, 2);
      let anio = (segmentos[2] || "").slice(0, 4);

      let valorFormateado = dia;
      if (segmentos.length >= 2) valorFormateado += "/" + mes;
      if (segmentos.length >= 3) valorFormateado += "/" + anio;
      if (
        mes.length === 2 &&
        segmentos.length === 2 &&
        valor[valor.length - 1] !== "/"
      ) {
        valorFormateado += "/";
      }

      establecerFechaAnteriorHasta(valorFormateado);
      establecerFiltroFechaHasta(valorFormateado);
      return;
    }

    let numeros = valor.replace(/\D/g, "").slice(0, 8);
    let valorFormateado = "";
    if (numeros.length <= 2) {
      valorFormateado = numeros;
    } else if (numeros.length <= 4) {
      valorFormateado = numeros.slice(0, 2) + "/" + numeros.slice(2);
    } else {
      valorFormateado =
        numeros.slice(0, 2) +
        "/" +
        numeros.slice(2, 4) +
        "/" +
        numeros.slice(4);
    }

    establecerFechaAnteriorHasta(valorFormateado);
    establecerFiltroFechaHasta(valorFormateado);
  };

  const obtenerEstiloEstado = (estado) => {
    const estilos = {
      PENDIENTE: {
        bg: "#4B5563",
        borde: "",
        icono: <FiClock className="text-gray-300" />,
        texto: "PENDIENTE",
      },
      CONFIRMADO: {
        bg: "linear-gradient(135deg, #10b981, #059669)",
        borde: "border-2 border-green-500",
        icono: <FiCheckCircle className="text-white" />,
        texto: "CONFIRMADO",
      },
      EN_PREPARACION: {
        bg: "linear-gradient(135deg, #3b82f6, #2563eb)",
        borde: "border-2 border-blue-500",
        icono: <FiPackage className="text-white" />,
        texto: "EN PREPARACIÓN",
      },
      EN_CAMINO: {
        bg: "linear-gradient(135deg, #f59e0b, #d97706)",
        borde: "border-2 border-orange-500",
        icono: <FiTruck className="text-white" />,
        texto: "EN CAMINO",
      },
      ENTREGADO: {
        bg: "linear-gradient(135deg, #10b981, #059669)",
        borde: "border-2 border-green-500",
        icono: <FiCheckCircle className="text-white" />,
        texto: "ENTREGADO",
      },
      CANCELADO: {
        bg: "rgba(239, 68, 68, 0.3)",
        borde: "border-2 border-red-500 opacity-60",
        icono: <FiXCircle className="text-red-400" />,
        texto: "CANCELADO",
      },
    };
    return estilos[estado] || estilos.PENDIENTE;
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const abrirModalDetalle = (pedido) => {
    establecerPedidoSeleccionado(pedido);
    establecerMostrarModalDetalle(true);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-2 relative">
        <button
          onClick={() => navegar(-1)}
          className="absolute top-4 left-6 bg-white/90 hover:bg-white p-3 rounded-full transition-all duration-200 shadow-lg z-10"
        >
          <FiArrowLeft className="text-xl text-gray-700" />
        </button>

        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold text-white mb-2">
            Mis <span style={{ color: "#F4C430" }}>Pedidos</span>
          </h1>
          <p className="text-gray-400">Historial de tus pedidos realizados</p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar de Filtros */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div
              className="rounded-2xl p-6"
              style={{ backgroundColor: "#2F2F2F" }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiFilter style={{ color: "#F4C430" }} />
                  Filtros
                </h2>
                <button
                  onClick={limpiarFiltros}
                  className="text-sm font-medium px-3 py-1 rounded-lg transition-colors"
                  style={{ color: "#F4C430", backgroundColor: "#1A1A1A" }}
                >
                  Limpiar
                </button>
              </div>

              {/* Estado */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-2">
                  Estado
                </label>
                <select
                  value={filtroEstado}
                  onChange={(e) => establecerFiltroEstado(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                  style={{
                    backgroundColor: "#444444",
                    border: "2px solid #555555",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "#555555")}
                >
                  <option value="TODOS">Todos</option>
                  <option value="PENDIENTE">Pendiente</option>
                  <option value="CONFIRMADO">Confirmado</option>
                  <option value="EN_PREPARACION">En Preparación</option>
                  <option value="EN_CAMINO">En Camino</option>
                  <option value="ENTREGADO">Entregado</option>
                  <option value="CANCELADO">Cancelado</option>
                </select>
              </div>

              {/* Tipo de Entrega */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-2">
                  Tipo de Entrega
                </label>
                <select
                  value={filtroTipoEntrega}
                  onChange={(e) => establecerFiltroTipoEntrega(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                  style={{
                    backgroundColor: "#444444",
                    border: "2px solid #555555",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "#555555")}
                >
                  <option value="TODOS">Todos</option>
                  <option value="DELIVERY">Delivery</option>
                  <option value="RECOJO_TIENDA">Recojo en Tienda</option>
                </select>
              </div>

              {/* Fecha Desde */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-2">
                  Fecha Desde (DD/MM/AAAA)
                </label>
                <input
                  type="text"
                  placeholder="01/01/2025"
                  value={filtroFechaDesde}
                  onChange={manejarCambioFechaDesde}
                  className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                  style={{
                    backgroundColor: "#444444",
                    border: "2px solid #555555",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "#555555")}
                  maxLength={10}
                />
              </div>

              {/* Fecha Hasta */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-2">
                  Fecha Hasta (DD/MM/AAAA)
                </label>
                <input
                  type="text"
                  placeholder="31/12/2025"
                  value={filtroFechaHasta}
                  onChange={manejarCambioFechaHasta}
                  className="w-full px-3 py-2 rounded-lg text-white focus:outline-none"
                  style={{
                    backgroundColor: "#444444",
                    border: "2px solid #555555",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "#555555")}
                  maxLength={10}
                />
              </div>
            </div>
          </div>

          {/* Contenido de Pedidos */}
          <div className="flex-1">
            <div className="mb-6">
              <p className="text-gray-400">
                {pedidosFiltrados.length} pedido
                {pedidosFiltrados.length !== 1 ? "s" : ""} encontrado
                {pedidosFiltrados.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="space-y-6">
              {cargando ? (
                <div className="text-center text-white py-20">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-400 mx-auto"></div>
                  <p className="mt-4">Cargando pedidos...</p>
                </div>
              ) : pedidosFiltrados.length === 0 ? (
                <div
                  className="rounded-2xl p-12 text-center"
                  style={{ backgroundColor: "#2F2F2F" }}
                >
                  <FiPackage
                    className="mx-auto mb-4"
                    size={60}
                    style={{ color: "#F4C430" }}
                  />
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {pedidos.length === 0
                      ? "No tienes pedidos aún"
                      : "No se encontraron pedidos"}
                  </h3>
                  <p className="text-gray-400 mb-6">
                    {pedidos.length === 0
                      ? "Cuando realices tu primer pedido, aparecerá aquí"
                      : "Intenta cambiar los filtros de búsqueda"}
                  </p>
                  {pedidos.length === 0 && (
                    <button
                      onClick={() => navegar("/catalogo")}
                      className="px-8 py-3 rounded-full font-semibold text-black transition-all duration-300 hover:scale-105"
                      style={{ backgroundColor: "#F4C430" }}
                    >
                      Explorar Catálogo
                    </button>
                  )}
                </div>
              ) : (
                pedidosFiltrados
                  .slice(
                    (paginaActual - 1) * pedidosPorPagina,
                    paginaActual * pedidosPorPagina
                  )
                  .map((pedido) => {
                    const estiloEstado = obtenerEstiloEstado(pedido.estado);
                    return (
                      <div
                        key={pedido.id}
                        className={`rounded-2xl p-6 ${estiloEstado.borde}`}
                        style={{ backgroundColor: "#2F2F2F" }}
                      >
                        <div className="flex gap-4">
                          {/* Grid de imágenes de productos */}
                          {pedido.detalles && pedido.detalles.length > 0 && (
                            <div className="w-24 h-24 flex-shrink-0">
                              {pedido.detalles.length === 1 ? (
                                <img
                                  src={pedido.detalles[0].productoImagen}
                                  alt={pedido.detalles[0].productoNombre}
                                  className="w-full h-full rounded-xl object-cover"
                                />
                              ) : pedido.detalles.length === 2 ? (
                                <div className="grid grid-cols-2 gap-1 h-full w-full">
                                  {pedido.detalles
                                    .slice(0, 2)
                                    .map((detalle, idx) => (
                                      <div key={idx} className="aspect-square">
                                        <img
                                          src={detalle.productoImagen}
                                          alt={detalle.productoNombre}
                                          className="w-full h-full rounded-lg object-cover"
                                        />
                                      </div>
                                    ))}
                                </div>
                              ) : pedido.detalles.length === 3 ? (
                                <div className="relative w-full h-full">
                                  {/* Fila superior: 2 imágenes cuadradas */}
                                  <div className="grid grid-cols-2 gap-1 h-1/2 mb-1">
                                    {pedido.detalles
                                      .slice(0, 2)
                                      .map((detalle, idx) => (
                                        <img
                                          key={idx}
                                          src={detalle.productoImagen}
                                          alt={detalle.productoNombre}
                                          className="w-full h-full rounded-lg object-cover"
                                        />
                                      ))}
                                  </div>
                                  {/* Fila inferior: 1 imagen centrada */}
                                  <div className="flex justify-center h-1/2">
                                    <img
                                      src={pedido.detalles[2].productoImagen}
                                      alt={pedido.detalles[2].productoNombre}
                                      className="h-full aspect-square rounded-lg object-cover"
                                    />
                                  </div>
                                </div>
                              ) : pedido.detalles.length === 4 ? (
                                <div className="grid grid-cols-2 grid-rows-2 gap-1 h-full">
                                  {pedido.detalles
                                    .slice(0, 4)
                                    .map((detalle, idx) => (
                                      <img
                                        key={idx}
                                        src={detalle.productoImagen}
                                        alt={detalle.productoNombre}
                                        className="w-full h-full rounded-lg object-cover"
                                      />
                                    ))}
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 grid-rows-2 gap-1 h-full">
                                  {pedido.detalles
                                    .slice(0, 3)
                                    .map((detalle, idx) => (
                                      <img
                                        key={idx}
                                        src={detalle.productoImagen}
                                        alt={detalle.productoNombre}
                                        className="w-full h-full rounded-lg object-cover"
                                      />
                                    ))}
                                  {/* Última celda con contador estilo WhatsApp */}
                                  <div className="relative w-full h-full rounded-lg overflow-hidden">
                                    <img
                                      src={pedido.detalles[3].productoImagen}
                                      alt={pedido.detalles[3].productoNombre}
                                      className="w-full h-full object-cover brightness-50"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <span className="text-white text-2xl font-bold drop-shadow-lg">
                                        +{pedido.detalles.length - 3}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Contenido del pedido */}
                          <div className="flex-1">
                            <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 mb-4">
                              <div>
                                <h3 className="text-2xl font-bold text-white mb-1">
                                  Pedido #{pedido.codigo}
                                </h3>
                                <p className="text-gray-400 flex items-center gap-2">
                                  <FiCalendar className="text-sm" />
                                  {formatearFecha(pedido.fechaCreacion)}
                                </p>
                              </div>

                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                <div
                                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                                  style={{ background: estiloEstado.bg }}
                                >
                                  {estiloEstado.icono}
                                  <span className="font-semibold text-white text-sm">
                                    {estiloEstado.texto}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-700 text-white">
                                  {pedido.tipoEntrega === "DELIVERY" ? (
                                    <FiTruck />
                                  ) : (
                                    <FiShoppingBag />
                                  )}
                                  <span className="font-semibold text-sm">
                                    {pedido.tipoEntrega === "DELIVERY"
                                      ? "Delivery"
                                      : "Recojo en Tienda"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="border-t border-gray-700 pt-4 mt-4">
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                <div>
                                  <p className="text-gray-400 text-sm">
                                    Productos
                                  </p>
                                  <p className="text-white font-semibold">
                                    {pedido.detalles?.length || 0} items
                                  </p>
                                </div>
                                <div>
                                  <p className="text-gray-400 text-sm">Total</p>
                                  <p className="text-white font-semibold">
                                    S/ {pedido.montoTotal?.toFixed(2)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-gray-400 text-sm">
                                    Método de Pago
                                  </p>
                                  <p className="text-white font-semibold">
                                    {pedido.metodoPago}
                                  </p>
                                </div>
                                <div className="col-span-2 lg:col-span-1 flex items-end">
                                  <button
                                    onClick={() => abrirModalDetalle(pedido)}
                                    className="w-full px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-black font-semibold transition-all flex items-center justify-center gap-2"
                                  >
                                    <FiEye />
                                    Ver Detalle
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}

              {/* Paginación */}
              {!cargando && pedidosFiltrados.length > pedidosPorPagina && (
                <div className="flex justify-end items-center gap-3 mt-8">
                  <button
                    onClick={() =>
                      establecerPaginaActual(Math.max(1, paginaActual - 1))
                    }
                    disabled={paginaActual === 1}
                    className="px-4 py-2 rounded-lg text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: paginaActual === 1 ? "#444" : "#F4C430",
                      color: paginaActual === 1 ? "#888" : "#000",
                    }}
                  >
                    Anterior
                  </button>
                  <span className="text-white font-semibold">
                    Página {paginaActual}/
                    {Math.ceil(pedidosFiltrados.length / pedidosPorPagina)}
                  </span>
                  <button
                    onClick={() =>
                      establecerPaginaActual(
                        Math.min(
                          Math.ceil(pedidosFiltrados.length / pedidosPorPagina),
                          paginaActual + 1
                        )
                      )
                    }
                    disabled={
                      paginaActual ===
                      Math.ceil(pedidosFiltrados.length / pedidosPorPagina)
                    }
                    className="px-4 py-2 rounded-lg text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor:
                        paginaActual ===
                        Math.ceil(pedidosFiltrados.length / pedidosPorPagina)
                          ? "#444"
                          : "#F4C430",
                      color:
                        paginaActual ===
                        Math.ceil(pedidosFiltrados.length / pedidosPorPagina)
                          ? "#888"
                          : "#000",
                    }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {mostrarModalDetalle && pedidoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-0 animate-[fadeIn_0.3s_ease-out]">
          <div
            className="absolute inset-0 backdrop-blur-md"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}
            onClick={() => establecerMostrarModalDetalle(false)}
          ></div>

          <div
            className="relative rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-4 animate-[slideUp_0.3s_ease-out]"
            style={{ backgroundColor: "#2F2F2F" }}
          >
            <div className="flex justify-between items-start mb-1">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  Pedido #{pedidoSeleccionado.codigo}
                </h2>
                <p className="text-gray-400 text-sm">
                  {formatearFecha(pedidoSeleccionado.fechaCreacion)}
                </p>
              </div>
              <button
                onClick={() => establecerMostrarModalDetalle(false)}
                className="p-2 hover:bg-gray-700 rounded-full transition-all"
              >
                <FiX className="text-xl text-gray-400" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full"
                style={{
                  background: obtenerEstiloEstado(pedidoSeleccionado.estado).bg,
                }}
              >
                {obtenerEstiloEstado(pedidoSeleccionado.estado).icono}
                <span className="font-semibold text-white">
                  {obtenerEstiloEstado(pedidoSeleccionado.estado).texto}
                </span>
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-700 text-white">
                {pedidoSeleccionado.tipoEntrega === "DELIVERY" ? (
                  <FiTruck />
                ) : (
                  <FiShoppingBag />
                )}
                <span className="font-semibold">
                  {pedidoSeleccionado.tipoEntrega === "DELIVERY"
                    ? "Delivery"
                    : "Recojo en Tienda"}
                </span>
              </div>
            </div>

            {pedidoSeleccionado.tipoEntrega === "DELIVERY" &&
              pedidoSeleccionado.direccionEnvio && (
                <div
                  className="rounded-xl p-4 mb-6"
                  style={{ backgroundColor: "#1A1A1A" }}
                >
                  <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <FiTruck className="text-yellow-400" />
                    Dirección de Entrega
                  </h3>
                  <p className="text-gray-300">
                    {pedidoSeleccionado.direccionEnvio.calle}
                    <br />
                    Zona: {pedidoSeleccionado.direccionEnvio.zonaReparto}
                    {pedidoSeleccionado.direccionEnvio.referencia && (
                      <>
                        <br />
                        Ref: {pedidoSeleccionado.direccionEnvio.referencia}
                      </>
                    )}
                  </p>
                </div>
              )}

            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-4">Productos</h3>
              <div className="space-y-3">
                {pedidoSeleccionado.detalles?.map((detalle) => (
                  <div
                    key={detalle.id}
                    className="flex gap-4 rounded-xl p-4"
                    style={{ backgroundColor: "#1A1A1A" }}
                  >
                    {detalle.productoImagen && (
                      <img
                        src={detalle.productoImagen}
                        alt={detalle.productoNombre}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="text-white font-semibold mb-1">
                        {detalle.productoNombre}
                      </h4>
                      <p className="text-gray-400 text-sm">
                        {detalle.sabor} - {detalle.tamaño}
                      </p>
                      <p className="text-gray-400 text-sm">
                        Cantidad: {detalle.cantidad}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        S/ {detalle.subtotal?.toFixed(2)}
                      </p>
                      <p className="text-gray-400 text-sm">
                        S/ {detalle.precioUnitario?.toFixed(2)} c/u
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <div className="space-y-2 text-gray-300">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>S/ {pedidoSeleccionado.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Costo de Envío:</span>
                  <span>
                    {pedidoSeleccionado.tipoEntrega === "RECOJO_TIENDA"
                      ? "NO APLICA"
                      : `S/ ${pedidoSeleccionado.costoEnvio?.toFixed(2)}`}
                  </span>
                </div>
                {pedidoSeleccionado.descuento > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Descuento:</span>
                    <span>- S/ {pedidoSeleccionado.descuento?.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-gray-700 pt-2 mt-2"></div>
                <div className="flex justify-between text-xl font-bold text-white">
                  <span>Total:</span>
                  <span style={{ color: "#F4C430" }}>
                    S/ {pedidoSeleccionado.montoTotal?.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-700">
                  <span>Método de Pago:</span>
                  <span className="font-semibold">
                    {pedidoSeleccionado.metodoPago}
                  </span>
                </div>
              </div>

              {pedidoSeleccionado.notasEspeciales && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <p className="text-gray-400 text-sm mb-1">
                    Notas Especiales:
                  </p>
                  <p className="text-white">
                    {pedidoSeleccionado.notasEspeciales}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de éxito cuando viene desde checkout */}
      {mostrarModalExito && (
        <ModalExito
          mensaje="¡Pedido confirmado exitosamente! Tu pedido ha sido registrado y está siendo procesado."
          alCerrar={() => establecerMostrarModalExito(false)}
          mostrar={mostrarModalExito}
        />
      )}
    </div>
  );
};

export default MisPedidos;
