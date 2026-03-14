import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiHome,
  FiLogOut,
  FiMail,
  FiCalendar,
  FiEdit3,
  FiSave,
  FiX,
} from "react-icons/fi";
import apiService from "../services/apiService";
import SuccessModal from "../components/Modal_Exito";
import ErrorModal from "../components/Modal_Error";
import ConfirmModal from "../components/Modal_Confirmacion";

const PerfilCliente = () => {
  const navegar = useNavigate();
  const [usuarioActual, establecerUsuarioActual] = useState(null);
  const [fechaAnterior, establecerFechaAnterior] = useState("");
  const [direcciones, establecerDirecciones] = useState([]);
  const [telContacto, establecerTelContacto] = useState("");
  const [datosOriginales, establecerDatosOriginales] = useState({
    nombreUsuario: "",
    fechaNacimiento: "",
  });
  const [datosFormulario, establecerDatosFormulario] = useState({
    nombreUsuario: "",
    fechaNacimiento: "",
    nuevaPassword: "",
    confirmarNuevaPassword: "",
  });
  const [modoEditar, establecerModoEditar] = useState(false);
  const [modoEditarPassword, establecerModoEditarPassword] = useState(false);
  const [mostrarNuevaPassword, establecerMostrarNuevaPassword] =
    useState(false);
  const [mostrarConfirmarPassword, establecerMostrarConfirmarPassword] =
    useState(false);
  const [erroresCampos, establecerErroresCampos] = useState({});
  const [cargando, establecerCargando] = useState(false);
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);
  const [mostrarModalError, establecerMostrarModalError] = useState(false);
  const [mensajeError, establecerMensajeError] = useState("");
  const [mostrarModalCerrarSesion, establecerMostrarModalCerrarSesion] =
    useState(false);

  // Verificar si hay cambios en el formulario
  const hayCambios = () => {
    return (
      datosFormulario.nombreUsuario !== datosOriginales.nombreUsuario ||
      datosFormulario.fechaNacimiento !== datosOriginales.fechaNacimiento
    );
  };

  useEffect(() => {
    const usuario = apiService.obtenerUsuarioActual();
    if (!usuario) {
      navegar("/iniciar-sesion");
      return;
    }

    // Cargar datos del cliente desde el backend
    // userId viene de OAuth2, id viene de login normal
    const clienteId = usuario.userId || usuario.id;
    if (clienteId) {
      cargarDatosCliente(clienteId);
    }
  }, [navegar]);

  // Actualizar teléfono cuando cambian las direcciones
  useEffect(() => {
    console.log("=== useEffect DIRECCIONES EJECUTADO ===");
    console.log("Direcciones actuales:", direcciones);

    const direccionPredeterminada = direcciones.find(
      (dir) => dir.esPredeterminada
    );

    console.log(
      "Dirección predeterminada en useEffect:",
      direccionPredeterminada
    );

    if (direccionPredeterminada?.telContacto) {
      console.log(
        "Estableciendo teléfono:",
        direccionPredeterminada.telContacto
      );
      establecerTelContacto(direccionPredeterminada.telContacto);
    } else {
      console.log("No hay teléfono, limpiando campo");
      establecerTelContacto("");
    }
  }, [direcciones]);

  const cargarDatosCliente = async (userId) => {
    console.log("=== CARGANDO DATOS CLIENTE ===");
    console.log("User ID:", userId);

    try {
      const resultado = await apiService.obtenerClientePorId(userId);
      console.log("Resultado obtenerClientePorId:", resultado);

      if (resultado.success) {
        const cliente = resultado.data;
        establecerUsuarioActual(cliente);

        const fechaNacimientoFormateada = cliente.fechaNacimiento
          ? formatearFecha(cliente.fechaNacimiento)
          : "";

        const datos = {
          nombreUsuario: cliente.nombreUsuario || "",
          fechaNacimiento: fechaNacimientoFormateada,
        };

        establecerDatosOriginales(datos);
        establecerDatosFormulario({
          ...datos,
          nuevaPassword: "",
          confirmarNuevaPassword: "",
        });

        // Cargar direcciones para obtener el teléfono de la dirección predeterminada
        console.log("Llamando a cargarDirecciones...");
        await cargarDirecciones(userId);
        console.log("cargarDirecciones completado");
      } else {
        // Usuario no existe en BD - limpiar localStorage y redirigir
        console.error("Usuario no encontrado en la base de datos");
        localStorage.clear();
        navegar("/iniciar-sesion");
      }
    } catch (error) {
      // Error 404 u otro error - limpiar sesión
      console.error("Error al cargar datos del cliente:", error);
      localStorage.clear();
      navegar("/iniciar-sesion");
      console.error("Error al cargar datos del cliente:", error);
    }
  };

  // Cargar direcciones del cliente
  const cargarDirecciones = async (clienteId) => {
    console.log("=== CARGANDO DIRECCIONES EN PERFIL ===");
    console.log("Cliente ID:", clienteId);

    try {
      const resultado = await apiService.obtenerMisDirecciones();
      console.log("Resultado de obtenerMisDirecciones:", resultado);

      if (resultado.success) {
        console.log("Direcciones obtenidas:", resultado.data);
        establecerDirecciones(resultado.data);

        // Buscar dirección predeterminada para obtener el teléfono
        const direccionPredeterminada = resultado.data.find(
          (dir) => dir.esPredeterminada
        );

        console.log(
          "Dirección predeterminada encontrada:",
          direccionPredeterminada
        );

        if (direccionPredeterminada?.telContacto) {
          console.log(
            "Teléfono de contacto:",
            direccionPredeterminada.telContacto
          );
          establecerTelContacto(direccionPredeterminada.telContacto);
        } else {
          console.log(
            "No hay teléfono de contacto en dirección predeterminada"
          );
          establecerTelContacto("");
        }
      } else {
        console.log("No se obtuvieron direcciones exitosamente");
      }
    } catch (error) {
      console.error("Error al cargar direcciones:", error);
    }
  };

  // Formatear fecha de YYYY-MM-DD a DD/MM/YYYY
  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    const partes = fecha.split("-");
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return fecha;
  };

  // Convertir DD/MM/YYYY a YYYY-MM-DD
  const convertirFechaAISO = (fecha) => {
    if (!fecha) return null;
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

  // Manejar cambio de fecha con formato DD/MM/AAAA
  const manejarCambioFecha = (e) => {
    const input = e.target;
    let valor = input.value;

    // 1. FILTRADO: Solo permitir dígitos y barras
    valor = valor.replace(/[^0-9/]/g, "");

    // 2. DETECCIÓN DE BORRADO: Si es más corto, permitir borrado libre
    if (valor.length < fechaAnterior.length) {
      establecerFechaAnterior(valor);
      establecerDatosFormulario((previo) => ({
        ...previo,
        fechaNacimiento: valor,
      }));
      if (erroresCampos.fechaNacimiento) {
        establecerErroresCampos((previo) => ({
          ...previo,
          fechaNacimiento: "",
        }));
      }
      return;
    }

    // 3. MODO CON BARRAS: cuando el usuario ya tiene "/" en el input
    if (valor.includes("/")) {
      const segmentos = valor.split("/");
      let dia = segmentos[0] || "";
      let mes = segmentos[1] || "";
      let anio = segmentos[2] || "";

      // Limitar cada segmento
      dia = dia.slice(0, 2);
      mes = mes.slice(0, 2);
      anio = anio.slice(0, 4);

      // Reconstruir manteniendo estructura
      let valorFormateado = dia;
      if (segmentos.length >= 2) {
        valorFormateado += "/" + mes;
      }
      if (segmentos.length >= 3) {
        valorFormateado += "/" + anio;
      }

      // Agregar "/" automáticamente después del mes cuando tenga 2 dígitos
      if (
        mes.length === 2 &&
        segmentos.length === 2 &&
        valor[valor.length - 1] !== "/"
      ) {
        valorFormateado += "/";
      }

      establecerFechaAnterior(valorFormateado);
      establecerDatosFormulario((previo) => ({
        ...previo,
        fechaNacimiento: valorFormateado,
      }));

      if (erroresCampos.fechaNacimiento) {
        establecerErroresCampos((previo) => ({
          ...previo,
          fechaNacimiento: "",
        }));
      }
      return;
    }

    // 4. MODO SIN BARRAS: formatear automáticamente
    let numeros = valor.replace(/\D/g, "");
    numeros = numeros.slice(0, 8); // Máximo 8 dígitos

    let valorFormateado = "";
    if (numeros.length <= 2) {
      // 1-2 dígitos: retornar tal cual
      valorFormateado = numeros;
    } else if (numeros.length <= 4) {
      // 3-4 dígitos: agregar "/" después de día
      valorFormateado = numeros.slice(0, 2) + "/" + numeros.slice(2);
    } else {
      // 5+ dígitos: formato completo
      valorFormateado =
        numeros.slice(0, 2) +
        "/" +
        numeros.slice(2, 4) +
        "/" +
        numeros.slice(4);
    }

    establecerFechaAnterior(valorFormateado);
    establecerDatosFormulario((previo) => ({
      ...previo,
      fechaNacimiento: valorFormateado,
    }));

    if (erroresCampos.fechaNacimiento) {
      establecerErroresCampos((previo) => ({
        ...previo,
        fechaNacimiento: "",
      }));
    }
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    establecerDatosFormulario((previo) => ({
      ...previo,
      [name]: value,
    }));

    if (erroresCampos[name]) {
      establecerErroresCampos((previo) => ({
        ...previo,
        [name]: "",
      }));
    }
  };

  const manejarCerrarSesion = () => {
    establecerMostrarModalCerrarSesion(true);
  };

  const confirmarCerrarSesion = () => {
    apiService.cerrarSesion();
    window.location.href = "/";
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    establecerCargando(true);

    try {
      // Determinar si estamos en modo edición de contraseña
      if (modoEditarPassword) {
        // VALIDACIÓN DE CONTRASEÑA
        const errores = {};

        const hayNuevaPassword =
          datosFormulario.nuevaPassword &&
          datosFormulario.nuevaPassword.trim() !== "";
        const hayConfirmacion =
          datosFormulario.confirmarNuevaPassword &&
          datosFormulario.confirmarNuevaPassword.trim() !== "";

        // Validar nueva contraseña
        if (!hayNuevaPassword) {
          errores.nuevaPassword = "La nueva contraseña es requerida";
        } else if (datosFormulario.nuevaPassword.length < 8) {
          errores.nuevaPassword = "Mínimo 8 caracteres";
        } else if (
          !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(
            datosFormulario.nuevaPassword
          )
        ) {
          errores.nuevaPassword =
            "Debe incluir mayúscula, minúscula, número y símbolo (@$!%*?&#)";
        }

        // Validar confirmación de contraseña
        if (!hayConfirmacion) {
          errores.confirmarNuevaPassword = "Confirma la nueva contraseña";
        } else if (
          datosFormulario.nuevaPassword !==
          datosFormulario.confirmarNuevaPassword
        ) {
          errores.confirmarNuevaPassword = "Las contraseñas no coinciden";
        }

        if (Object.keys(errores).length > 0) {
          establecerErroresCampos(errores);
          establecerCargando(false);
          return;
        }

        // Solo enviar contraseñas
        const datosActualizar = {
          nuevaPassword: datosFormulario.nuevaPassword,
          confirmarNuevaPassword: datosFormulario.confirmarNuevaPassword,
        };

        const respuesta = await apiService.actualizarPerfil(
          usuarioActual.id,
          datosActualizar
        );

        if (respuesta.success) {
          establecerMostrarModalExito(true);
          // Limpiar contraseñas
          establecerDatosFormulario((prev) => ({
            ...prev,
            nuevaPassword: "",
            confirmarNuevaPassword: "",
          }));
          establecerModoEditarPassword(false);
        } else {
          if (respuesta.fieldErrors) {
            establecerErroresCampos(respuesta.fieldErrors);
          } else {
            establecerMensajeError(
              respuesta.message || "Error al actualizar la contraseña"
            );
            establecerMostrarModalError(true);
          }
        }
      } else {
        // Actualización de perfil - solo enviar campos necesarios

        // Validar que el username no esté vacío
        if (
          !datosFormulario.nombreUsuario ||
          datosFormulario.nombreUsuario.trim() === ""
        ) {
          establecerErroresCampos({
            nombreUsuario: "El nombre de usuario es obligatorio",
          });
          establecerCargando(false);
          return;
        }

        const datosActualizar = {
          nombreUsuario: datosFormulario.nombreUsuario.trim(),
        };

        // Agregar fecha si está completa, o null si se borró
        if (
          datosFormulario.fechaNacimiento &&
          datosFormulario.fechaNacimiento.trim() !== ""
        ) {
          if (datosFormulario.fechaNacimiento.length !== 10) {
            establecerErroresCampos({
              fechaNacimiento: "Formato de fecha inválido (DD/MM/AAAA)",
            });
            establecerCargando(false);
            return;
          }

          const fechaISO = convertirFechaAISO(datosFormulario.fechaNacimiento);
          if (!fechaISO) {
            establecerErroresCampos({ fechaNacimiento: "Fecha inválida" });
            establecerCargando(false);
            return;
          }
          datosActualizar.fechaNacimiento = fechaISO;
        } else {
          // Si la fecha está vacía, enviar null para borrarla (independientemente si había antes)
          datosActualizar.fechaNacimiento = null;
        }

        console.log("Datos a enviar:", datosActualizar);

        const respuesta = await apiService.actualizarPerfil(
          usuarioActual.id,
          datosActualizar
        );

        if (respuesta.success) {
          establecerMostrarModalExito(true);
          // Recargar datos del cliente
          await cargarDatosCliente(usuarioActual.id);
          establecerModoEditar(false);
        } else {
          if (respuesta.fieldErrors) {
            establecerErroresCampos(respuesta.fieldErrors);
          } else {
            establecerMensajeError(
              respuesta.message || "Error al actualizar el perfil"
            );
            establecerMostrarModalError(true);
          }
        }
      }
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      establecerMensajeError("Error al actualizar el perfil");
      establecerMostrarModalError(true);
    } finally {
      establecerCargando(false);
    }
  };

  if (!usuarioActual) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
        }}
      >
        <p className="text-white text-xl">Cargando...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen px-4 py-9 relative"
      style={{
        background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
      }}
    >
      {/* Modales */}
      {mostrarModalExito && (
        <SuccessModal
          message="¡Perfil actualizado exitosamente!"
          onClose={() => {
            establecerMostrarModalExito(false);
            establecerModoEditar(false);
            establecerModoEditarPassword(false);
          }}
        />
      )}

      {mostrarModalError && (
        <ErrorModal
          message={mensajeError}
          onClose={() => establecerMostrarModalError(false)}
        />
      )}

      {/* Botones superiores */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center">
        <button
          onClick={() => navegar("/")}
          className="flex items-center gap-3 px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: "#F4C430", color: "#000000" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#FFD700")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#F4C430")
          }
        >
          <FiHome className="text-2xl" />
          <span className="font-semibold text-lg">Inicio</span>
        </button>

        <button
          onClick={manejarCerrarSesion}
          className="flex items-center gap-3 px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105 bg-red-500 hover:bg-red-600 text-white"
        >
          <FiLogOut className="text-2xl" />
          <span className="font-semibold text-lg">Cerrar Sesión</span>
        </button>
      </div>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto pt-0">
        {/* Título */}
        <div className="text-center mb-2">
          <h1 className="text-4xl font-bold text-white">
            Mi <span style={{ color: "#F4C430" }}>Perfil</span>
          </h1>
        </div>

        {/* Grid de 2 columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Columna Izquierda: Información Personal */}
          <div
            className="rounded-3xl shadow-2xl p-8"
            style={{ backgroundColor: "#1A1A1A" }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                Información Personal
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (modoEditar) {
                    // Si estamos cancelando, restaurar datos originales
                    establecerDatosFormulario((prev) => ({
                      ...prev,
                      ...datosOriginales,
                    }));
                    // Limpiar solo errores de perfil
                    establecerErroresCampos((prev) => ({
                      nuevaPassword: prev.nuevaPassword,
                      confirmarNuevaPassword: prev.confirmarNuevaPassword,
                    }));
                  }
                  establecerModoEditar(!modoEditar);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
                style={{
                  background: modoEditar
                    ? "linear-gradient(135deg, #ef4444, #dc2626)"
                    : "linear-gradient(135deg, #F4C430, #FFD700)",
                  color: "#000000",
                }}
              >
                {modoEditar ? (
                  <>
                    <FiX className="h-4 w-4" />
                    <span className="font-semibold text-sm">Cancelar</span>
                  </>
                ) : (
                  <>
                    <FiEdit3 className="h-4 w-4" />
                    <span className="font-semibold text-sm">Editar</span>
                  </>
                )}
              </button>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5">
              {/* Nombre de Usuario */}
              <div>
                <label
                  htmlFor="nombreUsuario"
                  className="block text-sm font-medium text-white mb-2"
                >
                  Nombre de Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="nombreUsuario"
                    name="nombreUsuario"
                    value={datosFormulario.nombreUsuario}
                    onChange={manejarCambio}
                    disabled={!modoEditar}
                    className={`block w-full pl-12 ${
                      modoEditar ? "pr-12" : "pr-4"
                    } py-3 border-2 ${
                      erroresCampos.nombreUsuario
                        ? "border-red-500"
                        : "border-gray-700"
                    } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed`}
                    placeholder="Tu nombre de usuario"
                  />
                  {modoEditar && (
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <FiEdit3
                        className="h-4 w-4"
                        style={{ color: "#F4C430" }}
                      />
                    </div>
                  )}
                </div>
                <div className="h-5 mt-1">
                  {erroresCampos.nombreUsuario && (
                    <p className="text-xs text-red-500">
                      {erroresCampos.nombreUsuario}
                    </p>
                  )}
                </div>
              </div>

              {/* Email (solo lectura) */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={usuarioActual.email}
                    disabled
                    className="block w-full pl-12 pr-4 py-3 border-2 border-gray-700 rounded-lg text-base bg-gray-800 text-gray-400 cursor-not-allowed opacity-60"
                  />
                </div>
                <div className="h-5 mt-1"></div>
              </div>

              {/* Grid: Teléfono y Fecha de Nacimiento */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Teléfono de Contacto (Solo lectura - desde dirección predeterminada) */}
                <div>
                  <label
                    htmlFor="telefono"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Teléfono de Contacto
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiPhone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="telefono"
                      name="telefono"
                      value={telContacto || "No registrado"}
                      disabled={true}
                      className="block w-full pl-12 pr-4 py-3 border-2 border-gray-700 rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none transition-all duration-300 opacity-60 cursor-not-allowed"
                      placeholder="999999999"
                    />
                  </div>
                  <div className="h-5 mt-1">
                    <p className="text-xs text-gray-400">
                      Para cambiar tu teléfono, edita tu dirección
                      predeterminada
                    </p>
                  </div>
                </div>

                {/* Fecha de Nacimiento */}
                <div>
                  <label
                    htmlFor="fechaNacimiento"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Fecha de Nacimiento
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiCalendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="fechaNacimiento"
                      name="fechaNacimiento"
                      value={datosFormulario.fechaNacimiento}
                      onChange={manejarCambioFecha}
                      disabled={!modoEditar}
                      maxLength={10}
                      className={`block w-full pl-12 ${
                        modoEditar ? "pr-12" : "pr-4"
                      } py-3 border-2 ${
                        erroresCampos.fechaNacimiento
                          ? "border-red-500"
                          : "border-gray-700"
                      } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed`}
                      placeholder="DD/MM/AAAA"
                    />
                    {modoEditar && (
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <FiEdit3
                          className="h-4 w-4"
                          style={{ color: "#F4C430" }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="h-5 mt-1">
                    {erroresCampos.fechaNacimiento && (
                      <p className="text-xs text-red-500">
                        {erroresCampos.fechaNacimiento}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Botón Guardar Cambios del Perfil */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={cargando || !modoEditar || !hayCambios()}
                  className="w-full py-4 px-6 rounded-xl font-bold text-xl text-black shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                  style={{
                    background: "linear-gradient(135deg, #F4C430, #FFD700)",
                  }}
                >
                  {cargando ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <FiSave className="h-5 w-5" />
                      <span>Guardar Cambios</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Columna Derecha: Cambiar Contraseña */}
          <div
            className="rounded-3xl shadow-2xl p-8"
            style={{ backgroundColor: "#1A1A1A" }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                Cambiar Contraseña
              </h2>
              <button
                type="button"
                onClick={() => {
                  establecerModoEditarPassword(!modoEditarPassword);
                  if (modoEditarPassword) {
                    // Si estamos cancelando, limpiar los campos
                    establecerDatosFormulario((prev) => ({
                      ...prev,
                      nuevaPassword: "",
                      confirmarNuevaPassword: "",
                    }));
                    // Limpiar solo errores de contraseña
                    establecerErroresCampos((prev) => ({
                      ...prev,
                      nuevaPassword: "",
                      confirmarNuevaPassword: "",
                    }));
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
                style={{
                  background: modoEditarPassword
                    ? "linear-gradient(135deg, #ef4444, #dc2626)"
                    : "linear-gradient(135deg, #F4C430, #FFD700)",
                  color: "#000000",
                }}
              >
                {modoEditarPassword ? (
                  <>
                    <FiX className="h-4 w-4" />
                    <span className="font-semibold text-sm">Cancelar</span>
                  </>
                ) : (
                  <>
                    <FiEdit3 className="h-4 w-4" />
                    <span className="font-semibold text-sm">Editar</span>
                  </>
                )}
              </button>
            </div>

            {modoEditarPassword ? (
              <div className="space-y-5">
                {/* Nueva Contraseña */}
                <div>
                  <label
                    htmlFor="nuevaPassword"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiLock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={mostrarNuevaPassword ? "text" : "password"}
                      id="nuevaPassword"
                      name="nuevaPassword"
                      value={datosFormulario.nuevaPassword}
                      onChange={manejarCambio}
                      className={`block w-full pl-12 pr-12 py-3 border-2 ${
                        erroresCampos.nuevaPassword
                          ? "border-red-500"
                          : "border-gray-700"
                      } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                      placeholder="Ingresa nueva contraseña"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        establecerMostrarNuevaPassword(!mostrarNuevaPassword)
                      }
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      {mostrarNuevaPassword ? (
                        <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                      ) : (
                        <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                      )}
                    </button>
                  </div>
                  <div className="h-5 mt-1">
                    {erroresCampos.nuevaPassword && (
                      <p className="text-xs text-red-500">
                        {erroresCampos.nuevaPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Confirmar Nueva Contraseña */}
                <div>
                  <label
                    htmlFor="confirmarNuevaPassword"
                    className="block text-sm font-medium text-white mb-2"
                  >
                    Confirmar Nueva Contraseña
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiLock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={mostrarConfirmarPassword ? "text" : "password"}
                      id="confirmarNuevaPassword"
                      name="confirmarNuevaPassword"
                      value={datosFormulario.confirmarNuevaPassword}
                      onChange={manejarCambio}
                      className={`block w-full pl-12 pr-12 py-3 border-2 ${
                        erroresCampos.confirmarNuevaPassword
                          ? "border-red-500"
                          : "border-gray-700"
                      } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                      placeholder="Confirma la nueva contraseña"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        establecerMostrarConfirmarPassword(
                          !mostrarConfirmarPassword
                        )
                      }
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      {mostrarConfirmarPassword ? (
                        <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                      ) : (
                        <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                      )}
                    </button>
                  </div>
                  <div className="h-5 mt-1">
                    {erroresCampos.confirmarNuevaPassword && (
                      <p className="text-xs text-red-500">
                        {erroresCampos.confirmarNuevaPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Botón Guardar Contraseña */}
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={manejarEnvio}
                    disabled={cargando}
                    className="w-full py-4 px-6 rounded-xl font-bold text-xl text-black shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                    style={{
                      background: "linear-gradient(135deg, #F4C430, #FFD700)",
                    }}
                  >
                    {cargando ? (
                      <>
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <FiSave className="h-5 w-5" />
                        <span>Guardar Contraseña</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-400 text-center">
                  Haz clic en "Editar" para cambiar tu contraseña
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Confirmación para Cerrar Sesión */}
      {mostrarModalCerrarSesion && (
        <ConfirmModal
          title="Cerrar Sesión"
          message="¿Estás seguro de que deseas cerrar sesión?"
          confirmText="Sí, cerrar sesión"
          cancelText="Cancelar"
          confirmColor="red"
          onConfirm={confirmarCerrarSesion}
          onCancel={() => establecerMostrarModalCerrarSesion(false)}
        />
      )}

      {/* Modal de Éxito */}
      {mostrarModalExito && (
        <SuccessModal
          message="Perfil actualizado exitosamente"
          onClose={() => establecerMostrarModalExito(false)}
        />
      )}

      {/* Modal de Error */}
      {mostrarModalError && (
        <ErrorModal
          message={mensajeError}
          onClose={() => establecerMostrarModalError(false)}
        />
      )}
    </div>
  );
};

export default PerfilCliente;
