import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import {
  FiMapPin,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiStar,
  FiArrowLeft,
  FiMap,
} from "react-icons/fi";
import apiService from "../services/apiService";
import Modal_Error from "../components/Modal_Error";
import Modal_Exito from "../components/Modal_Exito";
import Modal_Confirmacion from "../components/Modal_Confirmacion";
import Modal_Mapa from "../components/Modal_Mapa";

const Mis_Direcciones = () => {
  const navegar = useNavigate();
  const [direcciones, establecerDirecciones] = useState([]);
  const [cargando, establecerCargando] = useState(true);
  const [mostrarModal, establecerMostrarModal] = useState(false);
  const [mostrarModalMapa, establecerMostrarModalMapa] = useState(false);
  const [direccionEditar, establecerDireccionEditar] = useState(null);
  const [mostrarModalError, establecerMostrarModalError] = useState(false);
  const [mensajeError, establecerMensajeError] = useState("");
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);
  const [mensajeExito, establecerMensajeExito] = useState("");
  const [mostrarModalConfirmacion, establecerMostrarModalConfirmacion] =
    useState(false);
  const [direccionEliminar, establecerDireccionEliminar] = useState(null);

  const [formData, establecerFormData] = useState({
    calle: "",
    zonaReparto: "",
    referencia: "",
    telContacto: "",
    latitud: null,
    longitud: null,
    esPredeterminada: false,
  });

  const [errores, establecerErrores] = useState({
    calle: "",
    zonaReparto: "",
    referencia: "",
    telContacto: "",
  });

  useEffect(() => {
    const usuario = apiService.obtenerUsuarioActual();
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }
    cargarDirecciones();
  }, []);

  // Bloquear scroll cuando los modales están abiertos
  useEffect(() => {
    if (mostrarModal || mostrarModalMapa || mostrarModalConfirmacion) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mostrarModal, mostrarModalMapa, mostrarModalConfirmacion]);

  const cargarDirecciones = async () => {
    try {
      establecerCargando(true);
      const response = await apiService.obtenerMisDirecciones();
      // Ordenar: predeterminada primero, luego por ID descendente
      const direccionesOrdenadas = response.data.sort((a, b) => {
        // Si una es predeterminada y la otra no, la predeterminada va primero
        if (a.esPredeterminada && !b.esPredeterminada) return -1;
        if (!a.esPredeterminada && b.esPredeterminada) return 1;
        // Si ambas tienen el mismo estado de predeterminada, ordenar por ID descendente
        return b.id - a.id;
      });
      establecerDirecciones(direccionesOrdenadas);
    } catch (error) {
      console.error("Error al cargar direcciones:", error);
      establecerMensajeError("Error al cargar las direcciones");
      establecerMostrarModalError(true);
    } finally {
      establecerCargando(false);
    }
  };

  const abrirModalNuevo = () => {
    // Validar límite de 4 direcciones
    if (direcciones.length >= 4) {
      establecerMensajeError(
        "Has alcanzado el límite máximo de 4 direcciones guardadas. Elimina una para agregar una nueva."
      );
      establecerMostrarModalError(true);
      return;
    }

    establecerDireccionEditar(null);
    establecerFormData({
      calle: "",
      zonaReparto: "",
      referencia: "",
      telContacto: "",
      latitud: null,
      longitud: null,
      esPredeterminada: false,
    });
    establecerErrores({
      calle: "",
      zonaReparto: "",
      referencia: "",
      telContacto: "",
    });
    establecerMostrarModal(true);
  };

  const abrirModalEditar = (direccion) => {
    establecerDireccionEditar(direccion);
    establecerFormData({
      calle: direccion.calle || "",
      zonaReparto: direccion.zonaReparto || "",
      referencia: direccion.referencia || "",
      telContacto: direccion.telContacto || "",
      latitud: direccion.latitud,
      longitud: direccion.longitud,
      esPredeterminada: direccion.esPredeterminada,
    });
    establecerErrores({
      calle: "",
      zonaReparto: "",
      referencia: "",
      telContacto: "",
    });
    establecerMostrarModal(true);
  };

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    establecerFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });

    // Limpiar error del campo al escribir
    if (errores[name]) {
      establecerErrores({
        ...errores,
        [name]: "",
      });
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {
      calle: "",
      zonaReparto: "",
      referencia: "",
      telContacto: "",
    };

    // Validar calle (obligatorio)
    if (!formData.calle.trim()) {
      nuevosErrores.calle = "La dirección completa es obligatoria";
    } else if (formData.calle.trim().length < 10) {
      nuevosErrores.calle = "La dirección debe tener al menos 10 caracteres";
    }

    // Validar zona de reparto (obligatorio)
    if (!formData.zonaReparto.trim()) {
      nuevosErrores.zonaReparto = "La zona de reparto es obligatoria";
    }

    // Validar referencia (obligatorio)
    if (!formData.referencia.trim()) {
      nuevosErrores.referencia = "La referencia es obligatoria";
    }

    // Validar teléfono de contacto (obligatorio)
    if (!formData.telContacto.trim()) {
      nuevosErrores.telContacto = "El teléfono de contacto es obligatorio";
    } else if (!/^9\d{8}$/.test(formData.telContacto)) {
      nuevosErrores.telContacto =
        "El teléfono debe tener 9 dígitos y comenzar con 9";
    }

    establecerErrores(nuevosErrores);

    // Retornar true si no hay errores
    return !Object.values(nuevosErrores).some((error) => error !== "");
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    // Validar formulario
    if (!validarFormulario()) {
      return;
    }

    try {
      const usuario = apiService.obtenerUsuarioActual();

      // Si es la primera dirección y no hay otras, marcarla como predeterminada automáticamente
      const datosParaEnviar = { ...formData };
      if (!direccionEditar && direcciones.length === 0) {
        datosParaEnviar.esPredeterminada = true;
      }

      if (direccionEditar) {
        await apiService.actualizarDireccion(
          direccionEditar.id,
          datosParaEnviar
        );
        establecerMensajeExito("Dirección actualizada exitosamente");
      } else {
        await apiService.crearDireccion(usuario.id, datosParaEnviar);
        establecerMensajeExito("Dirección creada exitosamente");
      }

      establecerMostrarModalExito(true);
      establecerMostrarModal(false);
      establecerErrores({
        calle: "",
        zonaReparto: "",
        referencia: "",
        telContacto: "",
      });
      cargarDirecciones();
    } catch (error) {
      console.error("Error al guardar dirección:", error);
      establecerMensajeError(
        error.response?.data?.mensaje || "Error al guardar la dirección"
      );
      establecerMostrarModalError(true);
    }
  };

  const confirmarEliminacion = (direccion) => {
    establecerDireccionEliminar(direccion);
    establecerMostrarModalConfirmacion(true);
  };

  const eliminarDireccion = async () => {
    try {
      await apiService.eliminarDireccion(direccionEliminar.id);
      establecerMensajeExito("Dirección eliminada exitosamente");
      establecerMostrarModalExito(true);
      cargarDirecciones();
    } catch (error) {
      console.error("Error al eliminar dirección:", error);

      // Extraer mensaje de error del backend
      const mensajeError =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Error al eliminar la dirección. Puede estar asociada a pedidos existentes.";

      establecerMensajeError(mensajeError);
      establecerMostrarModalError(true);
    } finally {
      establecerMostrarModalConfirmacion(false);
      establecerDireccionEliminar(null);
    }
  };

  const establecerComoPredeterminada = async (id) => {
    try {
      await apiService.establecerDireccionPredeterminada(id);
      establecerMensajeExito("Dirección predeterminada actualizada");
      establecerMostrarModalExito(true);
      cargarDirecciones();
    } catch (error) {
      console.error("Error:", error);
      establecerMensajeError("Error al actualizar dirección predeterminada");
      establecerMostrarModalError(true);
    }
  };

  const obtenerUbicacionActual = () => {
    if (!navigator.geolocation) {
      establecerMensajeError("Tu navegador no soporta geolocalización");
      establecerMostrarModalError(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Usar Google Maps Geocoding API para obtener la dirección
        try {
          const geocoder = new window.google.maps.Geocoder();
          const latlng = { lat: latitude, lng: longitude };

          geocoder.geocode({ location: latlng }, (results, status) => {
            if (status === "OK" && results[0]) {
              const addressComponents = results[0].address_components;
              const calle = results[0].formatted_address;

              establecerFormData({
                ...formData,
                calle,
                latitud: latitude,
                longitud: longitude,
              });

              // Limpiar error de calle si existía
              if (errores.calle) {
                establecerErrores({
                  ...errores,
                  calle: "",
                });
              }
            }
          });
        } catch (error) {
          console.error("Error al obtener dirección:", error);
          establecerFormData({
            ...formData,
            latitud: latitude,
            longitud: longitude,
          });
        }
      },
      (error) => {
        establecerMensajeError("No se pudo obtener tu ubicación");
        establecerMostrarModalError(true);
      }
    );
  };

  const manejarSeleccionMapa = (datos) => {
    establecerFormData({
      ...formData,
      calle: datos.direccion,
      latitud: datos.latitud,
      longitud: datos.longitud,
    });

    // Limpiar error de calle si existía
    if (errores.calle) {
      establecerErrores({
        ...errores,
        calle: "",
      });
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navegar(-1)}
              className="bg-white/90 hover:bg-white p-3 rounded-full transition-all duration-200 shadow-lg"
            >
              <FiArrowLeft className="text-xl text-gray-700" />
            </button>
            <h1 className="text-4xl font-bold text-white">
              Mis <span style={{ color: "#F4C430" }}>Direcciones</span>
            </h1>
          </div>

          <button
            onClick={abrirModalNuevo}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            style={{
              backgroundColor: "#F4C430",
              color: "#1A1A1A",
            }}
          >
            <FiPlus />
            Nueva Dirección
          </button>
        </div>

        {/* Lista de direcciones */}
        {cargando ? (
          <div className="text-center py-20">
            <div
              className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"
              style={{ color: "#F4C430" }}
            ></div>
          </div>
        ) : direcciones.length === 0 ? (
          <div
            className="rounded-2xl p-12 text-center"
            style={{ backgroundColor: "#2F2F2F" }}
          >
            <FiMapPin
              className="mx-auto mb-4"
              style={{ fontSize: "4rem", color: "#F4C430" }}
            />
            <h3 className="text-2xl font-bold text-white mb-2">
              No tienes direcciones guardadas
            </h3>
            <p className="text-gray-400 mb-6">
              Agrega tu primera dirección para facilitar tus futuros pedidos
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {direcciones.map((direccion) => (
              <div
                key={direccion.id}
                className="rounded-2xl p-6 relative"
                style={{
                  backgroundColor: "#2F2F2F",
                  border: direccion.esPredeterminada
                    ? "2px solid #F4C430"
                    : "2px solid transparent",
                }}
              >
                {direccion.esPredeterminada && (
                  <div
                    className="absolute top-4 right-4 px-3 py-1 rounded-full flex items-center gap-2 text-sm font-semibold"
                    style={{
                      backgroundColor: "#F4C430",
                      color: "#1A1A1A",
                    }}
                  >
                    <FiStar />
                    Predeterminada
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <FiMapPin style={{ color: "#F4C430" }} />
                    {direccion.calle}
                  </h3>

                  {direccion.zonaReparto && (
                    <p className="text-gray-400 mb-1">
                      <strong>Zona:</strong> {direccion.zonaReparto}
                    </p>
                  )}

                  {direccion.referencia && (
                    <p className="text-gray-400 mb-1">
                      <strong>Referencia:</strong> {direccion.referencia}
                    </p>
                  )}

                  {direccion.telContacto && (
                    <p className="text-gray-400 mb-1">
                      <strong>Teléfono:</strong> {direccion.telContacto}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  {!direccion.esPredeterminada && (
                    <button
                      onClick={() => establecerComoPredeterminada(direccion.id)}
                      className="px-2 py-1.5 rounded-lg font-semibold transition-all bg-gray-700 hover:bg-gray-600 text-white text-2xs flex items-center gap-1"
                    >
                      <FiStar size={12} />
                      <span>Predeterminada</span>
                    </button>
                  )}

                  <button
                    onClick={() => abrirModalEditar(direccion)}
                    className="px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 text-4xs"
                    style={{
                      background: "linear-gradient(to right, #F4C430, #FFD700)",
                      color: "#1A1A1A",
                    }}
                  >
                    <FiEdit2 size={20} />
                    Editar
                  </button>

                  <button
                    onClick={() => confirmarEliminacion(direccion)}
                    className="px-4 py-3 rounded-lg font-semibold transition-all bg-red-600 hover:bg-red-500 text-white flex items-center justify-center gap-1 text-4xs"
                  >
                    <FiTrash2 size={20} />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Crear/Editar Dirección */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1">
          <div
            className="rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: "#2F2F2F" }}
          >
            <h2 className="text-2xl font-bold text-white mb-3">
              {direccionEditar ? "Editar" : "Nueva"} Dirección
            </h2>

            <form onSubmit={manejarEnvio} className="space-y-4">
              {/* Botones de ubicación */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={obtenerUbicacionActual}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all text-white"
                  style={{
                    background: "linear-gradient(to right, #F4C430, #FFD700)",
                    color: "#1A1A1A",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "scale(1)";
                  }}
                >
                  <FiMapPin />
                  Usar Ubicación Actual
                </button>

                <button
                  type="button"
                  onClick={() => establecerMostrarModalMapa(true)}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all bg-gray-700 hover:bg-gray-600 text-white"
                >
                  <FiMap />
                  Seleccionar en Mapa
                </button>
              </div>

              {/* Campo Dirección Completa */}
              <div>
                <label className="block text-white font-semibold mb-2">
                  Dirección Completa *
                </label>
                <input
                  type="text"
                  name="calle"
                  value={formData.calle}
                  onChange={manejarCambio}
                  className={`w-full px-4 py-3 rounded-lg bg-gray-700 text-white border-2 outline-none transition-colors ${
                    errores.calle
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-yellow-400"
                  }`}
                  placeholder="Ej: Av. San Román s/n - Urb. Chipe - Piura"
                />
                <div className="min-h-[17px] mt-1">
                  {errores.calle && (
                    <p className="text-red-400 text-sm">{errores.calle}</p>
                  )}
                </div>
              </div>

              {/* Campo Zona de Reparto */}
              <div>
                <label className="block text-white font-semibold mb-2">
                  Zona de Reparto *
                </label>
                <input
                  type="text"
                  name="zonaReparto"
                  value={formData.zonaReparto}
                  onChange={manejarCambio}
                  className={`w-full px-4 py-3 rounded-lg bg-gray-700 text-white border-2 outline-none transition-colors ${
                    errores.zonaReparto
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-yellow-400"
                  }`}
                  placeholder="Ej: Castilla, Catacaos, Piura"
                />
                <div className="min-h-[17px] mt-1">
                  {errores.zonaReparto && (
                    <p className="text-red-400 text-sm">
                      {errores.zonaReparto}
                    </p>
                  )}
                </div>
              </div>

              {/* Campo Referencia */}
              <div>
                <label className="block text-white font-semibold mb-2">
                  Referencia *
                </label>
                <textarea
                  name="referencia"
                  value={formData.referencia}
                  onChange={manejarCambio}
                  rows={1}
                  className={`w-full px-4 py-3 rounded-lg bg-gray-700 text-white border-2 outline-none transition-colors ${
                    errores.referencia
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-yellow-400"
                  }`}
                  placeholder="Ej: frente al Colegio Ignacio Sánchez Ex 21"
                />
                <div className="min-h-[17px] mt-1">
                  {errores.referencia && (
                    <p className="text-red-400 text-sm">{errores.referencia}</p>
                  )}
                </div>
              </div>

              {/* Campo Teléfono de Contacto */}
              <div>
                <label className="block text-white font-semibold mb-2">
                  Teléfono de Contacto *
                </label>
                <input
                  type="tel"
                  name="telContacto"
                  value={formData.telContacto}
                  onChange={(e) => {
                    const valor = e.target.value.replace(/\D/g, "");
                    if (valor.length <= 9) {
                      establecerFormData({
                        ...formData,
                        telContacto: valor,
                      });
                    }
                  }}
                  maxLength={9}
                  className={`w-full px-4 py-3 rounded-lg bg-gray-700 text-white border-2 outline-none transition-colors ${
                    errores.telContacto
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-yellow-400"
                  }`}
                  placeholder="987654321"
                />
                <div className="min-h-[17px] mt-1">
                  {errores.telContacto && (
                    <p className="text-red-400 text-sm">
                      {errores.telContacto}
                    </p>
                  )}
                </div>
              </div>

              {/* Toggle Predeterminada */}
              <div className="flex items-center justify-between p-2 bg-gray-700 rounded-lg">
                <label className="text-white font-semibold">
                  Establecer como dirección predeterminada
                </label>
                <button
                  type="button"
                  onClick={() =>
                    establecerFormData({
                      ...formData,
                      esPredeterminada: !formData.esPredeterminada,
                    })
                  }
                  className="relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: formData.esPredeterminada
                      ? "#F4C430"
                      : "#4B5563",
                  }}
                >
                  <span
                    className="inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200"
                    style={{
                      transform: formData.esPredeterminada
                        ? "translateX(1.75rem)"
                        : "translateX(0.25rem)",
                    }}
                  />
                </button>
              </div>

              {/* Botones */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => establecerMostrarModal(false)}
                  className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all bg-gray-700 hover:bg-gray-600 text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all"
                  style={{
                    backgroundColor: "#F4C430",
                    color: "#1A1A1A",
                  }}
                >
                  {direccionEditar ? "Actualizar" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modales de feedback */}
      {mostrarModalError && (
        <Modal_Error
          mostrar={mostrarModalError}
          mensaje={mensajeError}
          alCerrar={() => establecerMostrarModalError(false)}
        />
      )}

      {mostrarModalExito && (
        <Modal_Exito
          mostrar={mostrarModalExito}
          mensaje={mensajeExito}
          alCerrar={() => establecerMostrarModalExito(false)}
        />
      )}

      {mostrarModalConfirmacion && (
        <Modal_Confirmacion
          title="Eliminar Dirección"
          message="¿Estás seguro de que deseas eliminar esta dirección? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          cancelText="Cancelar"
          confirmColor="red"
          onConfirm={eliminarDireccion}
          onCancel={() => {
            establecerMostrarModalConfirmacion(false);
            establecerDireccionEliminar(null);
          }}
        />
      )}

      {/* Modal de Mapa */}
      {mostrarModalMapa && (
        <Modal_Mapa
          estaAbierto={mostrarModalMapa}
          alCerrar={() => establecerMostrarModalMapa(false)}
          alSeleccionarUbicacion={manejarSeleccionMapa}
        />
      )}
    </div>
  );
};

export default Mis_Direcciones;
