import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import apiService from "../services/apiService";
import SuccessModal from "../components/Modal_Exito";
import ErrorModal from "../components/Modal_Error";

const NuevaContrasena = () => {
  const navegar = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const codigo = location.state?.codigo;

  const [nuevaPassword, establecerNuevaPassword] = useState("");
  const [confirmarPassword, establecerConfirmarPassword] = useState("");
  const [mostrarNuevaPassword, establecerMostrarNuevaPassword] =
    useState(false);
  const [mostrarConfirmarPassword, establecerMostrarConfirmarPassword] =
    useState(false);
  const [errores, establecerErrores] = useState({});
  const [cargando, establecerCargando] = useState(false);
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);
  const [mostrarModalError, establecerMostrarModalError] = useState(false);
  const [mensajeError, establecerMensajeError] = useState("");

  useEffect(() => {
    // Si no hay email o código, redirigir a olvidar contraseña
    if (!email || !codigo) {
      navegar("/olvidar-contrasena");
    }
  }, [email, codigo, navegar]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    if (name === "nuevaPassword") {
      establecerNuevaPassword(value);
    } else {
      establecerConfirmarPassword(value);
    }

    // Limpiar error del campo
    if (errores[name]) {
      establecerErrores((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    establecerCargando(true);
    establecerErrores({});

    // Validaciones
    const nuevosErrores = {};

    if (!nuevaPassword || nuevaPassword.trim() === "") {
      nuevosErrores.nuevaPassword = "La contraseña es requerida";
    } else if (nuevaPassword.length < 8) {
      nuevosErrores.nuevaPassword = "Mínimo 8 caracteres";
    } else if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(
        nuevaPassword
      )
    ) {
      nuevosErrores.nuevaPassword =
        "Debe incluir mayúscula, minúscula, número y símbolo (@$!%*?&#)";
    }

    if (!confirmarPassword || confirmarPassword.trim() === "") {
      nuevosErrores.confirmarPassword = "Confirma la contraseña";
    } else if (nuevaPassword !== confirmarPassword) {
      nuevosErrores.confirmarPassword = "Las contraseñas no coinciden";
    }

    if (Object.keys(nuevosErrores).length > 0) {
      establecerErrores(nuevosErrores);
      establecerCargando(false);
      return;
    }

    try {
      const respuesta = await apiService.cambiarPasswordRecuperacion(
        email,
        codigo,
        nuevaPassword
      );

      if (respuesta.success) {
        establecerMostrarModalExito(true);
      } else {
        establecerMensajeError(
          respuesta.message || "Error al cambiar la contraseña"
        );
        establecerMostrarModalError(true);
      }
    } catch (error) {
      establecerMensajeError("Error al procesar la solicitud");
      establecerMostrarModalError(true);
    } finally {
      establecerCargando(false);
    }
  };

  const manejarCierreExito = () => {
    establecerMostrarModalExito(false);
    navegar("/iniciar-sesion");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{
        background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl shadow-2xl p-8"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {/* Título */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Nueva Contraseña
          </h1>
          <p className="text-gray-400">Ingresa tu nueva contraseña</p>
        </div>

        {/* Formulario */}
        <form onSubmit={manejarEnvio} className="space-y-6">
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
                value={nuevaPassword}
                onChange={manejarCambio}
                className={`block w-full pl-12 pr-12 py-3 border-2 ${
                  errores.nuevaPassword ? "border-red-500" : "border-gray-700"
                } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                placeholder="Ingresa tu nueva contraseña"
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
            {errores.nuevaPassword && (
              <p className="mt-2 text-sm text-red-500">
                {errores.nuevaPassword}
              </p>
            )}
          </div>

          {/* Confirmar Contraseña */}
          <div>
            <label
              htmlFor="confirmarPassword"
              className="block text-sm font-medium text-white mb-2"
            >
              Confirmar Contraseña
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiLock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type={mostrarConfirmarPassword ? "text" : "password"}
                id="confirmarPassword"
                name="confirmarPassword"
                value={confirmarPassword}
                onChange={manejarCambio}
                className={`block w-full pl-12 pr-12 py-3 border-2 ${
                  errores.confirmarPassword
                    ? "border-red-500"
                    : "border-gray-700"
                } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                placeholder="Confirma tu nueva contraseña"
              />
              <button
                type="button"
                onClick={() =>
                  establecerMostrarConfirmarPassword(!mostrarConfirmarPassword)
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
            {errores.confirmarPassword && (
              <p className="mt-2 text-sm text-red-500">
                {errores.confirmarPassword}
              </p>
            )}
          </div>

          {/* Botón Cambiar Contraseña */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full py-4 px-6 rounded-xl font-bold text-xl text-black shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-102 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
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
                <span>Cambiando...</span>
              </>
            ) : (
              <span>Cambiar Contraseña</span>
            )}
          </button>
        </form>
      </div>

      {/* Modal de Éxito */}
      {mostrarModalExito && (
        <SuccessModal
          message="Contraseña cambiada exitosamente. Ahora puedes iniciar sesión."
          onClose={manejarCierreExito}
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

export default NuevaContrasena;
