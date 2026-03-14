import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiPackage,
  FiTruck,
  FiHome,
  FiNavigation,
  FiAlertCircle,
  FiShoppingBag,
  FiCreditCard,
  FiDollarSign,
} from "react-icons/fi";
import { usarCarrito } from "../context/ContextoCarrito";
import apiService from "../services/apiService";
import ModalExito from "../components/Modal_Exito";
import ModalError from "../components/Modal_Error";
import ConfirmModal from "../components/Modal_Confirmacion";
import ModalMapa from "../components/Modal_Mapa";

const Checkout = () => {
  const navegar = useNavigate();
  const { resumenCarrito, cargarCarrito, limpiarCarrito, eliminarDelCarrito } =
    usarCarrito();
  const [usuarioActual, establecerUsuarioActual] = useState(null);
  const [paso, establecerPaso] = useState(1); // 1: Tipo Entrega, 2: Dirección/Detalles, 3: Pago, 4: Confirmar
  const [cargando, establecerCargando] = useState(false);
  const [calculandoDistancia, establecerCalculandoDistancia] = useState(false);
  const [cargandoInicial, establecerCargandoInicial] = useState(true); // Estado para evitar flash de "carrito vacío"

  // Estado para compra directa
  const [modoCompraDirecta, establecerModoCompraDirecta] = useState(false);
  const [productoDirecto, establecerProductoDirecto] = useState(null);

  // Tipo de entrega
  const [tipoEntrega, establecerTipoEntrega] = useState(""); // DELIVERY o RECOJO_TIENDA

  // Datos de dirección (solo para DELIVERY)
  const [datosEnvio, establecerDatosEnvio] = useState({
    calle: "",
    zonaReparto: "",
    referencia: "",
    telContacto: "",
    latitud: null,
    longitud: null,
  });

  const [direccionesGuardadas, establecerDireccionesGuardadas] = useState([]);
  const [direccionSeleccionada, establecerDireccionSeleccionada] =
    useState(null);
  const [usarDireccionPredeterminada, establecerUsarDireccionPredeterminada] =
    useState(false);
  const [costoEnvio, establecerCostoEnvio] = useState(null);

  const [metodoPago, establecerMetodoPago] = useState(""); // TARJETA, YAPE, PLIN, EFECTIVO
  const [notasEspeciales, establecerNotasEspeciales] = useState("");
  const [anticipacionHoras, establecerAnticipacionHoras] = useState(0);
  const [errores, establecerErrores] = useState({});
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);
  const [mostrarModalError, establecerMostrarModalError] = useState(false);
  const [mostrarModalConfirmacion, establecerMostrarModalConfirmacion] =
    useState(false);
  const [mostrarModalMapa, establecerMostrarModalMapa] = useState(false);
  const [mostrarModalDirecciones, establecerMostrarModalDirecciones] =
    useState(false);
  const [mensajeError, establecerMensajeError] = useState("");

  // Función para retroceder paso
  const retrocederPaso = () => {
    if (paso > 1) {
      const nuevoPaso = paso - 1;
      establecerPaso(nuevoPaso);
      sessionStorage.setItem("checkoutPaso", nuevoPaso.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const usuario = apiService.obtenerUsuarioActual();
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }
    establecerUsuarioActual(usuario);

    // Cargar direcciones guardadas
    cargarDireccionesGuardadas();

    // Recuperar paso actual desde sessionStorage
    const pasoGuardado = sessionStorage.getItem("checkoutPaso");
    if (pasoGuardado) {
      establecerPaso(parseInt(pasoGuardado));
    }

    // Recuperar tipo de entrega
    const tipoEntregaGuardado = sessionStorage.getItem("checkoutTipoEntrega");
    if (tipoEntregaGuardado) {
      establecerTipoEntrega(tipoEntregaGuardado);
    }

    // Recuperar datos de envío
    const datosEnvioGuardados = sessionStorage.getItem("checkoutDatosEnvio");
    if (datosEnvioGuardados) {
      try {
        establecerDatosEnvio(JSON.parse(datosEnvioGuardados));
      } catch (error) {
        console.error("Error al parsear datos de envío:", error);
      }
    }

    // Recuperar método de pago
    const metodoPagoGuardado = sessionStorage.getItem("checkoutMetodoPago");
    if (metodoPagoGuardado) {
      establecerMetodoPago(metodoPagoGuardado);
    }

    // Recuperar notas especiales
    const notasGuardadas = sessionStorage.getItem("checkoutNotas");
    if (notasGuardadas) {
      establecerNotasEspeciales(notasGuardadas);
    }

    // Recuperar anticipación de horas
    const anticipacionGuardada = sessionStorage.getItem("checkoutAnticipacion");
    if (anticipacionGuardada) {
      establecerAnticipacionHoras(parseInt(anticipacionGuardada));
    }

    // Verificar si hay una compra directa en sessionStorage
    const compraDirectaJSON = sessionStorage.getItem("compraDirecta");
    console.log("Verificando compra directa:", compraDirectaJSON);

    if (compraDirectaJSON) {
      try {
        const compraDirecta = JSON.parse(compraDirectaJSON);
        console.log("Compra directa detectada:", compraDirecta);
        establecerModoCompraDirecta(true);
        establecerProductoDirecto(compraDirecta);
        establecerCargandoInicial(false); // Terminó de cargar
        console.log("Modo compra directa ACTIVADO");
        // NO cargar el carrito en modo compra directa
      } catch (error) {
        console.error("Error al parsear compra directa:", error);
        sessionStorage.removeItem("compraDirecta");
        cargarCarrito().finally(() => establecerCargandoInicial(false));
      }
    } else {
      console.log("No hay compra directa, cargando carrito normal");
      // Solo cargar carrito si NO hay compra directa
      cargarCarrito().finally(() => establecerCargandoInicial(false));
    }
  }, []);

  // Control de navegación del navegador
  useEffect(() => {
    const manejarRetroceso = () => {
      if (paso > 1) {
        retrocederPaso();
      }
    };

    window.addEventListener("popstate", manejarRetroceso);

    return () => {
      window.removeEventListener("popstate", manejarRetroceso);
    };
  }, [paso]);

  // Cargar direcciones guardadas
  const cargarDireccionesGuardadas = async () => {
    try {
      const response = await apiService.obtenerMisDirecciones();
      establecerDireccionesGuardadas(response.data);
    } catch (error) {
      console.error("Error al cargar direcciones:", error);
    }
  };

  // Usar dirección guardada
  const usarDireccionGuardada = (direccion) => {
    establecerDireccionSeleccionada(direccion.id);
    establecerDatosEnvio({
      calle: direccion.calle,
      zonaReparto: direccion.zonaReparto || "",
      referencia: direccion.referencia || "",
      telContacto: direccion.telContacto || "",
      latitud: direccion.latitud,
      longitud: direccion.longitud,
    });
  };

  // Obtener ubicación actual del usuario
  const obtenerUbicacionActual = () => {
    // Verificar límite de direcciones
    if (direccionesGuardadas.length >= 4) {
      establecerMensajeError(
        "Has alcanzado el límite de 4 direcciones. Por favor, usa una de tus direcciones registradas o elimina una para agregar una nueva."
      );
      establecerMostrarModalError(true);
      return;
    }

    establecerCalculandoDistancia(true);

    if (!navigator.geolocation) {
      establecerMensajeError(
        "Tu navegador no soporta geolocalización. Por favor, ingresa tu dirección manualmente."
      );
      establecerMostrarModalError(true);
      establecerCalculandoDistancia(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitud = position.coords.latitude;
        const longitud = position.coords.longitude;

        // Hacer geocodificación inversa para obtener la dirección
        const geocoder = new window.google.maps.Geocoder();
        const latlng = { lat: latitud, lng: longitud };

        geocoder.geocode({ location: latlng }, (results, status) => {
          if (status === "OK" && results[0]) {
            establecerDatosEnvio({
              ...datosEnvio,
              calle: results[0].formatted_address,
              latitud,
              longitud,
            });
          } else {
            // Si falla la geocodificación, solo guardar las coordenadas
            establecerDatosEnvio({
              ...datosEnvio,
              latitud,
              longitud,
            });
          }
          // Calcular costo de envío
          calcularCostoEnvio(latitud, longitud);
          establecerCalculandoDistancia(false);
        });
      },
      (error) => {
        establecerMensajeError(
          "No se pudo obtener tu ubicación. Por favor, verifica los permisos de ubicación en tu navegador."
        );
        establecerMostrarModalError(true);
        establecerCalculandoDistancia(false);
      }
    );
  };

  // Manejar selección de ubicación desde el mapa
  const manejarSeleccionMapa = (datos) => {
    establecerDatosEnvio({
      ...datosEnvio,
      latitud: datos.latitud,
      longitud: datos.longitud,
      calle: datos.direccion,
    });
    // Calcular costo de envío
    calcularCostoEnvio(datos.latitud, datos.longitud);
  };

  // Calcular costo de envío basado en distancia
  const calcularCostoEnvio = async (latitud, longitud) => {
    if (!latitud || !longitud) {
      establecerCostoEnvio(null);
      return;
    }

    try {
      // Coordenadas de la tienda en Paita, Piura
      const latitudTienda = -5.200596;
      const longitudTienda = -80.633334;

      // Calcular distancia usando la fórmula de Haversine
      const R = 6371; // Radio de la Tierra en km
      const dLat = ((latitudTienda - latitud) * Math.PI) / 180;
      const dLon = ((longitudTienda - longitud) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((latitud * Math.PI) / 180) *
          Math.cos((latitudTienda * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distancia = R * c;

      // Calcular costo de envío según la distancia
      const TARIFA_BASE = 5.0; // Cubre los primeros 2 km
      const COSTO_POR_KM = 0.7; // S/ 0.70 por km adicional
      const KM_BASE = 2.0;

      let costo = 0;
      if (distancia <= KM_BASE) {
        // Si la distancia es menor o igual a 2 km, solo tarifa base
        costo = TARIFA_BASE;
      } else {
        // Calcular kilómetros adicionales
        const kmAdicionales = distancia - KM_BASE;
        const costoAdicional = COSTO_POR_KM * kmAdicionales;
        // Costo total = tarifa base + costo adicional
        costo = TARIFA_BASE + costoAdicional;
      }

      // Redondear a 2 decimales
      establecerCostoEnvio(parseFloat(costo.toFixed(2)));
    } catch (error) {
      console.error("Error al calcular costo de envío:", error);
      establecerCostoEnvio(null);
    }
  };

  // Validar tipo de entrega
  const validarTipoEntrega = () => {
    if (!tipoEntrega) {
      establecerErrores({
        tipoEntrega: "Debes seleccionar un tipo de entrega",
      });
      return false;
    }
    return true;
  };

  // Validar dirección de envío (solo para DELIVERY)
  const validarDireccion = async () => {
    const nuevosErrores = {};

    if (!datosEnvio.calle.trim()) {
      nuevosErrores.calle = "La dirección es obligatoria";
    } else if (datosEnvio.calle.trim().length < 10) {
      nuevosErrores.calle = "La dirección debe tener al menos 10 caracteres";
    }

    if (!datosEnvio.zonaReparto.trim()) {
      nuevosErrores.zonaReparto = "La zona de reparto es obligatoria";
    }

    if (!datosEnvio.referencia.trim()) {
      nuevosErrores.referencia = "La referencia es obligatoria";
    }

    if (!datosEnvio.telContacto.trim()) {
      nuevosErrores.telContacto = "El teléfono es obligatorio";
    } else if (datosEnvio.telContacto.length !== 9) {
      nuevosErrores.telContacto = "El teléfono debe tener 9 dígitos";
    } else if (!datosEnvio.telContacto.startsWith("9")) {
      nuevosErrores.telContacto = "El teléfono debe comenzar con 9";
    }

    // Verificar si la dirección ya existe en las guardadas
    const direccionExiste = direccionesGuardadas.some(
      (dir) =>
        dir.calle.trim().toLowerCase() ===
          datosEnvio.calle.trim().toLowerCase() &&
        dir.zonaReparto.trim().toLowerCase() ===
          datosEnvio.zonaReparto.trim().toLowerCase() &&
        dir.referencia.trim().toLowerCase() ===
          datosEnvio.referencia.trim().toLowerCase() &&
        dir.telContacto === datosEnvio.telContacto
    );

    // Si tiene 4 direcciones y la dirección NO existe, mostrar error
    if (direccionesGuardadas.length >= 4 && !direccionExiste) {
      establecerMensajeError(
        "Has alcanzado el límite de 4 direcciones. Por favor, usa una de tus direcciones registradas o elimina una para agregar una nueva."
      );
      establecerMostrarModalError(true);
      return false;
    }

    establecerErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  // Validar método de pago
  const validarMetodoPago = () => {
    if (!metodoPago) {
      establecerErrores({ metodoPago: "Debes seleccionar un método de pago" });
      return false;
    }
    return true;
  };

  // Siguiente paso
  const siguientePaso = async () => {
    establecerErrores({});

    if (paso === 1) {
      if (validarTipoEntrega()) {
        sessionStorage.setItem("checkoutTipoEntrega", tipoEntrega);
        sessionStorage.setItem("checkoutPaso", "2");
        establecerPaso(2);
        window.history.pushState(null, "", window.location.href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (paso === 2) {
      if (tipoEntrega === "DELIVERY") {
        const esValido = await validarDireccion();
        if (esValido) {
          sessionStorage.setItem(
            "checkoutDatosEnvio",
            JSON.stringify(datosEnvio)
          );
          sessionStorage.setItem("checkoutPaso", "3");
          establecerPaso(3);
          window.history.pushState(null, "", window.location.href);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else {
        // RECOJO_TIENDA - no hay validación de dirección
        sessionStorage.setItem("checkoutPaso", "3");
        establecerPaso(3);
        window.history.pushState(null, "", window.location.href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (paso === 3) {
      if (validarMetodoPago()) {
        sessionStorage.setItem("checkoutMetodoPago", metodoPago);
        sessionStorage.setItem("checkoutNotas", notasEspeciales);
        sessionStorage.setItem(
          "checkoutAnticipacion",
          anticipacionHoras.toString()
        );
        sessionStorage.setItem("checkoutPaso", "4");
        establecerPaso(4);
        window.history.pushState(null, "", window.location.href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  // Confirmar pedido
  const confirmarPedido = async () => {
    // Validar que hay productos (carrito o compra directa)
    if (
      !modoCompraDirecta &&
      (!resumenCarrito || resumenCarrito.items.length === 0)
    ) {
      establecerMensajeError("Tu carrito está vacío");
      establecerMostrarModalError(true);
      return;
    }

    if (modoCompraDirecta && !productoDirecto) {
      establecerMensajeError("No hay producto para comprar");
      establecerMostrarModalError(true);
      return;
    }

    establecerCargando(true);

    try {
      // RECARGAR DIRECCIONES ANTES DE VALIDAR para evitar duplicados
      console.log("Recargando direcciones antes de confirmar pedido...");
      const direccionesActualizadas = await apiService.obtenerMisDirecciones();
      console.log(
        "Respuesta de obtenerMisDirecciones:",
        direccionesActualizadas
      );

      let direccionesActuales = [];
      if (direccionesActualizadas.success) {
        direccionesActuales = direccionesActualizadas.data;
        console.log("Direcciones cargadas:", direccionesActuales.length);
        establecerDireccionesGuardadas(direccionesActuales);
      } else {
        console.log("No se pudieron cargar las direcciones");
      }

      let subtotalCarrito = 0;
      let itemsPedido = [];

      // Modo compra directa
      if (modoCompraDirecta && productoDirecto) {
        subtotalCarrito = productoDirecto.precioTotal;
        itemsPedido = [
          {
            inventarioId: productoDirecto.inventario.id,
            cantidad: productoDirecto.cantidad,
            precioUnitario: productoDirecto.precioUnitario,
          },
        ];
      }
      // Modo carrito normal
      else {
        subtotalCarrito = resumenCarrito.subtotal || 0;
        itemsPedido = resumenCarrito.items.map((item) => ({
          inventarioId: item.inventario.id,
          cantidad: item.cantidad,
          precioUnitario: item.precioUnitario,
        }));
      }

      // Construir objeto según PedidoRequest del backend
      const datosPedido = {
        clienteId: usuarioActual.id,
        tipoEntrega: tipoEntrega, // "DELIVERY" o "RECOJO_TIENDA"
        metodoPago: metodoPago.toUpperCase(), // TARJETA, YAPE, PLIN, EFECTIVO
        notasEspeciales: notasEspeciales || null,
        anticipacionHoras: anticipacionHoras || null,
        items: itemsPedido.map((item) => ({
          inventarioId: item.inventarioId,
          cantidad: item.cantidad,
        })),
      };

      // Solo agregar direccionEnvio si es DELIVERY
      if (tipoEntrega === "DELIVERY") {
        // PRIMERO: Verificar si la dirección ya existe, si no, guardarla
        const direccionExiste = direccionesActuales.some(
          (dir) =>
            dir.calle.trim().toLowerCase() ===
              datosEnvio.calle.trim().toLowerCase() &&
            dir.zonaReparto.trim().toLowerCase() ===
              datosEnvio.zonaReparto.trim().toLowerCase() &&
            dir.referencia.trim().toLowerCase() ===
              datosEnvio.referencia.trim().toLowerCase() &&
            (dir.telContacto || "") === (datosEnvio.telContacto || "")
        );

        console.log("Verificando si dirección existe...");
        console.log("Direcciones actuales:", direccionesActuales.length);
        console.log("Datos de envío:", datosEnvio);
        console.log("¿Dirección existe?", direccionExiste);

        // Si NO existe y hay espacio, guardarla ANTES de crear el pedido
        if (!direccionExiste && direccionesActuales.length < 4) {
          try {
            const esPrimeraDireccion = direccionesActuales.length === 0;

            console.log("Guardando nueva dirección ANTES del pedido...");
            console.log("¿Es primera dirección?", esPrimeraDireccion);

            await apiService.crearDireccion(usuarioActual.id, {
              calle: datosEnvio.calle,
              zonaReparto: datosEnvio.zonaReparto,
              referencia: datosEnvio.referencia,
              telContacto: datosEnvio.telContacto,
              latitud: datosEnvio.latitud,
              longitud: datosEnvio.longitud,
              esPredeterminada: esPrimeraDireccion,
            });

            console.log("Dirección guardada exitosamente");

            // Recargar direcciones inmediatamente
            const nuevasDirecciones = await apiService.obtenerMisDirecciones();
            if (nuevasDirecciones.success) {
              direccionesActuales = nuevasDirecciones.data;
              establecerDireccionesGuardadas(nuevasDirecciones.data);
              console.log(
                "Direcciones actualizadas:",
                nuevasDirecciones.data.length
              );
            }
          } catch (error) {
            console.error("Error al guardar dirección:", error);
            // Continuar con el pedido aunque falle guardar la dirección
          }
        } else {
          console.log(
            "No se guardó la dirección. Existe:",
            direccionExiste,
            "| Límite alcanzado:",
            direccionesActuales.length >= 4
          );
        }

        // Agregar dirección al pedido
        datosPedido.direccionEnvio = {
          calle: datosEnvio.calle,
          zonaReparto: datosEnvio.zonaReparto,
          referencia: datosEnvio.referencia || null,
          latitud: datosEnvio.latitud,
          longitud: datosEnvio.longitud,
        };
      }

      console.log("Enviando pedido:", datosPedido);

      // Crear pedido
      const resultado = await apiService.crearPedido(datosPedido);

      if (resultado.success) {
        // Limpiar todos los datos del checkout en sessionStorage ANTES de redirigir
        sessionStorage.removeItem("compraDirecta");
        sessionStorage.removeItem("checkoutPaso");
        sessionStorage.removeItem("checkoutTipoEntrega");
        sessionStorage.removeItem("checkoutDatosEnvio");
        sessionStorage.removeItem("checkoutMetodoPago");
        sessionStorage.removeItem("checkoutNotas");
        sessionStorage.removeItem("checkoutAnticipacion");

        // Marcar que el pedido fue exitoso para mostrar mensaje en Mis Pedidos
        sessionStorage.setItem("pedidoExitoso", "true");

        // Si NO es compra directa, vaciar el carrito
        if (!modoCompraDirecta) {
          await limpiarCarrito();
        }

        // Redirigir INMEDIATAMENTE a Mis Pedidos
        navegar("/mis-pedidos", { replace: true });
      } else {
        establecerMensajeError(
          resultado.message ||
            "Error al crear el pedido. Por favor, intenta de nuevo."
        );
        establecerMostrarModalError(true);
      }
    } catch (error) {
      console.error("Error al confirmar pedido:", error);
      establecerMensajeError(
        "Error al procesar el pedido. Por favor, intenta de nuevo."
      );
      establecerMostrarModalError(true);
    } finally {
      establecerCargando(false);
    }
  };

  // Manejar cierre del modal de éxito y redirigir a Mis Pedidos
  const manejarCerrarModalExito = () => {
    establecerMostrarModalExito(false);
    navegar("/mis-pedidos", { replace: true });
  };

  // Mostrar loader mientras carga inicialmente
  if (cargandoInicial) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        <div
          className="animate-spin rounded-full h-16 w-16 border-b-2"
          style={{ borderColor: "#F4C430" }}
        ></div>
      </div>
    );
  }

  // Validar que hay productos antes de mostrar el checkout
  if (
    !modoCompraDirecta &&
    (!resumenCarrito || resumenCarrito.items.length === 0)
  ) {
    return (
      <div
        className="min-h-screen py-20"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        <div className="max-w-2xl mx-auto px-4 text-center">
          <FiPackage
            className="mx-auto mb-6"
            size={80}
            style={{ color: "#F4C430" }}
          />
          <h2 className="text-3xl font-bold text-white mb-4">
            Tu carrito está vacío
          </h2>
          <p className="text-gray-400 mb-8">
            Agrega productos a tu carrito para continuar con la compra
          </p>
          <button
            onClick={() => navegar("/catalogo")}
            className="px-8 py-3 rounded-full font-bold transition-all hover:scale-105"
            style={{
              background: "linear-gradient(to right, #F4C430, #FFD700)",
              color: "#000000",
            }}
          >
            Ver Catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen py-0 relative"
      style={{ backgroundColor: "#1A1A1A" }}
    >
      {/* Botón Volver - Solo en paso 1 */}
      {paso === 1 && (
        <button
          onClick={() => {
            // Limpiar todos los datos del checkout
            sessionStorage.removeItem("compraDirecta");
            sessionStorage.removeItem("checkoutPaso");
            sessionStorage.removeItem("checkoutTipoEntrega");
            sessionStorage.removeItem("checkoutDatosEnvio");
            sessionStorage.removeItem("checkoutMetodoPago");
            sessionStorage.removeItem("checkoutNotas");
            sessionStorage.removeItem("checkoutAnticipacion");
            navegar(-1);
          }}
          className="absolute top-6 left-6 flex items-center gap-3 px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: "#F4C430", color: "#000000" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#FFD700")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#F4C430")
          }
        >
          <span className="font-semibold text-lg">Volver</span>
        </button>
      )}

      <div className="max-w-6xl mx-auto px-4 pt-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4 text-center">
            Finalizar Compra
          </h1>

          {/* Indicador de pasos */}
          <div className="flex items-center justify-center space-x-2 mb-8">
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  paso >= 1
                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black"
                    : "bg-gray-600 text-white"
                }`}
              >
                1
              </div>
              <span className="ml-2 text-white font-medium text-sm">
                Entrega
              </span>
            </div>
            <div className="w-12 h-1 bg-gray-600"></div>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  paso >= 2
                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black"
                    : "bg-gray-600 text-white"
                }`}
              >
                2
              </div>
              <span className="ml-2 text-white font-medium text-sm">
                Detalles
              </span>
            </div>
            <div className="w-12 h-1 bg-gray-600"></div>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  paso >= 3
                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black"
                    : "bg-gray-600 text-white"
                }`}
              >
                3
              </div>
              <span className="ml-2 text-white font-medium text-sm">Pago</span>
            </div>
            <div className="w-12 h-1 bg-gray-600"></div>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  paso >= 4
                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black"
                    : "bg-gray-600 text-white"
                }`}
              >
                4
              </div>
              <span className="ml-2 text-white font-medium text-sm">
                Confirmar
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* PASO 1: Tipo de Entrega */}
            {paso === 1 && (
              <div
                className="p-6 rounded-lg border-2"
                style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
              >
                <div className="flex items-center mb-6">
                  <FiShoppingBag
                    className="mr-3"
                    size={28}
                    style={{ color: "#F4C430" }}
                  />
                  <h2 className="text-2xl font-bold text-white">
                    ¿Cómo recibirás tu pedido?
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Opción DELIVERY */}
                  <label
                    className="flex items-start p-5 rounded-lg cursor-pointer border-2 transition-all hover:scale-102"
                    style={{
                      backgroundColor:
                        tipoEntrega === "DELIVERY" ? "#1A1A1A" : "transparent",
                      borderColor:
                        tipoEntrega === "DELIVERY" ? "#F4C430" : "#444444",
                    }}
                  >
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="DELIVERY"
                      checked={tipoEntrega === "DELIVERY"}
                      onChange={(e) => {
                        establecerTipoEntrega(e.target.value);
                        establecerErrores({});
                        // Limpiar datos de envío al activar DELIVERY
                        establecerDatosEnvio({
                          calle: "",
                          zonaReparto: "",
                          referencia: "",
                          telContacto: "",
                          latitud: null,
                          longitud: null,
                        });
                        establecerCostoEnvio(null);
                      }}
                      className="mt-1 mr-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <FiTruck size={24} style={{ color: "#F4C430" }} />
                        <span className="ml-2 text-white font-bold text-lg">
                          Delivery a Domicilio
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm">
                        Recibe tu pedido en la puerta de tu casa. El costo de
                        envío se calcula según la distancia desde nuestra
                        tienda.
                      </p>
                      <p className="text-yellow-400 text-sm mt-2">
                        Envío GRATIS hasta 1km + S/ 1.50 por km adicional
                      </p>
                    </div>
                  </label>

                  {/* Opción RECOJO_TIENDA */}
                  <label
                    className="flex items-start p-5 rounded-lg cursor-pointer border-2 transition-all hover:scale-102"
                    style={{
                      backgroundColor:
                        tipoEntrega === "RECOJO_TIENDA"
                          ? "#1A1A1A"
                          : "transparent",
                      borderColor:
                        tipoEntrega === "RECOJO_TIENDA" ? "#F4C430" : "#444444",
                    }}
                  >
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="RECOJO_TIENDA"
                      checked={tipoEntrega === "RECOJO_TIENDA"}
                      onChange={(e) => {
                        establecerTipoEntrega(e.target.value);
                        establecerErrores({});
                        // Limpiar datos de envío
                        establecerDatosEnvio({
                          calle: "",
                          zonaReparto: "",
                          referencia: "",
                          latitud: null,
                          longitud: null,
                        });
                      }}
                      className="mt-1 mr-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <FiHome size={24} style={{ color: "#F4C430" }} />
                        <span className="ml-2 text-white font-bold text-lg">
                          Recojo en Tienda
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm">
                        Recoge tu pedido directamente en nuestra tienda. ¡Sin
                        costo de envío!
                      </p>
                      <p className="text-green-400 text-sm font-bold mt-2">
                        Envío GRATIS
                      </p>
                    </div>
                  </label>
                </div>

                {errores.tipoEntrega && (
                  <p className="text-red-500 text-sm mt-4 flex items-center">
                    <FiAlertCircle className="mr-1" />
                    {errores.tipoEntrega}
                  </p>
                )}

                <button
                  onClick={siguientePaso}
                  className="w-full py-4 rounded-full font-bold text-lg mt-6 transition-all hover:scale-101"
                  style={{
                    background: "linear-gradient(to right, #F4C430, #FFD700)",
                    color: "#000000",
                  }}
                >
                  Continuar
                </button>
              </div>
            )}

            {/* PASO 2: Dirección (DELIVERY) o Info Adicional (RECOJO) */}
            {paso === 2 && (
              <div
                className="p-4 rounded-lg border-2"
                style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
              >
                {tipoEntrega === "DELIVERY" ? (
                  <>
                    <div className="flex items-center mb-3">
                      <FiMapPin
                        className="mr-2"
                        size={28}
                        style={{ color: "#F4C430" }}
                      />
                      <h2 className="text-2xl font-bold text-white">
                        Dirección de Envío
                      </h2>
                    </div>

                    {/* Botones de ubicación */}
                    <div className="mb-3 grid grid-cols-3 gap-4">
                      <button
                        onClick={obtenerUbicacionActual}
                        disabled={calculandoDistancia}
                        className="py-3 px-2 rounded-lg font-bold flex flex-col items-center justify-center space-y-1 transition-all"
                        style={{
                          background: calculandoDistancia
                            ? "#555555"
                            : "linear-gradient(to right, #F4C430, #FFD700)",
                          color: "#000000",
                        }}
                      >
                        <FiNavigation size={20} />
                        <span className="text-2xs text-center">
                          {calculandoDistancia
                            ? "Obteniendo..."
                            : "Usar mi ubicación"}
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          // Verificar límite de direcciones
                          if (direccionesGuardadas.length >= 4) {
                            establecerMensajeError(
                              "Has alcanzado el límite de 4 direcciones. Por favor, usa una de tus direcciones registradas o elimina una para agregar una nueva."
                            );
                            establecerMostrarModalError(true);
                            return;
                          }
                          establecerMostrarModalMapa(true);
                        }}
                        className="py-3 px-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold flex flex-col items-center justify-center space-y-1 transition-all"
                      >
                        <FiMapPin size={20} />
                        <span className="text-2xs text-center">
                          Seleccionar en mapa
                        </span>
                      </button>

                      <button
                        onClick={() => establecerMostrarModalDirecciones(true)}
                        className="py-3 px-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold flex flex-col items-center justify-center space-y-1 transition-all"
                      >
                        <FiHome size={20} />
                        <span className="text-2xs text-center">
                          Usar mis direcciones
                        </span>
                      </button>
                    </div>

                    {/* Toggle de dirección predeterminada */}
                    <div className="mb-2">
                      <label
                        className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all"
                        style={{
                          backgroundColor: usarDireccionPredeterminada
                            ? "#2A2A2A"
                            : "#1A1A1A",
                          border: usarDireccionPredeterminada
                            ? "2px solid #F4C430"
                            : "2px solid #444444",
                          opacity: direccionesGuardadas.length === 0 ? 0.5 : 1,
                          cursor:
                            direccionesGuardadas.length === 0
                              ? "not-allowed"
                              : "pointer",
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <FiHome size={20} style={{ color: "#F4C430" }} />
                          <div>
                            <p className="text-white font-semibold">
                              Usar dirección predeterminada
                            </p>
                            <p className="text-gray-400 text-xs">
                              {direccionesGuardadas.length === 0
                                ? "No tienes direcciones guardadas"
                                : "Autocompletar con tu dirección principal"}
                            </p>
                          </div>
                        </div>
                        <div
                          onClick={(e) => {
                            if (direccionesGuardadas.length > 0) {
                              e.preventDefault();
                              const nuevoValor = !usarDireccionPredeterminada;
                              establecerUsarDireccionPredeterminada(nuevoValor);
                              if (nuevoValor) {
                                const dirPredeterminada =
                                  direccionesGuardadas.find(
                                    (d) => d.esPredeterminada
                                  );
                                if (dirPredeterminada) {
                                  usarDireccionGuardada(dirPredeterminada);
                                  calcularCostoEnvio(
                                    dirPredeterminada.latitud,
                                    dirPredeterminada.longitud
                                  );
                                }
                              }
                            }
                          }}
                          className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                          style={{
                            backgroundColor:
                              usarDireccionPredeterminada &&
                              direccionesGuardadas.length > 0
                                ? "#F4C430"
                                : "#555555",
                          }}
                        >
                          <span
                            className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                            style={{
                              transform:
                                usarDireccionPredeterminada &&
                                direccionesGuardadas.length > 0
                                  ? "translateX(24px)"
                                  : "translateX(4px)",
                            }}
                          />
                        </div>
                      </label>
                    </div>

                    {errores.ubicacion && (
                      <p className="text-red-500 text-sm mb-4 flex items-center">
                        <FiAlertCircle className="mr-1" />
                        {errores.ubicacion}
                      </p>
                    )}

                    {/* Campo: Dirección */}
                    <div className="mb-4">
                      <label className="block text-white font-medium mb-2">
                        Dirección completa *
                      </label>
                      <input
                        type="text"
                        value={datosEnvio.calle}
                        onChange={(e) =>
                          establecerDatosEnvio({
                            ...datosEnvio,
                            calle: e.target.value,
                          })
                        }
                        placeholder="Av. Principal 123, Dpto 401"
                        className="w-full p-3 rounded-lg text-white border-2 focus:outline-none focus:border-yellow-500"
                        style={{
                          backgroundColor: "#1A1A1A",
                          borderColor: errores.calle ? "#ef4444" : "#444444",
                        }}
                      />
                      {errores.calle && (
                        <p className="text-red-500 text-sm mt-1">
                          {errores.calle}
                        </p>
                      )}
                    </div>

                    {/* Campo: Zona */}
                    <div className="mb-4">
                      <label className="block text-white font-medium mb-2">
                        Zona de Reparto *
                      </label>
                      <input
                        type="text"
                        value={datosEnvio.zonaReparto}
                        onChange={(e) =>
                          establecerDatosEnvio({
                            ...datosEnvio,
                            zonaReparto: e.target.value,
                          })
                        }
                        placeholder="Distrito, Urbanización"
                        className="w-full p-3 rounded-lg text-white border-2 focus:outline-none focus:border-yellow-500"
                        style={{
                          backgroundColor: "#1A1A1A",
                          borderColor: errores.zonaReparto
                            ? "#ef4444"
                            : "#444444",
                        }}
                      />
                      {errores.zonaReparto && (
                        <p className="text-red-500 text-sm mt-1">
                          {errores.zonaReparto}
                        </p>
                      )}
                    </div>

                    {/* Campo: Referencia */}
                    <div className="mb-6">
                      <label className="block text-white font-medium mb-2">
                        Referencia *
                      </label>
                      <input
                        type="text"
                        value={datosEnvio.referencia}
                        onChange={(e) =>
                          establecerDatosEnvio({
                            ...datosEnvio,
                            referencia: e.target.value,
                          })
                        }
                        placeholder="Frente al parque, edificio blanco"
                        className={`w-full p-3 rounded-lg text-white border-2 focus:outline-none ${
                          errores.referencia
                            ? "border-red-500"
                            : "focus:border-yellow-500"
                        }`}
                        style={{
                          backgroundColor: "#1A1A1A",
                          borderColor: errores.referencia
                            ? "#ef4444"
                            : "#444444",
                        }}
                      />
                      {errores.referencia && (
                        <p className="text-red-500 text-sm mt-1">
                          {errores.referencia}
                        </p>
                      )}
                    </div>

                    {/* Campo: Teléfono */}
                    <div className="mb-6">
                      <label className="block text-white font-medium mb-2">
                        Teléfono *
                      </label>
                      <input
                        type="tel"
                        value={datosEnvio.telContacto}
                        onChange={(e) => {
                          const valor = e.target.value.replace(/\D/g, "");
                          if (valor.length <= 9) {
                            establecerDatosEnvio({
                              ...datosEnvio,
                              telContacto: valor,
                            });
                          }
                        }}
                        placeholder="987654321"
                        maxLength="9"
                        className={`w-full p-3 rounded-lg text-white border-2 focus:outline-none ${
                          errores.telContacto
                            ? "border-red-500"
                            : "focus:border-yellow-500"
                        }`}
                        style={{
                          backgroundColor: "#1A1A1A",
                          borderColor: errores.telContacto
                            ? "#ef4444"
                            : "#444444",
                        }}
                      />
                      {errores.telContacto && (
                        <p className="text-red-500 text-sm mt-1">
                          {errores.telContacto}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center mb-6">
                      <FiHome
                        className="mr-3"
                        size={28}
                        style={{ color: "#F4C430" }}
                      />
                      <h2 className="text-2xl font-bold text-white">
                        Información de Recojo
                      </h2>
                    </div>

                    <div
                      className="p-5 rounded-lg mb-6"
                      style={{ backgroundColor: "#1A1A1A" }}
                    >
                      <h3 className="text-white font-bold mb-2">
                        Dirección de nuestra tienda:
                      </h3>
                      <p className="text-gray-300">Av. Balta 123, Chiclayo</p>
                      <p className="text-gray-300">Lambayeque, Perú</p>
                      <p className="text-gray-300 mt-2">Horario de atención:</p>
                      <p className="text-gray-300">
                        Lunes a Sábado: 9:00 AM - 8:00 PM
                      </p>
                      <p className="text-gray-300">
                        Domingos: 10:00 AM - 6:00 PM
                      </p>
                    </div>

                    <div
                      className="p-4 rounded-lg border-l-4"
                      style={{
                        backgroundColor: "#1A1A1A",
                        borderColor: "#F4C430",
                      }}
                    >
                      <p className="text-yellow-400 font-bold mb-1">
                        ¡Sin costo de envío!
                      </p>
                      <p className="text-gray-300 text-sm">
                        Tu pedido estará listo para recoger en aproximadamente 2
                        horas.
                      </p>
                    </div>
                  </>
                )}

                <div className="flex gap-4 mt-6">
                  <button
                    onClick={retrocederPaso}
                    className="flex-1 py-4 rounded-full font-bold border-2 transition-all"
                    style={{
                      borderColor: "#F4C430",
                      color: "#F4C430",
                      backgroundColor: "transparent",
                    }}
                  >
                    Volver
                  </button>
                  <button
                    onClick={siguientePaso}
                    className="flex-1 py-4 rounded-full font-bold transition-all"
                    style={{
                      background: "linear-gradient(to right, #F4C430, #FFD700)",
                      color: "#000000",
                    }}
                  >
                    Continuar
                  </button>
                </div>
              </div>
            )}

            {/* PASO 3: Método de Pago */}
            {paso === 3 && (
              <div
                className="p-6 rounded-lg border-2"
                style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
              >
                <div className="flex items-center mb-6">
                  <FiCreditCard
                    className="mr-3"
                    size={28}
                    style={{ color: "#F4C430" }}
                  />
                  <h2 className="text-2xl font-bold text-white">
                    Método de Pago
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  {/* Tarjeta */}
                  <div
                    onClick={() => {
                      establecerMetodoPago("TARJETA");
                      establecerErrores({});
                    }}
                    className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl cursor-pointer border-2 transition-all"
                    style={{
                      backgroundColor:
                        metodoPago === "TARJETA" ? "#1A1A1A" : "transparent",
                      borderColor:
                        metodoPago === "TARJETA" ? "#F4C430" : "#444444",
                    }}
                  >
                    <div className="text-center">
                      <p className="text-white font-medium text-lg">Tarjeta</p>
                      <p className="text-gray-400 text-xs">Débito/Crédito</p>
                    </div>
                  </div>

                  {/* Yape */}
                  <div
                    onClick={() => {
                      establecerMetodoPago("YAPE");
                      establecerErrores({});
                    }}
                    className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl cursor-pointer border-2 transition-all"
                    style={{
                      backgroundColor:
                        metodoPago === "YAPE" ? "#1A1A1A" : "transparent",
                      borderColor:
                        metodoPago === "YAPE" ? "#F4C430" : "#444444",
                    }}
                  >
                    <div className="text-center">
                      <p className="text-white font-medium text-lg">Yape</p>
                      <p className="text-gray-400 text-xs">Pago con QR</p>
                    </div>
                  </div>

                  {/* Plin */}
                  <div
                    onClick={() => {
                      establecerMetodoPago("PLIN");
                      establecerErrores({});
                    }}
                    className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl cursor-pointer border-2 transition-all"
                    style={{
                      backgroundColor:
                        metodoPago === "PLIN" ? "#1A1A1A" : "transparent",
                      borderColor:
                        metodoPago === "PLIN" ? "#F4C430" : "#444444",
                    }}
                  >
                    <div className="text-center">
                      <p className="text-white font-medium text-lg">Plin</p>
                      <p className="text-gray-400 text-xs">Pago con QR</p>
                    </div>
                  </div>

                  {/* Efectivo */}
                  <div
                    onClick={() => {
                      establecerMetodoPago("EFECTIVO");
                      establecerErrores({});
                    }}
                    className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl cursor-pointer border-2 transition-all"
                    style={{
                      backgroundColor:
                        metodoPago === "EFECTIVO" ? "#1A1A1A" : "transparent",
                      borderColor:
                        metodoPago === "EFECTIVO" ? "#F4C430" : "#444444",
                    }}
                  >
                    <div className="text-center">
                      <p className="text-white font-medium text-lg">Efectivo</p>
                      <p className="text-gray-400 text-xs">
                        {tipoEntrega === "DELIVERY"
                          ? "Contra entrega"
                          : "En tienda"}
                      </p>
                    </div>
                  </div>
                </div>

                {errores.metodoPago && (
                  <p className="text-red-500 text-sm mt-4 flex items-center">
                    <FiAlertCircle className="mr-1" />
                    {errores.metodoPago}
                  </p>
                )}

                <div className="flex gap-4 mt-6">
                  <button
                    onClick={retrocederPaso}
                    className="flex-1 py-4 rounded-full font-bold border-2 transition-all"
                    style={{
                      borderColor: "#F4C430",
                      color: "#F4C430",
                      backgroundColor: "transparent",
                    }}
                  >
                    Volver
                  </button>
                  <button
                    onClick={siguientePaso}
                    className="flex-1 py-4 rounded-full font-bold transition-all"
                    style={{
                      background: "linear-gradient(to right, #F4C430, #FFD700)",
                      color: "#000000",
                    }}
                  >
                    Continuar
                  </button>
                </div>
              </div>
            )}

            {/* PASO 4: Confirmación */}
            {paso === 4 && (
              <>
                {/* Resumen de entrega */}
                <div
                  className="p-6 rounded-lg border-2"
                  style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      {tipoEntrega === "DELIVERY" ? (
                        <FiTruck
                          className="mr-2"
                          style={{ color: "#F4C430" }}
                        />
                      ) : (
                        <FiHome className="mr-2" style={{ color: "#F4C430" }} />
                      )}
                      {tipoEntrega === "DELIVERY"
                        ? "Delivery a Domicilio"
                        : "Recojo en Tienda"}
                    </h3>
                  </div>

                  {tipoEntrega === "DELIVERY" ? (
                    <div className="text-gray-300 space-y-1">
                      <p className="font-medium text-white">
                        {datosEnvio.calle}
                      </p>
                      <p>{datosEnvio.zonaReparto}</p>
                      {datosEnvio.referencia && (
                        <p className="text-sm">Ref: {datosEnvio.referencia}</p>
                      )}
                      <div
                        className="flex items-center mt-3 pt-3"
                        style={{ borderTop: "1px solid #444444" }}
                      >
                        <FiTruck
                          className="mr-2"
                          style={{ color: "#F4C430" }}
                        />
                        <span className="text-gray-300">
                          Se calculara segun el metodo de envio seleccionado
                          (Recojo o Delivery)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-300">
                      <p className="font-medium">Av. Balta 123, Chiclayo</p>
                      <p className="text-sm mt-1">
                        Horario: Lunes a Domingo 9:00 AM - 8:00 PM
                      </p>
                    </div>
                  )}
                </div>

                {/* Notas especiales */}
                <div
                  className="p-4 rounded-lg border-2"
                  style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
                >
                  <h3 className="text-lg font-bold text-white mb-3">
                    Notas Especiales (opcional)
                  </h3>
                  <textarea
                    value={notasEspeciales}
                    onChange={(e) => establecerNotasEspeciales(e.target.value)}
                    placeholder="Indicaciones especiales sobre tu pedido..."
                    rows="2"
                    className="w-full p-3 rounded-lg text-white border-2 focus:outline-none focus:border-yellow-500"
                    style={{
                      backgroundColor: "#1A1A1A",
                      borderColor: "#444444",
                    }}
                  />
                </div>

                {/* Botones */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={retrocederPaso}
                    className="flex-1 py-4 rounded-full font-bold border-2 transition-all"
                    style={{
                      borderColor: "#F4C430",
                      color: "#F4C430",
                      backgroundColor: "transparent",
                    }}
                  >
                    Volver
                  </button>
                  <button
                    onClick={() => establecerMostrarModalConfirmacion(true)}
                    disabled={cargando}
                    className="flex-1 py-4 rounded-full font-bold transition-all"
                    style={{
                      background: cargando
                        ? "#555555"
                        : "linear-gradient(to right, #F4C430, #FFD700)",
                      color: "#000000",
                    }}
                  >
                    {cargando ? "Procesando..." : "Confirmar Pedido"}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Resumen del pedido - Sidebar */}
          <div className="lg:col-span-1">
            <div
              className="p-6 rounded-lg border-2"
              style={{ backgroundColor: "#2F2F2F", borderColor: "#444444" }}
            >
              <h3 className="text-xl font-bold text-white mb-4">
                Resumen del Pedido
              </h3>

              {/* Productos */}
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {(() => {
                  console.log(
                    "Renderizando productos - Modo:",
                    modoCompraDirecta ? "COMPRA DIRECTA" : "CARRITO"
                  );
                  console.log("productoDirecto:", productoDirecto);
                  console.log("resumenCarrito:", resumenCarrito);
                  return null;
                })()}
                {modoCompraDirecta && productoDirecto ? (
                  // Mostrar solo el producto de compra directa
                  <div
                    className="flex items-center space-x-3 p-3 rounded-lg"
                    style={{ backgroundColor: "#1A1A1A" }}
                  >
                    <img
                      src={
                        productoDirecto.producto.imagenUrl ||
                        "/productos/default.jpg"
                      }
                      alt={productoDirecto.producto.nombre}
                      className="w-16 h-16 object-cover rounded"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/64x64?text=Sin+imagen";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">
                        {productoDirecto.producto.nombre}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {productoDirecto.inventario.tamano} -{" "}
                        {productoDirecto.inventario.forma} - x
                        {productoDirecto.cantidad}
                      </p>
                      <p
                        className="font-bold text-sm"
                        style={{ color: "#F4C430" }}
                      >
                        S/ {productoDirecto.precioTotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ) : resumenCarrito && resumenCarrito.items ? (
                  // Mostrar productos del carrito
                  resumenCarrito.items.map((item) => (
                    <div
                      key={item.inventario.id}
                      className="flex items-center space-x-3 p-3 rounded-lg"
                      style={{ backgroundColor: "#1A1A1A" }}
                    >
                      <img
                        src={
                          item.inventario.producto?.imagenPrincipal ||
                          "/productos/default.jpg"
                        }
                        alt={item.inventario.producto?.nombre}
                        className="w-16 h-16 object-cover rounded"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/64x64?text=Sin+imagen";
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">
                          {item.inventario.producto?.nombre}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {item.inventario.nombreOpcion &&
                          item.inventario.valorOpcion
                            ? `${item.inventario.nombreOpcion}: ${item.inventario.valorOpcion}`
                            : "N/A"}{" "}
                          - x{item.cantidad}
                        </p>
                        <p
                          className="font-bold text-sm"
                          style={{ color: "#F4C430" }}
                        >
                          S/ {item.subtotal?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : null}
              </div>

              {/* Desglose */}
              <div
                className="space-y-2 pt-4"
                style={{ borderTop: "1px solid #444444" }}
              >
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal:</span>
                  <span>
                    S/{" "}
                    {modoCompraDirecta && productoDirecto
                      ? productoDirecto.precioTotal.toFixed(2)
                      : resumenCarrito?.subtotal?.toFixed(2) || "0.00"}
                  </span>
                </div>
                {!modoCompraDirecta &&
                  resumenCarrito &&
                  resumenCarrito.descuento > 0 && (
                    <div className="flex justify-between text-green-500">
                      <span>Descuento:</span>
                      <span>- S/ {resumenCarrito.descuento?.toFixed(2)}</span>
                    </div>
                  )}
                <div className="flex justify-between text-gray-300">
                  <span>Envío:</span>
                  <span>
                    {tipoEntrega === "DELIVERY"
                      ? costoEnvio !== null
                        ? `S/ ${costoEnvio.toFixed(2)}`
                        : "Pendiente"
                      : "S/ 0.00"}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div
                className="flex justify-between items-center pt-4 mt-4"
                style={{ borderTop: "2px solid #F4C430" }}
              >
                <span className="text-xl font-bold text-white">Total:</span>
                <span
                  className="text-2xl font-bold"
                  style={{ color: "#F4C430" }}
                >
                  S/{" "}
                  {(
                    (modoCompraDirecta && productoDirecto
                      ? productoDirecto.precioTotal
                      : resumenCarrito?.subtotal || 0) +
                    (tipoEntrega === "DELIVERY" && costoEnvio !== null
                      ? costoEnvio
                      : 0)
                  ).toFixed(2)}
                </span>
              </div>
              {tipoEntrega === "DELIVERY" && costoEnvio === null && (
                <p className="text-yellow-400 text-sm mt-2 text-center">
                  Selecciona tu ubicación para calcular el envío
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modales */}
      {mostrarModalConfirmacion && (
        <ConfirmModal
          title="¿Confirmar Pedido?"
          message="¿Estás seguro de que deseas confirmar este pedido? Una vez confirmado, se procesará tu compra."
          confirmText="Sí, confirmar"
          cancelText="No, cancelar"
          confirmColor="orange"
          onConfirm={() => {
            establecerMostrarModalConfirmacion(false);
            confirmarPedido();
          }}
          onCancel={() => establecerMostrarModalConfirmacion(false)}
        />
      )}

      {mostrarModalExito && (
        <ModalExito
          mensaje="¡Pedido confirmado exitosamente! Tu pedido ha sido registrado y está siendo procesado."
          alCerrar={manejarCerrarModalExito}
          mostrar={mostrarModalExito}
        />
      )}

      {mostrarModalError && (
        <ModalError
          message={mensajeError}
          onClose={() => establecerMostrarModalError(false)}
        />
      )}

      {mostrarModalMapa && (
        <ModalMapa
          estaAbierto={mostrarModalMapa}
          alCerrar={() => establecerMostrarModalMapa(false)}
          alSeleccionarUbicacion={manejarSeleccionMapa}
        />
      )}

      {/* Modal de Direcciones Guardadas */}
      {mostrarModalDirecciones && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          style={{ overflow: "hidden" }}
        >
          <div
            className="rounded-2xl p-4 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: "#2F2F2F" }}
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">
                Mis Direcciones Guardadas
              </h2>
            </div>

            <div className="space-y-3 mb-6">
              {direccionesGuardadas.length === 0 ? (
                <div className="text-center py-8">
                  <FiAlertCircle
                    className="mx-auto mb-4"
                    size={48}
                    style={{ color: "#F4C430" }}
                  />
                  <p className="text-white font-semibold mb-2">
                    No tienes direcciones registradas
                  </p>
                  <p className="text-gray-400 text-sm">
                    Guarda tus direcciones en "Mis Direcciones" para usarlas
                    aquí
                  </p>
                </div>
              ) : (
                direccionesGuardadas
                  .sort((a, b) => b.id - a.id)
                  .map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => establecerDireccionSeleccionada(dir.id)}
                      className="w-full p-4 rounded-lg text-left transition-all relative overflow-hidden"
                      style={{
                        backgroundColor: "#1A1A1A",
                        border:
                          direccionSeleccionada === dir.id
                            ? "2px solid transparent"
                            : "2px solid #444444",
                        backgroundImage:
                          direccionSeleccionada === dir.id
                            ? "linear-gradient(#1A1A1A, #1A1A1A), linear-gradient(to right, #F4C430, #FFD700)"
                            : "none",
                        backgroundOrigin: "border-box",
                        backgroundClip:
                          direccionSeleccionada === dir.id
                            ? "padding-box, border-box"
                            : "padding-box",
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-white font-semibold">
                            {dir.calle}
                          </p>
                          {dir.zonaReparto && (
                            <p className="text-gray-400 text-sm mt-1">
                              {dir.zonaReparto}
                            </p>
                          )}
                          {dir.referencia && (
                            <p className="text-gray-500 text-sm">
                              {dir.referencia}
                            </p>
                          )}
                        </div>
                        {dir.esPredeterminada && (
                          <span
                            className="px-3 py-1 rounded-full text-xs font-bold ml-2"
                            style={{
                              backgroundColor: "#F4C430",
                              color: "#1A1A1A",
                            }}
                          >
                            Predeterminada
                          </span>
                        )}
                      </div>
                    </button>
                  ))
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  establecerMostrarModalDirecciones(false);
                  establecerDireccionSeleccionada(null);
                }}
                className="flex-1 py-3 px-6 rounded-lg font-semibold transition-all bg-gray-700 hover:bg-gray-600 text-white"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (direccionSeleccionada) {
                    const direccion = direccionesGuardadas.find(
                      (d) => d.id === direccionSeleccionada
                    );
                    if (direccion) {
                      usarDireccionGuardada(direccion);
                      calcularCostoEnvio(direccion.latitud, direccion.longitud);
                    }
                  }
                  establecerMostrarModalDirecciones(false);
                }}
                disabled={!direccionSeleccionada}
                className="flex-1 py-3 px-6 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: direccionSeleccionada
                    ? "linear-gradient(to right, #F4C430, #FFD700)"
                    : "#555555",
                  color: "#1A1A1A",
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
