import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiHome } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import apiService from "../services/apiService";
import SuccessModal from "../components/Modal_Exito";

const Registro = () => {
  const navegar = useNavigate();
  const [datosFormulario, establecerDatosFormulario] = useState({
    email: "",
    password: "",
  });
  const [mostrarPassword, establecerMostrarPassword] = useState(false);
  const [erroresCampos, establecerErroresCampos] = useState({});
  const [cargando, establecerCargando] = useState(false);
  const [mostrarModalExito, establecerMostrarModalExito] = useState(false);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    establecerDatosFormulario((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (erroresCampos[name]) {
      establecerErroresCampos((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    const errores = {};
    const emailVacio =
      !datosFormulario.email || datosFormulario.email.trim() === "";
    const passwordVacio =
      !datosFormulario.password || datosFormulario.password.trim() === "";

    // CASO ESPECIAL: Si AMBOS campos están vacíos, mostrar AMBOS errores
    if (emailVacio && passwordVacio) {
      errores.email = "El correo electrónico es obligatorio";
      errores.password = "La contraseña es obligatoria";
      establecerErroresCampos(errores);
      return;
    }

    // VALIDAR EMAIL PRIMERO (solo si no está vacío)
    if (emailVacio) {
      errores.email = "El correo electrónico es obligatorio";
      establecerErroresCampos(errores);
      return; // Detener aquí, no validar contraseña aún
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{3,}$/;
    if (!emailRegex.test(datosFormulario.email)) {
      errores.email =
        "Por favor, ingresa un correo electrónico válido (ejemplo@dominio.com)";
      establecerErroresCampos(errores);
      return; // Detener aquí, no validar contraseña aún
    }

    // SOLO SI EL EMAIL ES VÁLIDO, VALIDAR CONTRASEÑA
    if (passwordVacio) {
      errores.password = "La contraseña es obligatoria";
      establecerErroresCampos(errores);
      return; // Detener aquí
    }

    // Si llegamos aquí, ambos campos están completos, enviar al backend
    establecerCargando(true);

    try {
      const respuesta = await apiService.registrar(datosFormulario);

      if (respuesta.success) {
        // Registro exitoso, mostrar modal de éxito
        establecerMostrarModalExito(true);
      } else {
        // El backend devolvió errores de validación específicos por campo
        if (respuesta.fieldErrors) {
          establecerErroresCampos(respuesta.fieldErrors);
        } else if (respuesta.message) {
          // Error general
          establecerErroresCampos({ general: respuesta.message });
        }
      }
    } catch (err) {
      console.error("Error al registrar:", err);
      establecerErroresCampos({
        general:
          "Ocurrió un error al procesar el registro. Inténtalo de nuevo.",
      });
    } finally {
      establecerCargando(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative"
      style={{
        background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
      }}
    >
      {/* Modal de éxito */}
      {mostrarModalExito && (
        <SuccessModal
          message="¡Registro completado! Por favor, revise su correo electrónico y haga clic en el enlace de verificación para activar su cuenta. El enlace expira en 24 horas."
          onClose={() => {
            establecerMostrarModalExito(false);
            navegar("/");
          }}
        />
      )}

      {/* Botón inicio */}
      <button
        onClick={() => navegar("/")}
        className="absolute top-6 left-6 flex items-center gap-3 px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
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

      <div className="max-w-lg w-full">
        {/* Título */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white">
            <span className="block sm:inline">Regístrate en </span>
            <span style={{ color: "#F4C430" }}>Artesano</span>
          </h1>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <form onSubmit={manejarEnvio} className="space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-base font-medium text-gray-700 mb-3"
              >
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiMail className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="email"
                  name="email"
                  value={datosFormulario.email}
                  onChange={manejarCambio}
                  className={`block w-full pl-14 pr-5 py-4 border-2 ${
                    erroresCampos.email ? "border-red-500" : "border-gray-200"
                  } rounded-xl text-lg bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white transition-all duration-300`}
                  placeholder="ejemplo@gmail.com"
                  onFocus={(e) =>
                    !erroresCampos.email &&
                    (e.target.style.borderColor = "#F4C430")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
              </div>
              <div className="h-6 mt-2">
                {erroresCampos.email && (
                  <p className="text-sm text-red-600">{erroresCampos.email}</p>
                )}
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label
                htmlFor="password"
                className="block text-base font-medium text-gray-700 mb-3"
              >
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiLock className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type={mostrarPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={datosFormulario.password}
                  onChange={manejarCambio}
                  className={`block w-full pl-14 pr-14 py-4 border-2 ${
                    erroresCampos.password
                      ? "border-red-500"
                      : "border-gray-200"
                  } rounded-xl text-lg bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white transition-all duration-300`}
                  placeholder="••••••••"
                  onFocus={(e) =>
                    !erroresCampos.password &&
                    (e.target.style.borderColor = "#F4C430")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
                <button
                  type="button"
                  onClick={() => establecerMostrarPassword(!mostrarPassword)}
                  className="absolute inset-y-0 right-0 pr-5 flex items-center"
                >
                  {mostrarPassword ? (
                    <FiEyeOff className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <FiEye className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              <div className="h-6 mt-2">
                {erroresCampos.password && (
                  <p className="text-sm text-red-600">
                    {erroresCampos.password}
                  </p>
                )}
              </div>
            </div>

            {/* Botón Registrar */}
            <button
              type="submit"
              disabled={cargando}
              className="w-full py-4 px-6 rounded-xl text-black font-semibold text-xl shadow-lg transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                background: "linear-gradient(135deg, #F4C430, #FFD700)",
              }}
            >
              {cargando ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-6 w-6 mr-3"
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
                  Registrando...
                </span>
              ) : (
                "Crear Cuenta"
              )}
            </button>

            {/* Error general */}
            {erroresCampos.general && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600 text-center">
                  {erroresCampos.general}
                </p>
              </div>
            )}
          </form>

          {/* Login */}
          <div className="mt-6 text-center">
            <p className="text-base text-gray-600">
              ¿Ya tienes una cuenta?{" "}
              <Link
                to="/iniciar-sesion"
                className="font-semibold hover:underline transition-colors duration-200"
                style={{ color: "#F4C430" }}
              >
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registro;
